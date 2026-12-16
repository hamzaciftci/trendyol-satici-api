/**
 * Trendyol API HTTP Katmanı
 *
 * - Timeout desteği
 * - 429 / 5xx için exponential backoff ile otomatik retry
 * - Retry-After başlığına saygı
 * - JSON parse hatası yönetimi
 * - Trendyol hata yanıtlarını normalize etme
 * - Basic auth başlığı yalnızca istek anında üretilir (bellekte hazır header tutulmaz)
 * - Hata mesajlarına credential sızdırılmaz
 *
 * @author Hamza ÇİFTÇİ <hamzaciftci80@gmail.com>
 * @license MIT
 */

import * as https from 'https';
import * as http from 'http';
import { SDK_USER_AGENT } from './version';
import { encodeMultipart } from './multipart';
import { sleep } from './rate-limit';
import type { ApiResponse, TrendyolErrorDetail, RetryOptions } from './types';

/** HTTP metodları */
export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE';

const DEFAULT_RETRY: Required<RetryOptions> = {
    maxRetries: 2,
    initialDelayMs: 500,
    maxDelayMs: 10_000,
    retryStatusCodes: [429, 500, 502, 503, 504],
    retryWrites: false,
};

/** Tek istek için ek seçenekler */
export interface HttpRequestOptions {
    /** İstek bazında ek başlıklar */
    headers?: Record<string, string>;
    /** İstek bazında timeout (ms) */
    timeout?: number;
    /** Bu istek için retry'ı kapat */
    noRetry?: boolean;
    multipart?: boolean;
    responseType?: 'json' | 'text' | 'empty';
}

export interface HttpClientOptions {
    apiKey: string;
    apiSecret: string;
    /** Varsayılan timeout (ms). Varsayılan: 30.000 */
    timeout?: number;
    /** Retry ayarları; `false` verilirse retry tamamen kapalı. */
    retry?: RetryOptions | false;
    /** User-Agent override */
    userAgent?: string;
    headers?: Record<string, string>;
    beforeRequest?: (method: HttpMethod, url: string, body: unknown) => Promise<void>;
}

/** İç kullanım: tek denemenin sonucu */
interface AttemptResult<T> extends ApiResponse<T> {
    /** Sunucunun Retry-After başlığından hesaplanan bekleme (ms) */
    retryAfterMs?: number;
}

/**
 * Trendyol hata gövdesini normalize eder.
 * Trendyol farklı servislerde şu biçimleri döndürebilir:
 * - { errors: [{ key, message, errorCode }] }
 * - { message: "..." }
 * - { error: "..." }
 */
export function normalizeTrendyolError(parsed: unknown, statusCode: number): {
    message: string;
    errors?: TrendyolErrorDetail[];
} {
    if (parsed && typeof parsed === 'object') {
        const obj = parsed as Record<string, unknown>;

        if (Array.isArray(obj.errors) && obj.errors.length > 0) {
            const errors: TrendyolErrorDetail[] = obj.errors.map((e) => {
                const err = (e ?? {}) as Record<string, unknown>;
                return {
                    key: typeof err.key === 'string' ? err.key : undefined,
                    message: typeof err.message === 'string' ? err.message : JSON.stringify(e),
                    errorCode: typeof err.errorCode === 'string' || typeof err.errorCode === 'number'
                        ? String(err.errorCode)
                        : undefined,
                };
            });
            return { message: errors.map((e) => e.message).join('; '), errors };
        }

        if (typeof obj.message === 'string' && obj.message.length > 0) {
            return { message: obj.message };
        }
        if (typeof obj.error === 'string' && obj.error.length > 0) {
            return { message: obj.error };
        }
    }
    return { message: `HTTP ${statusCode}` };
}

/**
 * HTTP istemcisi.
 *
 * Credentials private tutulur; Basic auth başlığı yalnızca istek anında
 * üretilir ve hata mesajlarına/loglara asla yazılmaz.
 */
export class HttpClient {
    private readonly apiKey: string;
    private readonly apiSecret: string;
    private readonly timeout: number;
    private readonly retry: Required<RetryOptions> | null;
    private readonly userAgent: string;
    private readonly headers?: HttpClientOptions['headers'];
    private readonly beforeRequest?: HttpClientOptions['beforeRequest'];

    constructor(options: HttpClientOptions) {
        this.apiKey = options.apiKey;
        this.apiSecret = options.apiSecret;
        this.timeout = options.timeout ?? 30_000;
        this.retry = options.retry === false
            ? null
            : { ...DEFAULT_RETRY, ...(options.retry ?? {}) };
        this.userAgent = options.userAgent ?? SDK_USER_AGENT;
        this.headers = options.headers;
        this.beforeRequest = options.beforeRequest;
    }

    /**
     * İstek gönderir; 429/5xx durumlarında exponential backoff ile yeniden dener.
     * @param fullUrl Tam URL (baseUrl + endpoint)
     */
    async request<T>(
        method: HttpMethod,
        fullUrl: string,
        body?: unknown,
        options: HttpRequestOptions = {},
    ): Promise<ApiResponse<T>> {
        const retry = options.noRetry ? null : this.retry;
        let attempt = 0;

        for (;;) {
            if (this.beforeRequest) await this.beforeRequest(method, fullUrl, body);
            const result = await this.requestOnce<T>(method, fullUrl, body, options);

            const shouldRetry =
                retry !== null &&
                (method === 'GET' || retry.retryWrites) &&
                !result.success &&
                attempt < retry.maxRetries &&
                retry.retryStatusCodes.includes(result.statusCode);

            if (!shouldRetry) {
                if (attempt > 0) {
                    result.retries = attempt;
                }
                delete (result as AttemptResult<T>).retryAfterMs;
                return result;
            }

            // Sunucu Retry-After verdiyse ona uy; yoksa exponential backoff
            const backoff = Math.min(
                retry.initialDelayMs * Math.pow(2, attempt),
                retry.maxDelayMs,
            );
            const waitMs = result.retryAfterMs ?? backoff;
            if (waitMs > retry.maxDelayMs) {
                delete result.retryAfterMs;
                if (attempt) result.retries = attempt;
                return result;
            }

            await sleep(waitMs);
            attempt++;
        }
    }

