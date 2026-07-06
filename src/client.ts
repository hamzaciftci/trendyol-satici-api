/**
 * Trendyol Satıcı API Client
 * 
 * @author Hamza ÇİFTÇİ <hamzaciftci80@gmail.com>
 * @license MIT
 * @see https://github.com/hamzaciftci/trendyol-satici-api
 */

import { HttpClient, HttpRequestOptions } from './http';
import { RateLimiter, TRENDYOL_RATE_LIMITS } from './rate-limit';
import { SDK_USER_AGENT } from './version';
import {
    TrendyolConfig,
    ApiResponse,
    TrendyolProduct,
    ProductFilters,
    TrendyolOrder,
    OrderFilters,
    TrendyolBrand,
    BrandFilters,
    TrendyolCategory,
    TrendyolQuestion,
    QuestionFilters,
    QuestionAnswer,
    TrendyolWebhook,
    CategoryAttribute,
    TrendyolClaim,
    ClaimFilters,
    ClaimIssueReason,
    SettlementsFilters,
    OtherFinancialsFilters,
    SettlementRecord,
    OtherFinancialsRecord,
    // V2 Types
    CreateProductV2Request,
    BatchRequestResponse,
    ProductBasicInfoV2,
    UnapprovedProductFiltersV2,
    UnapprovedProductV2,
    PaginatedResponseV2,
    ApprovedProductFiltersV2,
    ApprovedProductV2,
    UpdateUnapprovedProductV2Request,
    UpdateApprovedContentV2Request,
    UpdateApprovedVariantV2Request,
    UpdateDeliveryOptionV2Request,
    CategoryAttributeListV2Response,
    CategoryAttributeValueV2,
    CategoryAttributeValuesFiltersV2,
    SendDigitalDeliveryRequest,
    SendDigitalDeliveryResponse,
    // Stream (02.06.2026)
    ShipmentPackagesStreamFilters,
    ShipmentPackagesStreamResponse,
    // Video (08.04.2026)
    CreateProductVideoRequest,
    CreateProductVideoResponse,
    ProductVideoFilters,
    ProductVideoListResponse,
    // Stage soru (26.06.2026)
    CreateStageQuestionRequest,
    CreateStageQuestionResponse,
    // Menşei (13.05.2026)
    OriginListResponse,
    // AB Etiket / 4P (20.04.2026)
    ProductLabelFormat,
    CommonLabelWithProductLabel,
} from './types';
import {
    BASE_URLS,
    PRODUCT_ENDPOINTS,
    buildProductsEndpoint,
    buildOrdersEndpoint,
    buildQuestionsEndpoint,
    buildQuestionAnswerEndpoint,
    buildWebhooksEndpoint,
    buildCategoryAttributesEndpoint,
    buildClaimsEndpoint,
    buildClaimIssueReasonsEndpoint,
    buildSettlementsEndpoint,
    buildOtherFinancialsEndpoint,
    // V2 Endpoint Builders
    buildCreateProductV2Endpoint,
    buildProductBasicInfoV2Endpoint,
    buildUnapprovedProductsV2Endpoint,
    buildApprovedProductsV2Endpoint,
    buildUpdateUnapprovedProductV2Endpoint,
    buildUpdateApprovedContentV2Endpoint,
    buildUpdateApprovedVariantV2Endpoint,
    buildUpdateDeliveryOptionV2Endpoint,
    buildCategoryAttributesV2Endpoint,
    buildCategoryAttributeValuesV2Endpoint,
    buildDigitalDeliverEndpoint,
    // Yeni servisler
    buildOrdersStreamEndpoint,
    buildCreateStageQuestionEndpoint,
    buildVideosEndpoint,
    buildOriginsEndpoint,
    buildCommonLabelsWithProductLabelsEndpoint,
} from './endpoints';
import {
    buildQueryString,
    buildPaginationParams,
    extractContent,
    dateToTimestamp,
    validateRequired,
    isDigitalGoodsOrder,
    getDigitalGoodsLines,
} from './utils';
import type { TrendyolOrderLine } from './types';

/**
 * Trendyol Marketplace API Client
 * 
 * @example
 * ```typescript
 * const client = new TrendyolClient({
 *     supplierId: 'TEDARIKCI_ID',
 *     apiKey: 'API_ANAHTARI',
 *     apiSecret: 'API_GIZLI_ANAHTARI'
 * });
 * 
 * const urunler = await client.getProducts({ size: 10 });
 * ```
 */
/** Default timeout (ms) */
const DEFAULT_TIMEOUT = 30000;

/** getShipmentPackages ile erişilebilecek maksimum kayıt sayısı (02.06.2026 changelog, 8 Haziran 2026'dan itibaren) */
const MAX_ORDER_QUERY_RESULT = 10_000;

/** getShipmentPackages maksimum geriye dönük sorgu penceresi (gün) - 05.03.2026 changelog */
const MAX_ORDER_DAYS = 30;

export class TrendyolClient {
    private config: TrendyolConfig & { environment: 'production' | 'sandbox' };
    private baseUrl: string;
    private http: HttpClient;

    /** Opsiyonel istemci tarafı rate limiter'lar (config.rateLimiting=true ise) */
    private questionsGetLimiter?: RateLimiter;
    private questionsAnswerLimiter?: RateLimiter;

    /**
     * @param config İstemci ayarları
     * @param timeout (Geriye uyumluluk) timeout ms — config.timeout tercih edilir
     */
    constructor(config: TrendyolConfig, timeout?: number) {
        this.config = {
            ...config,
            environment: config.environment || 'production',
        };

        this.baseUrl = this.config.environment === 'sandbox'
            ? BASE_URLS.SANDBOX
            : BASE_URLS.PRODUCTION;

        this.http = new HttpClient({
            apiKey: this.config.apiKey,
            apiSecret: this.config.apiSecret,
            timeout: this.config.timeout ?? timeout ?? DEFAULT_TIMEOUT,
            retry: this.config.retry,
            userAgent: SDK_USER_AGENT,
        });

        if (this.config.rateLimiting) {
            this.questionsGetLimiter = new RateLimiter(TRENDYOL_RATE_LIMITS.QUESTIONS_GET_PER_MINUTE);
            this.questionsAnswerLimiter = new RateLimiter(TRENDYOL_RATE_LIMITS.QUESTIONS_ANSWER_PER_MINUTE);
        }
    }

    // ============================================
    // PRIVATE HTTP METHODS
    // (HTTP katmanı: timeout, 429/5xx retry, exponential backoff,
    //  Retry-After desteği, hata normalize — bkz. src/http.ts)
    // ============================================

    private async get<T>(endpoint: string, options?: HttpRequestOptions): Promise<ApiResponse<T>> {
        return this.http.request<T>('GET', this.baseUrl + endpoint, undefined, options);
    }

    private async post<T>(endpoint: string, body?: unknown, options?: HttpRequestOptions): Promise<ApiResponse<T>> {
        return this.http.request<T>('POST', this.baseUrl + endpoint, body, options);
    }

    private async put<T>(endpoint: string, body?: unknown, options?: HttpRequestOptions): Promise<ApiResponse<T>> {
        return this.http.request<T>('PUT', this.baseUrl + endpoint, body, options);
    }

    private async delete<T>(endpoint: string, options?: HttpRequestOptions): Promise<ApiResponse<T>> {
        return this.http.request<T>('DELETE', this.baseUrl + endpoint, undefined, options);
    }

    // ============================================
    // BAĞLANTI TESTİ
    // ============================================

