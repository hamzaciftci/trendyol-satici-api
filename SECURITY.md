# Security policy

## Report a vulnerability

Email [Hamza ÇİFTÇİ](mailto:hamzaciftci80@gmail.com) with the subject `[Security] trendyol-satici-api`. Keep vulnerability details out of public issues, pull requests and commit messages. Use the [issue tracker](https://github.com/hamzaciftci/trendyol-satici-api/issues) for ordinary bugs.

Include only what the maintainer needs to reproduce the behavior locally.

- SDK version or commit, Node.js version and affected method.
- Expected behavior, observed impact and conditions required to trigger it.
- Minimal steps using synthetic data and a mock response. Mention any known workaround.

Remove credentials, authorization headers, seller and customer identifiers, shipping labels, invoices and digital delivery codes. Error messages can contain fragments of upstream responses. Review logs, URLs and screenshots before sharing them.

If a credential was exposed, revoke or rotate it through the issuing service and update affected deployments. Never send the exposed value to the maintainer.

## Version information

Check [GitHub Releases](https://github.com/hamzaciftci/trendyol-satici-api/releases) and the [changelog](CHANGELOG.md) for changes to the affected method. If you can safely reproduce the problem locally on the latest release, include that result. Reports about older versions are useful even when upgrading is impractical.

## Integration precautions

- Keep seller credentials in the server environment or a secret manager. Keep SDK configuration and request bodies out of logs and browser bundles.
- Set `environment: 'sandbox'` explicitly for tests. Omitting the environment selects production. Use separate credentials and clients for each environment.
- The low-level `HttpClient` attaches Basic authentication to requests. Pass only trusted HTTPS destinations under your control or verified API endpoints. Never accept a target URL from an untrusted request.
- Verify the [release archive](docs/architecture.md#verify-the-release-package) before installation. Use synthetic fixtures for [local tests](CONTRIBUTING.md#local-checks).
