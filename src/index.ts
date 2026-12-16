/**
 * Trendyol Satıcı API
 * Trendyol Marketplace satıcıları için TypeScript API client
 *
 * @author Hamza ÇİFTÇİ <hamzaciftci80@gmail.com>
 * @license MIT
 * @see https://github.com/hamzaciftci/trendyol-satici-api
 *
 * @example
 * ```typescript
 * import { TrendyolClient } from 'trendyol-satici-api';
 *
 * const client = new TrendyolClient({
 *     supplierId: 'TEDARIKCI_ID',
 *     apiKey: 'API_ANAHTARI',
 *     apiSecret: 'API_GIZLI_ANAHTARI',
 *     environment: 'sandbox'
 * });
 *
 * // Ürünleri çek
 * const urunler = await client.getApprovedProductsV2({ size: 10 });
 *
 * // Siparişleri çek
 * const siparisler = await client.getRecentOrders(7);
 *
 * // Müşteri sorularını çek
 * const sorular = await client.getUnansweredQuestions();
 * ```
 */

export { TrendyolClient } from './client';
export * from './types';
export * from './endpoints';
export * from './utils';
export { HttpClient, normalizeTrendyolError } from './http';
export type { HttpMethod, HttpRequestOptions, HttpClientOptions } from './http';
export { RateLimiter, TRENDYOL_RATE_LIMITS, sleep } from './rate-limit';
export { SDK_VERSION, SDK_USER_AGENT } from './version';
export type { MarketplaceApi, OperationName, RequestOf, ResponseOf } from './api';
export { operations } from './generated';
export type { Contracts, UploadFile } from './generated';
export { PRODUCT_ORIGINS, normalizeProductOrigin, SGR_CATEGORY_IDS, calculateSgrPrice } from './products';