    /**
     * API bağlantısını test et
     */
    async testConnection(): Promise<boolean> {
        const response = await this.get(PRODUCT_ENDPOINTS.BRANDS + '?size=1');
        return response.success;
    }

    // ============================================
    // ÜRÜN İŞLEMLERİ (v1 - Legacy)
    // ⚠️ v1 servisleri 10 Ağustos 2026'da kapanacak
    // Yeni entegrasyonlar için v2 metodlarını kullanın
    // ============================================

    /**
     * Ürünleri listele (v1)
     * @deprecated v1 servisi 10 Ağustos 2026'da kapanacak. Yerine {@link getApprovedProductsV2} veya {@link getUnapprovedProductsV2} kullanın.
     */
    async getProducts(filters: ProductFilters = {}): Promise<ApiResponse<TrendyolProduct[]>> {
        const pagination = buildPaginationParams(filters.page, filters.size);
        const params: Record<string, any> = { ...pagination };

        if (filters.approved !== undefined) params.approved = filters.approved;
        if (filters.archived !== undefined) params.archived = filters.archived;
        if (filters.onSale !== undefined) params.onSale = filters.onSale;
        if (filters.rejected !== undefined) params.rejected = filters.rejected;
        if (filters.blacklisted !== undefined) params.blacklisted = filters.blacklisted;
        if (filters.barcode) params.barcode = filters.barcode;
        if (filters.stockCode) params.stockCode = filters.stockCode;
        if (filters.brandIds) params.brandIds = filters.brandIds;
        if (filters.productMainId) params.productMainId = filters.productMainId;
        
        if (filters.startDate) {
            params.startDate = typeof filters.startDate === 'string' 
                ? dateToTimestamp(filters.startDate) 
                : filters.startDate;
        }
        if (filters.endDate) {
            params.endDate = typeof filters.endDate === 'string' 
                ? dateToTimestamp(filters.endDate) 
                : filters.endDate;
        }
        if (filters.dateQueryType) params.dateQueryType = filters.dateQueryType;

        const endpoint = buildProductsEndpoint(this.config.supplierId) + buildQueryString(params);
        const response = await this.get<any>(endpoint);

        if (response.success && response.data) {
            return {
                ...response,
                data: extractContent<TrendyolProduct>(response.data),
            };
        }

        return response as ApiResponse<TrendyolProduct[]>;
    }

    /**
     * Barkodla ürün ara (v1)
     * @deprecated v1 servisi 10 Ağustos 2026'da kapanacak. Yerine {@link getProductBasicInfoV2} kullanın.
     */
    async getProductByBarcode(barcode: string): Promise<ApiResponse<TrendyolProduct | null>> {
        const response = await this.getProducts({ barcode, size: 1 });
        
        if (response.success && response.data && response.data.length > 0) {
            return {
                success: true,
                statusCode: response.statusCode,
                data: response.data[0],
            };
        }

        return {
            success: response.success,
            statusCode: response.statusCode,
            data: null,
            error: response.error,
        };
    }

    // ============================================
    // SİPARİŞ İŞLEMLERİ
    // ============================================

    /**
     * Siparişleri (sipariş paketlerini) listele — getShipmentPackages
     *
     * ⚠️ Servis limitleri:
     * - Maksimum 30 günlük geçmiş sorgulanabilir (05.03.2026 changelog).
     * - Maksimum erişilebilir kayıt sayısı 10.000'dir (02.06.2026 changelog,
     *   8 Haziran 2026'dan itibaren); limit aşan istekler 429 alır.
     *
     * 30 günden eski veriler veya 10.000+ kayıtlık büyük taramalar için
     * cursor tabanlı {@link streamShipmentPackages} / {@link getShipmentPackagesStream}
     * servisini kullanın (son 3 aylık veri).
     */
    async getOrders(filters: OrderFilters = {}): Promise<ApiResponse<TrendyolOrder[]>> {
        const pagination = buildPaginationParams(filters.page, filters.size);
        const params: Record<string, any> = { ...pagination };

        if (filters.status) params.status = filters.status;
        if (filters.orderNumber) params.orderNumber = filters.orderNumber;
        if (filters.orderByField) params.orderByField = filters.orderByField;
        if (filters.orderByDirection) params.orderByDirection = filters.orderByDirection;
        if (filters.shipmentPackageIds !== undefined) {
            params.shipmentPackageIds = Array.isArray(filters.shipmentPackageIds)
                ? filters.shipmentPackageIds.join(',')
                : filters.shipmentPackageIds;
        }

        if (filters.startDate) {
            params.startDate = typeof filters.startDate === 'string'
                ? dateToTimestamp(filters.startDate)
                : filters.startDate;
        }
        if (filters.endDate) {
            params.endDate = typeof filters.endDate === 'string'
                ? dateToTimestamp(filters.endDate)
                : filters.endDate;
        }

        const maxLookback = Date.now() - (MAX_ORDER_DAYS * 24 * 60 * 60 * 1000);
        if (params.startDate && params.startDate < maxLookback) {
            throw new Error(
                `startDate en fazla ${MAX_ORDER_DAYS} gün geriye gidebilir ` +
                `(Trendyol, 5 Mart 2026 itibarıyla bu serviste maksimum 30 günlük sipariş verisini destekler). ` +
                `Daha eski / büyük hacimli veri için son 3 aylık siparişleri cursor ile tarayan ` +
                `streamShipmentPackages() servisini kullanın.`
            );
        }

        // 10.000 kayıt limiti (02.06.2026): page*size ile erişilecek kayıt sayısı sınırı aşmasın
        const page = typeof params.page === 'number' ? params.page : 0;
        const size = typeof params.size === 'number' ? params.size : 200;
        if ((page + 1) * size > MAX_ORDER_QUERY_RESULT) {
            throw new Error(
                `getOrders ile maksimum ${MAX_ORDER_QUERY_RESULT} kayda erişilebilir ` +
                `(8 Haziran 2026 itibarıyla; page=${page}, size=${size} bu sınırı aşıyor ve 429 hatası döner). ` +
                `Büyük veri taramaları için streamShipmentPackages() servisini kullanın.`
            );
        }

        const endpoint = buildOrdersEndpoint(this.config.supplierId) + buildQueryString(params);
        const response = await this.get<any>(endpoint);

        if (response.success && response.data) {
            return {
                ...response,
                data: extractContent<TrendyolOrder>(response.data),
            };
        }

        return response as ApiResponse<TrendyolOrder[]>;
    }

    /**
     * Son X günün siparişlerini getir
     *
     * Maksimum 30 gün desteklenir; daha eski veri için {@link streamShipmentPackages}.
     */
    async getRecentOrders(days: number = 7, size: number = 50): Promise<ApiResponse<TrendyolOrder[]>> {
        if (days > MAX_ORDER_DAYS) {
            throw new Error(
                `getRecentOrders maksimum ${MAX_ORDER_DAYS} gün destekler ` +
                `(Trendyol, 5 Mart 2026 itibarıyla maksimum 30 günlük sipariş verisini destekler). ` +
                `Son 3 aya kadar veri için streamShipmentPackages() servisini kullanın.`
            );
        }

        const endDate = Date.now();
        const startDate = endDate - (days * 24 * 60 * 60 * 1000);

        return this.getOrders({
            startDate,
            endDate,
            size,
        });
    }

    // ============================================
    // SİPARİŞ PAKETLERİ STREAM (YENİ - 02.06.2026)
    // Cursor tabanlı; klasik pagination alanları (totalElements/totalPages/page) dönmez.
    // Tam tarama, periyodik polling ve veri dışa aktarımı için tasarlanmıştır.
    // Son 3 aylık veriye erişim sağlar; 10.000 kayıt limiti yoktur.
    // @see https://developers.trendyol.com/reference/getshipmentpackagesstream
    // ============================================

