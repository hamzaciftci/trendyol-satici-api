![Trendyol Satıcı API — TypeScript SDK for Node.js](https://raw.githubusercontent.com/hamzaciftci/trendyol-satici-api/main/assets/banner.svg)

**English** · [Türkçe](README.md) · [Usage guide](docs/usage.md) · [API coverage](docs/coverage.md) · [Releases](https://github.com/hamzaciftci/trendyol-satici-api/releases)

[![SDK checks](https://github.com/hamzaciftci/trendyol-satici-api/actions/workflows/sdk.yml/badge.svg?branch=main)](https://github.com/hamzaciftci/trendyol-satici-api/actions/workflows/sdk.yml) [![GitHub Release](https://img.shields.io/github/v/release/hamzaciftci/trendyol-satici-api?label=release&color=CE550C)](https://github.com/hamzaciftci/trendyol-satici-api/releases/latest) [![Node.js 18+](https://img.shields.io/badge/Node.js-18%2B-417E38?logo=nodedotjs&logoColor=white)](package.json) [![TypeScript 5](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://github.com/hamzaciftci/trendyol-satici-api/blob/main/tsconfig.json) [![MIT](https://img.shields.io/badge/license-MIT-57534E)](LICENSE)

# Trendyol Seller API

**Connect your Trendyol store to the software you use for inventory, orders or accounting.** This open-source Node.js library gives developers ready-to-use functions to read data from Trendyol and send updates to a store.

Suppose you sell the last medium T-shirt in your shop. Your checkout system can send Trendyol the barcode for that size and its new stock level (`0`). You no longer have to find the item in the seller panel and edit the quantity by hand. Stock levels for small and large stay the same.

| Task | What can your application do? | How does that help? |
| --- | --- | --- |
| Prepare orders | Add incoming orders to your warehouse’s packing list. | You skip copying package details one by one. |
| Update stock and prices in bulk | Submit changes in a batch and check the result for each item. | You can focus on the items that failed to update. |
| Check payments | Import Trendyol payment records into your accounting software. | You can compare payments and sales side by side. |

**Does it sync automatically?** No. A developer adds this independent software development kit (SDK) to your application. Your application decides which items to update, when to send changes and how to handle failures. You keep using your existing interface.

**What do I need to try it?** You can use JavaScript or TypeScript. The installation check works without a Trendyol account. To list products, you’ll need access to a Trendyol test store.

[Install](#install) · [Quick start](#quick-start) · [Workflows](#workflows) · [Architecture](#architecture) · [Testing](#testing) · [Distribution](#distribution) · [CHANGELOG](#changelog)

## Install

### 1. Check your Node.js and npm versions

Run these commands in a terminal.

```sh
node --version
npm --version
```

The SDK requires Node.js 18 or later and the npm package manager. If either command is missing, install [Node.js LTS](https://nodejs.org/) with npm and reopen your terminal. We recommend Node.js 22 or later to load the configuration file in the quick start directly.

### 2. Choose a project folder

**If you already have a project**, open a terminal in the folder containing `package.json` and skip to step 3.

**If you’re starting from scratch**, create a separate folder. The `npm init -y` command creates a `package.json` file in that folder.

```sh
mkdir trendyol-demo
cd trendyol-demo
npm init -y
```

### 3. Install the package

From your project folder, install the [prebuilt v4.0.0 package](https://github.com/hamzaciftci/trendyol-satici-api/releases/tag/v4.0.0) from GitHub. You can [verify the SHA-256 checksum](docs/architecture.md#verify-the-release-package) first. If you’re using v3, review the [migration notes](CHANGELOG.md#400---2026-12-16) before upgrading.

```sh
npm install --ignore-scripts https://github.com/hamzaciftci/trendyol-satici-api/releases/download/v4.0.0/trendyol-satici-api-4.0.0.tgz
```

### 4. Verify the installation without an account

Run this command in the same folder. It reads the installed version and converts a product’s country of origin to a two-letter code without contacting Trendyol.

```sh
node -e "const sdk = require('trendyol-satici-api'); console.log(sdk.SDK_VERSION, sdk.normalizeProductOrigin('Türkiye'))"
```

If you see `4.0.0 TR`, the package is ready to use.

## Quick start

This example **only reads from your test store**. It lists up to 10 approved products currently on sale. It leaves products, prices and stock levels unchanged.

### Get access to your test store

Follow [Trendyol’s test environment guide](https://developers.trendyol.com/v2.0/docs/3-prod-stage-environments-1) to allow the public IP address your application connects from. In the test seller panel, open **My Account Information** (Hesap Bilgilerim) to find the test store’s seller ID, API key and API secret. The [production panel](https://partner.trendyol.com/) uses different credentials.

Create a file named `trendyol-sandbox.env` **one level above your project folder**, outside the Git repository. Fill in the seller ID, API key and API secret after the respective `=` signs. Keep these values out of source code, Git and logs.

```dotenv
TRENDYOL_SANDBOX_SUPPLIER_ID=
TRENDYOL_SANDBOX_API_KEY=
TRENDYOL_SANDBOX_API_SECRET=
```

### Create a script to read products

Save the following JavaScript as `products.cjs` in the same folder as `package.json`.

> [!IMPORTANT]
> Keep `environment: 'sandbox'` in the example. If you omit this setting, the SDK connects to **production**.

```js
const { TrendyolClient } = require('trendyol-satici-api');

async function listProducts() {
  const supplierId = process.env.TRENDYOL_SANDBOX_SUPPLIER_ID;
  const apiKey = process.env.TRENDYOL_SANDBOX_API_KEY;
  const apiSecret = process.env.TRENDYOL_SANDBOX_API_SECRET;
  if (!supplierId || !apiKey || !apiSecret) {
    throw new Error('Missing sandbox credentials');
  }

  const client = new TrendyolClient({
    supplierId,
    apiKey,
    apiSecret,
    environment: 'sandbox',
    rateLimiting: true,
  });

  const result = await client.getApprovedProductsV2({ status: 'onSale', size: 10 });
  if (!result.success) throw new Error('Product query failed (' + result.statusCode + ')');

  const products = result.data?.content ?? [];
  if (products.length === 0) console.log('No products on sale.');
  for (const product of products) {
    console.log(product.contentId, product.variants?.length ?? 0);
  }
}

listProducts().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
```

### Run the script and check the result

With Node.js 22 or later, run this command in your project folder. Node.js loads the file into environment variables that the script reads through `process.env`. **Existing environment variables take precedence over values in the file.** Make sure they belong to your test store.

```sh
node --env-file=../trendyol-sandbox.env products.cjs
```

For older Node.js versions, set the three variables in your runtime environment first. If they’re already set, just run `node products.cjs`.

| Terminal output | What it means and what to do |
| --- | --- |
| For example, `12345 3` | The product with content ID `12345` has three variants. The second number counts options such as sizes or colors. |
| `No products on sale.` | The query succeeded. No approved products are currently on sale in the test store. |
| `Missing sandbox credentials` | The script stopped before sending a request. Check that all three variables have values. |
| `401` or `403` | Check your test store credentials and permission to read products. |
| `503` | Check the [IP addresses allowed in the sandbox](docs/usage.md#sandbox). If your address is already on the list, try again later. |

## Workflows

As in the quick start, check `success` before reading `data`. Handle exceptions from validation and streaming separately.

| Task | Start here | What to check |
| --- | --- | --- |
| [Create a product](examples/v2/urun-yaratma.ts) | `createProductV2` | Use a two-letter origin code for Türkiye. Update content by ID and variants by barcode. |
| [Sync inventory](docs/usage.md#inventory-pricing-and-batches) | `updatePriceAndInventory` | Submit only changes. Follow the returned batch ID with `getBatchRequestResult` to check each item. |
| [Stream shipments](examples/siparis-stream.ts) | `streamShipmentPackages` | The SDK splits long queries into 14-day windows and reads each page in sequence. |
| [Deliver digital goods](examples/digital-goods-teslimat.ts) | `sendDigitalDelivery` | Check the package type in sandbox first. Delivery can trigger customer SMS and email. |
| [Retrieve 4P labels](examples/yurtdisi-araciligi-is4p.ts) | `getCommonLabelsWithProductLabels` | Check `is4P` before requesting combined shipping and product labels. |
| [Reconcile payments](docs/usage.md#finance) | `getSettlements` | Supply transaction types and use a date range of at most 15 days. |

For returns, questions, uploads, international storefronts and AutoFT, see the [usage guide](docs/usage.md). Compare the [operation catalog](docs/coverage.md) with the [announcement audit](docs/changelog-audit.md) for documented differences between Trendyol’s guides and OpenAPI definitions.

## Architecture

The SDK has no runtime dependencies. Use `TrendyolClient` for common workflows or `client.api` for [162 typed operations](docs/coverage.md) covering Türkiye Marketplace, International Marketplace and AutoFT.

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

## CHANGELOG

**Latest change · [Documentation (Unreleased)](CHANGELOG.md#unreleased)**

The new guide lets you verify the installation without a Trendyol account, then list products in a test store without changing them.

**Latest SDK release · [v4.0.0](CHANGELOG.md#400---2026-12-16) · 16 December 2026**

`client.api` now exposes 162 typed operations for Türkiye, International Marketplace and AutoFT. Shipment streams split long date ranges into 14-day windows. Only GET requests retry automatically by default.

**Upgrading to v4**

On the Türkiye Marketplace, send a two-letter country code in `origin` when creating products, updating unapproved products or updating approved variants. For AutoFT operations and `getOrigins()`, set `autoftClientIp` to your server’s public IPv4 address.

[Full changelog and migration notes](CHANGELOG.md)

[Contributing](https://github.com/hamzaciftci/trendyol-satici-api/blob/main/CONTRIBUTING.md) · [GitHub About review](CONTRIBUTING.md#review-github-about) · [Security](https://github.com/hamzaciftci/trendyol-satici-api/blob/main/SECURITY.md) · [Changelog](CHANGELOG.md) · [MIT license](LICENSE)
