# Contributing to Trendyol Satıcı API

[Türkçe](README.md) · [English overview](README.en.md) · [Architecture](docs/architecture.md) · [Security](SECURITY.md)

## Report a bug or propose a feature

Search [existing issues](https://github.com/hamzaciftci/trendyol-satici-api/issues) first. For a suspected vulnerability, use the [private email contact](SECURITY.md#report-a-vulnerability).

- **Bug reports** should include the SDK and Node.js versions, marketplace, method, minimal reproduction, expected behavior and actual result. Replace real payloads and credentials with synthetic values.
- **Feature requests** should describe the seller workflow and show a short example of the proposed call. Link the relevant Trendyol reference or announcement and identify the affected storefront. Mark the issue as a feature request in its title.

## Local checks

Fork the repository, clone your fork and start a branch from an up-to-date `main`. Use Node.js 18 or later and npm. From the repository root, run the same initial checks as CI.

```sh
git switch -c fix/order-pagination
npm ci --ignore-scripts --no-audit --no-fund
npm run check
```

`npm run check` builds the package, checks the SDK, examples and tests with TypeScript, then runs Jest serially. The integration suite starts a local server on a temporary loopback port. No seller credentials are needed.

| Goal | Command |
| --- | --- |
| Compile JavaScript and declarations | `npm run build` |
| Run the Jest suite | `npm test` |
| Focus on request routing | `npm test -- --runInBand __tests__/api-routes.test.ts` |
| Inspect the package file list after building | `npm pack --dry-run --ignore-scripts` |

**Keep routine checks local.** `npm run test:legacy` can reach a real seller account. The SDK defaults to production. Never use real orders, credentials or customer data in test fixtures.

## Make a focused change

- Use strict TypeScript, descriptive identifiers and JSDoc for public functions. Turkish comments are welcome.
- For request changes, test serialization and validation, including failure cases. Check both the high-level client and `client.api` where they share behavior.
- Make contract changes through the [generator](scripts/generate-api.py). Review the [generation procedure](docs/architecture.md#generated-contracts) before updating `src/generated.ts`.
- Keep the English and Turkish README files and [English](docs/usage.md) and [Turkish](docs/usage.tr.md) guides aligned.

## Update the changelog

With every change, including documentation updates, record the change under [Unreleased](CHANGELOG.md#unreleased) and update the **CHANGELOG** summary in both the [Turkish README](README.md#changelog) and the [English README](README.en.md#changelog) in the same commit. Keep Turkish as the default language.

Describe the latest change and its impact in one or two sentences. Keep the latest published SDK version separate from unreleased changes. At release time, update the version, date and migration link in both summaries. Keep the full history in `CHANGELOG.md`.

## Review GitHub About

For each change, compare the repository’s Turkish About description, website and topics with the README. If the scope or links have changed, include any proposed updates in the pull request. Maintainers should apply the relevant updates and verify the published repository page.

## Open a pull request

1. Run `npm run check` and review `git diff --check`. Inspect the staged diff for unrelated files and sensitive data.
2. Commit the focused change and push your branch to your fork with `git push -u origin HEAD`.
3. Open a pull request against `main`. Link the issue, explain the behavior change and list checks run, any checks skipped and remaining limitations. Distinguish local tests from any authorized sandbox results.

[SDK checks](.github/workflows/sdk.yml) builds and tests on Node.js 18 and 24 and verifies installation from a packed archive outside the checkout.

Contributions use the existing [MIT license](LICENSE). Contact [@hamzaciftci](https://github.com/hamzaciftci) or [email the maintainer](mailto:hamzaciftci80@gmail.com) for questions.
