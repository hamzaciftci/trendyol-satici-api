![Trendyol Satıcı API — TypeScript SDK for Node.js](https://raw.githubusercontent.com/hamzaciftci/trendyol-satici-api/main/assets/banner.svg)

**English** · [Türkçe](README.md) · [Usage guide](docs/usage.md) · [API coverage](docs/coverage.md) · [Releases](https://github.com/hamzaciftci/trendyol-satici-api/releases)

[![SDK checks](https://github.com/hamzaciftci/trendyol-satici-api/actions/workflows/sdk.yml/badge.svg?branch=main)](https://github.com/hamzaciftci/trendyol-satici-api/actions/workflows/sdk.yml) [![GitHub Release](https://img.shields.io/github/v/release/hamzaciftci/trendyol-satici-api?label=release&color=CE550C)](https://github.com/hamzaciftci/trendyol-satici-api/releases/latest) [![Node.js 18+](https://img.shields.io/badge/Node.js-18%2B-417E38?logo=nodedotjs&logoColor=white)](package.json) [![TypeScript 5](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://github.com/hamzaciftci/trendyol-satici-api/blob/main/tsconfig.json) [![MIT](https://img.shields.io/badge/license-MIT-57534E)](LICENSE)

# Trendyol Seller API

Connect your store to Trendyol Marketplace from a Node.js service. Sync product variants and stock, stream shipment packages, and reconcile payments across Türkiye and international storefronts.

This independent TypeScript SDK has **no runtime dependencies**. Use `TrendyolClient` for common workflows or `client.api` for [162 typed operations](docs/coverage.md) covering Türkiye Marketplace, International Marketplace and AutoFT.

[CHANGELOG](#changelog) · [Install](#install) · [Quick start](#quick-start) · [Workflows](#workflows) · [Architecture](#architecture) · [Testing](#testing) · [Distribution](#distribution)

## CHANGELOG

**Latest change · [Documentation (Unreleased)](CHANGELOG.md#unreleased)**

The [GitHub About](https://github.com/hamzaciftci/trendyol-satici-api) description is now in Turkish, and you can find the repository under [`e-ticaret`](https://github.com/topics/e-ticaret) and [`trendyol-satici-api`](https://github.com/topics/trendyol-satici-api). The [contribution guide](CONTRIBUTING.md#review-github-about) now asks contributors to check the description, website and topics against the README with every change.

**Latest SDK release · [v4.0.0](CHANGELOG.md#400---2026-12-16) · 16 December 2026**

`client.api` now exposes 162 typed operations for Türkiye, International Marketplace and AutoFT. Shipment streams split long date ranges into 14-day windows. Only GET requests retry automatically by default.

**Upgrading to v4**

On the Türkiye Marketplace, send a two-letter country code in `origin` when creating products, updating unapproved products or updating approved variants. For AutoFT operations and `getOrigins()`, set `autoftClientIp` to your server’s public IPv4 address.

[Full changelog and migration notes](CHANGELOG.md)

## Install

Use Node.js 18 or later and the prebuilt [v4.0.0 archive](https://github.com/hamzaciftci/trendyol-satici-api/releases/tag/v4.0.0). You can [verify the SHA-256 checksum](docs/architecture.md#verify-the-release-package) before installing.

```sh
npm install https://github.com/hamzaciftci/trendyol-satici-api/releases/download/v4.0.0/trendyol-satici-api-4.0.0.tgz
```

**Upgrading from v3?** Review the [v4.0.0 migration notes](CHANGELOG.md#400---2026-12-16) before installing.

## Quick start

Read the first ten approved products on sale. Load your test store’s credentials into the three environment variables below through your application. Keep credentials out of source control and logs. See the [Partner Panel](https://partner.trendyol.com/) and [sandbox setup](docs/usage.md#sandbox) for access.

> [!IMPORTANT]
> Set `environment: 'sandbox'` explicitly. The SDK defaults to **production** when you omit it.

```typescript
import { TrendyolClient } from 'trendyol-satici-api';

async function listProducts() {
  const { TRENDYOL_SUPPLIER_ID, TRENDYOL_API_KEY, TRENDYOL_API_SECRET } = process.env;
  if (!TRENDYOL_SUPPLIER_ID || !TRENDYOL_API_KEY || !TRENDYOL_API_SECRET) {
    throw new Error('Missing sandbox credentials');
  }

  const client = new TrendyolClient({
    supplierId: TRENDYOL_SUPPLIER_ID,
    apiKey: TRENDYOL_API_KEY,
    apiSecret: TRENDYOL_API_SECRET,
    environment: 'sandbox',
    rateLimiting: true,
  });

  const result = await client.getApprovedProductsV2({ status: 'onSale', size: 10 });
  if (!result.success) throw new Error('Product query failed (' + result.statusCode + ')');

  for (const product of result.data?.content ?? []) {
    console.log(product.contentId, product.variants?.length ?? 0);
  }
}

listProducts().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
```

Each line shows a content ID and its variant count. An empty page prints nothing. Check `success` before reading `data` and handle exceptions from validation and streaming separately.

## Workflows

| Task | Start here | What to check |
| --- | --- | --- |
| [Create a product](examples/v2/urun-yaratma.ts) | `createProductV2` | Use a two-letter origin code for Türkiye. Update content by ID and variants by barcode. |
| [Sync inventory](docs/usage.md#inventory-pricing-and-batches) | `updatePriceAndInventory` | Submit only changes. Follow the returned batch ID with `getBatchRequestResult` to check each item. |
| [Stream shipments](examples/siparis-stream.ts) | `streamShipmentPackages` | Use the async iterator for date windows and cursor pagination. |
| [Deliver digital goods](examples/digital-goods-teslimat.ts) | `sendDigitalDelivery` | Check the package type in sandbox first. Delivery can trigger customer SMS and email. |
| [Retrieve 4P labels](examples/yurtdisi-araciligi-is4p.ts) | `getCommonLabelsWithProductLabels` | Check `is4P` before requesting combined shipping and product labels. |
| [Reconcile payments](docs/usage.md#finance) | `getSettlements` | Supply transaction types and use a date range of at most 15 days. |

For returns, questions, uploads, international storefronts and AutoFT, see the [usage guide](docs/usage.md). Compare the [operation catalog](docs/coverage.md) with the [announcement audit](docs/changelog-audit.md) for documented differences between Trendyol’s guides and OpenAPI definitions.

## Architecture

[High-level methods](src/client.ts) handle tasks such as splitting order queries. The [generated API](src/api.ts) exposes the [OpenAPI contracts](src/generated.ts) through `RequestOf` and `ResponseOf`. Both use the same [HTTP client](src/http.ts) for authentication, timeouts and retries.

By default, only GET requests retry on selected transient HTTP errors. The optional rate limiter belongs to one client instance. Coordinate quotas across workers when they share a seller account.

[Architecture diagram and request lifecycle](docs/architecture.md) · [Trendyol Developer Portal](https://developers.trendyol.com/) · [API reference](https://developers.trendyol.com/reference) · [Trendyol changelog](https://developers.trendyol.com/changelog/changelog)

## Testing

```sh
git clone https://github.com/hamzaciftci/trendyol-satici-api.git
cd trendyol-satici-api
npm ci --ignore-scripts
npm run check
```

`npm run check` builds the package, checks TypeScript types and runs Jest locally. Run `npm test` for Jest alone. [GitHub Actions](https://github.com/hamzaciftci/trendyol-satici-api/blob/main/.github/workflows/sdk.yml) also installs the packed archive in a separate directory on Node.js 18 and 24. The legacy command `npm run test:legacy` can contact the real API.

## Distribution

The SDK runs inside your application. For a local build, run `npm run build` and then `npm pack --ignore-scripts`. For deployment, pin the [release archive](https://github.com/hamzaciftci/trendyol-satici-api/releases) in your project and commit the lockfile. Verify seller permissions in sandbox before selecting `production` with a separate set of credentials.

[Contributing](https://github.com/hamzaciftci/trendyol-satici-api/blob/main/CONTRIBUTING.md) · [Security](https://github.com/hamzaciftci/trendyol-satici-api/blob/main/SECURITY.md) · [Changelog](CHANGELOG.md) · [MIT license](LICENSE)
