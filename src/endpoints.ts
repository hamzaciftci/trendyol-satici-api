/**
 * Trendyol API Endpoints
 * 
 * @author Hamza ÇİFTÇİ <hamzaciftci80@gmail.com>
 * @license MIT
 * @see https://github.com/hamzaciftci/trendyol-api-client
 */

// ============================================
// BASE URLS
// ============================================

export const BASE_URLS = {
    PRODUCTION: 'https://apigw.trendyol.com',
    SANDBOX: 'https://stageapigw.trendyol.com',
} as const;

// ============================================
// PRODUCT ENDPOINTS
// ============================================

export const PRODUCT_ENDPOINTS = {
    BRANDS: '/integration/product/brands',
    BRANDS_BY_NAME: '/integration/product/brands/by-name',
    CATEGORIES: '/integration/product/product-categories',
    CATEGORY_ATTRIBUTES: '/integration/product/product-categories/{categoryId}/attributes',
    PRODUCTS: '/integration/product/sellers/{supplierId}/products',
    PRODUCT_BY_ID: '/integration/product/sellers/{supplierId}/products/{productId}',
    WARRANTY_DOCUMENTS: '/integration/sellers/{sellerId}/warranty-documents',
    PRICE_AND_INVENTORY: '/integration/inventory/sellers/{sellerId}/products/price-and-inventory',
    BATCH_REQUESTS: '/integration/product/sellers/{supplierId}/products/batch-requests/{batchRequestId}',
} as const;

// ============================================
// ORDER ENDPOINTS
// ============================================

export const ORDER_ENDPOINTS = {
    ORDERS: '/integration/order/sellers/{supplierId}/v2/orders',
    /**
     * Sipariş Paketleri Stream (YENİ - 02.06.2026)
     * Cursor tabanlı; 10.000 kayıt limiti olmadan son 3 aylık veri taranabilir.
     */
    ORDERS_STREAM: '/integration/order/sellers/{supplierId}/orders/stream',
    /** @deprecated V2 sorgularında orderNumber veya shipmentPackageIds kullanın. */
    ORDER_BY_ID: '/integration/order/sellers/{supplierId}/orders/{orderId}',
    SHIPMENT_PACKAGES: '/integration/order/sellers/{supplierId}/shipment-packages',
    UPDATE_TRACKING: '/integration/order/sellers/{supplierId}/shipment-packages/{shipmentPackageId}/tracking-details',
    BOX_INFO: '/integration/order/sellers/{supplierId}/shipment-packages/{shipmentPackageId}/box-info',
    UPDATE_STATUS: '/integration/order/sellers/{supplierId}/shipment-packages/{shipmentPackageId}',
    MANUAL_DELIVER_PACKAGE: '/integration/order/sellers/{supplierId}/shipment-packages/{shipmentPackageId}/manual-deliver',
    MANUAL_RETURN_PACKAGE: '/integration/order/sellers/{supplierId}/shipment-packages/{shipmentPackageId}/manual-return',
    MANUAL_DELIVER_TRACKING: '/integration/order/sellers/{supplierId}/manual-deliver/{cargoTrackingNumber}',
    MANUAL_RETURN_TRACKING: '/integration/order/sellers/{supplierId}/manual-return/{cargoTrackingNumber}',
    /**
     * Alternatif Teslimat ile Dijital Ürün Gönderimi (PUT)
     * Yalnızca businessUnit="Digital Goods" siparişlerde.
     * @see https://developers.trendyol.com/docs/alternatif-teslimat-i%CC%87le-g%C3%B6nderim
     */
    DIGITAL_DELIVER: '/integration/order/sellers/{supplierId}/shipment-packages/{shipmentPackageId}/alternative-delivery',
} as const;

// ============================================
// QUESTION ENDPOINTS
// ============================================

export const QUESTION_ENDPOINTS = {
    QUESTIONS: '/integration/qna/sellers/{supplierId}/questions/filter',
    ANSWER_QUESTION: '/integration/qna/sellers/{supplierId}/questions/{questionId}/answers',
    /**
     * Stage Ortamda Müşteri Sorusu Oluşturma (YENİ - 26.06.2026)
     * ⚠️ YALNIZCA stage (sandbox) ortamında çalışır.
     * @see https://developers.trendyol.com/docs/stage-ortamda-müşteri-sorusu-oluşturma
     */
    CREATE_STAGE_QUESTION: '/integration/qna/sellers/{supplierId}/questions',
} as const;

