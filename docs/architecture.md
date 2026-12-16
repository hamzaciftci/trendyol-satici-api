# SDK architecture

[English overview](../README.md) · [Türkçe](../README.tr.md) · [Usage guide](usage.md) · [Service coverage](coverage.md)

The SDK runs inside a Node.js application. It ships CommonJS JavaScript and TypeScript declarations, with no external runtime package dependencies. The application owns credentials, scheduling, persistence and the decision to submit a write.

## Request flow

```mermaid
flowchart TD
    App["Seller application"] --> Client["TrendyolClient"]
    Client --> Helpers["Workflow helpers"]
    Client --> API["client.api"]
    Generator["Python generator"] -.-> Contracts["Generated operations and contracts"]
    Contracts -.-> API
    Helpers --> HTTP["HttpClient"]
    API --> HTTP
    HTTP --> Attempt["Request attempt"]
    Attempt --> Gateway["Trendyol stage or production gateway"]
    Gateway --> Result["HTTP result"]
    Result -->|Eligible retry| Attempt
    Result -->|Final response| Caller["Calling method"]
```

The dotted edges show how API definitions reach the SDK. The application does not need Python or a live schema download.

| Responsibility | Implementation |
| --- | --- |
| Public package exports | [index.ts](../src/index.ts) exposes the client, types, helpers and generated operation metadata. |
| Workflow helpers | [client.ts](../src/client.ts) builds requests with [endpoints.ts](../src/endpoints.ts) or delegates to `client.api`. It can combine several requests, for example when iterating over shipment packages. |
| Typed operations | [api.ts](../src/api.ts) binds [generated.ts](../src/generated.ts) to the configured seller. It fills path parameters, query strings, headers and request bodies. |
| Domain rules | [products.ts](../src/products.ts), [orders.ts](../src/orders.ts) and [finance.ts](../src/finance.ts) handle transformations such as origin normalization, date windows and payment filters. |
| Transport | [http.ts](../src/http.ts) handles authentication, timeouts, retries and response parsing. [multipart.ts](../src/multipart.ts) encodes file uploads. [rate-limit.ts](../src/rate-limit.ts) coordinates optional per-client limits. |

## From an operation to a result

For `client.api.getPaymentOrders({ page: 0, size: 10 })`, the generated operation supplies the HTTP method and route. The adapter takes the seller ID from the client, checks the page size and encodes the filters. A size above 10 fails locally before the HTTP request.

Both interfaces share the same HTTP client. With `rateLimiting: true`, each attempt waits for available quota, including retries. Separate clients and worker processes maintain independent counters. Coordinate shared seller quotas in the application when running multiple workers.

- **HTTP responses.** Check `success` before reading `data`. A malformed JSON payload can produce a failure even with a 2xx status. The transport uses `statusCode: 0` for failures such as timeouts. See [ApiResponse](../src/types.ts).
- **Exceptions.** Catch local validation errors and stream failures. A missing or repeated cursor can interrupt iteration after earlier packages have already been processed.
- **Retries.** The default policy allows up to two retries for GET responses with status 429, 500, 502, 503 or 504. If `Retry-After` exceeds the configured delay limit, the failure returns to the caller. Price and inventory updates disable transport retries even when write retries are enabled.
- **Batch writes.** A batch ID confirms submission. Store it and inspect item outcomes with `getBatchRequestResult` before resubmitting any failed rows.

## Generated contracts

The [Python generator](../scripts/generate-api.py) produces operation metadata and the `Contracts` interface. In v4.0.0, `client.api` has 162 operations across Türkiye Marketplace, International Marketplace and AutoFT. Use `RequestOf<K>` and `ResponseOf<K>` to reference the input and response payload types.

With Python 3.10 or later, run the following from the repository root to compare the checked-in file with public references. This fetches documentation over the network and leaves the generated file unchanged.

```sh
python scripts/generate-api.py --live --check
```

For a local reference snapshot, replace `--live` with `--cache PATH`. The directory must contain `all.json` with the URL array and numbered Markdown pages starting at `0.md`. Omitting `--check` rewrites `src/generated.ts`. Review the diff against the [coverage notes](coverage.md) and [announcement audit](changelog-audit.md), then run the [local checks](../CONTRIBUTING.md#local-checks).

## Build and distribution

[SDK checks](../.github/workflows/sdk.yml) runs on pull requests targeting `main` and pushes to `main`. On Node.js 18 and 24 it runs `npm run check`, packs the SDK and installs the tarball in a temporary directory. It verifies the exported version, operation count and sandbox selection. [Route tests](../__tests__/api-routes.test.ts) and [loopback tests](../__tests__/integration.test.ts) exercise local behavior. Seller permissions and upstream behavior still require separate validation.

The workflow finishes after verification. Maintainers distribute built archives through [GitHub Releases](https://github.com/hamzaciftci/trendyol-satici-api/releases). The SDK has no separate service to deploy.

## Verify the release package

Download `trendyol-satici-api-4.0.0.tgz` and `SHA256SUMS` from [v4.0.0](https://github.com/hamzaciftci/trendyol-satici-api/releases/tag/v4.0.0) into the same directory. Run the matching command there.

| Platform | Command |
| --- | --- |
| Linux | `sha256sum -c SHA256SUMS` |
| macOS | `shasum -a 256 -c SHA256SUMS` |
| PowerShell | `(Get-FileHash ./trendyol-satici-api-4.0.0.tgz -Algorithm SHA256).Hash -eq ((Get-Content ./SHA256SUMS -Raw) -split '\s+')[0]` |

Proceed only if the check returns `OK` or `True`. To test the archive in isolation, use an empty directory with the two downloaded files and run the following commands.

```sh
npm init -y
npm install --ignore-scripts ./trendyol-satici-api-4.0.0.tgz
node -p "require('trendyol-satici-api').SDK_VERSION"
```

The last command should print `4.0.0` without contacting a seller API. In your application, pin the reviewed package, commit the lockfile and validate workflows with explicit sandbox settings. Supply production credentials only in the target server environment. To roll back the SDK, restore the previous dependency and lockfile and redeploy the application. Previously submitted marketplace actions persist.
