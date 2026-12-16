# Trendyol Seller API

[Türkçe](README.md) · [Service coverage](docs/coverage.md) · [Changelog audit](docs/changelog-audit.md) · [Release notes](CHANGELOG.md)

A TypeScript SDK for Trendyol Marketplace on Node.js 18+, with no external runtime dependencies. `TrendyolClient` provides high-level methods for common workflows. `client.api` exposes 162 typed operations generated from the Türkiye, International Marketplace and AutoFT OpenAPI references.

> **v4.0.0** · [Migrating from v3](CHANGELOG.md#400---2026-12-16). Review the new origin, AutoFT, retry and order query rules before upgrading. Confirm your seller permissions and workflows in the sandbox.

## Install

Install the prebuilt package from [GitHub Releases](https://github.com/hamzaciftci/trendyol-satici-api/releases/tag/v4.0.0) with Node.js 18 or later.

```bash
npm install https://github.com/hamzaciftci/trendyol-satici-api/releases/download/v4.0.0/trendyol-satici-api-4.0.0.tgz
```

Supply credentials for the target environment via environment variables. Your application must load any `.env` file. Keep secrets out of source control and logs.

```typescript
import { TrendyolClient, PRODUCT_ORIGINS, calculateSgrPrice } from 'trendyol-satici-api';

const config = {
    supplierId: process.env.TRENDYOL_SUPPLIER_ID!,
    apiKey: process.env.TRENDYOL_API_KEY!,
    apiSecret: process.env.TRENDYOL_API_SECRET!,
    environment: 'sandbox' as const,
    integratorName: 'SelfIntegration',
    timeout: 30_000,
    rateLimiting: true,
    retry: { maxRetries: 2, initialDelayMs: 500, maxDelayMs: 10_000 },
};
const client = new TrendyolClient(config);
```

- `sandbox` targets `stageapigw.trendyol.com`. Omitting `environment` selects `production` at `apigw.trendyol.com`. Credentials and identifiers may differ between environments.
- The client sends Basic Auth and a `User-Agent` of `{supplierId} - {integratorName}`. The integrator name accepts 1–30 alphanumeric characters and defaults to `SelfIntegration`.
- `rateLimiting: true` enables per-client service limits. Set `listingLimit` to your seller tier. The lowest tier is used by default. Separate processes do not share counters.
- By default only GET requests retry on 429, 500, 502, 503 and 504. A `Retry-After` delay above `maxDelayMs` stops retries. Set `retry: false` to disable them. Only enable `retry.retryWrites` if you handle duplicate writes.
- Check `success` and `statusCode` before reading `data`. Failures may carry `error` and `errors`. Local validation and stream failures can throw.

## Products and inventory

Run each snippet in an async function with the client above. Use your own sandbox identifiers for writes.

```typescript
console.log(PRODUCT_ORIGINS.TR);
const products = await client.getApprovedProductsV2({ status: 'onSale', size: 50 });
if (!products.success) throw new Error(products.error);
for (const content of products.data?.content ?? []) {
    for (const variant of content.variants ?? []) {
        console.log(content.contentId, variant.barcode, variant.stock?.quantity, variant.channels);
    }
}
const inventory = await client.getApprovedProductsInventoryAndPrice({ barcodes: ['SKU-42'] });
```

- Use [V2 product methods](examples/v2/migration-v1-to-v2.ts). The V1 guide gives 15 October 2026 as the retirement date. Update content by `contentId` and variants by barcode. Sending `null` can clear an existing field. Include all attributes when editing attributes.
- From 16 December 2026 the Türkiye marketplace requires a two-letter `origin` for creation, unapproved updates and approved variant updates. Use `PRODUCT_ORIGINS` for the marketplace code list. `getOrigins()` is the AutoFT lookup.
- `deliveryDuration` is `0` for same-day shipping and `1` for next-day shipping. Legacy `1 + SAME_DAY_SHIPPING` becomes `0`. Delivery updates use `deliveryOptions`. Use `channels` only on approved variants. Türkiye supports `CORE` and `LUXE` subject to eligibility. An empty list is invalid.
- Query up to 50 barcodes. Approved and unapproved lists return up to 100 and 1,000 items per page respectively. Use `nextPageToken` beyond the 10,000-record window.

```typescript
const result = await client.updatePriceAndInventory({
    items: [{ barcode: 'SKU-42', quantity: 0 }],
});
if (result.success && result.data) {
    const batch = await client.getBatchRequestResult(result.data.batchRequestId);
    if (batch.success) console.log(batch.data?.items.map(item => item.status));
}
```

Send only changed stock or prices, up to 1,000 items and 20,000 units per barcode. Avoid repeating the same request within 15 minutes. Batch results are available for four hours. Inventory updates may only expose per-item `status` and `failureReasons`.

## Orders and delivery

`getShipmentPackages` returns a paginated response. `getOrders` returns its content array. Regular queries cover the last 30 days, with 14 days per request, 200 packages per page and a 10,000-record window. Timestamps are in milliseconds. Trendyol documents `orderDate` as GMT+3 and `createdDate` as GMT. Raw timestamps are preserved.

```typescript
const end = Date.now();
for await (const pkg of client.streamShipmentPackages({
    lastModifiedStartDate: end - 60 * 86_400_000,
    lastModifiedEndDate: end,
    packageItemStatuses: ['Delivered', 'Shipped'],
})) {
    console.log(pkg.shipmentPackageId, pkg.paymentMethod, pkg.channelId);
}
```

The iterator splits explicit ranges within the last three calendar months into 14-day windows. Without dates the service defaults to two weeks. Requests start at least five seconds apart by default. The iterator rejects missing or repeated continuation cursors. For manual paging use `getShipmentPackagesStream` with `hasMore` and `nextCursor`.

- [Digital Goods](examples/digital-goods-teslimat.ts) — `sendDigitalDelivery` can trigger SMS and email. Check `isDigitalGoodsOrder` and provide a contact phone in `trackingInfo` plus a 6–120 character `digitalCode`. The client sends `isPhoneNumber: true` and `params.digitalCode` to `PUT .../alternative-delivery` per the delivery guide. OpenAPI lists `alternative-delivery-digital`. Confirm in stage before live use.
- [4P labels](examples/yurtdisi-araciligi-is4p.ts) — use `getCommonLabelsWithProductLabels` for product and cargo labels. `getInternationalCommonLabel` fetches international cargo labels. `updateBoxInfo` requires width, length and height in centimetres for CEE stores.
- [Video uploads](examples/video-yukleme.ts) use a URL. Check `getProductVideos` for `isApproved` before expecting a video to be visible.

## Finance, files and international stores

```typescript
const fees = await client.getOtherFinancials({
    transactionType: 'DeductionInvoices', transactionSubType: 'PlatformServiceFee',
    paymentDate: '2026-12-01', size: 500,
});
const payments = await client.api.getPaymentOrders({ page: 0, size: 10 });
const roClient = new TrendyolClient({
    ...config, storeFrontCode: 'RO', acceptLanguage: 'ro', listingLimit: 100000,
});
const brands = await roClient.api.internationalGetBrands({ page: 0, size: 100 });
console.log(calculateSgrPrice(5));

const autoft = new TrendyolClient({
    ...config, autoftClientIp: process.env.TRENDYOL_AUTOFT_CLIENT_IP,
});
const origins = await autoft.api.autoftGetOrigins();
if (origins.success) console.log(origins.data?.items?.length);
```

- `getSettlements` and `getOtherFinancials` require `transactionType` or `transactionTypes`. Filter precedence is `paymentOrderId`, then `paymentDate`, then `startDate` and `endDate` up to 15 days apart. Use `yyyy-MM-dd` for `paymentDate`. Numeric values use `Europe/Istanbul`. Page sizes are 500 or 1,000.
- Use a separate client for each storefront. Romanian categories in `SGR_CATEGORY_IDS` require `sgrPrice` at 0.50 RON per unit in the pack.
- `getOrigins()` and all 13 `client.api.autoft…` operations require `autoftClientIp`. Set `TRENDYOL_AUTOFT_CLIENT_IP` to your server's outbound IPv4 address. The SDK sets `x-clientip`, sends the integrator name or `SelfIntegration` as `x-agentname`, and generates a UUID for `x-correlationid` per call. Read the optional paging key from `response.pagingKey`.
- For `client.api` calls, pass path and query parameters directly and payloads under `body`. `RequestOf` and `ResponseOf` expose method types. Uploads take `UploadFile` with `filename`, `contentType` and `data: Uint8Array`. The SDK builds multipart bodies for `client.api.uploadInvoiceFile`, `client.api.createBrand`, `client.api.createClaimIssue` and `client.sendWarrantyDocument`.

## Stage access and development

`client.api.createTestOrder`, `client.api.updateTestOrderStatus` and `client.createStageQuestion` require `sandbox`. Stage IP management uses a separate **production** client. `getStageIpWhitelist()`, `addStageIp(ip)` and `removeStageIp(ip)` manage up to seven IPv4 records, with seven additions per day. `expiresAt` uses UTC.

After cloning the repository, install development dependencies with `npm ci`. `npm run check` builds the SDK, checks types and runs Jest locally. `npm run test:legacy` may connect to the real API. The [generator](scripts/generate-api.py) produces `src/generated.ts`. To compare it with the current public reference, use `python scripts/generate-api.py --live --check` with Python 3.10+.

[Trendyol Developer Portal](https://developers.trendyol.com/) · [Official changelog](https://developers.trendyol.com/changelog/changelog) · [MIT](LICENSE)