    /** Tek HTTP denemesi */
    private requestOnce<T>(
        method: HttpMethod,
        fullUrl: string,
        body?: unknown,
        options: HttpRequestOptions = {},
    ): Promise<AttemptResult<T>> {
        return new Promise((resolve) => {
            let url: URL;
            try {
                url = new URL(fullUrl);
            } catch {
                resolve({ success: false, statusCode: 0, error: `Geçersiz URL: ${fullUrl}` });
                return;
            }

            const isHttps = url.protocol === 'https:';
            const httpModule = isHttps ? https : http;
            const timeout = options.timeout ?? this.timeout;
            const form = options.multipart ? encodeMultipart(body) : undefined;
            const payload = form?.data ?? (body == null ? undefined : Buffer.from(JSON.stringify(body)));

            // Basic auth yalnızca istek anında üretilir
            const credentials = Buffer.from(`${this.apiKey}:${this.apiSecret}`).toString('base64');

            const requestOptions: https.RequestOptions = {
                hostname: url.hostname,
                port: url.port || (isHttps ? 443 : 80),
                path: url.pathname + url.search,
                method,
                timeout,
                headers: {
                    'Authorization': `Basic ${credentials}`,
                    'Content-Type': form?.contentType ?? 'application/json',
                    ...(payload ? { 'Content-Length': payload.length } : {}),
                    'Accept': options.responseType === 'text' ? 'text/plain, application/json' : 'application/json',
                    'User-Agent': this.userAgent,
                    ...this.headers,
                    ...(options.headers ?? {}),
                },
            };

            const req = httpModule.request(requestOptions, (res) => {
                const chunks: Buffer[] = [];
                res.on('data', (chunk: Buffer) => chunks.push(chunk));
                const incomplete = () => resolve({ success: false, statusCode: 0, error: 'Yanıt tamamlanmadan bağlantı kesildi' });
                res.on('aborted', incomplete);
                res.on('error', incomplete);

                res.on('end', () => {
                    const statusCode = res.statusCode ?? 500;
                    const data = Buffer.concat(chunks).toString('utf8');
                    const pagingKey = res.headers['x-paging-key'];
                    const paging = typeof pagingKey === 'string' ? { pagingKey } : {};
                    if (statusCode >= 200 && statusCode < 300 && options.responseType === 'text') {
                        return resolve({ success: true, statusCode, data: data as T, ...paging });
                    }
                    if (statusCode >= 200 && statusCode < 300 && options.responseType === 'empty') {
                        return resolve({ success: true, statusCode, data: null as T, ...paging });
                    }

                    let parsed: unknown = null;
                    let parseFailed = false;
                    if (data) {
                        try {
                            parsed = JSON.parse(data);
                        } catch {
                            parseFailed = true;
                        }
                    }

                    if (statusCode >= 200 && statusCode < 300) {
                        if (parseFailed) {
                            resolve({
                                success: false,
                                statusCode,
                                error: `JSON parse hatası: yanıt geçerli JSON değil (ilk 200 karakter): ${data.slice(0, 200)}`,
                            });
                            return;
                        }
                        resolve({
                            success: true,
                            ...paging,
                            statusCode,
                            data: parsed as T,
                        });
                        return;
                    }

                    // Hata yanıtı: Retry-After başlığını hesapla (saniye cinsinden gelir)
                    let retryAfterMs: number | undefined;
                    const retryAfterHeader = res.headers['retry-after'];
                    if (typeof retryAfterHeader === 'string') {
                        const seconds = Number(retryAfterHeader);
                        if (Number.isFinite(seconds) && seconds >= 0) {
                            retryAfterMs = seconds * 1000;
                        } else if (!Number.isNaN(Date.parse(retryAfterHeader))) {
                            retryAfterMs = Math.max(0, Date.parse(retryAfterHeader) - Date.now());
                        }
                    }

                    if (parseFailed) {
                        resolve({
                            success: false,
                            statusCode,
                            error: `HTTP ${statusCode} (yanıt JSON değil): ${data.slice(0, 200)}`,
                            retryAfterMs,
                        });
                        return;
                    }

                    const normalized = normalizeTrendyolError(parsed, statusCode);
                    resolve({
                        success: false,
                        statusCode,
                        error: normalized.message,
                        errors: normalized.errors,
                        data: parsed as T,
                        retryAfterMs,
                    });
                });
            });

            req.on('error', (error) => {
                // error.message credential içermez (network hatası)
                resolve({ success: false, statusCode: 0, error: error.message });
            });

            req.on('timeout', () => {
                req.destroy();
                resolve({
                    success: false,
                    statusCode: 0,
                    error: `İstek zaman aşımına uğradı (${timeout}ms)`,
                });
            });

            req.end(payload);
        });
    }
}