    /**
     * Sipariş Paketleri Stream — tek sayfa (cursor tabanlı)
     *
     * Yanıttaki `hasMore` true ise `nextCursor` değeri ile sonraki sayfa çekilir.
     * Veriler lastModifiedDate DESC (yeniden eskiye) sıralı döner.
     *
     * Tüm sayfaları otomatik dolaşmak için {@link streamShipmentPackages} kullanın.
     *
     * @example
     * ```typescript
     * let cursor: string | undefined;
     * do {
     *     const res = await client.getShipmentPackagesStream({ size: 200, nextCursor: cursor });
     *     if (!res.success || !res.data) break;
     *     process(res.data.content);
     *     cursor = res.data.hasMore ? res.data.nextCursor : undefined;
     * } while (cursor);
     * ```
     */
    async getShipmentPackagesStream(
        filters: ShipmentPackagesStreamFilters = {}
    ): Promise<ApiResponse<ShipmentPackagesStreamResponse>> {
        const params: Record<string, any> = {};

        if (filters.size !== undefined) params.size = Math.min(filters.size, 200);
        if (filters.nextCursor) params.nextCursor = filters.nextCursor;
        if (filters.packageItemStatuses) {
            params.packageItemStatuses = Array.isArray(filters.packageItemStatuses)
                ? filters.packageItemStatuses.join(',')
                : filters.packageItemStatuses;
        }
        if (filters.lastModifiedStartDate !== undefined) params.lastModifiedStartDate = filters.lastModifiedStartDate;
        if (filters.lastModifiedEndDate !== undefined) params.lastModifiedEndDate = filters.lastModifiedEndDate;

        const endpoint = buildOrdersStreamEndpoint(this.config.supplierId) + buildQueryString(params);
        return this.get<ShipmentPackagesStreamResponse>(endpoint);
    }

    /**
     * Sipariş Paketleri Stream — async iterator
     *
     * Cursor sayfalamasını otomatik yönetir; paketleri tek tek yield eder.
     * Büyük veri taramaları (10.000+ kayıt, son 3 ay) için önerilen yöntemdir.
     *
     * @param filters Filtreler (nextCursor otomatik yönetilir, elle vermeyin)
     * @throws İstek başarısız olursa hata fırlatır (statusCode + mesaj içerir)
     *
     * @example
     * ```typescript
     * for await (const pkg of client.streamShipmentPackages({ packageItemStatuses: 'Delivered' })) {
     *     console.log(pkg.shipmentPackageId, pkg.orderNumber);
     * }
     * ```
     */
    async *streamShipmentPackages(
        filters: Omit<ShipmentPackagesStreamFilters, 'nextCursor'> = {}
    ): AsyncGenerator<TrendyolOrder, void, undefined> {
        let cursor: string | undefined;

        do {
            const response = await this.getShipmentPackagesStream({
                ...filters,
                nextCursor: cursor,
            });

            if (!response.success || !response.data) {
                throw new Error(
                    `streamShipmentPackages başarısız (HTTP ${response.statusCode}): ${response.error ?? 'bilinmeyen hata'}`
                );
            }

            for (const pkg of response.data.content ?? []) {
                yield pkg;
            }

            cursor = response.data.hasMore ? response.data.nextCursor : undefined;
        } while (cursor);
    }

    // ============================================
    // DIGITAL GOODS - ALTERNATİF TESLİMAT
    // Güncelleme: businessUnit="Digital Goods" siparişler için dijital kod gönderimi
    // @see https://developers.trendyol.com/docs/alternatif-teslimat-i%CC%87le-g%C3%B6nderim
    // ============================================

    /**
     * Bir sipariş paketi Digital Goods siparişi mi?
     *
     * Satırlardan en az biri `businessUnit === "Digital Goods"` ise true döner.
     * ⚠️ Digital Goods siparişlerde müşteri telefon numarası null gelir.
     */
    isDigitalGoodsOrder(order: TrendyolOrder): boolean {
        return isDigitalGoodsOrder(order);
    }

    /**
     * Bir sipariş paketinin Digital Goods satırlarını döndürür.
     */
    getDigitalGoodsLines(order: TrendyolOrder): TrendyolOrderLine[] {
        return getDigitalGoodsLines(order);
    }

    /**
     * Alternatif Teslimat ile Dijital Ürün Gönder
     *
     * Resmi endpoint: PUT .../shipment-packages/{packageId}/alternative-delivery-digital
     * Yalnızca sipariş satırında `businessUnit === "Digital Goods"` olan paketler için kullanılabilir.
     * Gönderilen dijital kod Trendyol tarafından doğrudan müşteriye iletilir.
     *
     * ⚠️ `businessUnit` "Digital Goods" olmayan paketlerde
     *    "digital.good.business.unit.not.valid" hatası döner (yanıtın `errors[].key`
     *    alanından programatik olarak yakalanabilir).
     * ⚠️ "Digital Goods" siparişlerde müşteri telefon numarası null gelir;
     *    bu yüzden `trackingInfo` (müşteri telefonu) istek gövdesinde zorunludur.
     *
     * @param shipmentPackageId Paket ID
     * @param data Dijital kod + iletişim bilgisi
     *
     * @example
     * ```typescript
     * const orders = await client.getRecentOrders(7);
     * for (const order of orders.data ?? []) {
     *     if (client.isDigitalGoodsOrder(order) && order.shipmentPackageId) {
     *         await client.sendDigitalDelivery(order.shipmentPackageId, {
     *             digitalCode: 'XXXX-YYYY-ZZZZ',
     *             trackingInfo: '5551112233',
     *         });
     *     }
     * }
     * ```
     */
    async sendDigitalDelivery(
        shipmentPackageId: number,
        data: SendDigitalDeliveryRequest,
    ): Promise<ApiResponse<SendDigitalDeliveryResponse>> {
        validateRequired(shipmentPackageId, 'shipmentPackageId');
        validateRequired(data.digitalCode, 'digitalCode');
        validateRequired(data.trackingInfo, 'trackingInfo');

        if (data.digitalCode.length < 6 || data.digitalCode.length > 120) {
            throw new Error('digitalCode 6-120 karakter arasında olmalıdır');
        }

        const endpoint = buildDigitalDeliverEndpoint(this.config.supplierId, shipmentPackageId);
        // Resmi istek gövdesi biçimi
        const body = {
            isPhoneNumber: data.isPhoneNumber ?? true,
            trackingInfo: data.trackingInfo,
            params: {
                digitalCode: data.digitalCode,
            },
        };
        return this.put<SendDigitalDeliveryResponse>(endpoint, body);
    }

    // ============================================
    // MARKA İŞLEMLERİ
    // ============================================

    /**
     * Markaları listele
     */
    async getBrands(filters: BrandFilters = {}): Promise<ApiResponse<TrendyolBrand[]>> {
        const pagination = buildPaginationParams(filters.page, filters.size);
        const endpoint = PRODUCT_ENDPOINTS.BRANDS + buildQueryString(pagination);
        const response = await this.get<any>(endpoint);

        if (response.success && response.data) {
            return {
                ...response,
                data: extractContent<TrendyolBrand>(response.data),
            };
        }

        return response as ApiResponse<TrendyolBrand[]>;
    }

