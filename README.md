![Trendyol Satıcı API — Node.js için TypeScript SDK](https://raw.githubusercontent.com/hamzaciftci/trendyol-satici-api/main/assets/banner.tr.svg)

**Türkçe** · [English](README.en.md) · [Kullanım kılavuzu](docs/usage.tr.md) · [API kapsamı](docs/coverage.md) · [Sürümler](https://github.com/hamzaciftci/trendyol-satici-api/releases)

[![SDK checks](https://github.com/hamzaciftci/trendyol-satici-api/actions/workflows/sdk.yml/badge.svg?branch=main)](https://github.com/hamzaciftci/trendyol-satici-api/actions/workflows/sdk.yml) [![GitHub Release](https://img.shields.io/github/v/release/hamzaciftci/trendyol-satici-api?label=release&color=CE550C)](https://github.com/hamzaciftci/trendyol-satici-api/releases/latest) [![Node.js 18+](https://img.shields.io/badge/Node.js-18%2B-417E38?logo=nodedotjs&logoColor=white)](package.json) [![TypeScript 5](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://github.com/hamzaciftci/trendyol-satici-api/blob/main/tsconfig.json) [![MIT](https://img.shields.io/badge/license-MIT-57534E)](LICENSE)

# Trendyol Satıcı API

**Trendyol mağazanızı kendi stok, sipariş veya muhasebe yazılımınıza bağlayın.** Bu açık kaynaklı Node.js kütüphanesi, geliştiricilere Trendyol’dan veri okumak ve mağazaya güncelleme göndermek için hazır fonksiyonlar sunar.

Mağazanızda M beden bir tişörtün sonuncusunu sattığınızı düşünün. Kasa yazılımınız o bedenin barkodunu ve yeni stok miktarını (`0`) Trendyol’a gönderebilir. Böylece satıcı panelinde ürünü arayıp stok miktarını elle değiştirmeniz gerekmez. S ve L bedenlerinin stokları aynı kalır.

| İşiniz | Uygulamanız ne yapabilir? | Ne kazanırsınız? |
| --- | --- | --- |
| Sipariş hazırlığı | Yeni siparişleri deponun hazırlık listesine aktarabilir. | Paket bilgilerini tek tek kopyalamazsınız. |
| Toplu stok ve fiyat güncelleme | Değişen ürünleri birlikte gönderip her satırın sonucunu kontrol edebilir. | Yalnızca güncellenemeyen ürünleri inceleyebilirsiniz. |
| Ödeme kontrolü | Trendyol ödeme kayıtlarını muhasebe yazılımınıza aktarabilir. | Ödemeleri satışlarınızla aynı ekranda karşılaştırabilirsiniz. |

**Kurunca eşitleme kendiliğinden başlar mı?** Hayır. Geliştiriciniz bu bağımsız yazılım geliştirme kitini (SDK) uygulamanıza ekler. Hangi ürünlerin ne zaman güncelleneceğini ve başarısız işlemlerin nasıl takip edileceğini uygulamanız belirler. Siz kendi ekranlarınızı kullanmaya devam edersiniz.

**Denemek için ne gerekir?** JavaScript veya TypeScript kullanabilirsiniz. İlk kurulum kontrolü için Trendyol hesabı gerekmez. Ürünleri listelemek için Trendyol test mağazasına erişiminiz olmalı.

[Kurulum](#kurulum) · [Hızlı başlangıç](#hızlı-başlangıç) · [Kullanım örnekleri](#kullanım-örnekleri) · [Mimari](#mimari) · [Test](#test) · [Dağıtım](#dağıtım) · [CHANGELOG](#changelog)

## Kurulum

### 1. Node.js ve npm sürümlerini kontrol edin

Terminalde şu iki komutu çalıştırın.

```sh
node --version
npm --version
```

SDK için Node.js 18 veya üzeri ve paket yöneticisi npm gerekir. Komutlar bulunamazsa [Node.js’in LTS sürümünü](https://nodejs.org/) npm ile birlikte kurup terminali yeniden açın. Aşağıdaki ayar dosyasını doğrudan kullanmak için Node.js 22 veya üzerini öneririz.

### 2. Proje klasörünü hazırlayın

**Mevcut bir projeniz varsa** terminalde `package.json` dosyanızın bulunduğu klasöre geçip 3. adıma atlayın.

**Sıfırdan deniyorsanız** ayrı bir klasör oluşturun. `npm init -y` bu klasörde projenizin `package.json` dosyasını oluşturur.

```sh
mkdir trendyol-demo
cd trendyol-demo
npm init -y
```

### 3. Paketi kurun

Proje klasöründe [v4.0.0 sürümünün derlenmiş paketini](https://github.com/hamzaciftci/trendyol-satici-api/releases/tag/v4.0.0) GitHub’dan kurun. Önce [SHA-256 sağlama toplamını doğrulayabilirsiniz](docs/architecture.md#verify-the-release-package). v3 kullanıyorsanız [geçiş notlarını](CHANGELOG.md#400---2026-12-16) inceleyin.

```sh
npm install --ignore-scripts https://github.com/hamzaciftci/trendyol-satici-api/releases/download/v4.0.0/trendyol-satici-api-4.0.0.tgz
```

### 4. Kurulumu hesap kullanmadan doğrulayın

Aynı klasörde aşağıdaki komutu çalıştırın. Komut Trendyol’a bağlanmadan kurulu sürümü okur ve ürünün menşe ülkesini iki harfli koda çevirir.

```sh
node -e "const sdk = require('trendyol-satici-api'); console.log(sdk.SDK_VERSION, sdk.normalizeProductOrigin('Türkiye'))"
```

`4.0.0 TR` görüyorsanız kurulum tamamdır.

## Hızlı başlangıç

Bu örnek **yalnızca test mağazasından veri okur**. Satışta olan en fazla 10 onaylı ürünü listeler. Ürünleri, fiyatları veya stokları değiştirmez.

### Test mağazasına erişim alın

[Trendyol’un test ortamı rehberini](https://developers.trendyol.com/docs/3-canl%C4%B1-test-ortam-bilgileri) izleyerek uygulamayı çalıştıracağınız ağın çıkış IP adresine erişim izni verin. Test satıcı panelinde **Hesap Bilgilerim** bölümünden test mağazanızın satıcı numarasını, API anahtarını ve API gizli anahtarını alın. [Canlı paneldeki](https://partner.trendyol.com/) bilgiler farklıdır.

Proje klasörünün **bir üstünde**, Git deposunun dışında `trendyol-sandbox.env` adlı bir dosya oluşturun. Her satırda `=` işaretinden sonra sırasıyla satıcı numaranızı, API anahtarınızı ve API gizli anahtarınızı yazın. Bu değerleri koda, Git’e veya günlüklere eklemeyin.

```dotenv
TRENDYOL_SANDBOX_SUPPLIER_ID=
TRENDYOL_SANDBOX_API_KEY=
TRENDYOL_SANDBOX_API_SECRET=
```

### Ürünleri okuyan dosyayı oluşturun

`package.json` ile aynı klasörde `products.cjs` dosyasını oluşturup aşağıdaki JavaScript kodunu kaydedin.

> [!IMPORTANT]
> `environment: 'sandbox'` ayarını koruyun. Bu ayarı atlarsanız SDK **canlı mağaza ortamına** (`production`) bağlanır.

```js
const { TrendyolClient } = require('trendyol-satici-api');

async function listProducts() {
  const supplierId = process.env.TRENDYOL_SANDBOX_SUPPLIER_ID;
  const apiKey = process.env.TRENDYOL_SANDBOX_API_KEY;
  const apiSecret = process.env.TRENDYOL_SANDBOX_API_SECRET;
  if (!supplierId || !apiKey || !apiSecret) {
    throw new Error('Test mağazası bilgileri eksik');
  }

  const client = new TrendyolClient({
    supplierId,
    apiKey,
    apiSecret,
    environment: 'sandbox',
    rateLimiting: true,
  });

  const result = await client.getApprovedProductsV2({ status: 'onSale', size: 10 });
  if (!result.success) throw new Error('Ürün sorgusu başarısız (' + result.statusCode + ')');

  const products = result.data?.content ?? [];
  if (products.length === 0) console.log('Satışta ürün bulunamadı.');
  for (const product of products) {
    console.log(product.contentId, product.variants?.length ?? 0);
  }
}

listProducts().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
```

### Çalıştırın ve sonucu kontrol edin

Node.js 22 veya üzeriyle proje klasöründe şu komutu çalıştırın. Node.js dosyadaki değerleri programın `process.env` üzerinden okuyabileceği ortam değişkenlerine yükler. **Aynı adla önceden tanımlanmış ortam değişkenleri dosyadaki değerlere göre önceliklidir.** Bunların test mağazanıza ait olduğunu kontrol edin.

```sh
node --env-file=../trendyol-sandbox.env products.cjs
```

Daha eski bir Node.js sürümünde üç değişkeni önce çalıştırma ortamınızda tanımlayın. Değişkenler zaten tanımlıysa `node products.cjs` yeterlidir.

| Terminalde gördüğünüz sonuç | Anlamı ve sonraki adım |
| --- | --- |
| Örneğin `12345 3` | İçerik kimliği `12345` olan ürünün üç varyantı var. İkinci sayı beden veya renk gibi seçeneklerin sayısını gösterir. |
| `Satışta ürün bulunamadı.` | Sorgu başarılı oldu. Test mağazasında satışta olan onaylı bir ürün bulunamadı. |
| `Test mağazası bilgileri eksik` | Program istek göndermeden durdu. Üç değişkenin de dolu olduğunu kontrol edin. |
| `401` veya `403` | Test mağazasının kimlik bilgilerini ve ürün okuma yetkisini kontrol edin. |
| `503` | [Test ortamı için izin verilen IP adreslerini](docs/usage.tr.md#test-ortamı) kontrol edin. Erişim izni varsa daha sonra tekrar deneyin. |

## Kullanım örnekleri

İlk örnekteki gibi `data` alanını okumadan önce `success` değerini kontrol edin. Doğrulama ve akış sırasında oluşabilecek istisnaları ayrıca ele alın.

| İşlem | Başlangıç metodu | Dikkat edilecek nokta |
| --- | --- | --- |
| [Ürün oluşturma](examples/v2/urun-yaratma.ts) | `createProductV2` | Türkiye’de iki harfli menşei kodu kullanın. İçeriği kimlikle, varyantı barkodla güncelleyin. |
| [Stok eşitleme](docs/usage.tr.md#stok-fiyat-ve-toplu-işlem) | `updatePriceAndInventory` | Yalnız değişiklikleri gönderin. Dönen toplu işlem kimliğiyle `getBatchRequestResult` çağırıp her satırı kontrol edin. |
| [Sipariş akışını okuma](examples/siparis-stream.ts) | `streamShipmentPackages` | SDK uzun sorguları 14 günlük dönemlere böler ve sayfaları sırayla okur. |
| [Dijital teslimat](examples/digital-goods-teslimat.ts) | `sendDigitalDelivery` | Önce sandbox ortamında paket türünü kontrol edin. Teslimat müşteriye SMS ve e-posta gönderebilir. |
| [4P etiketlerini alma](examples/yurtdisi-araciligi-is4p.ts) | `getCommonLabelsWithProductLabels` | Kargo ve ürün etiketlerini birlikte istemeden önce `is4P` alanını kontrol edin. |
| [Ödeme mutabakatı](docs/usage.tr.md#finans) | `getSettlements` | İşlem türlerini belirtin ve en fazla 15 günlük bir tarih aralığı kullanın. |

İade, müşteri soruları, dosya yükleme, yurt dışı mağazalar ve AutoFT için [kullanım kılavuzuna](docs/usage.tr.md) bakın. Trendyol rehberleri ile OpenAPI tanımları arasındaki farklar [servis kataloğunda](docs/coverage.md) ve [duyuru incelemesinde](docs/changelog-audit.md) açıklanır.

## Mimari

SDK çalışma zamanında ek paket gerektirmez. Sık kullanılan işlemler için `TrendyolClient` metotlarını kullanın. `client.api` üzerinden Türkiye Pazaryeri, International Marketplace ve AutoFT için [162 tipli işleme](docs/coverage.md) erişebilirsiniz.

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

## CHANGELOG

**Son değişiklik · [Henüz sürüme girmeyen belge değişiklikleri](CHANGELOG.md#unreleased)**

Yeni rehberle kurulumu Trendyol hesabı olmadan doğrulayabilir, ardından test mağazasındaki ürünleri değiştirmeden listeleyebilirsiniz.

**Son SDK sürümü · [v4.0.0](CHANGELOG.md#400---2026-12-16) · 16 Aralık 2026**

`client.api` Türkiye, International Marketplace ve AutoFT için 162 tipli işlem sunuyor. Sipariş akışı uzun tarih aralıklarını 14 günlük dönemlere bölüyor. Varsayılan olarak yalnızca GET istekleri otomatik tekrarlanıyor.

**v4’e geçiş**

Türkiye Pazaryeri’nde ürün oluştururken, onaysız ürünleri veya onaylı varyantları güncellerken iki harfli ülke kodunu `origin` alanında gönderin. AutoFT işlemleri ve `getOrigins()` için sunucunuzun dış IPv4 adresini `autoftClientIp` ile belirtin.

[Tüm değişiklikler ve geçiş notları](CHANGELOG.md)

[Katkı rehberi](https://github.com/hamzaciftci/trendyol-satici-api/blob/main/CONTRIBUTING.md) · [GitHub About kontrolü](CONTRIBUTING.md#review-github-about) · [Güvenlik](https://github.com/hamzaciftci/trendyol-satici-api/blob/main/SECURITY.md) · [Sürüm notları](CHANGELOG.md) · [MIT lisansı](LICENSE)
