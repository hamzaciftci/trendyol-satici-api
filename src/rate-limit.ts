/**
 * Basit istemci tarafı rate limiter (sliding window)
 *
 * Trendyol servis limitleri (17.03.2026 changelog — 27 Mart 2026'dan itibaren):
 * - Müşteri sorularını çekme: 1.000 istek/dakika
 * - Müşteri sorusu cevaplama: 500 istek/dakika
 *
 * @see https://developers.trendyol.com/docs/1-servis-limitleri
 *
 * @author Hamza ÇİFTÇİ <hamzaciftci80@gmail.com>
 * @license MIT
 */

/** ms cinsinden bekleme */
export function sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Sliding-window rate limiter.
 *
 * `acquire()` çağrısı, pencere doluysa yer açılana kadar bekler.
 * SDK içinde opsiyoneldir: `TrendyolConfig.rateLimiting: true` ile aktifleşir.
 *
 * @example
 * ```typescript
 * const limiter = new RateLimiter(1000); // 1000 istek/dakika
 * await limiter.acquire();
 * // ... isteği gönder
 * ```
 */
export class RateLimiter {
    private timestamps: number[] = [];

    /**
     * @param maxRequests Pencere başına maksimum istek sayısı
     * @param windowMs Pencere süresi (varsayılan 60.000 ms = 1 dakika)
     */
    constructor(
        private readonly maxRequests: number,
        private readonly windowMs: number = 60_000,
    ) {
        if (maxRequests <= 0) {
            throw new Error('RateLimiter: maxRequests pozitif olmalıdır');
        }
    }

    /** Pencerede yer açılana kadar bekler, sonra bir slot işgal eder. */
    async acquire(): Promise<void> {
        for (;;) {
            const now = Date.now();
            this.prune(now);

            if (this.timestamps.length < this.maxRequests) {
                this.timestamps.push(now);
                return;
            }

            // En eski isteğin pencereden çıkmasına kalan süre kadar bekle
            const waitMs = this.timestamps[0] + this.windowMs - now;
            await sleep(Math.max(waitMs, 1));
        }
    }

    /** Şu an beklemeden istek yapılabilir mi? */
    canProceed(): boolean {
        this.prune(Date.now());
        return this.timestamps.length < this.maxRequests;
    }

    /** Pencereden düşen kayıtları temizle */
    private prune(now: number): void {
        const cutoff = now - this.windowMs;
        while (this.timestamps.length > 0 && this.timestamps[0] <= cutoff) {
            this.timestamps.shift();
        }
    }
}

/**
 * Trendyol resmi servis limitleri (istek/dakika)
 * @see https://developers.trendyol.com/docs/1-servis-limitleri
 */
export const TRENDYOL_RATE_LIMITS = {
    /** Müşteri sorularını çekme (17.03.2026 changelog) */
    QUESTIONS_GET_PER_MINUTE: 1000,
    /** Müşteri sorusu cevaplama (17.03.2026 changelog) */
    QUESTIONS_ANSWER_PER_MINUTE: 500,
    /** Video yükleme (08.04.2026 changelog) */
    VIDEO_CREATE_PER_MINUTE: 200,
    /** Video listeleme (08.04.2026 changelog) */
    VIDEO_LIST_PER_MINUTE: 1000,
} as const;