    /**
     * İsimle marka ara
     */
    async getBrandByName(name: string): Promise<ApiResponse<TrendyolBrand[]>> {
        validateRequired(name, 'name');
        const endpoint = PRODUCT_ENDPOINTS.BRANDS_BY_NAME + buildQueryString({ name });
        const response = await this.get<any>(endpoint);

        if (response.success && response.data) {
            return {
                ...response,
                data: extractContent<TrendyolBrand>(response.data),
            };
        }

        return response as ApiResponse<TrendyolBrand[]>;
    }

    // ============================================
    // KATEGORİ İŞLEMLERİ
    // ============================================

    /**
     * Kategorileri listele
     */
    async getCategories(): Promise<ApiResponse<TrendyolCategory[]>> {
        const response = await this.get<any>(PRODUCT_ENDPOINTS.CATEGORIES);

        if (response.success && response.data) {
            return {
                ...response,
                data: extractContent<TrendyolCategory>(response.data),
            };
        }

        return response as ApiResponse<TrendyolCategory[]>;
    }

    /**
     * Kategori özelliklerini getir (v1)
     * @deprecated v1 servisi 10 Ağustos 2026'da kapanacak. Yerine {@link getCategoryAttributesV2} kullanın.
     */
    async getCategoryAttributes(categoryId: number): Promise<ApiResponse<CategoryAttribute[]>> {
        validateRequired(categoryId, 'categoryId');
        const endpoint = buildCategoryAttributesEndpoint(categoryId);
        const response = await this.get<any>(endpoint);

        if (response.success && response.data) {
            const attributes = response.data.categoryAttributes || response.data;
            return {
                ...response,
                data: Array.isArray(attributes) ? attributes : [],
            };
        }

        return response as ApiResponse<CategoryAttribute[]>;
    }

    // ============================================
    // MÜŞTERİ SORULARI
    // ============================================

    /**
     * Müşteri sorularını listele
     *
     * ⚠️ Servis limiti: 1.000 istek/dakika (17.03.2026 changelog, 27 Mart 2026'dan
     * itibaren uygulanır). Limit aşımında 429 döner; SDK varsayılan olarak
     * exponential backoff ile yeniden dener. `rateLimiting: true` config'i ile
     * istemci tarafı bekleme de aktifleştirilebilir.
     */
    async getQuestions(filters: QuestionFilters = {}): Promise<ApiResponse<TrendyolQuestion[]>> {
        if (this.questionsGetLimiter) {
            await this.questionsGetLimiter.acquire();
        }
        const pagination = buildPaginationParams(filters.page, filters.size);
        const params: Record<string, any> = { ...pagination };

        if (filters.status) params.status = filters.status;
        if (filters.barcode) params.barcode = filters.barcode;
        if (filters.orderByField) params.orderByField = filters.orderByField;
        if (filters.orderByDirection) params.orderByDirection = filters.orderByDirection;
        
        if (filters.startDate) {
            params.startDate = typeof filters.startDate === 'string' 
                ? dateToTimestamp(filters.startDate) 
                : filters.startDate;
        }
        if (filters.endDate) {
            params.endDate = typeof filters.endDate === 'string' 
                ? dateToTimestamp(filters.endDate) 
                : filters.endDate;
        }

        const endpoint = buildQuestionsEndpoint(this.config.supplierId) + buildQueryString(params);
        const response = await this.get<any>(endpoint);

        if (response.success && response.data) {
            return {
                ...response,
                data: extractContent<TrendyolQuestion>(response.data),
            };
        }

        return response as ApiResponse<TrendyolQuestion[]>;
    }

    /**
     * Cevaplanmamış soruları getir
     */
    async getUnansweredQuestions(size: number = 50): Promise<ApiResponse<TrendyolQuestion[]>> {
        return this.getQuestions({
            status: 'WAITING_FOR_ANSWER',
            size,
        });
    }

    /**
     * Müşteri sorusunu cevapla
     *
     * ⚠️ Servis limiti: 500 istek/dakika (17.03.2026 changelog, 27 Mart 2026'dan
     * itibaren uygulanır). Limit aşımında 429 döner; SDK varsayılan olarak
     * exponential backoff ile yeniden dener. `rateLimiting: true` config'i ile
     * istemci tarafı bekleme de aktifleştirilebilir.
     */
    async answerQuestion(answer: QuestionAnswer): Promise<ApiResponse<any>> {
        validateRequired(answer.questionId, 'questionId');
        validateRequired(answer.text, 'text');

        if (this.questionsAnswerLimiter) {
            await this.questionsAnswerLimiter.acquire();
        }

        const endpoint = buildQuestionAnswerEndpoint(this.config.supplierId, answer.questionId);
        return this.post(endpoint, { text: answer.text });
    }

    /**
     * Stage Ortamda Test Müşteri Sorusu Oluştur (YENİ - 26.06.2026)
     *
     * Soru & cevap entegrasyonunu test etmek için stage test satıcısı ürünlerine
     * ürün sorusu oluşturur. Oluşturulan sorular değerlendirme sonrası yayınlanır.
     *
     * ⚠️ Bu servis YALNIZCA stage (sandbox) ortamında çalışır.
     * `environment: 'sandbox'` olmayan istemcilerde SDK hata fırlatır.
     *
     * @param data Soru oluşturma isteği
     * @returns questionId içeren yanıt
     *
     * @example
     * ```typescript
     * const stageClient = new TrendyolClient({
     *     supplierId: 'STAGE_SATICI_ID',
     *     apiKey: 'STAGE_API_KEY',
     *     apiSecret: 'STAGE_API_SECRET',
     *     environment: 'sandbox',
     * });
     *
     * const result = await stageClient.createStageQuestion({
     *     text: 'Bu ürünün kumaşı pamuk mu?',
     *     contentId: 2397814,
     *     userId: 4147346,
     *     userFullName: 'Test Kullanıcı',
     *     showUserName: false,
     *     channelId: 1,
     * });
     * console.log('Soru ID:', result.data?.questionId);
     * ```
     *
     * @see https://developers.trendyol.com/docs/stage-ortamda-müşteri-sorusu-oluşturma
     */
    async createStageQuestion(
        data: CreateStageQuestionRequest
    ): Promise<ApiResponse<CreateStageQuestionResponse>> {
        if (this.config.environment !== 'sandbox') {
            throw new Error(
                'createStageQuestion yalnızca stage (sandbox) ortamında kullanılabilir. ' +
                "İstemciyi environment: 'sandbox' ile oluşturun. " +
                'Bu servis production ortamında mevcut değildir (26.06.2026 changelog).'
            );
        }

        validateRequired(data.text, 'text');
        validateRequired(data.contentId, 'contentId');
        validateRequired(data.userId, 'userId');
        if (data.showUserName === undefined || data.showUserName === null) {
            throw new Error('Required parameter "showUserName" is missing or empty');
        }

        const endpoint = buildCreateStageQuestionEndpoint(this.config.supplierId);
        return this.post<CreateStageQuestionResponse>(endpoint, data);
    }

    // ============================================
    // WEBHOOK İŞLEMLERİ
    // ============================================

    /**
     * Webhook'ları listele
     */
    async getWebhooks(): Promise<ApiResponse<TrendyolWebhook[]>> {
        const endpoint = buildWebhooksEndpoint(this.config.supplierId);
        const response = await this.get<any>(endpoint);

        if (response.success && response.data) {
            const webhooks = response.data.webhooks || response.data;
            return {
                ...response,
                data: Array.isArray(webhooks) ? webhooks : [],
            };
        }

        return response as ApiResponse<TrendyolWebhook[]>;
    }

