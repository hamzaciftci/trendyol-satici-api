# Trendyol Satıcı API user guide

[Project](../README.en.md) · [Türkçe kılavuz](usage.tr.md) · [Service coverage](coverage.md) · [Changelog audit](changelog-audit.md)

[Install](#install) · [Products](#products) · [Orders](#orders) · [Finance](#finance) · [AutoFT](#autoft) · [Sandbox](#sandbox) · [Methods](#methods)

Use v4.0.0 to read a sandbox catalog, track inventory changes and scan orders. Run the examples with your own test data.

> **v4.0.0** · [Migrating from v3](../CHANGELOG.md#400---2026-12-16). Review the new origin, AutoFT, retry and order query rules before upgrading. Confirm your seller permissions and workflows in the sandbox.

## Install

Install the prebuilt package from [GitHub Releases](https://github.com/hamzaciftci/trendyol-satici-api/releases/tag/v4.0.0) with Node.js 18 or later.

```bash
npm install https://github.com/hamzaciftci/trendyol-satici-api/releases/download/v4.0.0/trendyol-satici-api-4.0.0.tgz
```

## Configuration

Get the seller ID and API credentials for the target environment from the [Partner panel](https://partner.trendyol.com/). Set these variables before starting your application. If you use a local `.env` file, load it in your application. Keep credentials out of Git and logs.

```typescript
import { TrendyolClient, PRODUCT_ORIGINS, calculateSgrPrice } from 'trendyol-satici-api';

function required(name: string): string {
    const value = process.env[name]?.trim();
    if (!value) throw new Error(name);
    return value;
}

const config = {
    supplierId: required('TRENDYOL_SUPPLIER_ID'),
    apiKey: required('TRENDYOL_API_KEY'),
    apiSecret: required('TRENDYOL_API_SECRET'),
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
- By default only GET requests retry, up to twice, on 429, 500, 502, 503 and 504. A `Retry-After` delay above `maxDelayMs` stops retries. Set `retry: false` to disable them. Only enable `retry.retryWrites` if you handle duplicate writes.
- Check `success` and `statusCode` before reading `data`. Failures may carry `error` and `errors`. Local validation and stream failures can throw.

## Products

Run each snippet in a separate async function with the client above. The first query reads products on sale. For writes, substitute valid sandbox identifiers and barcodes. Set `TRENDYOL_IMAGE_URL` to the image URL for the product you want to create.

```typescript
const products = await client.getApprovedProductsV2({ status: 'onSale', size: 50 });
if (!products.success) throw new Error(products.error);
for (const content of products.data?.content ?? []) {
    for (const variant of content.variants ?? []) {
        console.log(content.contentId, variant.barcode, variant.stock?.quantity,
                    variant.price?.priceSeenByCustomer, variant.channels);
    }
}
```

### Product V2 and country of origin

From 16 December 2026 the Türkiye marketplace requires a two-letter `origin` for creation, unapproved updates and approved variant updates. Use `PRODUCT_ORIGINS` for the marketplace code list. `PRODUCT_ORIGINS.TR` returns `Türkiye`. The client converts legacy country names to codes. Both `getOrigins()` and `client.api.autoftGetOrigins()` return AutoFT names.

```typescript
console.log(PRODUCT_ORIGINS.TR);
const created = await client.createProductV2({
    items: [{
        barcode: 'ORNEK-42', title: 'Sample product', description: 'Sample description',
        productMainId: 'MODEL-1', brandId: 1791, categoryId: 411,
        quantity: 100, stockCode: 'STK-42', origin: 'TR',
        dimensionalWeight: 2, listPrice: 199.99, salePrice: 149.99, vatRate: 10,
        deliveryOption: { deliveryDuration: 0 },
        images: [{ url: required('TRENDYOL_IMAGE_URL') }],
        attributes: [{ attributeId: 338, attributeValueIds: [6980] }],
    }],
});
if (created.success && created.data) console.log(created.data.batchRequestId);
```

- Update titles, descriptions, images and attributes by `contentId`. Update variants by barcode. Include all attributes when editing attributes. Omit unchanged fields because `null` can clear a value.
- `deliveryDuration` is `0` for same-day shipping and `1` for next-day shipping. Legacy `1 + SAME_DAY_SHIPPING` becomes `0`. Delivery updates use `deliveryOptions`. The SDK omits `fastDeliveryType`.
- Use `channels` only on approved variants. Türkiye supports `CORE` and `LUXE` subject to eligibility. An empty list is invalid. For `cargoProviders`, use codes from `client.api.getCargoProviders()`.
- Query up to 50 barcodes. Approved and unapproved lists return up to 100 and 1,000 items per page respectively. Use `nextPageToken` beyond the 10,000-record window.

### Inventory, pricing and batches

This example **sets the test product stock to zero**. It sends an update only if the barcode matches and the current quantity is positive.

```typescript
const barcode = 'ORNEK-42';
const snapshot = await client.getApprovedProductsInventoryAndPrice({ barcodes: [barcode] });
if (!snapshot.success) throw new Error(snapshot.error);

const variant = snapshot.data?.content
    ?.flatMap(product => product.variants ?? [])
    .find(item => item.barcode === barcode);

if (variant && variant.quantity > 0) {
    const updated = await client.updatePriceAndInventory({ items: [{ barcode, quantity: 0 }] });
    if (!updated.success || !updated.data) throw new Error(updated.error);

    const { batchRequestId } = updated.data;
    const batch = await client.getBatchRequestResult(batchRequestId);
    if (!batch.success) throw new Error(batch.error);
    for (const item of batch.data?.items ?? []) {
        console.log(batchRequestId, item.status, item.failureReasons);
    }
}
```

Send only changed stock or prices, up to 1,000 items and 20,000 units per barcode. Avoid repeating the same request within 15 minutes. A `batchRequestId` confirms queueing. Check each item to verify completion. Batch results are available for four hours. Inventory updates may only expose per-item `status` and `failureReasons`.

If any row has status `IN_PROGRESS`, call `getBatchRequestResult` again later with the same `batchRequestId`. Do not resubmit the stock update.

## Orders

| Method | When to use it |
| --- | --- |
| `getShipmentPackages` | A package list with pagination metadata |
| `getOrders` | The same page’s `content` array |
| `getRecentOrders(days, size)` | Up to 200 recent packages within the last 30 days |
| `getShipmentPackagesStream` | One page with `hasMore` and `nextCursor` |
| `streamShipmentPackages` | Automatic windows and cursors for up to three calendar months |

Both `getShipmentPackages` and `getOrders` use `/v2/orders`. Regular queries cover the last 30 days, with 14 days per request, 200 packages per page and a 10,000-record window. Timestamps are in milliseconds. Trendyol documents `orderDate` as GMT+3 and `createdDate` as GMT. Raw timestamps are preserved.

```typescript
const end = Date.now();
const page = await client.getShipmentPackages({
    startDate: end - 7 * 86_400_000, endDate: end, status: 'Shipped', size: 100,
});
if (page.success) console.log(page.data?.totalElements);

for await (const pkg of client.streamShipmentPackages({
    size: 200, packageItemStatuses: ['Delivered', 'Shipped'],
    lastModifiedStartDate: end - 60 * 86_400_000,
    lastModifiedEndDate: end,
})) {
    console.log(pkg.shipmentPackageId, pkg.paymentMethod, pkg.channelId);
}
```

The iterator splits explicit ranges within the last three calendar months into 14-day windows. Without dates the service defaults to two weeks. Requests start at least five seconds apart by default. The iterator rejects missing or repeated continuation cursors. For manual paging use `getShipmentPackagesStream` with `hasMore` and `nextCursor`. [Stream example](../examples/siparis-stream.ts)

<details>
<summary>Order field changes (2 April 2026)</summary>

Use these names when mapping package and line fields.

| Previous | Current |
| --- | --- |
| `merchantSku` | `stockCode` |
| `grossAmount` | `packageGrossAmount` |
| `merchantId` | `sellerId` |
| `totalDiscount` | `packageSellerDiscount` |
| `id` (package) | `shipmentPackageId` |
| `totalTyDiscount` | `packageTyDiscount` |
| `id` (line) | `lineId` |
| `totalPrice` | `packageTotalPrice` |
| `amount` | `lineGrossAmount` |
| `productCode` | `contentId` |
| `discount` | `lineSellerDiscount` |
| `vatBaseAmount` | `vatRate` |
| `tyDiscount` | `lineTyDiscount` |
| `price` | `lineUnitPrice` |
| `lineItemDiscount` | `lineItemSellerDiscount` |

**Additional fields** `cancelledBy`, `cancelReason`, `cancelReasonCode`, `lineTotalDiscount`, `packageTotalDiscount`, `shipmentNumber`, `businessUnit`, `is4P`

**Legacy fields** `sku`, `scheduledDeliveryStoreId`, `agreedDeliveryDateExtendible`, `extendedAgreedDeliveryDate`, `agreedDeliveryExtensionEndDate`, `agreedDeliveryExtensionStartDate`, `groupDeal`

</details>

### Digital goods and other deliveries

Only call `sendDigitalDelivery` for packages with `businessUnit: "Digital Goods"`. The call can trigger SMS and email to the customer. Provide a contact phone in `trackingInfo` and the 6–120 character code for the package in `digitalCode`.

```typescript
async function deliver(pkg: import('trendyol-satici-api').TrendyolOrder, digitalCode: string, trackingInfo: string) {
    if (!pkg.shipmentPackageId || !client.isDigitalGoodsOrder(pkg)) return;
    return client.sendDigitalDelivery(pkg.shipmentPackageId, { digitalCode, trackingInfo });
}
```

The client sends `isPhoneNumber: true` and `params.digitalCode` to `PUT .../alternative-delivery` per the delivery guide. OpenAPI lists `alternative-delivery-digital`. Confirm in stage before live use. [Digital delivery example](../examples/digital-goods-teslimat.ts)

- Use `manualDeliverByPackageId` and `manualReturnByPackageId` for alternative delivery notifications by package. For tracking numbers, use `manualDeliverByTrackingNumber` and `manualReturnByTrackingNumber`.
- Send box count and volumetric weight with `updateBoxInfo`. CEE stores must include `width`, `length` and `height` in centimetres.
- Use `getCommonLabelsWithProductLabels` for cargo and EU product labels on `is4P` packages. Use `getInternationalCommonLabel` for international cargo labels. [4P example](../examples/yurtdisi-araciligi-is4p.ts)

## Finance

```typescript
const fees = await client.getOtherFinancials({
    transactionType: 'DeductionInvoices', transactionSubType: 'PlatformServiceFee',
    paymentDate: '2026-12-01', size: 500,
});
const payments = await client.api.getPaymentOrders({ page: 0, size: 10 });
```

`getSettlements` and `getOtherFinancials` require `transactionType` or `transactionTypes`. Filter precedence is `paymentOrderId`, then `paymentDate`, then `startDate` and `endDate` up to 15 days apart. Use `yyyy-MM-dd` for `paymentDate`. Numeric values use `Europe/Istanbul`. Page sizes are 500 or 1,000.

### File uploads

Provide the filename, MIME type and `Uint8Array` data in an `UploadFile`.

```typescript
async function uploadWarranty(shipmentPackageId: number, lineId: number, data: Uint8Array) {
    return client.sendWarrantyDocument({
        shipmentPackageId, lineId,
        file: { filename: 'garanti.pdf', contentType: 'application/pdf', data },
    });
}
```

The SDK builds `multipart/form-data` requests. Use `client.api.uploadInvoiceFile` for invoices, `client.api.createBrand` for 1–3 brand images and `client.api.createClaimIssue` for claim attachments. [Video uploads](../examples/video-yukleme.ts) use a URL. Check `getProductVideos` for `isApproved` before expecting a video to be visible.

## AutoFT

Create separate clients for International Marketplace and AutoFT. This example assumes that the same sandbox account can access the Romanian store and AutoFT.

```typescript
const roClient = new TrendyolClient({
    ...config, storeFrontCode: 'RO', acceptLanguage: 'ro', listingLimit: 100000,
});
const brands = await roClient.api.internationalGetBrands({ page: 0, size: 100 });
console.log(calculateSgrPrice(5));

const autoft = new TrendyolClient({
    ...config, autoftClientIp: required('TRENDYOL_AUTOFT_CLIENT_IP'),
});
const origins = await autoft.api.autoftGetOrigins();
if (origins.success) console.log(origins.data?.items?.length);
```

`getOrigins()` and all 13 `client.api.autoft…` operations require `autoftClientIp`. Set `TRENDYOL_AUTOFT_CLIENT_IP` to your server's outbound IPv4 address. The SDK sets `x-clientip`, sends the integrator name or `SelfIntegration` as `x-agentname`, and generates a UUID for `x-correlationid` per call. Read the optional paging key from `response.pagingKey`.

Use a separate client for each storefront. Romanian categories in `SGR_CATEGORY_IDS` require `sgrPrice` at 0.50 RON per unit in the pack. `calculateSgrPrice(5)` returns 2.50 RON for a five-pack. For `client.api` calls, pass path and query parameters directly and payloads under `body`. `RequestOf` and `ResponseOf` expose method types. The client supplies the seller ID.

## Sandbox

`client.api.createTestOrder`, `client.api.updateTestOrderStatus` and `client.createStageQuestion` require `sandbox`. [Stage question example](../examples/stage-soru-olusturma.ts)

Stage IP management uses a separate **production** client. `getStageIpWhitelist()`, `addStageIp(ip)` and `removeStageIp(ip)` manage up to seven IPv4 records, with seven additions per day. `expiresAt` uses UTC. Deleting an entry does not reset the daily quota.

## Methods

These tables cover `TrendyolClient`. See [service coverage](coverage.md) for generated `client.api` operations.

<details open>
<summary>Product V2</summary>

| Method | Purpose |
|-------|----------|
| `createProductV2(data)` | Create up to 1,000 products. Türkiye requires `origin` |
| `getProductBasicInfoV2(barcode)` | Look up basic information by barcode |
| `getUnapprovedProductsV2(filters)` | List unapproved products with rejection reasons and an origin filter |
| `getApprovedProductsV2(filters)` | List approved content with variants |
| `updateUnapprovedProductV2(data)` | Update unapproved products |
| `updateApprovedContentV2(data)` | Edit approved content |
| `updateApprovedVariantV2(data)` | Update approved variants including origin |
| `updateDeliveryOptionV2(data)` | Change shipping options (`delivery-info-bulk-update`) |
| `getCategoryAttributesV2(categoryId, filters)` | Read category attributes |
| `getCategoryAttributeValuesV2(catId, attrId, filters)` | Read attribute values |
| `getOrigins()` | Fetch AutoFT origin names |

</details>

<details>
<summary>Orders and delivery</summary>

| Method | Purpose |
|-------|----------|
| `getOrders(filters)` | Read a 14-day range per request with a 10,000-record window |
| `getRecentOrders(days, size)` | Fetch recent packages within the past 30 days |
| `getShipmentPackagesStream(filters)` | Read a single cursor page |
| `streamShipmentPackages(filters)` | Iterate through up to three months of data |
| `sendDigitalDelivery(packageId, data)` | Send a digital code (PUT, Digital Goods) |
| `isDigitalGoodsOrder(order)` | Check for Digital Goods |
| `getDigitalGoodsLines(order)` | Extract digital lines |
| `getCommonLabelsWithProductLabels(ctn, format)` | Get EU product and cargo labels (is4P) |

</details>

<details>
<summary>Video, questions, finance and other services</summary>

| Category | Method | Purpose |
|----------|-------|----------|
| **Video** | `createProductVideo(data)` | Submit a video (200 requests/min) |
| | `getProductVideos(filters)` | List videos and check approval (1,000 requests/min) |
| **Questions** | `getQuestions(filters)` | List customer questions (1,000 requests/min) |
| | `getUnansweredQuestions(size)` | Find unanswered questions |
| | `answerQuestion(answer)` | Submit an answer (500 requests/min) |
| | `createStageQuestion(data)` | Create a sandbox question |
| **Finance** | `getSettlements(filters)` | Inspect sales, returns and discounts |
| | `getOtherFinancials(filters)` | Read payments, invoices and deductions including `PlatformServiceFee` |
| **Claims** | `getClaims()`, `getRecentClaims()`, `getClaimIssueReasons()` | Manage claims |
| **Brands** | `getBrands()`, `getBrandByName()` | Look up brands |
| **Categories** | `getCategories({ name })` | Browse the category tree |
| **Webhook** | `getWebhooks()`, `createWebhook()`, `deleteWebhook()` | Manage webhooks |

</details>

<details>
<summary>V1 migration table (the V1 guide lists 15 October 2026 as the retirement date)</summary>

| V1 | V2 equivalent |
|-----------------|--------------|
| `getProducts()` | `getApprovedProductsV2()` / `getUnapprovedProductsV2()` |
| `getProductByBarcode()` | `getProductBasicInfoV2()` |
| `getCategoryAttributes()` | `getCategoryAttributesV2()` |

</details>

[Create products](../examples/v2/urun-yaratma.ts) · [Category attributes](../examples/v2/kategori-ozellikleri.ts) · [Filters](../examples/v2/urun-filtreleme.ts) · [Updates](../examples/v2/urun-guncelleme.ts) · [V1 → V2 migration](../examples/v2/migration-v1-to-v2.ts)

## Development and verification

After cloning the repository, run `npm ci` and `npm run check` from the project directory.

- `src/client.ts` provides the high-level methods. `src/api.ts` prepares generated requests and `src/http.ts` handles transport.
- The [generator](../scripts/generate-api.py) produces `src/generated.ts`. Compare it with the current public reference using `python scripts/generate-api.py --live --check` with Python 3.10+.
- Run `npm run check` for local checks, `npm run build` for TypeScript compilation and `npm test` for Jest. `npm run test:legacy` may connect to the real API.

[Trendyol Developer Portal](https://developers.trendyol.com/) · [Official changelog](https://developers.trendyol.com/changelog/changelog) · [MIT](../LICENSE)