// ============================================
// VIDEO ENDPOINTS (YENİ - 08.04.2026)
// @see https://developers.trendyol.com/docs/seller-integration-video-api
// ============================================

export const VIDEO_ENDPOINTS = {
    /** Video yükleme (POST, 200 istek/dk) ve listeleme (GET, 1000 istek/dk) */
    VIDEOS: '/integration/video/sellers/{supplierId}/videos',
} as const;

// ============================================
// WEBHOOK ENDPOINTS
// ============================================

export const WEBHOOK_ENDPOINTS = {
    WEBHOOKS: '/integration/webhook/sellers/{supplierId}/webhooks',
    WEBHOOK_BY_ID: '/integration/webhook/sellers/{supplierId}/webhooks/{webhookId}',
} as const;

// ============================================
// CLAIMS (İADE) ENDPOINTS
// Güncelleme: 2 Şubat 2026 API değişiklikleri
// ============================================

export const CLAIMS_ENDPOINTS = {
    CLAIMS: '/integration/order/sellers/{supplierId}/claims',
    CLAIM_BY_ID: '/integration/order/sellers/{supplierId}/claims/{claimId}',
    CLAIM_ISSUE_REASONS: '/integration/order/claim-issue-reasons',
} as const;

// ============================================
// FINANCE ENDPOINTS (Cari Hesap Ekstresi)
// Güncelleme: 29 Ocak 2026 - transactionTypes ve paymentDate parametreleri eklendi
// ============================================

export const FINANCE_ENDPOINTS = {
    SETTLEMENTS: '/integration/finance/che/sellers/{sellerId}/settlements',
    OTHER_FINANCIALS: '/integration/finance/che/sellers/{sellerId}/otherfinancials',
} as const;

// ============================================
// PRODUCT V2 ENDPOINTS (Content-Based Model)
// 10 Şubat 2026 - Barkod bazlı yapıdan content bazlı yapıya geçiş
// Eski v1 servisleri 15 Ekim 2026 itibarıyla kullanım dışı
// ============================================

export const PRODUCT_V2_ENDPOINTS = {
    /** Ürün Yaratma v2 */
    CREATE: '/integration/product/sellers/{sellerId}/v2/products',
    /** Ürün Filtreleme - Temel Bilgiler v2 */
    FILTER_BASIC_INFO: '/integration/product/sellers/{sellerId}/product/{barcode}',
    /** Ürün Filtreleme - Onaysız Ürün v2 */
    FILTER_UNAPPROVED: '/integration/product/sellers/{sellerId}/products/unapproved',
    /** Ürün Filtreleme - Onaylı Ürün v2 */
    FILTER_INVENTORY_AND_PRICE: '/integration/product/sellers/{sellerId}/products/approved/inventory-and-price',
    FILTER_APPROVED: '/integration/product/sellers/{sellerId}/products/approved',
    /** Ürün Güncelleme - Onaysız Ürün v2 */
    UPDATE_UNAPPROVED: '/integration/product/sellers/{sellerId}/products/unapproved-bulk-update',
    /** Ürün Güncelleme - Onaylı Ürün Content Güncelleme v2 */
    UPDATE_APPROVED_CONTENT: '/integration/product/sellers/{sellerId}/products/content-bulk-update',
    /** Ürün Güncelleme - Onaylı Ürün Varyant Güncelleme v2 */
    UPDATE_APPROVED_VARIANT: '/integration/product/sellers/{sellerId}/products/variant-bulk-update',
    /**
     * Ürün Güncelleme - Teslimat Bilgisi Güncelleme v2
     * DÜZELTME (v3.0.0): Resmi endpoint "delivery-info-bulk-update"tir
     * (önceki sürümlerdeki "delivery-option-update" hatalıydı).
     */
    UPDATE_DELIVERY_OPTION: '/integration/product/sellers/{sellerId}/products/delivery-info-bulk-update',
} as const;

// ============================================
// ORIGIN (MENŞEİ) LOOKUP ENDPOINT (YENİ - 13.05.2026)
// @see https://developers.trendyol.com/reference/autoft-get-origins
// ============================================