    /**
     * Yeni webhook oluştur
     */
    async createWebhook(webhook: Omit<TrendyolWebhook, 'id'>): Promise<ApiResponse<TrendyolWebhook>> {
        validateRequired(webhook.url, 'url');
        const endpoint = buildWebhooksEndpoint(this.config.supplierId);
        return this.post(endpoint, webhook);
    }

    /**
     * Webhook sil
     */
    async deleteWebhook(webhookId: string): Promise<ApiResponse<any>> {
        validateRequired(webhookId, 'webhookId');
        const endpoint = buildWebhooksEndpoint(this.config.supplierId) + `/${webhookId}`;
        return this.delete(endpoint);
    }

    // ============================================
    // İADE (CLAIMS) İŞLEMLERİ
    // Güncelleme: 2 Şubat 2026 API değişiklikleri
    // ============================================

    /**
     * İade taleplerini (claims) listele
     */
    async getClaims(filters: ClaimFilters = {}): Promise<ApiResponse<TrendyolClaim[]>> {
        const pagination = buildPaginationParams(filters.page, filters.size);
        const params: Record<string, any> = { ...pagination };

        if (filters.claimStatus) params.claimStatus = filters.claimStatus;
        if (filters.orderNumber) params.orderNumber = filters.orderNumber;
        if (filters.claimIds) params.claimIds = filters.claimIds;
        if (filters.orderByField) params.orderByField = filters.orderByField;
        if (filters.orderByDirection) params.orderByDirection = filters.orderByDirection;
        
        if (filters.startDate) {
            params.startDate = typeof filters.startDate === 'string' 
                ? dateToTimestamp(filters.startDate) 
                : filters.startDate;
        }
        if (filters.endDate) {
            params.endDate = typeof filters.endDate === 'string' 
                ? dateToTimestamp(filters.endDate) 
                : filters.endDate;
        }

        const endpoint = buildClaimsEndpoint(this.config.supplierId) + buildQueryString(params);
        const response = await this.get<any>(endpoint);

        if (response.success && response.data) {
            return {
                ...response,
                data: extractContent<TrendyolClaim>(response.data),
            };
        }

        return response as ApiResponse<TrendyolClaim[]>;
    }

    /**
     * Son X günün iade taleplerini getir
     */
    async getRecentClaims(days: number = 7, size: number = 50): Promise<ApiResponse<TrendyolClaim[]>> {
        const endDate = Date.now();
        const startDate = endDate - (days * 24 * 60 * 60 * 1000);
        
        return this.getClaims({
            startDate,
            endDate,
            size,
        });
    }

    /**
     * İade nedenlerini getir
     */
    async getClaimIssueReasons(): Promise<ApiResponse<ClaimIssueReason[]>> {
        const endpoint = buildClaimIssueReasonsEndpoint(this.config.supplierId);
        const response = await this.get<any>(endpoint);

        if (response.success && response.data) {
            const reasons = response.data.issueReasons || response.data;
            return {
                ...response,
                data: Array.isArray(reasons) ? reasons : [],
            };
        }

        return response as ApiResponse<ClaimIssueReason[]>;
    }

    // ============================================
    // FİNANS İŞLEMLERİ (Cari Hesap Ekstresi)
    // Güncelleme: 29 Ocak 2026 - transactionTypes ve paymentDate parametreleri eklendi
    // @see https://developers.trendyol.com/docs/cari-hesap-ekstresi-entegrasyonu
    // ============================================

    /**
     * Settlements (Satış/İade/İndirim) kayıtlarını listele
     *
     * @example
     * ```typescript
     * // Tek işlem türü ile sorgulama
     * const satislar = await client.getSettlements({
     *     transactionType: 'Sale',
     *     startDate: 1706745600000,
     *     endDate: 1707004800000
     * });
     *
     * // Birden fazla işlem türü ile sorgulama (YENİ - 29 Ocak 2026)
     * const kayitlar = await client.getSettlements({
     *     transactionTypes: ['Sale', 'Return', 'Discount'],
     *     startDate: 1706745600000,
     *     endDate: 1707004800000,
     *     paymentDate: 1707091200000
     * });
     * ```
     */
    async getSettlements(filters: SettlementsFilters): Promise<ApiResponse<SettlementRecord[]>> {
        const params: Record<string, any> = {
            startDate: filters.startDate,
            endDate: filters.endDate,
        };

        // transactionTypes (çoklu) veya transactionType (tekli)
        if (filters.transactionTypes && filters.transactionTypes.length > 0) {
            params.transactionTypes = filters.transactionTypes.join(',');
        } else if (filters.transactionType) {
            params.transactionType = filters.transactionType;
        }

        // paymentDate (YENİ - 29 Ocak 2026)
        if (filters.paymentDate) {
            params.paymentDate = filters.paymentDate;
        }

        if (filters.page !== undefined) params.page = filters.page;
        if (filters.size !== undefined) params.size = filters.size;

        const endpoint = buildSettlementsEndpoint(this.config.supplierId) + buildQueryString(params);
        const response = await this.get<any>(endpoint);

        if (response.success && response.data) {
            return {
                ...response,
                data: extractContent<SettlementRecord>(response.data),
            };
        }

        return response as ApiResponse<SettlementRecord[]>;
    }

    /**
     * OtherFinancials (Havale/Fatura/Kesinti vb.) kayıtlarını listele
     *
     * @example
     * ```typescript
     * // Birden fazla işlem türü ile sorgulama (YENİ - 29 Ocak 2026)
     * const finansallar = await client.getOtherFinancials({
     *     transactionTypes: ['WireTransfer', 'PaymentOrder'],
     *     startDate: 1706745600000,
     *     endDate: 1707004800000,
     *     paymentDate: 1707091200000
     * });
     *
     * // Platform Hizmet Bedeli faturalarını filtreleme (YENİ - 18.03.2026)
     * // transactionSubType yalnızca DeductionInvoices ile birlikte kullanılabilir.
     * const platformBedelleri = await client.getOtherFinancials({
     *     transactionType: 'DeductionInvoices',
     *     transactionSubType: 'PlatformServiceFee',
     *     startDate: 1706745600000,
     *     endDate: 1707004800000
     * });
     * ```
     */
    async getOtherFinancials(filters: OtherFinancialsFilters): Promise<ApiResponse<OtherFinancialsRecord[]>> {
        const params: Record<string, any> = {
            startDate: filters.startDate,
            endDate: filters.endDate,
        };

        // transactionSubType (YENİ - 18.03.2026): yalnızca DeductionInvoices ile geçerli
        if (filters.transactionSubType) {
            const hasDeductionInvoices =
                filters.transactionType === 'DeductionInvoices' ||
                (filters.transactionTypes?.includes('DeductionInvoices') ?? false);

            if (!hasDeductionInvoices) {
                throw new Error(
                    `transactionSubType="${filters.transactionSubType}" yalnızca ` +
                    `transactionType=DeductionInvoices (veya transactionTypes içinde ` +
                    `DeductionInvoices) ile birlikte kullanılabilir (18.03.2026 changelog). ` +
                    `Örnek: { transactionType: 'DeductionInvoices', transactionSubType: 'PlatformServiceFee', ... }`
                );
            }
            params.transactionSubType = filters.transactionSubType;
        }

        // transactionTypes (çoklu) veya transactionType (tekli)
        if (filters.transactionTypes && filters.transactionTypes.length > 0) {
            params.transactionTypes = filters.transactionTypes.join(',');
        } else if (filters.transactionType) {
            params.transactionType = filters.transactionType;
        }

        // paymentDate (YENİ - 29 Ocak 2026)
        if (filters.paymentDate) {
            params.paymentDate = filters.paymentDate;
        }

        if (filters.page !== undefined) params.page = filters.page;
        if (filters.size !== undefined) params.size = filters.size;

        const endpoint = buildOtherFinancialsEndpoint(this.config.supplierId) + buildQueryString(params);
        const response = await this.get<any>(endpoint);

        if (response.success && response.data) {
            return {
                ...response,
                data: extractContent<OtherFinancialsRecord>(response.data),
            };
        }

        return response as ApiResponse<OtherFinancialsRecord[]>;
    }

