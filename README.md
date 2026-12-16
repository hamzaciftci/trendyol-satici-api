![Trendyol Satıcı API — Node.js için TypeScript SDK](https://raw.githubusercontent.com/hamzaciftci/trendyol-satici-api/main/assets/banner.tr.svg)

**Türkçe** · [English](README.en.md) · [Kullanım kılavuzu](docs/usage.tr.md) · [API kapsamı](docs/coverage.md) · [Sürümler](https://github.com/hamzaciftci/trendyol-satici-api/releases)

[![SDK checks](https://github.com/hamzaciftci/trendyol-satici-api/actions/workflows/sdk.yml/badge.svg?branch=main)](https://github.com/hamzaciftci/trendyol-satici-api/actions/workflows/sdk.yml) [![GitHub Release](https://img.shields.io/github/v/release/hamzaciftci/trendyol-satici-api?label=release&color=CE550C)](https://github.com/hamzaciftci/trendyol-satici-api/releases/latest) [![Node.js 18+](https://img.shields.io/badge/Node.js-18%2B-417E38?logo=nodedotjs&logoColor=white)](package.json) [![TypeScript 5](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://github.com/hamzaciftci/trendyol-satici-api/blob/main/tsconfig.json) [![MIT](https://img.shields.io/badge/license-MIT-57534E)](LICENSE)

# Trendyol Satıcı API

Node.js servisinizden Trendyol mağazanıza bağlanın. Türkiye’deki ve yurt dışındaki mağazalarınızda ürün varyantlarını ve stokları eşitleyin, sipariş paketlerini akış üzerinden okuyun ve ödemeleri karşılaştırın.

Bu bağımsız TypeScript SDK’sı **çalışma zamanında ek paket gerektirmez**. Sık kullanılan işlemler için `TrendyolClient` metotlarını kullanın. `client.api` üzerinden Türkiye Pazaryeri, International Marketplace ve AutoFT için [162 tipli işleme](docs/coverage.md) erişebilirsiniz.

[CHANGELOG](#changelog) · [Kurulum](#kurulum) · [Hızlı başlangıç](#hızlı-başlangıç) · [Kullanım örnekleri](#kullanım-örnekleri) · [Mimari](#mimari) · [Test](#test) · [Dağıtım](#dağıtım)

## CHANGELOG

**Son değişiklik · [Henüz sürüme girmeyen belge değişiklikleri](CHANGELOG.md#unreleased)**

[GitHub About](https://github.com/hamzaciftci/trendyol-satici-api) açıklaması artık Türkçe ve depoyu [`e-ticaret`](https://github.com/topics/e-ticaret) ile [`trendyol-satici-api`](https://github.com/topics/trendyol-satici-api) etiketlerinden bulabilirsiniz. [Katkı rehberi](CONTRIBUTING.md#review-github-about), her değişiklikte açıklamayı, site bağlantısını ve etiketleri README ile karşılaştırma adımını içeriyor.

**Son SDK sürümü · [v4.0.0](CHANGELOG.md#400---2026-12-16) · 16 Aralık 2026**

`client.api` Türkiye, International Marketplace ve AutoFT için 162 tipli işlem sunuyor. Sipariş akışı uzun tarih aralıklarını 14 günlük dönemlere bölüyor. Varsayılan olarak yalnızca GET istekleri otomatik tekrarlanıyor.

**v4’e geçiş**

Türkiye Pazaryeri’nde ürün oluştururken, onaysız ürünleri veya onaylı varyantları güncellerken iki harfli ülke kodunu `origin` alanında gönderin. AutoFT işlemleri ve `getOrigins()` için sunucunuzun dış IPv4 adresini `autoftClientIp` ile belirtin.

[Tüm değişiklikler ve geçiş notları](CHANGELOG.md)

## Kurulum

Node.js 18 veya üzeriyle [v4.0.0 sürümünün derlenmiş paketini](https://github.com/hamzaciftci/trendyol-satici-api/releases/tag/v4.0.0) kullanın. Kurulumdan önce [SHA-256 sağlama toplamını doğrulayabilirsiniz](docs/architecture.md#verify-the-release-package).

```sh
npm install https://github.com/hamzaciftci/trendyol-satici-api/releases/download/v4.0.0/trendyol-satici-api-4.0.0.tgz
```

**v3’ten mi geçiyorsunuz?** Kurulumdan önce [v4.0.0 geçiş notlarını](CHANGELOG.md#400---2026-12-16) inceleyin.

## Hızlı başlangıç

Satıştaki ilk on onaylı ürünü listelemek için test mağazanızın kimlik bilgilerini uygulamanız üzerinden aşağıdaki üç ortam değişkenine yükleyin. Bu bilgileri kaynak koduna veya loglara yazmayın. Erişim için [Partner Paneli’ne](https://partner.trendyol.com/) ve [sandbox kurulumuna](docs/usage.tr.md#test-ortamı) bakın.

> [!IMPORTANT]
> `environment: 'sandbox'` değerini açıkça belirtin. Bu alanı atlarsanız SDK **production** ortamına bağlanır.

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

Her satır bir içerik kimliğini ve varyant sayısını gösterir. Sayfa boşsa çıktı üretilmez. `data` alanını okumadan önce `success` değerini kontrol edin. Doğrulama ve akış sırasında oluşabilecek istisnaları ayrıca ele alın.

## Kullanım örnekleri

| İşlem | Başlangıç metodu | Dikkat edilecek nokta |
| --- | --- | --- |
| [Ürün oluşturma](examples/v2/urun-yaratma.ts) | `createProductV2` | Türkiye’de iki harfli menşei kodu kullanın. İçeriği kimlikle, varyantı barkodla güncelleyin. |
| [Stok eşitleme](docs/usage.tr.md#stok-fiyat-ve-toplu-işlem) | `updatePriceAndInventory` | Yalnız değişiklikleri gönderin. Dönen toplu işlem kimliğiyle `getBatchRequestResult` çağırıp her satırı kontrol edin. |
| [Sipariş akışını okuma](examples/siparis-stream.ts) | `streamShipmentPackages` | Tarih aralıklarını bölmek ve sayfaları sırayla okumak için asenkron yineleyiciyi kullanın. |
| [Dijital teslimat](examples/digital-goods-teslimat.ts) | `sendDigitalDelivery` | Önce sandbox ortamında paket türünü kontrol edin. Teslimat müşteriye SMS ve e-posta gönderebilir. |
| [4P etiketlerini alma](examples/yurtdisi-araciligi-is4p.ts) | `getCommonLabelsWithProductLabels` | Kargo ve ürün etiketlerini birlikte istemeden önce `is4P` alanını kontrol edin. |
| [Ödeme mutabakatı](docs/usage.tr.md#finans) | `getSettlements` | İşlem türlerini belirtin ve en fazla 15 günlük bir tarih aralığı kullanın. |

İade, müşteri soruları, dosya yükleme, yurt dışı mağazalar ve AutoFT için [kullanım kılavuzuna](docs/usage.tr.md) bakın. Trendyol rehberleri ile OpenAPI tanımları arasındaki farklar [servis kataloğunda](docs/coverage.md) ve [duyuru incelemesinde](docs/changelog-audit.md) açıklanır.

## Mimari

[Üst düzey metotlar](src/client.ts) uzun sipariş sorgularını bölme gibi işleri üstlenir. [API katmanı](src/api.ts), [OpenAPI sözleşmelerinden](src/generated.ts) üretilen tiplere `RequestOf` ve `ResponseOf` ile erişim sağlar. İki katman da kimlik doğrulama, zaman aşımı ve tekrarlar için aynı [HTTP istemcisini](src/http.ts) kullanır.

Varsayılan ayarlarda belirli geçici HTTP hatalarında yalnızca GET istekleri tekrarlanır. İsteğe bağlı hız sınırı her istemciye özeldir. Aynı satıcı hesabını kullanan süreçler arasında kotayı ortak yönetin.

[Mimari diyagramı ve istek akışı](docs/architecture.md) · [Trendyol Geliştirici Portalı](https://developers.trendyol.com/) · [API referansı](https://developers.trendyol.com/reference) · [Trendyol duyuruları](https://developers.trendyol.com/changelog/changelog)

## Test

```sh
git clone https://github.com/hamzaciftci/trendyol-satici-api.git
cd trendyol-satici-api
npm ci --ignore-scripts
npm run check
```

`npm run check` paketi derler, TypeScript tiplerini denetler ve Jest testlerini yerelde çalıştırır. Yalnız Jest için `npm test` kullanın. [GitHub Actions](https://github.com/hamzaciftci/trendyol-satici-api/blob/main/.github/workflows/sdk.yml) ayrıca Node.js 18 ve 24 ile paketi ayrı bir dizine kurar. Eski `npm run test:legacy` komutu gerçek API’ye bağlanabilir.

## Dağıtım

SDK uygulamanızın içinde çalışır. Yerelde paket oluşturmak için sırasıyla `npm run build` ve `npm pack --ignore-scripts` çalıştırın. Dağıtım için [sürüm paketini](https://github.com/hamzaciftci/trendyol-satici-api/releases) projenizde sabitleyin ve kilit dosyasını sürüm kontrolüne ekleyin. Ayrı kimlik bilgileriyle `production` ortamına geçmeden önce satıcı izinlerini sandbox ortamında doğrulayın.

[Katkı rehberi](https://github.com/hamzaciftci/trendyol-satici-api/blob/main/CONTRIBUTING.md) · [Güvenlik](https://github.com/hamzaciftci/trendyol-satici-api/blob/main/SECURITY.md) · [Sürüm notları](CHANGELOG.md) · [MIT lisansı](LICENSE)
