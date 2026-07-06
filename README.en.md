<div align="center">

<img src=".github/assets/banner.svg" alt="Trendyol Seller API — Modern TypeScript SDK" width="100%" />

<br/>
<br/>

[![Version](https://img.shields.io/badge/version-3.0.0-F27A1A.svg?style=for-the-badge)](https://github.com/hamzaciftci/trendyol-satici-api/releases)
[![Tests](https://img.shields.io/badge/tests-68%20passed-success.svg?style=for-the-badge&logo=jest&logoColor=white)](#tests)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0+-3178C6.svg?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Node.js](https://img.shields.io/badge/Node.js-18+-339933.svg?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge)](LICENSE)

**Type-safe, zero-dependency TypeScript/Node.js SDK for stores selling on Trendyol Marketplace**

v3.0 — Full compliance with the official Trendyol changelog (March–June 2026)

🇹🇷 [Türkçe](./README.md) &nbsp;·&nbsp; English

</div>

---

## Important Deadlines

| Date | Change |
|------|--------|
| **June 30, 2026** | `origin` (country of origin) field became **REQUIRED** in product services |
| **August 10, 2026** | Legacy v1 barcode-based product services **SHUT DOWN** — migrate to v2 |
| June 8, 2026 | getShipmentPackage max accessible records: **10,000** (excess → 429) |
| March 27, 2026 | Q&A rate limits: fetch 1,000 req/min, answer 500 req/min |
| March 5, 2026 | Order queries limited to the last **30 days** |

## What's New in v3.0.0

| Official changelog | Feature | SDK |
|--------------------|---------|-----|
| 26.06.2026 | Stage customer question creation | `createStageQuestion()` (sandbox only) |
| 02.06.2026 | 10,000-record limit + cursor-based streaming | `streamShipmentPackages()` async iterator, `getShipmentPackagesStream()` |
| 13.05.2026 | Origin as an independent field | `origin` field + `getOrigins()` lookup |
| 20.04.2026 | International Intermediary model (Romania, 4P) | `is4P` field + `getCommonLabelsWithProductLabels()` |
| 08.04.2026 | Product video services | `createProductVideo()`, `getProductVideos()` |
| 02.04.2026 | Order field renames | New field names + `cancelledBy/cancelReason/cancelReasonCode` |
| 18.03.2026 | Platform Service Fee filter | `transactionSubType: 'PlatformServiceFee'` |
| 17.03.2026 | Q&A service limits | Optional `rateLimiting: true` + automatic 429 backoff |
| 16.03.2026 | Digital Goods `businessUnit` | `isDigitalGoodsOrder()`, `getDigitalGoodsLines()` helpers |
| 05.03.2026 | 30-day order query limit | Descriptive error + stream redirection |

Plus a **hardened HTTP layer**: timeouts, exponential-backoff retry on 429/5xx,
`Retry-After` support, normalized Trendyol error bodies, credential-leak protection.

## Installation

```bash
git clone https://github.com/hamzaciftci/trendyol-satici-api.git
cd trendyol-satici-api
npm install
npm run build
```

## Configuration

Use environment variables via a `.env` file (already in `.gitignore`) — never commit credentials:

```bash
TRENDYOL_SUPPLIER_ID=123456
TRENDYOL_API_KEY=...
TRENDYOL_API_SECRET=...
TRENDYOL_ENVIRONMENT=production
```

```typescript
import { TrendyolClient } from 'trendyol-satici-api';

const client = new TrendyolClient({
    supplierId: process.env.TRENDYOL_SUPPLIER_ID!,
    apiKey: process.env.TRENDYOL_API_KEY!,
    apiSecret: process.env.TRENDYOL_API_SECRET!,
    environment: 'production',   // or 'sandbox' (stage)
    timeout: 30000,              // optional
    retry: { maxRetries: 2 },    // optional; automatic 429/5xx retry (default on)
    rateLimiting: true,          // optional; client-side Q&A rate limiting
});
```

| Environment | URL |
|-------------|-----|
| Production | `https://apigw.trendyol.com` |
| Sandbox (Stage) | `https://stageapigw.trendyol.com` |

## Quick Start (v2, content-based)

```typescript
// origin is REQUIRED as of June 30, 2026 — fetch valid values first
const origins = await client.getOrigins();

const result = await client.createProductV2({
    items: [{
        barcode: '1234567890',
        title: 'Sample Product',
        description: '<p>Description</p>',
        productMainId: 'MAIN-001',
        brandId: 1791,
        categoryId: 411,
        quantity: 100,
        stockCode: 'STK-001',
        origin: 'Türkiye',            // REQUIRED
        dimensionalWeight: 2,
        listPrice: 199.99,
        salePrice: 149.99,
        vatRate: 10,
        images: [{ url: 'https://example.com/img.jpg' }],
        attributes: [{ attributeId: 338, attributeValueIds: [6980] }],
    }],
});
```

## Orders: Regular vs Streaming

```typescript
// Regular query — max 30 days back, max 10,000 records
const orders = await client.getRecentOrders(7);

// Streaming — last 3 months, no record cap, cursor-based
for await (const pkg of client.streamShipmentPackages({ packageItemStatuses: 'Delivered' })) {
    console.log(pkg.shipmentPackageId, pkg.orderNumber);
}
```

> The stream response has **no** `totalElements`/`totalPages`/`page` fields;
> pagination uses `hasMore` + `nextCursor` (handled automatically by the iterator).

## Feature Highlights

- **Digital Goods**: `isDigitalGoodsOrder()`, `getDigitalGoodsLines()`,
  `sendDigitalDelivery()` (official `PUT .../alternative-delivery-digital`),
  `isDigitalGoodsBusinessUnitError()` for `digital.good.business.unit.not.valid`.
- **International Intermediary (4P / Romania)**: `order.is4P` flag,
  `getCommonLabelsWithProductLabels(trackingNumber, 'PDF' | 'ZPL')` for EU product +
  cargo labels. Invoice address / return customer names may return "DSM Grup Danışmanlık".
- **Videos**: `createProductVideo()` (.mp4/.mov, ≤500 MB, 8–120 s, 200 req/min),
  `getProductVideos()` for processing/approval status (1,000 req/min).
- **Finance**: `getOtherFinancials({ transactionType: 'DeductionInvoices', transactionSubType: 'PlatformServiceFee', ... })`
  — the SDK validates the DeductionInvoices requirement.
- **Stage Q&A testing**: `createStageQuestion()` — sandbox-only, guarded by the SDK.
- **v1 deprecation**: `getProducts()`, `getProductByBarcode()`, `getCategoryAttributes()`
  are `@deprecated`; v1 shuts down on August 10, 2026.

## Breaking Changes in v3.0.0

1. `CreateProductV2Item.origin` is now required (validated at runtime too).
2. `sendDigitalDelivery()` now requires `trackingInfo` (customer phone) and uses the
   official PUT endpoint/body.
3. `updateDeliveryOptionV2()` targets the official `delivery-info-bulk-update` endpoint;
   the request field is `deliveryOptions` (legacy `deliveryOption` is auto-converted).
4. Automatic retry on 429/5xx is enabled by default (`retry: false` to disable).

See [CHANGELOG.md](CHANGELOG.md) for the full list.

## Tests

```bash
npm test        # 68 Jest tests
npm run build   # TypeScript build
```

## Resources

- [Trendyol Developer Portal](https://developers.trendyol.com/)
- [Official Changelog](https://developers.trendyol.com/changelog/changelog)

## Author

**Hamza CIFTCI** — hamzaciftci80@gmail.com

## License

MIT License — [LICENSE](LICENSE)