    // ============================================
    // ÜRÜN İŞLEMLERİ v2 (Content-Based Model)
    // 10 Şubat 2026 - Trendyol yeni nesil servisler
    // ============================================

    /**
     * v2 Ürün Oluştur (Content-Based)
     *
     * Trendyol'un yeni content bazlı yapısında ürün oluşturur.
     * Varyantlar aynı productMainId ile gruplandırılır.
     * Yanıtta dönen batchRequestId ile işlem durumu takip edilir.
     *
     * @param data Ürün oluşturma isteği (max 1.000 ürün)
     * @returns batchRequestId içeren yanıt
     *
     * @example
     * ```typescript
     * const result = await client.createProductV2({
     *     items: [{
     *         barcode: '1234567890',
     *         title: 'Örnek Ürün',
     *         description: '<p>Açıklama</p>',
     *         productMainId: 'MAIN-001',
     *         brandId: 1791,
     *         categoryId: 411,
     *         quantity: 100,
     *         stockCode: 'STK-001',
     *         dimensionalWeight: 2,
     *         listPrice: 199.99,
     *         salePrice: 149.99,
     *         vatRate: 10,
     *         images: [{ url: 'https://example.com/img.jpg' }],
     *         attributes: [{ attributeId: 338, attributeValueIds: [6980] }]
     *     }]
     * });
     * ```
     */
    async createProductV2(data: CreateProductV2Request): Promise<ApiResponse<BatchRequestResponse>> {
        validateRequired(data.items, 'items');

        // origin: 30 Haziran 2026 itibarıyla ZORUNLU (13.05.2026 changelog)
        const missingOrigin = data.items.findIndex((item) => !item.origin);
        if (missingOrigin !== -1) {
            throw new Error(
                `items[${missingOrigin}].origin eksik: "origin" (menşei) alanı 30 Haziran 2026 ` +
                `itibarıyla zorunludur (13.05.2026 changelog). Geçerli değerleri ` +
                `client.getOrigins() servisi ile alabilirsiniz. ` +
                `NOT: attributes[] içinden menşei gönderimi deprecated'dır.`
            );
        }

        const endpoint = buildCreateProductV2Endpoint(this.config.supplierId);
        return this.post<BatchRequestResponse>(endpoint, data);
    }

    /**
     * v2 Ürün Temel Bilgilerini Getir (Barkod ile)
     *
     * Belirtilen barkod için onay durumu, contentId ve listingId bilgilerini döner.
     *
     * @param barcode Ürün barkodu
     * @returns Ürün temel bilgileri
     *
     * @example
     * ```typescript
     * const info = await client.getProductBasicInfoV2('1234567890');
     * if (info.data?.approved) {
     *     console.log('Content ID:', info.data.contentId);
     * }
     * ```
     */
    async getProductBasicInfoV2(barcode: string): Promise<ApiResponse<ProductBasicInfoV2>> {
        validateRequired(barcode, 'barcode');
        const endpoint = buildProductBasicInfoV2Endpoint(this.config.supplierId, barcode);
        return this.get<ProductBasicInfoV2>(endpoint);
    }

    /**
     * v2 Onaysız Ürünleri Listele
     *
     * Henüz onay almamış veya reddedilmiş ürünleri filtreler.
     * 10.000+ kayıt için nextPageToken ile sayfalama destekler.
     *
     * @param filters Filtreleme parametreleri
     * @returns Sayfalanmış onaysız ürün listesi
     *
     * @example
     * ```typescript
     * const rejected = await client.getUnapprovedProductsV2({
     *     status: 'rejected',
     *     size: 50
     * });
     * rejected.data?.content.forEach(p => {
     *     console.log(p.barcode, p.rejectReasonDetails);
     * });
     * ```
     */
    async getUnapprovedProductsV2(
        filters: UnapprovedProductFiltersV2 = {}
    ): Promise<ApiResponse<PaginatedResponseV2<UnapprovedProductV2>>> {
        const params: Record<string, any> = {};

        if (filters.barcode) params.barcode = filters.barcode;
        if (filters.startDate) params.startDate = filters.startDate;
        if (filters.endDate) params.endDate = filters.endDate;
        if (filters.page !== undefined) params.page = filters.page;
        if (filters.dateQueryType) params.dateQueryType = filters.dateQueryType;
        if (filters.size !== undefined) params.size = Math.min(filters.size, 1000);
        if (filters.supplierId) params.supplierId = filters.supplierId;
        if (filters.stockCode) params.stockCode = filters.stockCode;
        if (filters.productMainId) params.productMainId = filters.productMainId;
        if (filters.brandIds) params.brandIds = filters.brandIds.join(',');
        if (filters.origin) params.origin = filters.origin;
        if (filters.status) params.status = filters.status;
        if (filters.nextPageToken) params.nextPageToken = filters.nextPageToken;

        const endpoint = buildUnapprovedProductsV2Endpoint(this.config.supplierId) + buildQueryString(params);
        return this.get<PaginatedResponseV2<UnapprovedProductV2>>(endpoint);
    }

    /**
     * v2 Onaylı Ürünleri Listele (Content-Based)
     *
     * Onaylanmış ürünleri content bazlı yapıda getirir.
     * Her content altında varyantlar yer alır.
     * 10.000+ kayıt için nextPageToken ile sayfalama destekler.
     *
     * @param filters Filtreleme parametreleri
     * @returns Sayfalanmış onaylı ürün listesi (content-based)
     *
     * @example
     * ```typescript
     * const products = await client.getApprovedProductsV2({
     *     status: 'onSale',
     *     size: 50
     * });
     * products.data?.content.forEach(content => {
     *     console.log('Content ID:', content.contentId, 'Title:', content.title);
     *     content.variants?.forEach(v => {
     *         console.log('  Varyant:', v.barcode, 'Fiyat:', v.price?.salePrice);
     *     });
     * });
     * ```
     */
    async getApprovedProductsV2(
        filters: ApprovedProductFiltersV2 = {}
    ): Promise<ApiResponse<PaginatedResponseV2<ApprovedProductV2>>> {
        const params: Record<string, any> = {};

        if (filters.barcode) params.barcode = filters.barcode;
        if (filters.startDate) params.startDate = filters.startDate;
        if (filters.endDate) params.endDate = filters.endDate;
        if (filters.page !== undefined) params.page = filters.page;
        if (filters.dateQueryType) params.dateQueryType = filters.dateQueryType;
        if (filters.size !== undefined) params.size = Math.min(filters.size, 100);
        if (filters.supplierId) params.supplierId = filters.supplierId;
        if (filters.stockCode) params.stockCode = filters.stockCode;
        if (filters.productMainId) params.productMainId = filters.productMainId;
        if (filters.brandIds) params.brandIds = filters.brandIds.join(',');
        if (filters.origin) params.origin = filters.origin;
        if (filters.status) params.status = filters.status;
        if (filters.contentId) params.contentId = filters.contentId;
        if (filters.nextPageToken) params.nextPageToken = filters.nextPageToken;

        const endpoint = buildApprovedProductsV2Endpoint(this.config.supplierId) + buildQueryString(params);
        return this.get<PaginatedResponseV2<ApprovedProductV2>>(endpoint);
    }