export const ORIGIN_ENDPOINTS = {
    /** Geçerli menşei değerleri listesi */
    ORIGINS: '/integration/ecgw/v1/{sellerId}/lookup/origins',
} as const;

// ============================================
// CATEGORY V2 ENDPOINTS
// ============================================

export const CATEGORY_V2_ENDPOINTS = {
    /** Kategori Özellik Listesi v2 */
    ATTRIBUTES: '/integration/product/categories/{categoryId}/attributes',
    /** Kategori Özellik Değerleri Listesi v2 */
    ATTRIBUTE_VALUES: '/integration/product/categories/{categoryId}/attributes/{attributeId}/values',
} as const;

// ============================================
// SELLER ENDPOINTS
// ============================================

export const SELLER_ENDPOINTS = {
    COMMON_LABEL: '/integration/sellers/{supplierId}/common-label/{cargoTrackingNumber}',
    /**
     * AB Ürün Etiketi ile birlikte Ortak Etiket (YENİ - 20.04.2026)
     * Trendyol Yurt Dışı Aracılığı (is4P=true) siparişleri için.
     * productLabelType=PDF|ZPL query parametresi zorunludur.
     */
    COMMON_LABELS_WITH_PRODUCT_LABELS: '/integration/sellers/{supplierId}/common-labels/{cargoTrackingNumber}/with-product-labels',
    ADDRESSES: '/integration/sellers/{supplierId}/addresses',
} as const;

// ============================================
// ENDPOINT BUILDERS
// ============================================

export function buildEndpoint(endpoint: string, params: Record<string, string | number>): string {
    let result = endpoint;
    for (const [key, value] of Object.entries(params)) {
        if (value === '.' || value === '..') throw new Error('Geçersiz yol parametresi');
        result = result.replace(`{${key}}`, encodeURIComponent(String(value)));
    }
    return result;
}

export function buildProductsEndpoint(supplierId: string): string {
    return buildEndpoint(PRODUCT_ENDPOINTS.PRODUCTS, { supplierId });
}

export function buildOrdersEndpoint(supplierId: string): string {
    return buildEndpoint(ORDER_ENDPOINTS.ORDERS, { supplierId });
}

/** Sipariş Paketleri Stream endpoint'i (02.06.2026) */
export function buildOrdersStreamEndpoint(supplierId: string): string {
    return buildEndpoint(ORDER_ENDPOINTS.ORDERS_STREAM, { supplierId });
}

export function buildDigitalDeliverEndpoint(supplierId: string, shipmentPackageId: number): string {
    return buildEndpoint(ORDER_ENDPOINTS.DIGITAL_DELIVER, { supplierId, shipmentPackageId });
}

export function buildQuestionsEndpoint(supplierId: string): string {
    return buildEndpoint(QUESTION_ENDPOINTS.QUESTIONS, { supplierId });
}

export function buildQuestionAnswerEndpoint(supplierId: string, questionId: string): string {
    return buildEndpoint(QUESTION_ENDPOINTS.ANSWER_QUESTION, { supplierId, questionId });
}

/** Stage ortamda müşteri sorusu oluşturma endpoint'i (26.06.2026) */
export function buildCreateStageQuestionEndpoint(supplierId: string): string {
    return buildEndpoint(QUESTION_ENDPOINTS.CREATE_STAGE_QUESTION, { supplierId });
}

/** Video yükleme/listeleme endpoint'i (08.04.2026) */
export function buildVideosEndpoint(supplierId: string): string {
    return buildEndpoint(VIDEO_ENDPOINTS.VIDEOS, { supplierId });
}

/** Menşei lookup endpoint'i (13.05.2026) */
export function buildOriginsEndpoint(sellerId: string): string {
    return buildEndpoint(ORIGIN_ENDPOINTS.ORIGINS, { sellerId });
}

/** AB Ürün Etiketi + Ortak Etiket endpoint'i (20.04.2026, is4P siparişleri) */
export function buildCommonLabelsWithProductLabelsEndpoint(
    supplierId: string,
    cargoTrackingNumber: string | number,
): string {
    return buildEndpoint(SELLER_ENDPOINTS.COMMON_LABELS_WITH_PRODUCT_LABELS, {
        supplierId,
        cargoTrackingNumber,
    });
}

