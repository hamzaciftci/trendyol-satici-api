# Changelog

Tüm önemli değişiklikler bu dosyada belgelenir.

Format [Keep a Changelog](https://keepachangelog.com/en/1.0.0/) standardına,
versiyonlama [Semantic Versioning](https://semver.org/lang/tr/) standardına uygundur.

## Unreleased

### Dokümantasyon

- [Türkçe](README.md) ve [İngilizce](README.en.md) başlangıç rehberleri, Trendyol mağazanızı kendi yazılımınıza nasıl bağlayabileceğinizi örneklerle açıklıyor. Kurulumu satıcı hesabı olmadan doğrulayabilir, ardından test mağazanızda salt okunur bir ürün sorgusu çalıştırabilirsiniz.
- [Türkçe](README.md#changelog) ve [İngilizce](README.en.md#changelog) README özetleri artık v4’e geçerken hangi işlemlerde `origin` ve `autoftClientIp` gerektiğini açıklıyor ve katkıda bulunanları GitHub About kontrolüne yönlendiriyor.
- GitHub About açıklaması Türkçeleştirildi. Mevcut etiketlere `e-ticaret` ve `trendyol-satici-api` eklendi. [Katkı rehberine](CONTRIBUTING.md#review-github-about) her değişiklikte About alanını kontrol etme adımı eklendi.
- [Türkçe README](README.md) ana sayfa oldu. [İngilizce README](README.en.md) ayrı dosyaya taşındı. İki dilde de son değişikliği ve yayımlanan son SDK sürümünü gösteren bir CHANGELOG bölümü eklendi.
- [Türkçe](docs/usage.tr.md) ve [İngilizce](docs/usage.md) kullanım kılavuzları, [mimari diyagramı](docs/architecture.md) ve [güvenlik bildirim yönergesi](SECURITY.md) eklendi.

## [4.0.0] - 2026-12-16

[GitHub Release ve SHA256SUMS](https://github.com/hamzaciftci/trendyol-satici-api/releases/tag/v4.0.0) · [Türkçe kullanım kılavuzu](docs/usage.tr.md)

[Servis kapsamı](docs/coverage.md) ve [duyuru incelemesi](docs/changelog-audit.md) belge farklılıklarını ve doğrulama sınırlarını açıklar.

### Geçiş gerektiren değişiklikler

- Türkiye Pazaryeri için 30 Kasım duyurusu, bağımsız `origin` alanını 16 Aralık 2026 itibarıyla zorunlu kılıyor. Oluşturma, onaysız ürün ve onaylı varyant güncelleme isteklerinde iki harfli kod kullanın. `PRODUCT_ORIGINS` pazaryeri kodlarını, `getOrigins()` AutoFT isimlerini sağlar.
- `deliveryDuration` bugün kargoda için 0, en geç yarın için 1. Eski `1 + SAME_DAY_SHIPPING` birleşimi 0'a dönüştürülüyor. `fastDeliveryType` artık gönderilmiyor. V1 ürün rehberindeki kapanış tarihi 15 Ekim 2026.
- Dijital teslimat için rehberdeki `PUT .../alternative-delivery` yolu kullanılıyor. OpenAPI farklı bir yol gösteriyor. Gönderim müşteriye SMS ve e-posta iletebildiği için canlı kullanımdan önce stage doğrulaması gerekiyor.
- AutoFT için `getOrigins()` ve üretilen 13 metotta sunucunun dış IPv4 adresini `autoftClientIp` ile belirtin. SDK `x-clientip`, `x-agentname` ve `x-correlationid` başlıklarını üretir.
- Otomatik tekrar varsayılan olarak GET ile sınırlı. `Retry-After` süre sınırı aşılırsa erken tekrar yapılmıyor. `User-Agent` satıcı ID ve entegratör adıyla oluşturuluyor.
- Siparişlerde tek sorgu aralığı en fazla 14 gün. `getRecentOrders` ve `streamShipmentPackages` uzun aralıkları böler. Akışta eksik veya yinelenen cursor hata verir.

### Eklenenler

- Türkiye, International Marketplace ve AutoFT için `client.api` altında 162 tipli OpenAPI metodu. `src/generated.ts`, `scripts/generate-api.py` ile üretiliyor.
- Stok ve fiyat sorgulama, güncelleme, toplu işlem sonucunu okuma, LUXE kanalları, barkod listesi, kargo sağlayıcıları ve Romanya SGR desteği.
- Sayfalı paketler, ödeme yöntemi, satış kanalı, CEE koli ölçüleri, alternatif teslim ve iade bildirimleri, uluslararası etiketler.
- Fatura, garanti belgesi, marka ve iade ekleri için multipart gönderimi. Stage testleri ve production üzerinden stage IP listesi yönetimi.
- Ödeme emri, kargo faturası ve tarih filtreleri. Sayısal ödeme tarihleri `Europe/Istanbul` saatine göre biçimlendiriliyor.
- Mağaza ve listeleme kotasına bağlı isteğe bağlı hız sınırlaması. Derleme, tip denetimi ve yerel Jest testlerini birleştiren `npm run check`.

> Aşağıdaki kayıtlar ilgili sürümün tarihsel davranışını anlatır. Güncel kullanım için [Türkçe README](README.md) dosyasına bakın.

## [3.0.0] - 2026-07-06

Trendyol resmi changelog'undaki 05.03.2026 → 26.06.2026 arasi tum guncellemeler uygulandi.
Resmi kaynak: https://developers.trendyol.com/changelog/changelog

### BREAKING (major surum nedenleri)
- **`CreateProductV2Item.origin` artik ZORUNLU** (13.05.2026 changelog; 30 Haziran 2026 itibariyla Trendyol tarafinda zorunlu). `createProductV2()` origin olmadan hata firlatir.
- **`sendDigitalDelivery()` resmi API'ye uyarlandi**: HTTP metodu POST→PUT, endpoint `alternative-deliver`→`alternative-delivery-digital`, istek govdesi `{ isPhoneNumber, trackingInfo, params: { digitalCode } }` bicimine cevrildi. `trackingInfo` (musteri telefonu) artik zorunlu parametre.
- **`updateDeliveryOptionV2()` endpoint duzeltmesi**: `delivery-option-update` → `delivery-info-bulk-update` (resmi endpoint). Resmi alan adi `deliveryOptions` (cogul); eski `deliveryOption` alani geriye uyumlu olarak kabul edilip otomatik donusturulur.
- `TrendyolClient` HTTP katmani yeniden yazildi (`src/http.ts`); varsayilan olarak 429/5xx yanitlarinda otomatik retry yapilir (`retry: false` ile kapatilabilir).

### Eklendi
- **Siparis Paketleri Stream (02.06.2026)**
  - `getShipmentPackagesStream()` - cursor tabanli tek sayfa sorgusu (`hasMore` + `nextCursor`; totalElements/totalPages/page DONMEZ)
  - `streamShipmentPackages()` - async iterator: `for await (const pkg of client.streamShipmentPackages({...}))`
  - Son 3 aylik veri, 10.000 kayit limiti olmadan taranabilir
- **getShipmentPackage 10.000 kayit limiti (02.06.2026, 8 Haziran 2026'dan itibaren)**: `getOrders()` limit asan page*size kombinasyonlarinda aciklayici hata firlatir ve stream servisine yonlendirir
- **Origin / Mensei (13.05.2026)**
  - `getOrigins()` - gecerli mensei degerleri lookup servisi
  - `origin` alani: `CreateProductV2Item` (zorunlu), `UpdateUnapprovedProductV2Item`, `UpdateApprovedVariantV2Item`, `TrendyolProduct` (v1), filtre parametreleri (`UnapprovedProductFiltersV2`, `ApprovedProductFiltersV2`) ve yanit modelleri (`UnapprovedProductV2`, `ApprovedProductVariantV2`)
  - `ProductOrigin` / `KnownOrigin` tipleri (bilinen degerler icin autocomplete)
  - Attribute uzerinden mensei gonderimi deprecated olarak isaretlendi
- **Yurt Disi Araciligi / 4P (20.04.2026, Romanya)**
  - `TrendyolOrder.is4P` alani (webhook ve getShipmentPackages)
  - `getCommonLabelsWithProductLabels()` - AB Urun Etiketi & Kargo Etiketi servisi (PDF/ZPL)
  - is4P siparislerde fatura adresi / iade musteri adinin "DSM Grup Danismanlik" donebilecegi tip dokumantasyonuna eklendi
  - Ornek: `examples/yurtdisi-araciligi-is4p.ts`
- **Urun Video Servisleri (08.04.2026)**
  - `createProductVideo()` - video yukleme (validasyonlar: title 3-50, description ≤500, URL formati, max 100 contentId)
  - `getProductVideos()` - listeleme / islem & onay durumu takibi (IN_PROGRESS/SUCCESS/FAILED, isApproved)
  - Ornek: `examples/video-yukleme.ts`
- **Siparis alan degisiklikleri (02.04.2026 + 25.02.2026)**
  - Yeni alanlar: `shipmentNumber`, `is4P`, `commercial`, `micro`, `3pByTrendyol`, `invoiceStatus`, `etgbNo`, `etgbDate`, `createdBy`, `originPackageIds`
  - Satir seviyesi yeni alanlar: `cancelledBy`, `cancelReason`, `cancelReasonCode`, `productOrigin`, `commission`
  - `OrderFilters.shipmentPackageIds` dizi destegi (max 50 ID)
- **Finans - Platform Hizmet Bedeli (18.03.2026)**
  - `OtherFinancialsFilters.transactionSubType` (`'PlatformServiceFee'`)
  - Validasyon: yalnizca `DeductionInvoices` ile birlikte kullanilabilir; aksi halde aciklayici hata
- **Soru & Cevap servis limitleri (17.03.2026)**
  - `rateLimiting: true` config'i ile istemci tarafi rate limiter (soru cekme 1000/dk, cevaplama 500/dk)
  - `RateLimiter` sinifi ve `TRENDYOL_RATE_LIMITS` sabitleri disa acildi
- **Digital Goods yardimcilari (16.03.2026)**
  - `isDigitalGoodsOrder()`, `getDigitalGoodsLines()` (hem client metodu hem standalone util)
  - `isDigitalGoodsBusinessUnitError()` - `digital.good.business.unit.not.valid` hatasini programatik yakalama
  - Ornek: `examples/digital-goods-teslimat.ts`
- **Stage Musteri Sorusu Olusturma (26.06.2026)**
  - `createStageQuestion()` - yalnizca `environment: 'sandbox'` istemcilerde calisir (production'da SDK hata firlatir)
  - Ornek: `examples/stage-soru-olusturma.ts`
- **HTTP katmani (`src/http.ts`)**
  - Timeout, 429/5xx exponential backoff retry, `Retry-After` basligi destegi
  - JSON parse hatasi yonetimi, Trendyol hata govdesi normalize (`ApiResponse.errors[]`)
  - User-Agent surumu package.json'dan okunur
  - Basic auth basligi yalnizca istek aninda uretilir; hata mesajlarina credential sizmasi engellenir
  - `TrendyolConfig.timeout`, `TrendyolConfig.retry` ayarlari

### Degistirildi
- `getOrders()` / `getRecentOrders()` 30 gun siniri hata mesajlari stream servisine yonlendirme icerir (05.03.2026)
- `getQuestions()` / `answerQuestion()` JSDoc'larina resmi rate limitler eklendi
- README v2 + yeni servisler one cikarilarak guncellendi

### Notlar
- v1 urun servisleri (`getProducts`, `getProductByBarcode`, `getCategoryAttributes`) `@deprecated` olarak isaretli durumda; **10 Agustos 2026'da kapanacaktir**. v2 metodlarina gecin.
- Menşei deger formati (ulke adi vs kod) icin resmi dokumandaki belirsizlik `ProductOrigin` tipinde TODO olarak belgelendi; `getOrigins()` ciktisini esas alin.

## [2.0.1] - 2026-03-28

### Duzeltildi
- `ProductAttributeV2Request.attributeValue` → `customAttributeValue` olarak yeniden adlandirildi (Trendyol v2 API dokumantasyonu ile uyum)
- `CategoryAttributeValueV2.attributeValueName` → `attributeValue` olarak duzeltildi (API `attributeValue` donuyor)
- `ContentAttributeV2` ic ice dizi yapi (`attributeValues[]`) → duz yapi (`attributeValue: string`, `attributeValueId?: number`) olarak duzeltildi
- `UnapprovedProductV2.attributes` tipi `ProductAttributeV2Request[]` → `VariantAttributeV2[]` olarak duzeltildi
- `ApprovedProductFiltersV2`'e `contentId` filtresi eklendi
- `ApprovedProductFiltersV2.status`'a `'notOnSale'` degeri eklendi
- `getApprovedProductsV2()` metoduna `contentId` parametre destegi eklendi
- Tum ornek dosyalar ve testler yeni alan adlarina gore guncellendi

> **NOT:** `customAttributeValue` degisikligi onceki surumle uyumsuz (breaking) bir degisikliktir.

## [2.0.0] - 2026-02-11

### BREAKING: Content-Based Product Model (v2)

Trendyol 10 Subat 2026 tarihinde urun servislerini barkod bazli yapidan content bazli yapiya gecirdigini duyurdu. Bu surum v2 API'ye tam uyum saglar.

**v1 servisleri 10 Agustos 2026 tarihinde kapanacaktir.**

### Eklendi
- **Urun Yaratma v2** - `createProductV2()` - Content-based urun olusturma
- **Urun Filtreleme v2**
  - `getProductBasicInfoV2()` - Barkod ile temel bilgi sorgulama
  - `getUnapprovedProductsV2()` - Onaysiz urunleri filtreleme (red nedenleri dahil)
  - `getApprovedProductsV2()` - Onayli urunleri filtreleme (content + varyant yapisi)
- **Urun Guncelleme v2**
  - `updateUnapprovedProductV2()` - Onaysiz urun guncelleme
  - `updateApprovedContentV2()` - Onayli urun content guncelleme
  - `updateApprovedVariantV2()` - Onayli urun varyant guncelleme
  - `updateDeliveryOptionV2()` - Teslimat bilgisi guncelleme
- **Kategori v2**
  - `getCategoryAttributesV2()` - Kategori ozellik listesi (varianter, slicer, allowMultiple)
  - `getCategoryAttributeValuesV2()` - Ozellik degerleri (sayfalamali)
- v2 TypeScript tipleri: `ApprovedProductV2`, `UnapprovedProductV2`, `ProductBasicInfoV2`, `CategoryAttributeV2` vb.
- `PaginatedResponseV2` - nextPageToken destekli sayfalama
- `BatchRequestResponse` tipi
- Jest test altyapisi (26 test)
- `examples/v2/` ornek dosyalari (5 adet)
- Migration guide (README icinde)

### Degisti
- Paket versiyonu 2.0.0'a yukseltildi
- `getProducts()`, `getProductByBarcode()`, `getCategoryAttributes()` metodlari `@deprecated` olarak isaretlendi
- README tamamen yeniden yazildi (v2 gecis rehberi, ornek payload'lar, migration guide)
- Test altyapisi Jest'e gecti (`npm test` artik Jest calistirir)
- `npm run test:legacy` ile eski test script'i calistirilabilir

## [1.2.0] - 2026-01-13

### Eklendi
- 🏷️ **İndirim Görüntüleme Bilgileri** - Siparişte uygulanan indirimlerin detay bilgileri
  - `discountDisplays` alanı `TrendyolOrder` arayüzüne eklendi
  - `DiscountDisplay` arayüzü eklendi (`displayName`, `discountAmount`)
  - getShipmentPackages servisi ve webhook model desteği

### API Değişiklikleri (Ocak 2026)
Trendyol'un duyurduğu API değişikliklerine uyum sağlandı:

#### Sipariş Paketleri (getShipmentPackages)
- `discountDisplays` alanı eklendi - Siparişte uygulanan indirim detayları
  - `displayName`: İndirim adı (örn: "Sepette %20 İndirim", "Trendyol Plus'a Özel Fiyat")
  - `discountAmount`: İndirim tutarı

> **Referans:** 
> - https://developers.trendyol.com/docs/marketplace/siparis-entegrasyonu/siparis-paketlerini-cekme
> - https://developers.trendyol.com/docs/marketplace/webhook/webhook-model

## [1.1.0] - 2026-01-08

### Eklendi
- 📦 **İade (Claims) Servisi** - Trendyol'un yeni iade API'si için tam destek
  - `getClaims()` - İade taleplerini listele
  - `getRecentClaims()` - Son X günün iade taleplerini getir
  - `getClaimIssueReasons()` - İade nedenlerini getir
- `TrendyolClaim`, `TrendyolClaimItem`, `ClaimFilters` TypeScript tipleri
- `ClaimIssueReason` arayüzü
- Claims endpoint'leri (`CLAIMS_ENDPOINTS`)

### Değişti
- 📝 README.md güncellendi - Claims servisi dokümantasyonu eklendi
- 🧪 Test dosyasına claims testi eklendi

### API Değişiklikleri (2 Şubat 2026)
Trendyol'un duyurduğu API değişikliklerine uyum sağlandı:

#### İade Paketleri (Claims)
- `content/id` → `claimId` (alan ismi değişikliği)
- `vatBaseAmount` → `vatRate` (alan ismi değişikliği)

## [1.0.0] - 2026-01-08

### Eklendi
- 🚀 İlk sürüm
- **Ürün Yönetimi**
  - `getProducts()` - Ürün listesi
  - `getProductByBarcode()` - Barkodla ürün arama
- **Sipariş Yönetimi**
  - `getOrders()` - Sipariş listesi
  - `getRecentOrders()` - Son X günün siparişleri
- **Marka Yönetimi**
  - `getBrands()` - Marka listesi
  - `getBrandByName()` - İsimle marka arama
- **Kategori Yönetimi**
  - `getCategories()` - Kategori listesi
  - `getCategoryAttributes()` - Kategori özellikleri
- **Müşteri Soruları**
  - `getQuestions()` - Müşteri soruları
  - `getUnansweredQuestions()` - Bekleyen sorular
  - `answerQuestion()` - Soru cevaplama
- **Webhook Yönetimi**
  - `getWebhooks()` - Webhook listesi
  - `createWebhook()` - Webhook oluşturma
  - `deleteWebhook()` - Webhook silme
- TypeScript tip desteği
- Production ve Sandbox ortam desteği
- Kapsamlı dokümantasyon

### API Değişiklikleri (2 Şubat 2026)
Trendyol'un duyurduğu API değişikliklerine uyum sağlandı:

#### Sipariş Paketleri
- Yeni alanlar: `cancelledBy`, `cancelReason`, `cancelReasonCode`, `lineTotalDiscount`, `packageTotalDiscount`
- Alan ismi değişiklikleri:
  - `id` → `shipmentPackageId`
  - `merchantId` → `sellerId`
  - `grossAmount` → `packageGrossAmount`
  - `totalDiscount` → `packageSellerDiscount`
  - `totalTyDiscount` → `packageTyDiscount`
  - `totalPrice` → `packageTotalPrice`
  - `merchantSku` → `stockCode`
  - `productCode` → `contentId`
  - `vatBaseAmount` → `vatRate`
- Kaldırılan alanlar: `sku`, `scheduledDeliveryStoreId`, `agreedDeliveryDateExtendible`, `groupDeal`, vb.

---

[1.1.0]: https://github.com/hamzaciftci/trendyol-satici-api/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/hamzaciftci/trendyol-satici-api/tree/v1.0.0
[4.0.0]: https://github.com/hamzaciftci/trendyol-satici-api/compare/v3.0.0...v4.0.0