    /**
     * v2 Onaysız Ürün Güncelle
     *
     * Henüz onay almamış ürünlerin tüm bilgilerini günceller.
     *
     * @param data Güncelleme isteği (max 1.000 ürün)
     * @returns batchRequestId içeren yanıt
     *
     * @example
     * ```typescript
     * const result = await client.updateUnapprovedProductV2({
     *     items: [{
     *         barcode: '1234567890',
     *         title: 'Güncellenmiş Başlık',
     *         images: [{ url: 'https://example.com/new-img.jpg' }]
     *     }]
     * });
     * ```
     */
    async updateUnapprovedProductV2(
        data: UpdateUnapprovedProductV2Request
    ): Promise<ApiResponse<BatchRequestResponse>> {
        validateRequired(data.items, 'items');
        const endpoint = buildUpdateUnapprovedProductV2Endpoint(this.config.supplierId);
        return this.post<BatchRequestResponse>(endpoint, data);
    }

    /**
     * v2 Onaylı Ürün Content Güncelle
     *
     * Onaylanmış ürünlerin content bilgilerini günceller (başlık, açıklama, görseller, özellikler).
     * NOT: barcode, productMainId, brandId, categoryId ve slicer/varianter özellikler güncellenemez.
     * NOT: Özellik güncellerken TÜM özellik/değer çiftleri gönderilmelidir.
     *
     * @param data Güncelleme isteği (max 1.000 content)
     * @returns batchRequestId içeren yanıt
     *
     * @example
     * ```typescript
     * const result = await client.updateApprovedContentV2({
     *     items: [{
     *         contentId: 9510902,
     *         title: 'Yeni Başlık',
     *         description: '<p>Yeni açıklama</p>'
     *     }]
     * });
     * ```
     */
    async updateApprovedContentV2(
        data: UpdateApprovedContentV2Request
    ): Promise<ApiResponse<BatchRequestResponse>> {
        validateRequired(data.items, 'items');
        const endpoint = buildUpdateApprovedContentV2Endpoint(this.config.supplierId);
        return this.post<BatchRequestResponse>(endpoint, data);
    }

    /**
     * v2 Onaylı Ürün Varyant Güncelle
     *
     * Onaylanmış ürünlerin varyant bazlı bilgilerini günceller
     * (stokCode, vatRate, dimensionalWeight, lotNumber, adresler vb.).
     *
     * @param data Güncelleme isteği (max 1.000 varyant)
     * @returns batchRequestId içeren yanıt
     *
     * @example
     * ```typescript
     * const result = await client.updateApprovedVariantV2({
     *     items: [{
     *         barcode: '1234567890',
     *         stockCode: 'YENİ-STK-001',
     *         vatRate: 20
     *     }]
     * });
     * ```
     */
    async updateApprovedVariantV2(
        data: UpdateApprovedVariantV2Request
    ): Promise<ApiResponse<BatchRequestResponse>> {
        validateRequired(data.items, 'items');
        const endpoint = buildUpdateApprovedVariantV2Endpoint(this.config.supplierId);
        return this.post<BatchRequestResponse>(endpoint, data);
    }

    /**
     * v2 Teslimat Bilgisi Güncelle
     *
     * Ürünlerin teslimat seçeneklerini günceller (teslimat süresi, hızlı teslimat tipi).
     *
     * DÜZELTME (v3.0.0): Resmi endpoint "delivery-info-bulk-update" olarak düzeltildi
     * ve resmi API alan adı `deliveryOptions` (çoğul) kullanılır. Geriye uyumluluk için
     * `deliveryOption` (tekil) da kabul edilir ve otomatik dönüştürülür.
     *
     * @param data Güncelleme isteği (max 1.000 ürün)
     * @returns batchRequestId içeren yanıt
     *
     * @example
     * ```typescript
     * const result = await client.updateDeliveryOptionV2({
     *     items: [{
     *         barcode: '1234567890',
     *         deliveryOptions: {
     *             deliveryDuration: 1,
     *             fastDeliveryType: 'SAME_DAY_SHIPPING'
     *         }
     *     }]
     * });
     * ```
     */
    async updateDeliveryOptionV2(
        data: UpdateDeliveryOptionV2Request
    ): Promise<ApiResponse<BatchRequestResponse>> {
        validateRequired(data.items, 'items');

        // Resmi API alanı `deliveryOptions` (çoğul); eski `deliveryOption` alanını dönüştür
        const items = data.items.map((item, index) => {
            const deliveryOptions = item.deliveryOptions ?? item.deliveryOption;
            if (!deliveryOptions) {
                throw new Error(`items[${index}].deliveryOptions eksik (teslimat bilgisi zorunludur)`);
            }
            return { barcode: item.barcode, deliveryOptions };
        });

        const endpoint = buildUpdateDeliveryOptionV2Endpoint(this.config.supplierId);
        return this.post<BatchRequestResponse>(endpoint, { items });
    }

    // ============================================
    // KATEGORİ İŞLEMLERİ v2
    // ============================================

    /**
     * v2 Kategori Özellik Listesi
     *
     * Belirtilen kategorinin özelliklerini getirir.
     * Yanıtta varianter, slicer, allowCustom, allowMultipleAttributeValues gibi
     * content-based yapıya özel alanlar yer alır.
     *
     * @param categoryId Kategori ID'si
     * @returns Kategori özellik listesi
     *
     * @example
     * ```typescript
     * const attrs = await client.getCategoryAttributesV2(411);
     * attrs.data?.categoryAttributes.forEach(attr => {
     *     console.log(attr.attribute.name, 'Zorunlu:', attr.required, 'Varyant:', attr.varianter);
     * });
     * ```
     */
    async getCategoryAttributesV2(
        categoryId: number
    ): Promise<ApiResponse<CategoryAttributeListV2Response>> {
        validateRequired(categoryId, 'categoryId');
        const endpoint = buildCategoryAttributesV2Endpoint(categoryId);
        return this.get<CategoryAttributeListV2Response>(endpoint);
    }

    /**
     * v2 Kategori Özellik Değerleri Listesi
     *
     * Belirtilen kategori ve özellik için geçerli değerleri sayfalanmış olarak getirir.
     *
     * @param categoryId Kategori ID'si
     * @param attributeId Özellik ID'si
     * @param filters Filtreleme parametreleri (sayfalama, değer adı/ID filtresi)
     * @returns Sayfalanmış özellik değerleri listesi
     *
     * @example
     * ```typescript
     * const values = await client.getCategoryAttributeValuesV2(411, 338, { size: 100 });
     * values.data?.content.forEach(v => {
     *     console.log(v.attributeValueId, v.attributeValue);
     * });
     * ```
     */
    async getCategoryAttributeValuesV2(
        categoryId: number,
        attributeId: number,
        filters: CategoryAttributeValuesFiltersV2 = {}
    ): Promise<ApiResponse<PaginatedResponseV2<CategoryAttributeValueV2>>> {
        validateRequired(categoryId, 'categoryId');
        validateRequired(attributeId, 'attributeId');

        const params: Record<string, any> = {};
        if (filters.size !== undefined) params.size = Math.min(filters.size, 1000);
        if (filters.page !== undefined) params.page = filters.page;
        if (filters.attributeValueId) params.attributeValueId = filters.attributeValueId;
        if (filters.attributeValueName) params.attributeValueName = filters.attributeValueName;

        const endpoint = buildCategoryAttributeValuesV2Endpoint(categoryId, attributeId) + buildQueryString(params);
        return this.get<PaginatedResponseV2<CategoryAttributeValueV2>>(endpoint);
    }