export function buildWebhooksEndpoint(supplierId: string): string {
    return buildEndpoint(WEBHOOK_ENDPOINTS.WEBHOOKS, { supplierId });
}

export function buildCategoryAttributesEndpoint(categoryId: number): string {
    return buildEndpoint(PRODUCT_ENDPOINTS.CATEGORY_ATTRIBUTES, { categoryId });
}

export function buildClaimsEndpoint(supplierId: string): string {
    return buildEndpoint(CLAIMS_ENDPOINTS.CLAIMS, { supplierId });
}

export function buildClaimIssueReasonsEndpoint(supplierId: string): string {
    return buildEndpoint(CLAIMS_ENDPOINTS.CLAIM_ISSUE_REASONS, { supplierId });
}

export function buildSettlementsEndpoint(sellerId: string): string {
    return buildEndpoint(FINANCE_ENDPOINTS.SETTLEMENTS, { sellerId });
}

export function buildOtherFinancialsEndpoint(sellerId: string): string {
    return buildEndpoint(FINANCE_ENDPOINTS.OTHER_FINANCIALS, { sellerId });
}

// ============================================
// V2 ENDPOINT BUILDERS
// ============================================

export function buildCreateProductV2Endpoint(sellerId: string): string {
    return buildEndpoint(PRODUCT_V2_ENDPOINTS.CREATE, { sellerId });
}

export function buildProductBasicInfoV2Endpoint(sellerId: string, barcode: string): string {
    return buildEndpoint(PRODUCT_V2_ENDPOINTS.FILTER_BASIC_INFO, { sellerId, barcode: encodeURIComponent(barcode) });
}

export function buildUnapprovedProductsV2Endpoint(sellerId: string): string {
    return buildEndpoint(PRODUCT_V2_ENDPOINTS.FILTER_UNAPPROVED, { sellerId });
}

export function buildInventoryAndPriceEndpoint(sellerId: string): string {
    return buildEndpoint(PRODUCT_V2_ENDPOINTS.FILTER_INVENTORY_AND_PRICE, { sellerId });
}

export function buildPriceAndInventoryEndpoint(sellerId: string): string {
    return buildEndpoint(PRODUCT_ENDPOINTS.PRICE_AND_INVENTORY, { sellerId });
}

export function buildBatchRequestResultEndpoint(supplierId: string, batchRequestId: string): string {
    return buildEndpoint(PRODUCT_ENDPOINTS.BATCH_REQUESTS, { supplierId, batchRequestId: encodeURIComponent(batchRequestId) });
}

export function buildWarrantyDocumentEndpoint(sellerId: string): string {
    return buildEndpoint(PRODUCT_ENDPOINTS.WARRANTY_DOCUMENTS, { sellerId });
}

export function buildApprovedProductsV2Endpoint(sellerId: string): string {
    return buildEndpoint(PRODUCT_V2_ENDPOINTS.FILTER_APPROVED, { sellerId });
}

export function buildUpdateUnapprovedProductV2Endpoint(sellerId: string): string {
    return buildEndpoint(PRODUCT_V2_ENDPOINTS.UPDATE_UNAPPROVED, { sellerId });
}

export function buildUpdateApprovedContentV2Endpoint(sellerId: string): string {
    return buildEndpoint(PRODUCT_V2_ENDPOINTS.UPDATE_APPROVED_CONTENT, { sellerId });
}

export function buildUpdateApprovedVariantV2Endpoint(sellerId: string): string {
    return buildEndpoint(PRODUCT_V2_ENDPOINTS.UPDATE_APPROVED_VARIANT, { sellerId });
}

export function buildUpdateDeliveryOptionV2Endpoint(sellerId: string): string {
    return buildEndpoint(PRODUCT_V2_ENDPOINTS.UPDATE_DELIVERY_OPTION, { sellerId });
}

export function buildCategoryAttributesV2Endpoint(categoryId: number): string {
    return buildEndpoint(CATEGORY_V2_ENDPOINTS.ATTRIBUTES, { categoryId });
}

export function buildCategoryAttributeValuesV2Endpoint(categoryId: number, attributeId: number): string {
    return buildEndpoint(CATEGORY_V2_ENDPOINTS.ATTRIBUTE_VALUES, { categoryId, attributeId });
}