    // ============================================
    // MENŞEİ (ORIGIN) İŞLEMLERİ (YENİ - 13.05.2026)
    // ============================================

    /**
     * Geçerli Menşei (Origin) Değerlerini Getir
     *
     * Ürün payload'larındaki `origin` alanı için geçerli değerlerin listesini döner.
     * origin alanı 30 Haziran 2026 itibarıyla zorunludur.
     *
     * @example
     * ```typescript
     * const origins = await client.getOrigins();
     * origins.data?.items.forEach(o => console.log(o.name)); // "Türkiye", "Çin", ...
     * ```
     *
     * @see https://developers.trendyol.com/docs/ürün-menşei-değerleri
     */
    async getOrigins(): Promise<ApiResponse<OriginListResponse>> {
        const endpoint = buildOriginsEndpoint(this.config.supplierId);
        return this.get<OriginListResponse>(endpoint);
    }

    // ============================================
    // ÜRÜN VİDEO İŞLEMLERİ (YENİ - 08.04.2026)
    // @see https://developers.trendyol.com/docs/seller-integration-video-api
    // ============================================

    /**
     * Ürün Videosu Yükle (YENİ - 08.04.2026)
     *
     * Ürünlere video içeriği ekler. İşlem asenkrondur: dönen `videoId` ile
     * {@link getProductVideos} üzerinden işleme/onay durumu takip edilir.
     * Video, isApproved=true olana kadar son kullanıcıya gösterilmez.
     *
     * Gereksinimler: .mp4/.mov, max 500 MB, 8-120 saniye.
     * Servis limiti: 200 istek/dakika.
     *
     * @example
     * ```typescript
     * const result = await client.createProductVideo({
     *     title: 'Ürün Tanıtım Videosu',
     *     description: 'Yeni sezon ürün tanıtımı',
     *     videoUrl: 'https://cdn.example.com/video.mp4',
     *     productContentIds: ['123456'],
     *     videoContentType: 'PRODUCT_PROMOTION',
     * });
     * console.log('Video ID:', result.data?.videoId);
     * ```
     */
    async createProductVideo(
        data: CreateProductVideoRequest
    ): Promise<ApiResponse<CreateProductVideoResponse>> {
        validateRequired(data.title, 'title');
        validateRequired(data.videoUrl, 'videoUrl');
        validateRequired(data.productContentIds, 'productContentIds');

        if (data.title.length < 3 || data.title.length > 50) {
            throw new Error('title 3-50 karakter arasında olmalıdır (seller.integration.title.length)');
        }
        if (data.description !== undefined && data.description.length > 500) {
            throw new Error('description en fazla 500 karakter olabilir (seller.integration.description.length)');
        }
        if (!/^https?:\/\//.test(data.videoUrl)) {
            throw new Error('videoUrl http:// veya https:// ile başlamalıdır (seller.integration.video.url.invalid)');
        }
        if (data.productContentIds.length === 0) {
            throw new Error('productContentIds boş olamaz (seller.integration.product.content.ids.required)');
        }
        if (data.productContentIds.length > 100) {
            throw new Error('productContentIds en fazla 100 adet olabilir (seller.integration.product.content.ids.max)');
        }

        const endpoint = buildVideosEndpoint(this.config.supplierId);
        return this.post<CreateProductVideoResponse>(endpoint, data);
    }

    /**
     * Ürün Videolarını Listele / Onay Durumu Takibi (YENİ - 08.04.2026)
     *
     * Yüklenen videoların işleme (IN_PROGRESS/SUCCESS/FAILED) ve onay
     * (isApproved) durumunu döner. Servis limiti: 1.000 istek/dakika.
     *
     * @example
     * ```typescript
     * // Belirli bir videonun durumunu takip et
     * const videos = await client.getProductVideos({ id: '627b8a1b-...' });
     * const video = videos.data?.data[0];
     * if (video?.status === 'FAILED') console.error('Hata:', video.errorCode);
     * if (video?.isApproved) console.log('Video yayında!');
     * ```
     */
    async getProductVideos(
        filters: ProductVideoFilters = {}
    ): Promise<ApiResponse<ProductVideoListResponse>> {
        const params: Record<string, any> = {};
        if (filters.id) params.id = filters.id;
        if (filters.sellerIntegrationStatus) params.sellerIntegrationStatus = filters.sellerIntegrationStatus;
        if (filters.page !== undefined) params.page = filters.page;
        if (filters.size !== undefined) params.size = filters.size;

        const endpoint = buildVideosEndpoint(this.config.supplierId) + buildQueryString(params);
        return this.get<ProductVideoListResponse>(endpoint);
    }

    // ============================================
    // YURT DIŞI ARACILIĞI / 4P (YENİ - 20.04.2026, Romanya)
    // is4P=true siparişler için AB Ürün Etiketi & Kargo Etiketi
    // ============================================

    /**
     * AB Ürün Etiketi ile birlikte Ortak (Kargo) Etiket Al (YENİ - 20.04.2026)
     *
     * Trendyol Yurt Dışı Aracılığı Modeli (is4P=true) siparişlerinin gönderiminde
     * zorunlu olan AB ürün etiketini (ve uygunsa kargo etiketini) döner:
     * - TY Pays + TEX/Aras kargo: AB ürün etiketi + kargo etiketi birlikte döner.
     * - Seller Pays veya diğer kargolar: yalnızca AB ürün etiketi döner.
     * - Kargo etiketleri yalnızca ZPL formatındadır.
     * - Muaf ürünlerde `message` alanında bilgilendirme döner
     *   ("Bu ürün için AB ürün etiketi gerekmemektedir").
     *
     * ⚠️ is4P siparişlerde fatura adresi ve iadelerde müşteri ad/soyad alanları
     * "DSM Grup Danışmanlık" bilgileriyle dönebilir.
     *
     * @param cargoTrackingNumber Kargo takip numarası
     * @param productLabelType Ürün etiketi formatı: 'PDF' | 'ZPL' (zorunlu)
     *
     * @example
     * ```typescript
     * const orders = await client.getRecentOrders(7);
     * for (const order of orders.data ?? []) {
     *     if (order.is4P && order.cargoTrackingNumber) {
     *         const labels = await client.getCommonLabelsWithProductLabels(
     *             order.cargoTrackingNumber, 'PDF'
     *         );
     *         labels.data?.forEach(l => console.log(l.labelType, l.format, l.message));
     *     }
     * }
     * ```
     *
     * @see https://developers.trendyol.com/docs/ab-ürün-etiketi-ile-birlikte-ortak-etiket-barkodun-alınması
     */
    async getCommonLabelsWithProductLabels(
        cargoTrackingNumber: string,
        productLabelType: ProductLabelFormat
    ): Promise<ApiResponse<CommonLabelWithProductLabel[]>> {
        validateRequired(cargoTrackingNumber, 'cargoTrackingNumber');
        validateRequired(productLabelType, 'productLabelType');

        const endpoint =
            buildCommonLabelsWithProductLabelsEndpoint(this.config.supplierId, cargoTrackingNumber) +
            buildQueryString({ productLabelType });
        return this.get<CommonLabelWithProductLabel[]>(endpoint);
    }

    // ============================================
    // YARDIMCI METODLAR
    // ============================================

    getSupplierId(): string {
        return this.config.supplierId;
    }

    getEnvironment(): string {
        return this.config.environment;
    }

    getBaseUrl(): string {
        return this.baseUrl;
    }
}
