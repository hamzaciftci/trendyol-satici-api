# Trendyol servis kapsamı

16 Aralık 2026 · [Türkiye](https://developers.trendyol.com/llms.txt) · [Türkiye, İngilizce](https://developers.trendyol.com/v2.0/llms.txt) · [International](https://developers.trendyol.com/v3.0/llms.txt) · [Duyuru incelemesi](changelog-audit.md)

Üç dizinde 288 rehber girdisi, 240 API referansı ve aynı changelog sayfasına üç bağlantı var. İngilizce Türkiye referansındaki 78 işlem Türkçe katalogda da bulunuyor. Tekil SDK sözleşmesi sayısı 162. Rehber tablosunda bilgi sayfaları, eski sürümler ve bazı yardımcı metotlar da yer alıyor. Bir bağlantının listelenmesi canlı işlem doğrulaması anlamına gelmez.

## Kullanım ve kontrol

İşlemlere `client.api` üzerinden erişilir. Satıcı kimliği istemciden gelir. Path, query ve header değerleri parametre nesnesinin kökünde, gövde `body` içinde taşınır. TypeScript için `RequestOf<K>` ve `ResponseOf<K>` kullanılabilir. Dosya alanı `{ filename, contentType, data: Uint8Array }` biçimindedir. Uluslararası işlemlerde `storeFrontCode` seçin. İlgili servisler için `acceptLanguage` ayarlanabilir.

OpenAPI sözleşmelerini yeniden kontrol etmek için Python 3.10+ ile `python scripts/generate-api.py --live --check` çalıştırın. Değişiklikleri inceleyip üretmek için aynı komuttan `--check` seçeneğini çıkarın. Sonrasında `npm run check` çalıştırın. Üretici yalnız referansları işler. Rehberleri ve duyuruları ayrıca karşılaştırın.

## Kaynaklar uyuşmadığında

- Her iki pazarda sipariş sorgusu için V2 rehberindeki `/v2/orders`, dijital teslimat için Türkiye rehberindeki `/alternative-delivery` kullanılır. Stream ayrı yoldadır.
- Manuel teslimat ve iade için üst düzey metotlar Türkiye rehberini, `client.api` referans yollarını kullanır. Bölgesel iadelerde Europe ve Gulf referanslarının özel yolları korunur. Ret talebinde rehberdeki gibi açıklama ve kimlikler URL sorgusuna, ekler forma gider. URL’yi günlüklerde kaydetmeyin.
- Türkiye için menşei kod listesi esas alındı. AutoFT ad listesi ayrı bir servistir. Uluslararası oluşturma rehberi menşeiyi isteğe bağlı gösteriyor. Ülke ve kategoriye özgü zorunlulukları hedef pazarda doğrulayın.
- Ürün limiti yapılandırması istemci örneğine özeldir. Dağıtık süreçlerde ortak kota için harici koordinasyon gerekir. Paket, hesaba özel yetki ve satıcı limitlerini uzaktan sorgulamaz.
- Birkaç eski iç bağlantı doğrudan erişilemedi. Güncel dizinlerdeki karşılıkları esas alındı. [AB etiket rehberi](https://developers.trendyol.com/docs/ab-ürün-etiketi-ile-birlikte-ortak-etiket-barkodun-alınması) ayrıca incelendi. `getCommonLabelsWithProductLabels` hem listeyi hem de data zarfını işler.
- API HealthCheck, eğitim, harici E-Faturam ve destek sayfaları birer başvuru kaynağıdır. Kullanımdan kaldırılmış V1 yazma işlemleri yeniden eklenmedi.

## Türkiye

| Rehber | SDK veya kapsam |
|---|---|
| [Pazaryeri İş Modelleri](https://developers.trendyol.com/docs/pazaryeri-i%CC%87%C5%9F-modelleri-1) | İş modeli ve başlangıç · TrendyolClient |
| [Entegrasyon Servislerine Genel Bakış](https://developers.trendyol.com/docs/getting-started) | İş modeli ve başlangıç · TrendyolClient |
| [1. Servis Limitleri](https://developers.trendyol.com/docs/1-servis-limitleri) | Grup limitleri · src/rate-limit.ts |
| [2. Authorization](https://developers.trendyol.com/docs/2-authorization) | Ortam, Basic Auth ve User-Agent · src/client.ts |
| [3. Canlı-Test Ortam Bilgileri](https://developers.trendyol.com/docs/3-canl%C4%B1-test-ortam-bilgileri) | Ortam, Basic Auth ve User-Agent · src/client.ts |
| [4. Sıkça Sorulan Sorular](https://developers.trendyol.com/docs/5-s%C4%B1k%C3%A7a-sorulan-sorular) | Bilgilendirme, panel veya dış hizmet · SDK işlemi yok |
| [5. Nasıl Bildirim Oluşturabilirim](https://developers.trendyol.com/docs/6-nas%C4%B1l-bildirim-olu%C5%9Fturabilirim) | Bilgilendirme, panel veya dış hizmet · SDK işlemi yok |
| [Hata Kodları](https://developers.trendyol.com/docs/hata-kodlar%C4%B1) | Yanıt ve hata modeli · ApiResponse, normalizeTrendyolError |
| [Ürün V1- API Endpoint](https://developers.trendyol.com/docs/%C3%BCr%C3%BCn-api-endpoint) | Eski ürün akışı · V2 ürün metotlarına geçiş |
| [Trendyol Marka Listesi (getBrands)](https://developers.trendyol.com/docs/trendyol-marka-listesi-getbrands) | getBrands, getBrandByName |
| [Trendyol Kategori Listesi (getCategoryTree)](https://developers.trendyol.com/docs/trendyol-kategori-listesi-getcategorytree) | getCategories |
| [Trendyol Kategori - Özellik Listesi V1 (getCategoryAttributes)](https://developers.trendyol.com/docs/trendyol-kategori-%C3%B6zellik-listesi-getcategoryattributes) | Eski ürün akışı · V2 ürün metotlarına geçiş |
| [Ürün Aktarma V1 (createProducts)](https://developers.trendyol.com/docs/%C3%BCr%C3%BCn-aktarma-v2createproducts) | Eski ürün akışı · V2 ürün metotlarına geçiş |
| [Ürün Bilgisi Güncelleme V1 (updateProduct)](https://developers.trendyol.com/docs/%C3%BCr%C3%BCn-bilgisi-g%C3%BCncelleme-updateproduct) | Eski ürün akışı · V2 ürün metotlarına geçiş |
| [Stok ve Fiyat Güncelleme (updatePriceAndInventory)](https://developers.trendyol.com/docs/stok-ve-fiyat-g%C3%BCncelleme-updatepriceandinventory) | updatePriceAndInventory |
| [Ürün Silme](https://developers.trendyol.com/docs/%C3%BCr%C3%BCn-silme) | deleteProducts |
| [Toplu İşlem Kontrolü (getBatchRequestResult)](https://developers.trendyol.com/docs/toplu-i%CC%87%C5%9Flem-kontrol%C3%BC-getbatchrequestresult) | getBatchRequestResult |
| [Ürün Filtreleme V1 (filterProducts)](https://developers.trendyol.com/docs/%C3%BCr%C3%BCn-filtreleme-filterproducts) | Eski ürün akışı · V2 ürün metotlarına geçiş |
| [Ürün Arşivleme (archiveProducts)](https://developers.trendyol.com/docs/%C3%BCr%C3%BCn-ar%C5%9Fivleme) | archiveProducts |
| [Ürün Buybox Kontrol Servisi](https://developers.trendyol.com/docs/%C3%BCr%C3%BCn-buybox-kontrol-servisi) | getBuyboxInformation |
| [Ürün Kilit Kaldırma Servisi](https://developers.trendyol.com/docs/%C3%BCr%C3%BCn-kilit-kald%C4%B1rma-servisi) | unlockProducts |
| [Sipariş Süreci Akışı](https://developers.trendyol.com/docs/sipari%C5%9F-s%C3%BCreci-ak%C4%B1%C5%9F%C4%B1) | Sipariş yaşam döngüsü · TrendyolOrder, updatePackageStatus |
| [Test Siparişi Oluşturma](https://developers.trendyol.com/docs/test-sipari%C5%9Fi-olu%C5%9Fturma) | Sandbox · createTestOrder / Europe / Gulf |
| [Sipariş Paketlerini Çekme (getShipmentPackages)](https://developers.trendyol.com/docs/sipari%C5%9F-paketlerini-%C3%A7ekme-getshipmentpackages) | getShipmentPackages · V2 |
| [Sipariş Paketlerini Akış ile Çekme (getShipmentPackagesStream)](https://developers.trendyol.com/docs/sipari%C5%9F-paketlerini-ak%C4%B1%C5%9F-ile-%C3%A7ekme) | getShipmentPackagesStream, streamShipmentPackages |
| [Paket Statü Bildirimi (updatePackage)](https://developers.trendyol.com/docs/paket-stat%C3%BC-bildirimi-updatepackage) | updatePackageStatus |
| [Tedarik Edememe Bildirimi (updatePackage)](https://developers.trendyol.com/docs/tedarik-edememe-bildirimi-updatepackage) | cancelOrderPackageItem / internationalCancelPackage |
| [Sipariş Paketlerini Bölme (splitShipmentPackage)](https://developers.trendyol.com/docs/sipari%C5%9F-paketlerini-b%C3%B6lme-splitshipmentpackage) | splitShipmentPackage ve miktar bazlı bölme işlemleri |
| [Desi ve Koli Bilgisi Bildirimi (updateBoxInfo)](https://developers.trendyol.com/docs/desi-ve-koli-bilgisi-bildirimi-updateboxinfo) | updateBoxInfo · CEE ölçüleri |
| [Alternatif Teslimat İle Gönderim](https://developers.trendyol.com/docs/alternatif-teslimat-i%CC%87le-g%C3%B6nderim) | sendDigitalDelivery, processAlternativeDelivery, manuel teslim ve iade |
| [Yetkili Servis İle Gönderim](https://developers.trendyol.com/docs/yetkili-servis-i%CC%87le-g%C3%B6nderim) | deliveredByService |
| [Paket Kargo Firması Değiştirme(changeCargoProvider)](https://developers.trendyol.com/docs/paket-kargo-firmas%C4%B1-de%C4%9Fi%C5%9Ftirmechangecargoprovider) | changeCargoProvider |
| [Depo Bilgisi Güncelleme](https://developers.trendyol.com/docs/depo-bilgisi-g%C3%BCncelleme) | updateWarehouse |
| [Test Siparişlerinde Statü Güncellemeleri](https://developers.trendyol.com/docs/test-sipari%C5%9Flerinde-stat%C3%BC-g%C3%BCncellemeleri) | Sandbox · updateTestOrderStatus, updateTestClaimToWaitingInAction |
| [Adres Bilgileri](https://developers.trendyol.com/docs/adres-bilgileri) | getCountries, şehir, ilçe ve mahalle işlemleri |
| [İşçilik Bedeli Tutarı Gönderme](https://developers.trendyol.com/docs/i%CC%87%C5%9F%C3%A7ilik-bedeli-tutar%C4%B1-g%C3%B6nderme) | updateLaborCosts |
| [Kargo Firmaları](https://developers.trendyol.com/docs/kargo-firmalar%C4%B1) | Taşıyıcı kodları · getCargoProviders |
| [Sipariş Paketlerini Çekme Servisindeki İndirim Gösterimleri](https://developers.trendyol.com/docs/sipari%C5%9F-paketlerini-%C3%A7ekme-servisindeki-i%CC%87ndirim-g%C3%B6sterimleri) | İndirim alanları · TrendyolOrderLine |
| [Webhook Model](https://developers.trendyol.com/docs/webhook-model) | Webhook olay gövdesi · TrendyolOrder |
| [Webhook Yaratma](https://developers.trendyol.com/docs/webhook-yaratma) | createWebhook |
| [Webhook Listeleme](https://developers.trendyol.com/docs/webhook-listeleme) | getWebhooks |
| [Webhook Güncelleme](https://developers.trendyol.com/docs/webhook-g%C3%BCncelleme) | updateWebhook |
| [Webhook Silme](https://developers.trendyol.com/docs/webhook-silme) | deleteWebhook |
| [Webhook Aktife/Pasife Alma](https://developers.trendyol.com/docs/webhook-aktifpasif-alma) | activateWebhook, deactivateWebhook |
| [Ortak Etiket Barkod Talebi (createCommonLabel)](https://developers.trendyol.com/docs/ortak-etiket-barkod-talebi-createcommonlabel) | createCommonLabel |
| [Ortak Etiket Oluşan Barkodun Alınması (getCommonLabel)](https://developers.trendyol.com/docs/ortak-etiket-olu%C5%9Fan-barkodun-al%C4%B1nmas%C4%B1-getcommonlabel) | getCommonLabel |
| [Tazmin Entegrasyonu](https://developers.trendyol.com/docs/tazmin-entegrasyonu) | getCompensationTickets |
| [İade Süreci Akışı](https://developers.trendyol.com/docs/i%CC%87ade-s%C3%BCreci-ak%C4%B1%C5%9F%C4%B1) | İade akışı · TrendyolClaim |
| [İadesi Oluşturulan Siparişleri Çekme (getClaims)](https://developers.trendyol.com/docs/i%CC%87adesi-olu%C5%9Fturulan-sipari%C5%9Fleri-%C3%A7ekme-getclaims) | getClaims / Europe / Gulf |
| [İade Sebepleri](https://developers.trendyol.com/docs/i%CC%87ade-sebepleri) | Müşteri iade sebebi listesi · rehber |
| [İade Siparişleri Onaylama (approveClaimLineItems)](https://developers.trendyol.com/docs/i%CC%87ade-sipari%C5%9Fleri-onaylama-approveclaimlineitems) | approveClaimLineItems / Europe / Gulf |
| [İade Red Sebeplerini Çekme (getClaimsIssueReasons)](https://developers.trendyol.com/docs/i%CC%87ade-red-sebeplerini-%C3%A7ekme-getclaimsissuereasons) | getClaimIssueReasons / Europe / Gulf |
| [İade Siparişlerinde Ret Talebi Oluşturma (createClaimIssue)](https://developers.trendyol.com/docs/i%CC%87ade-sipari%C5%9Flerinde-ret-talebi-olu%C5%9Fturma-createclaimissue) | createClaimIssue / Europe / Gulf |
| [İade Audit Bilgilerini Çekme](https://developers.trendyol.com/docs/i%CC%87ade-audit-bilgilerini-%C3%A7ekme) | getClaimItemAudits, internationalGetClaimAudits… |
| [İade Talebi Oluşturma (createClaim)](https://developers.trendyol.com/docs/i%CC%87ade-talebi-olu%C5%9Fturma-createclaim) | createClaim / Europe / Gulf |
| [Müşteri Sorularını Çekme](https://developers.trendyol.com/docs/m%C3%BC%C5%9Fteri-sorular%C4%B1n%C4%B1-%C3%A7ekme) | getQuestions, getQuestion |
| [Müşteri Sorularını Cevaplama](https://developers.trendyol.com/docs/m%C3%BC%C5%9Fteri-sorular%C4%B1n%C4%B1-cevaplama) | answerQuestion |
| [Stage Ortamda Müşteri Sorusu Oluşturma](https://developers.trendyol.com/docs/stage-ortamda-m%C3%BC%C5%9Fteri-sorusu-olu%C5%9Fturma) | createStageQuestion |
| [İade ve Sevkiyat Adres Bilgileri (getSuppliersAddresses)](https://developers.trendyol.com/docs/i%CC%87ade-ve-sevkiyat-adres-bilgileri-getsuppliersaddresses) | getSuppliersAddresses |
| [Fatura Linki Gönderme (sendInvoiceLink)](https://developers.trendyol.com/docs/fatura-linki-g%C3%B6nderme-sendinvoicelink) | sendInvoiceLink |
| [Fatura Linki Silme](https://developers.trendyol.com/docs/fatura-linki-silme) | deleteInvoiceLink |
| [Fatura Dosyası Gönderme](https://developers.trendyol.com/docs/fatura-dosyas%C4%B1-g%C3%B6nderme) | uploadInvoiceFile |
| [Ürün V2- API Servisleri](https://developers.trendyol.com/docs/%C3%BCr%C3%BCn-v2-api-endpoint) | V2 ürün akışı · getCategoryAttributesV2, getCategoryAttributeValuesV2 |
| [Ürün Yaratma Akışı](https://developers.trendyol.com/docs/%C3%BCr%C3%BCn-yaratma-ak%C4%B1%C5%9F%C4%B1) | V2 ürün akışı · getCategoryAttributesV2, getCategoryAttributeValuesV2 |
| [Trendyol Marka Listesi (getBrands)](https://developers.trendyol.com/docs/trendyol-marka-listesi-getbrands-1) | getBrands, getBrandByName |
| [Trendyol Kategori Listesi (getCategoryTree)](https://developers.trendyol.com/docs/trendyol-kategori-listesi-getcategorytree-1) | getCategories |
| [Kategori Özellik Listesi v2](https://developers.trendyol.com/docs/kategori-%C3%B6zellik-listesi-v2) | V2 ürün akışı · getCategoryAttributesV2, getCategoryAttributeValuesV2 |
| [Kategori Özellik Değerleri Listesi v2](https://developers.trendyol.com/docs/kategori-%C3%B6zellik-de%C4%9Ferleri-listesi-v2) | V2 ürün akışı · getCategoryAttributesV2, getCategoryAttributeValuesV2 |
| [Ürün Yaratma v2](https://developers.trendyol.com/docs/%C3%BCr%C3%BCn-yaratma-v2) | createProductV2 |
| [Ürün Güncelleme - Onaysız Ürün v2](https://developers.trendyol.com/docs/%C3%BCr%C3%BCn-g%C3%BCncelleme-onays%C4%B1z-%C3%BCr%C3%BCn-v2) | updateUnapprovedProductV2 |
| [Ürün Güncelleme - Onaylı Ürün v2](https://developers.trendyol.com/docs/%C3%BCr%C3%BCn-g%C3%BCncelleme-onayl%C4%B1-%C3%BCr%C3%BCn-v2) | updateApprovedContentV2, updateApprovedVariantV2, updateDeliveryOptionV2 |
| [Stok ve Fiyat Güncelleme (updatePriceAndInventory)](https://developers.trendyol.com/docs/stok-ve-fiyat-g%C3%BCncelleme-updatepriceandinventory-1) | updatePriceAndInventory |
| [Toplu İşlem Kontrolü (getBatchRequestResult)](https://developers.trendyol.com/docs/toplu-i%CC%87%C5%9Flem-kontrol%C3%BC-getbatchrequestresult-1) | getBatchRequestResult |
| [Ürün Silme](https://developers.trendyol.com/docs/%C3%BCr%C3%BCn-silme-1) | deleteProducts |
| [Ürün Filtreleme - Temel Bilgiler v2](https://developers.trendyol.com/docs/%C3%BCr%C3%BCn-filtreleme-temel-bilgiler-v2) | getProductBasicInfoV2 |
| [Ürün Filtreleme - Onaysız Ürün v2](https://developers.trendyol.com/docs/%C3%BCr%C3%BCn-filtreleme-onays%C4%B1z-%C3%BCr%C3%BCn-v2) | getUnapprovedProductsV2 |
| [Ürün Filtreleme - Onaylı Ürün v2](https://developers.trendyol.com/docs/%C3%BCr%C3%BCn-filtreleme-onayl%C4%B1-%C3%BCr%C3%BCn-v2) | getApprovedProductsV2 |
| [Ürün Filtreleme – Onaylı Ürün V2 Stok ve Fiyat](https://developers.trendyol.com/docs/%C3%BCr%C3%BCn-filtreleme-onayl%C4%B1-%C3%BCr%C3%BCn-v2-stok-ve-fiyat) | getApprovedProductsInventoryAndPrice |
| [Ürün Arşivleme (archiveProducts)](https://developers.trendyol.com/docs/%C3%BCr%C3%BCn-ar%C5%9Fivleme-archiveproducts) | archiveProducts |
| [Ürün Buybox Kontrol Servisi](https://developers.trendyol.com/docs/%C3%BCr%C3%BCn-buybox-kontrol-servisi-1) | getBuyboxInformation |
| [Ürün Kilit Kaldırma Servisi](https://developers.trendyol.com/docs/%C3%BCr%C3%BCn-kilit-kald%C4%B1rma-servisi-1) | unlockProducts |
| [Video Oluşturma / Listeleme Servisi](https://developers.trendyol.com/docs/seller-integration-video-api) | createProductVideo, getProductVideos |
| [Menşei Değerleri Listesi](https://developers.trendyol.com/docs/%C3%BCr%C3%BCn-men%C5%9Fei-de%C4%9Ferleri) | PRODUCT_ORIGINS, normalizeProductOrigin |
| [Marka Yaratma Servisi](https://developers.trendyol.com/docs/marka-yaratma-servisi) | createBrand |
| [Ürün Bilgileri Güncelleme Sonucu Kontrol Servisi](https://developers.trendyol.com/docs/%C3%BCr%C3%BCn-bilgileri-g%C3%BCncelleme-sonucu-kontrol-servisi) | getUpdateAudits |
| [Kargo Firması Filtreleme Servisi](https://developers.trendyol.com/docs/kargo-firmas%C4%B1-filtreleme-servisi) | getCargoProviders |
| [Garanti Belgesi Gönderimi](https://developers.trendyol.com/docs/garanti-belgesi-g%C3%B6nderimi) | sendWarrantyDocument |
| [Test Ortam IP Whitelist Yönetimi](https://developers.trendyol.com/docs/test-ortam-ip-whitelist-y%C3%B6netimi) | getStageIpWhitelist, addStageIp, removeStageIp · production |
| [Cari Hesap Ekstresi Entegrasyonu](https://developers.trendyol.com/docs/cari-hesap-ekstresi-entegrasyonu) | getSettlements, getOtherFinancials · Türkiye için getPaymentOrders |
| [Kargo Faturası Detayları](https://developers.trendyol.com/docs/kargo-faturas%C4%B1-detaylar%C4%B1) | getCargoInvoiceItems |
| [8. Trendyol Akademi](https://developers.trendyol.com/docs/10-trendyol-akademi) | Bilgilendirme, panel veya dış hizmet · SDK işlemi yok |
| [9. Trendyol E-Faturam Entegrasyonu](https://developers.trendyol.com/docs/11-trendyol-e-faturam-entegrasyonu) | Bilgilendirme, panel veya dış hizmet · SDK işlemi yok |
| [10. Taleplerim](https://developers.trendyol.com/docs/support-request) | Bilgilendirme, panel veya dış hizmet · SDK işlemi yok |
| [Api HealthCheck](https://developers.trendyol.com/docs/api-status) | Bilgilendirme, panel veya dış hizmet · SDK işlemi yok |

| client.api | Yöntem ve SDK yolu | Ortam |
|---|---|---|
| [`getShipmentPackages`](https://developers.trendyol.com/reference/getshipmentpackages) | `GET /integration/order/sellers/{sellerId}/v2/orders` | Prod / Sandbox |
| [`getShipmentPackagesStream`](https://developers.trendyol.com/reference/getshipmentpackagesstream) | `GET /integration/order/sellers/{sellerId}/orders/stream` | Prod / Sandbox |
| [`updatePackageStatus`](https://developers.trendyol.com/reference/updatepackagestatus) | `PUT /integration/order/sellers/{sellerId}/shipment-packages/{packageId}` | Prod / Sandbox |
| [`cancelOrderPackageItem`](https://developers.trendyol.com/reference/cancelorderpackageitem) | `PUT /integration/order/sellers/{sellerId}/shipment-packages/{packageId}/items/unsupplied` | Prod / Sandbox |
| [`updateBoxInfo`](https://developers.trendyol.com/reference/updateboxinfo) | `PUT /integration/order/sellers/{sellerId}/shipment-packages/{packageId}/box-info` | Prod / Sandbox |
| [`deliveredByService`](https://developers.trendyol.com/reference/deliveredbyservice) | `PUT /integration/order/sellers/{sellerId}/shipment-packages/{packageId}/delivered-by-service` | Prod / Sandbox |
| [`changeCargoProvider`](https://developers.trendyol.com/reference/changecargoprovider) | `PUT /integration/order/sellers/{sellerId}/shipment-packages/{packageId}/cargo-providers` | Prod / Sandbox |
| [`updateWarehouse`](https://developers.trendyol.com/reference/updatewarehouse) | `PUT /integration/order/sellers/{sellerId}/shipment-packages/{packageId}/warehouse` | Prod / Sandbox |
| [`updateLaborCosts`](https://developers.trendyol.com/reference/updatelaborcosts) | `PUT /integration/order/sellers/{sellerId}/shipment-packages/{packageId}/labor-costs` | Prod / Sandbox |
| [`splitMultiPackagesByQuantity`](https://developers.trendyol.com/reference/splitmultipackagesbyquantity) | `POST /integration/order/sellers/{sellerId}/shipment-packages/{packageId}/split-packages` | Prod / Sandbox |
| [`splitShipmentPackage`](https://developers.trendyol.com/reference/splitshipmentpackage) | `POST /integration/order/sellers/{sellerId}/shipment-packages/{packageId}/split` | Prod / Sandbox |
| [`splitShipmentPackageByQuantity`](https://developers.trendyol.com/reference/splitshipmentpackagebyquantity) | `POST /integration/order/sellers/{sellerId}/shipment-packages/{packageId}/quantity-split` | Prod / Sandbox |
| [`multiSplitShipmentPackage`](https://developers.trendyol.com/reference/multisplitshipmentpackage) | `POST /integration/order/sellers/{sellerId}/shipment-packages/{packageId}/multi-split` | Prod / Sandbox |
| [`processAlternativeDelivery`](https://developers.trendyol.com/reference/processalternativedelivery) | `PUT /integration/order/sellers/{sellerId}/shipment-packages/{packageId}/alternative-delivery` | Prod / Sandbox |
| [`processAlternativeDeliveryDigital`](https://developers.trendyol.com/reference/processalternativedeliverydigital) | `PUT /integration/order/sellers/{sellerId}/shipment-packages/{packageId}/alternative-delivery` | Prod / Sandbox |
| [`manualDeliverByPackageId`](https://developers.trendyol.com/reference/manualdeliverbypackageid) | `PUT /integration/order/sellers/{sellerId}/shipment-packages/{packageId}/manual-invoice-delivery` | Prod / Sandbox |
| [`manualDeliverByTrackingNumber`](https://developers.trendyol.com/reference/manualdeliverbytrackingnumber) | `PUT /integration/order/sellers/{sellerId}/shipment-packages/manual-invoice-delivery-by-tracking-number/{cargoTrackingNumber}` | Prod / Sandbox |
| [`manualReturnByTrackingNumber`](https://developers.trendyol.com/reference/manualreturnbytrackingnumber) | `PUT /integration/order/sellers/{sellerId}/shipment-packages/manual-return-by-tracking-number/{cargoTrackingNumber}` | Prod / Sandbox |
| [`manualReturnByPackageId`](https://developers.trendyol.com/reference/manualreturnbypackageid) | `PUT /integration/order/sellers/{sellerId}/shipment-packages/{packageId}/manual-return` | Prod / Sandbox |
| [`getCountries`](https://developers.trendyol.com/reference/getcountries) | `GET /integration/member/countries` | Prod / Sandbox |
| [`getCitiesByCountry`](https://developers.trendyol.com/reference/getcitiesbycountry) | `GET /integration/member/countries/{CountryCode}/cities` | Prod / Sandbox |
| [`getDistrictsByCity`](https://developers.trendyol.com/reference/getdistrictsbycity) | `GET /integration/member/countries/{CountryCode}/cities/{cityId}/districts` | Prod / Sandbox |
| [`getAzerbaijanCities`](https://developers.trendyol.com/reference/getazerbaijancities) | `GET /integration/member/countries/domestic/AZ/cities` | Prod / Sandbox |
| [`getAzerbaijanDistricts`](https://developers.trendyol.com/reference/getazerbaijandistricts) | `GET /integration/member/countries/domestic/AZ/cities/{cityCode}/districts` | Prod / Sandbox |
| [`getTurkeyCities`](https://developers.trendyol.com/reference/gett%C3%BCrkeycities) | `GET /integration/member/countries/domestic/TR/cities` | Prod / Sandbox |
| [`getTurkeyDistricts`](https://developers.trendyol.com/reference/gett%C3%BCrkeydistricts) | `GET /integration/member/countries/domestic/TR/cities/{CityCode}/districts` | Prod / Sandbox |
| [`getTurkeyNeighborhoods`](https://developers.trendyol.com/reference/gett%C3%BCrkeyneighborhoods) | `GET /integration/member/countries/domestic/TR/cities/{CityCode}/districts/{DistrictCode}/neighborhoods` | Prod / Sandbox |
| [`getClaims`](https://developers.trendyol.com/reference/getclaims) | `GET /integration/order/sellers/{sellerId}/claims` | Prod / Sandbox |
| [`createClaim`](https://developers.trendyol.com/reference/createclaim) | `POST /integration/order/sellers/{sellerId}/claims/create` | Prod / Sandbox |
| [`approveClaimLineItems`](https://developers.trendyol.com/reference/approveclaimlineitems) | `PUT /integration/order/sellers/{sellerId}/claims/{claimId}/items/approve` | Prod / Sandbox |
| [`createClaimIssue`](https://developers.trendyol.com/reference/createclaimissue) | `POST /integration/order/sellers/{sellerId}/claims/{claimId}/issue` | Prod / Sandbox |
| [`getClaimIssueReasons`](https://developers.trendyol.com/reference/getclaimissuereasons) | `GET /integration/order/claim-issue-reasons` | Prod / Sandbox |
| [`getClaimItemAudits`](https://developers.trendyol.com/reference/getclaimitemaudits) | `GET /integration/order/sellers/{sellerId}/claims/items/{claimItemsId}/audit` | Prod / Sandbox |
| [`createTestOrder`](https://developers.trendyol.com/reference/createtestorder) | `POST /integration/test/order/orders/core` | Sandbox |
| [`updateTestOrderStatus`](https://developers.trendyol.com/reference/updatetestorderstatus) | `PUT /integration/test/order/sellers/{sellerId}/shipment-packages/{packageId}/status` | Sandbox |
| [`updateTestClaimToWaitingInAction`](https://developers.trendyol.com/reference/updatetestclaimtowaitinginaction) | `PUT /integration/test/order/sellers/{sellerId}/claims/waiting-in-action` | Sandbox |
| [`createWebhook`](https://developers.trendyol.com/reference/createwebhook) | `POST /integration/webhook/sellers/{sellerId}/webhooks` | Prod / Sandbox |
| [`getWebhooks`](https://developers.trendyol.com/reference/getwebhooks) | `GET /integration/webhook/sellers/{sellerId}/webhooks` | Prod / Sandbox |
| [`updateWebhook`](https://developers.trendyol.com/reference/updatewebhook) | `PUT /integration/webhook/sellers/{sellerId}/webhooks/{Id}` | Prod / Sandbox |
| [`deleteWebhook`](https://developers.trendyol.com/reference/deletewebhook) | `DELETE /integration/webhook/sellers/{sellerId}/webhooks/{Id}` | Prod / Sandbox |
| [`activateWebhook`](https://developers.trendyol.com/reference/activatewebhook) | `PUT /integration/webhook/sellers/{sellerId}/webhooks/{Id}/activate` | Prod / Sandbox |
| [`deactivateWebhook`](https://developers.trendyol.com/reference/deactivatewebhook) | `PUT /integration/webhook/sellers/{sellerId}/webhooks/{Id}/deactivate` | Prod / Sandbox |
| [`sendInvoiceLink`](https://developers.trendyol.com/reference/sendinvoicelink) | `POST /integration/sellers/{sellerId}/seller-invoice-links` | Prod / Sandbox |
| [`deleteInvoiceLink`](https://developers.trendyol.com/reference/deleteinvoicelink) | `POST /integration/sellers/{sellerId}/seller-invoice-links/delete` | Prod / Sandbox |
| [`uploadInvoiceFile`](https://developers.trendyol.com/reference/uploadinvoicefile) | `POST /integration/sellers/{sellerId}/seller-invoice-file` | Prod / Sandbox |
| [`getSuppliersAddresses`](https://developers.trendyol.com/reference/getsuppliersaddresses) | `GET /integration/sellers/{sellerId}/addresses` | Prod / Sandbox |
| [`createCommonLabel`](https://developers.trendyol.com/reference/createcommonlabel) | `POST /integration/sellers/{sellerId}/common-label/{cargoTrackingNumber}` | Prod / Sandbox |
| [`getCommonLabel`](https://developers.trendyol.com/reference/getcommonlabel) | `GET /integration/sellers/{sellerId}/common-label/{cargoTrackingNumber}` | Prod / Sandbox |
| [`getCompensationTickets`](https://developers.trendyol.com/reference/getcompensationtickets) | `GET /integration/tex/compensation/sellers/{sellerId}/tickets` | Prod / Sandbox |
| [`getQuestionFilter`](https://developers.trendyol.com/reference/getquestionfilter) | `GET /integration/qna/sellers/{sellerId}/questions/filter` | Prod / Sandbox |
| [`getQuestion`](https://developers.trendyol.com/reference/getquestion) | `GET /integration/qna/sellers/{sellerId}/questions/{id}` | Prod / Sandbox |
| [`answerQuestion`](https://developers.trendyol.com/reference/answerquestion) | `POST /integration/qna/sellers/{sellerId}/questions/{id}/answers` | Prod / Sandbox |
| [`getSettlements`](https://developers.trendyol.com/reference/getsettlements) | `GET /integration/finance/che/sellers/{sellerId}/settlements` | Prod / Sandbox |
| [`getOtherFinancials`](https://developers.trendyol.com/reference/getotherfinancials) | `GET /integration/finance/che/sellers/{sellerId}/otherfinancials` | Prod / Sandbox |
| [`getPaymentOrders`](https://developers.trendyol.com/reference/getpaymentorder) | `GET /integration/finance/che/sellers/{sellerId}/payment-order` | Prod / Sandbox |
| [`getCargoInvoiceItems`](https://developers.trendyol.com/reference/getcargoinvoiceitems) | `GET /integration/finance/che/sellers/{sellerId}/cargo-invoice/{invoiceSerialNumber}/items` | Prod / Sandbox |
| [`autoftCreateProductsV2`](https://developers.trendyol.com/reference/autoft-create-products-v2) | `POST /integration/ecgw/v2/{sellerId}/products` | Prod / Sandbox |
| [`autoftListProducts`](https://developers.trendyol.com/reference/autoft-list-products) | `GET /integration/ecgw/v2/{sellerId}/products` | Prod / Sandbox |
| [`autoftGetOrigins`](https://developers.trendyol.com/reference/autoft-get-origins) | `GET /integration/ecgw/v1/{sellerId}/lookup/origins` | Prod / Sandbox |
| [`autoftGetCompositions`](https://developers.trendyol.com/reference/autoft-get-compositions) | `GET /integration/ecgw/v1/{sellerId}/lookup/compositions` | Prod / Sandbox |
| [`autoftGetCareInstructions`](https://developers.trendyol.com/reference/autoft-get-care-instructions) | `GET /integration/ecgw/v1/{sellerId}/lookup/care-instructions` | Prod / Sandbox |
| [`autoftGetCategoryAttributes`](https://developers.trendyol.com/reference/autoft-get-category-attributes) | `GET /integration/ecgw/v1/{sellerId}/lookup/product-categories/{categoryId}/attributes` | Prod / Sandbox |
| [`autoftGetCategoriesByBarcodes`](https://developers.trendyol.com/reference/autoft-get-categories-by-barcodes) | `POST /integration/ecgw/v1/{sellerId}/lookup/product-categories/by-barcodes` | Prod / Sandbox |
| [`autoftUpdateStocks`](https://developers.trendyol.com/reference/autoft-update-stocks) | `POST /integration/ecgw/v1/{sellerId}/stocks` | Prod / Sandbox |
| [`autoftUpdatePrices`](https://developers.trendyol.com/reference/autoft-update-prices) | `POST /integration/ecgw/v1/{sellerId}/prices` | Prod / Sandbox |
| [`autoftListPackagesV2`](https://developers.trendyol.com/reference/autoft-list-packages-v2) | `GET /integration/ecgw/v2/{sellerId}/packages` | Prod / Sandbox |
| [`autoftGetPackageItemsV2`](https://developers.trendyol.com/reference/autoft-get-package-items-v2) | `GET /integration/ecgw/v2/{sellerId}/packages/items` | Prod / Sandbox |
| [`autoftListPackagesV3`](https://developers.trendyol.com/reference/autoft-list-packages-v3) | `GET /integration/ecgw/v3/{sellerId}/packages` | Prod / Sandbox |
| [`autoftCheckBatchStatus`](https://developers.trendyol.com/reference/autoft-check-batch-status) | `GET /integration/ecgw/v1/{sellerId}/check-status` | Prod / Sandbox |
| [`getBrands`](https://developers.trendyol.com/reference/getbrands) | `GET /integration/product/brands` | Prod / Sandbox |
| [`getBrandsByName`](https://developers.trendyol.com/reference/getbrandsbyname) | `GET /integration/product/brands/by-name` | Prod / Sandbox |
| [`createBrand`](https://developers.trendyol.com/reference/createbrand) | `POST /integration/product/sellers/{sellerId}/brands` | Prod / Sandbox |
| [`getCategoryTree`](https://developers.trendyol.com/reference/getcategorytree) | `GET /integration/product/product-categories` | Prod / Sandbox |
| [`getCategoryAttributes`](https://developers.trendyol.com/reference/getcategoryattributes) | `GET /integration/product/categories/{categoryId}/attributes` | Prod / Sandbox |
| [`getCategoryAttributeValues`](https://developers.trendyol.com/reference/getcategoryattributevalues) | `GET /integration/product/categories/{categoryId}/attributes/{attributeId}/values` | Prod / Sandbox |
| [`createProducts`](https://developers.trendyol.com/reference/createproducts) | `POST /integration/product/sellers/{sellerId}/v2/products` | Prod / Sandbox |
| [`getProductBase`](https://developers.trendyol.com/reference/getproductbase) | `GET /integration/product/sellers/{sellerId}/product/{barcode}` | Prod / Sandbox |
| [`filterUnapprovedProducts`](https://developers.trendyol.com/reference/filterunapprovedproducts) | `GET /integration/product/sellers/{sellerId}/products/unapproved` | Prod / Sandbox |
| [`filterApprovedProducts`](https://developers.trendyol.com/reference/filterapprovedproducts) | `GET /integration/product/sellers/{sellerId}/products/approved` | Prod / Sandbox |
| [`filterApprovedProductsInventoryAndPrice`](https://developers.trendyol.com/reference/filterapprovedproductsinventoryandprice) | `GET /integration/product/sellers/{sellerId}/products/approved/inventory-and-price` | Prod / Sandbox |
| [`deleteProducts`](https://developers.trendyol.com/reference/deleteproducts) | `DELETE /integration/product/sellers/{sellerId}/products` | Prod / Sandbox |
| [`archiveProducts`](https://developers.trendyol.com/reference/archiveproducts) | `PUT /integration/product/sellers/{sellerId}/products/archive-state` | Prod / Sandbox |
| [`getBuyboxInformation`](https://developers.trendyol.com/reference/getbuyboxinformation) | `POST /integration/product/sellers/{sellerId}/products/buybox-information` | Prod / Sandbox |
| [`unlockProducts`](https://developers.trendyol.com/reference/unlockproducts) | `PUT /integration/product/sellers/{sellerId}/products/unlock` | Prod / Sandbox |
| [`updateUnapprovedProducts`](https://developers.trendyol.com/reference/updateunapprovedproducts) | `POST /integration/product/sellers/{sellerId}/products/unapproved-bulk-update` | Prod / Sandbox |
| [`updateContentBulk`](https://developers.trendyol.com/reference/updatecontentbulk) | `POST /integration/product/sellers/{sellerId}/products/content-bulk-update` | Prod / Sandbox |
| [`updateVariantBulk`](https://developers.trendyol.com/reference/updatevariantbulk) | `POST /integration/product/sellers/{sellerId}/products/variant-bulk-update` | Prod / Sandbox |
| [`updateDeliveryInfoBulk`](https://developers.trendyol.com/reference/updatedeliveryinfobulk) | `POST /integration/product/sellers/{sellerId}/products/delivery-info-bulk-update` | Prod / Sandbox |
| [`getUpdateAudits`](https://developers.trendyol.com/reference/getupdateaudits) | `GET /integration/product/sellers/{sellerId}/products/{contentId}/update-audits` | Prod / Sandbox |
| [`updatePriceAndInventory`](https://developers.trendyol.com/reference/updatepriceandinventory) | `POST /integration/inventory/sellers/{sellerId}/products/price-and-inventory` | Prod / Sandbox |
| [`getBatchRequestResult`](https://developers.trendyol.com/reference/getbatchrequestresult) | `GET /integration/product/sellers/{sellerId}/products/batch-requests/{batchRequestId}` | Prod / Sandbox |
| [`getCargoProviders`](https://developers.trendyol.com/reference/getcargoproviders) | `GET /integration/product/lookup/cargo-providers` | Prod / Sandbox |

## Türkiye, İngilizce

| Rehber | SDK veya kapsam |
|---|---|
| [Marketplace Business Models](https://developers.trendyol.com/v2.0/docs/marketplace-business-models) | İş modeli ve başlangıç · TrendyolClient |
| [Integration Services Overview](https://developers.trendyol.com/v2.0/docs/getting-started) | İş modeli ve başlangıç · TrendyolClient |
| [1. Service Limitations](https://developers.trendyol.com/v2.0/docs/1-service-limitations) | Grup limitleri · src/rate-limit.ts |
| [2.Authorization](https://developers.trendyol.com/v2.0/docs/authorization) | Ortam, Basic Auth ve User-Agent · src/client.ts |
| [3. Prod-Stage Environments](https://developers.trendyol.com/v2.0/docs/3-prod-stage-environments-1) | Ortam, Basic Auth ve User-Agent · src/client.ts |
| [Product V1- API Endpoint](https://developers.trendyol.com/v2.0/docs/product-api-endpoint) | Eski ürün akışı · V2 ürün metotlarına geçiş |
| [Trendyol Brand List (getBrands)](https://developers.trendyol.com/v2.0/docs/trendyol-brand-list-getbrands) | getBrands, getBrandByName |
| [Trendyol Category List V1 (getCategoryTree)](https://developers.trendyol.com/v2.0/docs/trendyol-category-list-getcategorytree) | getCategories |
| [Trendyol Category-Attribute List V1 (getCategoryAttributes)](https://developers.trendyol.com/v2.0/docs/trendyol-category-attribute-list-getcategoryattributes) | Eski ürün akışı · V2 ürün metotlarına geçiş |
| [Product Create V1 (createProducts)](https://developers.trendyol.com/v2.0/docs/product-create-createproducts) | Eski ürün akışı · V2 ürün metotlarına geçiş |
| [Product Update V1 (updateProducts)](https://developers.trendyol.com/v2.0/docs/product-update-updateproducts) | Eski ürün akışı · V2 ürün metotlarına geçiş |
| [Stock and Price Update (updatePriceAndInventory)](https://developers.trendyol.com/v2.0/docs/stock-and-price-update-updatepriceandinventory) | updatePriceAndInventory |
| [Product Delete](https://developers.trendyol.com/v2.0/docs/product-delete) | deleteProducts |
| [Check Batchrequest Result (getBatchRequestResult)](https://developers.trendyol.com/v2.0/docs/check-batchrequest-result-getbatchrequestresult) | getBatchRequestResult |
| [Product Filter V1 (filterProducts)](https://developers.trendyol.com/v2.0/docs/product-filter-filterproducts) | Eski ürün akışı · V2 ürün metotlarına geçiş |
| [Product Archive](https://developers.trendyol.com/v2.0/docs/product-archive) | archiveProducts |
| [Product Buybox Check Service](https://developers.trendyol.com/v2.0/docs/product-buybox-check-service) | getBuyboxInformation |
| [Product Unlock](https://developers.trendyol.com/v2.0/docs/product-unlock) | unlockProducts |
| [Origin Value List](https://developers.trendyol.com/v2.0/docs/origin-value-list-1) | PRODUCT_ORIGINS, normalizeProductOrigin |
| [Order Process Flow](https://developers.trendyol.com/v2.0/docs/order-process-flow) | Sipariş yaşam döngüsü · TrendyolOrder, updatePackageStatus |
| [Create a Test Order](https://developers.trendyol.com/v2.0/docs/create-a-test-order) | Sandbox · createTestOrder / Europe / Gulf |
| [Get Shipment Packages (getShipmentPackages)](https://developers.trendyol.com/v2.0/docs/get-order-packages-getshipmentpackages) | getShipmentPackages · V2 |
| [Get Shipment Packages With Cursor (getShipmentPackagesStream)](https://developers.trendyol.com/v2.0/docs/getshipmentpackagesstream) | getShipmentPackagesStream, streamShipmentPackages |
| [Notify Packages (updatePackage)](https://developers.trendyol.com/v2.0/docs/notify-packages-updatepackage) | updatePackageStatus |
| [Cancel Order Package Item (updatePackage)](https://developers.trendyol.com/v2.0/docs/cancel-order-package-item-updatepackage) | cancelOrderPackageItem / internationalCancelPackage |
| [Split Order Package Item (splitShipmentPackage)](https://developers.trendyol.com/v2.0/docs/split-order-package-item-splitshipmentpackage) | splitShipmentPackage ve miktar bazlı bölme işlemleri |
| [Notify Deci and Box Quantity Information (updateBoxInfo)](https://developers.trendyol.com/v2.0/docs/notify-deci-and-box-quantity-information-updateboxinfo) | updateBoxInfo · CEE ölçüleri |
| [Shipping Alternative Delivery](https://developers.trendyol.com/v2.0/docs/shipping-alternative-delivery) | sendDigitalDelivery, processAlternativeDelivery, manuel teslim ve iade |
| [Delivery by Service](https://developers.trendyol.com/v2.0/docs/delivery-by-service) | deliveredByService |
| [Change Cargo Provider (changeCargoProvider)](https://developers.trendyol.com/v2.0/docs/change-cargo-provider-changecargoprovider) | changeCargoProvider |
| [Update Warehouse Information](https://developers.trendyol.com/v2.0/docs/update-warehouse-information) | updateWarehouse |
| [Status Updates on Test Orders](https://developers.trendyol.com/v2.0/docs/status-updates-on-test-orders) | Sandbox · updateTestOrderStatus, updateTestClaimToWaitingInAction |
| [Address Information](https://developers.trendyol.com/v2.0/docs/address-information) | getCountries, şehir, ilçe ve mahalle işlemleri |
| [Update Labor Cost](https://developers.trendyol.com/v2.0/docs/update-labor-cost) | updateLaborCosts |
| [Discount Representations in the Get Shipment Packages Service](https://developers.trendyol.com/v2.0/docs/discount-representations-in-the-get-shipment-packages-service) | İndirim alanları · TrendyolOrderLine |
| [Webhook Model](https://developers.trendyol.com/v2.0/docs/webhook-model) | Webhook olay gövdesi · TrendyolOrder |
| [Webhook Create](https://developers.trendyol.com/v2.0/docs/webhook-create) | createWebhook |
| [Webhook Filter](https://developers.trendyol.com/v2.0/docs/webhook-filter) | getWebhooks |
| [Webhook Update](https://developers.trendyol.com/v2.0/docs/webhook-update) | updateWebhook |
| [Webhook Delete](https://developers.trendyol.com/v2.0/docs/webhook-delete) | deleteWebhook |
| [Webhook Active/Passive Status](https://developers.trendyol.com/v2.0/docs/webhook-activepassive-status) | activateWebhook, deactivateWebhook |
| [Common Label Barcode Request (createCommonLabel)](https://developers.trendyol.com/v2.0/docs/common-label-barcode-request-createcommonlabel) | createCommonLabel |
| [Common Label Getting Created Common Label (getCommonLabel)](https://developers.trendyol.com/v2.0/docs/common-label-getting-created-common-label-getcommonlabel) | getCommonLabel |
| [Compensation Integration](https://developers.trendyol.com/v2.0/docs/compensation-integration) | getCompensationTickets |
| [Returned Order Process Flow](https://developers.trendyol.com/v2.0/docs/claims-process-flow) | İade akışı · TrendyolClaim |
| [Getting Returned Orders (getClaims)](https://developers.trendyol.com/v2.0/docs/getting-returned-orders-getclaims) | getClaims / Europe / Gulf |
| [Return Reasons](https://developers.trendyol.com/v2.0/docs/return-reasons) | Müşteri iade sebebi listesi · rehber |
| [Approve Returned Orders (approveClaimLineItems)](https://developers.trendyol.com/v2.0/docs/approve-returned-orders-approveclaimlineitems) | approveClaimLineItems / Europe / Gulf |
| [Create a Rejection Request on Returned Orders (createClaimIssue)](https://developers.trendyol.com/v2.0/docs/create-a-rejection-request-on-returned-orders-createclaimissue) | createClaimIssue / Europe / Gulf |
| [Claim Issue Reasons (getClaimsIssueReasons)](https://developers.trendyol.com/v2.0/docs/claim-issue-reasons-getclaimsissuereasons) | getClaimIssueReasons / Europe / Gulf |
| [Get Claim Audit Information](https://developers.trendyol.com/v2.0/docs/get-claim-audit-information) | getClaimItemAudits, internationalGetClaimAudits… |
| [Create a Return Request (createClaim)](https://developers.trendyol.com/v2.0/docs/create-a-return-request-createclaim) | createClaim / Europe / Gulf |
| [Getting Customer Questions](https://developers.trendyol.com/v2.0/docs/getting-customer-questions) | getQuestions, getQuestion |
| [Answering Customer Questions](https://developers.trendyol.com/v2.0/docs/answering-customer-questions) | answerQuestion |
| [Creating Customer Questions in Stage Environment](https://developers.trendyol.com/v2.0/docs/creating-customer-questions-in-stage-environment) | createStageQuestion |
| [Return and Shipping Address Information (getSuppliersAddresses)](https://developers.trendyol.com/v2.0/docs/return-and-shipping-address-information-getsuppliersaddresses) | getSuppliersAddresses |
| [Send Customer Invoice Link (sendInvoiceLink)](https://developers.trendyol.com/v2.0/docs/send-customer-invoice-link-sendinvoicelink) | sendInvoiceLink |
| [Delete Customer Invoice Link](https://developers.trendyol.com/v2.0/docs/delete-customer-invoice-link) | deleteInvoiceLink |
| [Send Customer Invoice File](https://developers.trendyol.com/v2.0/docs/send-customer-invoice-file) | uploadInvoiceFile |
| [Product V2- API Endpoint](https://developers.trendyol.com/v2.0/docs/product-v2-api-endpoint) | V2 ürün akışı · getCategoryAttributesV2, getCategoryAttributeValuesV2 |
| [Product Create Flow](https://developers.trendyol.com/v2.0/docs/copy-of-product-create-flow) | V2 ürün akışı · getCategoryAttributesV2, getCategoryAttributeValuesV2 |
| [Trendyol Brand List (getBrands)](https://developers.trendyol.com/v2.0/docs/trendyol-brand-list-getbrands-1) | getBrands, getBrandByName |
| [Trendyol Category List (getCategoryTree)](https://developers.trendyol.com/v2.0/docs/trendyol-category-list-getcategorytree-1) | getCategories |
| [Category Attribute List v2](https://developers.trendyol.com/v2.0/docs/category-attribute-list-v2) | V2 ürün akışı · getCategoryAttributesV2, getCategoryAttributeValuesV2 |
| [Category Attribute Values ​​List v2](https://developers.trendyol.com/v2.0/docs/category-attribute-values-list-v2) | V2 ürün akışı · getCategoryAttributesV2, getCategoryAttributeValuesV2 |
| [Product Create v2](https://developers.trendyol.com/v2.0/docs/product-create-v2) | createProductV2 |
| [Product Update - Unapproved Product v2](https://developers.trendyol.com/v2.0/docs/product-update-unapproved-product-v2) | updateUnapprovedProductV2 |
| [Product Update - Approved Product v2](https://developers.trendyol.com/v2.0/docs/product-update-approved-product-v2) | updateApprovedContentV2, updateApprovedVariantV2, updateDeliveryOptionV2 |
| [Stock and Price Update (updatePriceAndInventory)](https://developers.trendyol.com/v2.0/docs/stock-and-price-update-updatepriceandinventory-1) | updatePriceAndInventory |
| [Check Batchrequest Result (getBatchRequestResult)](https://developers.trendyol.com/v2.0/docs/check-batchrequest-result-getbatchrequestresult-1) | getBatchRequestResult |
| [Product Delete](https://developers.trendyol.com/v2.0/docs/product-delete-1) | deleteProducts |
| [Product Filter Basic Information v2](https://developers.trendyol.com/v2.0/docs/product-filter-basic-information-v2) | getProductBasicInfoV2 |
| [Product Filtering - Unapproved Products v2](https://developers.trendyol.com/v2.0/docs/product-filtering-unapproved-products-v2) | getUnapprovedProductsV2 |
| [Product Filtering - Approved Products v2](https://developers.trendyol.com/v2.0/docs/product-filtering-approved-products-v2) | getApprovedProductsV2 |
| [Product Filtering - Approved Products Stock and Price](https://developers.trendyol.com/v2.0/docs/product-filtering-approved-products-stock-and-price) | getApprovedProductsInventoryAndPrice |
| [Product Archive](https://developers.trendyol.com/v2.0/docs/product-archive-1) | archiveProducts |
| [Product Buybox Check Service](https://developers.trendyol.com/v2.0/docs/product-buybox-check-service-1) | getBuyboxInformation |
| [Product Unlock](https://developers.trendyol.com/v2.0/docs/product-unlock-1) | unlockProducts |
| [Video Upload / Listing Services](https://developers.trendyol.com/v2.0/docs/video) | createProductVideo, getProductVideos |
| [Origin Value List](https://developers.trendyol.com/v2.0/docs/origin-value-list) | PRODUCT_ORIGINS, normalizeProductOrigin |
| [Brand Create Service](https://developers.trendyol.com/v2.0/docs/brand-create-service) | createBrand |
| [Product QC Approval Status Check Service](https://developers.trendyol.com/v2.0/docs/product-qc-approval-status-check-service) | getUpdateAudits |
| [Cargo Providers Service](https://developers.trendyol.com/v2.0/docs/cargo-providers-service) | getCargoProviders |
| [Warranty Documents Service](https://developers.trendyol.com/v2.0/docs/warranty-documents-service) | sendWarrantyDocument |
| [Test Environment IP Whitelist Management](https://developers.trendyol.com/v2.0/docs/test-environment-ip-whitelist-management) | getStageIpWhitelist, addStageIp, removeStageIp · production |
| [Current Account Statement Integration](https://developers.trendyol.com/v2.0/docs/current-account-statement-integration) | getSettlements, getOtherFinancials · Türkiye için getPaymentOrders |
| [Cargo Invoice Details](https://developers.trendyol.com/v2.0/docs/cargo-invoice-details) | getCargoInvoiceItems |
| [6. Support Request](https://developers.trendyol.com/v2.0/docs/support-request) | Bilgilendirme, panel veya dış hizmet · SDK işlemi yok |
| [7. How Can I Create a Ticket](https://developers.trendyol.com/v2.0/docs/8-how-can-i-create-a-ticket) | Bilgilendirme, panel veya dış hizmet · SDK işlemi yok |
| [Api HealthCheck](https://developers.trendyol.com/v2.0/docs/api-status) | Bilgilendirme, panel veya dış hizmet · SDK işlemi yok |

| client.api | Yöntem ve SDK yolu | Ortam |
|---|---|---|
| [`getShipmentPackages`](https://developers.trendyol.com/v2.0/reference/getshipmentpackages) | `GET /integration/order/sellers/{sellerId}/v2/orders` | Prod / Sandbox |
| [`getShipmentPackagesStream`](https://developers.trendyol.com/v2.0/reference/getshipmentpackagesstream) | `GET /integration/order/sellers/{sellerId}/orders/stream` | Prod / Sandbox |
| [`updatePackageStatus`](https://developers.trendyol.com/v2.0/reference/updatepackagestatus) | `PUT /integration/order/sellers/{sellerId}/shipment-packages/{packageId}` | Prod / Sandbox |
| [`cancelOrderPackageItem`](https://developers.trendyol.com/v2.0/reference/cancelorderpackageitem) | `PUT /integration/order/sellers/{sellerId}/shipment-packages/{packageId}/items/unsupplied` | Prod / Sandbox |
| [`updateBoxInfo`](https://developers.trendyol.com/v2.0/reference/updateboxinfo) | `PUT /integration/order/sellers/{sellerId}/shipment-packages/{packageId}/box-info` | Prod / Sandbox |
| [`deliveredByService`](https://developers.trendyol.com/v2.0/reference/deliveredbyservice) | `PUT /integration/order/sellers/{sellerId}/shipment-packages/{packageId}/delivered-by-service` | Prod / Sandbox |
| [`changeCargoProvider`](https://developers.trendyol.com/v2.0/reference/changecargoprovider) | `PUT /integration/order/sellers/{sellerId}/shipment-packages/{packageId}/cargo-providers` | Prod / Sandbox |
| [`updateWarehouse`](https://developers.trendyol.com/v2.0/reference/updatewarehouse) | `PUT /integration/order/sellers/{sellerId}/shipment-packages/{packageId}/warehouse` | Prod / Sandbox |
| [`updateLaborCosts`](https://developers.trendyol.com/v2.0/reference/updatelaborcosts) | `PUT /integration/order/sellers/{sellerId}/shipment-packages/{packageId}/labor-costs` | Prod / Sandbox |
| [`splitMultiPackagesByQuantity`](https://developers.trendyol.com/v2.0/reference/splitmultipackagesbyquantity) | `POST /integration/order/sellers/{sellerId}/shipment-packages/{packageId}/split-packages` | Prod / Sandbox |
| [`splitShipmentPackage`](https://developers.trendyol.com/v2.0/reference/splitshipmentpackage) | `POST /integration/order/sellers/{sellerId}/shipment-packages/{packageId}/split` | Prod / Sandbox |
| [`splitShipmentPackageByQuantity`](https://developers.trendyol.com/v2.0/reference/splitshipmentpackagebyquantity) | `POST /integration/order/sellers/{sellerId}/shipment-packages/{packageId}/quantity-split` | Prod / Sandbox |
| [`multiSplitShipmentPackage`](https://developers.trendyol.com/v2.0/reference/multisplitshipmentpackage) | `POST /integration/order/sellers/{sellerId}/shipment-packages/{packageId}/multi-split` | Prod / Sandbox |
| [`processAlternativeDelivery`](https://developers.trendyol.com/v2.0/reference/processalternativedelivery) | `PUT /integration/order/sellers/{sellerId}/shipment-packages/{packageId}/alternative-delivery` | Prod / Sandbox |
| [`processAlternativeDeliveryDigital`](https://developers.trendyol.com/v2.0/reference/processalternativedeliverydigital) | `PUT /integration/order/sellers/{sellerId}/shipment-packages/{packageId}/alternative-delivery` | Prod / Sandbox |
| [`manualDeliverByPackageId`](https://developers.trendyol.com/v2.0/reference/manualdeliverbypackageid) | `PUT /integration/order/sellers/{sellerId}/shipment-packages/{packageId}/manual-invoice-delivery` | Prod / Sandbox |
| [`manualDeliverByTrackingNumber`](https://developers.trendyol.com/v2.0/reference/manualdeliverbytrackingnumber) | `PUT /integration/order/sellers/{sellerId}/shipment-packages/manual-invoice-delivery-by-tracking-number/{cargoTrackingNumber}` | Prod / Sandbox |
| [`manualReturnByTrackingNumber`](https://developers.trendyol.com/v2.0/reference/manualreturnbytrackingnumber) | `PUT /integration/order/sellers/{sellerId}/shipment-packages/manual-return-by-tracking-number/{cargoTrackingNumber}` | Prod / Sandbox |
| [`manualReturnByPackageId`](https://developers.trendyol.com/v2.0/reference/manualreturnbypackageid) | `PUT /integration/order/sellers/{sellerId}/shipment-packages/{packageId}/manual-return` | Prod / Sandbox |
| [`getCountries`](https://developers.trendyol.com/v2.0/reference/getcountries) | `GET /integration/member/countries` | Prod / Sandbox |
| [`getCitiesByCountry`](https://developers.trendyol.com/v2.0/reference/getcitiesbycountry) | `GET /integration/member/countries/{CountryCode}/cities` | Prod / Sandbox |
| [`getDistrictsByCity`](https://developers.trendyol.com/v2.0/reference/getdistrictsbycity) | `GET /integration/member/countries/{CountryCode}/cities/{cityId}/districts` | Prod / Sandbox |
| [`getAzerbaijanCities`](https://developers.trendyol.com/v2.0/reference/getazerbaijancities) | `GET /integration/member/countries/domestic/AZ/cities` | Prod / Sandbox |
| [`getAzerbaijanDistricts`](https://developers.trendyol.com/v2.0/reference/getazerbaijandistricts) | `GET /integration/member/countries/domestic/AZ/cities/{cityCode}/districts` | Prod / Sandbox |
| [`getTurkeyCities`](https://developers.trendyol.com/v2.0/reference/getturkeycities) | `GET /integration/member/countries/domestic/TR/cities` | Prod / Sandbox |
| [`getTurkeyDistricts`](https://developers.trendyol.com/v2.0/reference/getturkeydistricts) | `GET /integration/member/countries/domestic/TR/cities/{CityCode}/districts` | Prod / Sandbox |
| [`getTurkeyNeighborhoods`](https://developers.trendyol.com/v2.0/reference/getturkeyneighborhoods) | `GET /integration/member/countries/domestic/TR/cities/{CityCode}/districts/{DistrictCode}/neighborhoods` | Prod / Sandbox |
| [`getClaims`](https://developers.trendyol.com/v2.0/reference/getclaims) | `GET /integration/order/sellers/{sellerId}/claims` | Prod / Sandbox |
| [`createClaim`](https://developers.trendyol.com/v2.0/reference/createclaim) | `POST /integration/order/sellers/{sellerId}/claims/create` | Prod / Sandbox |
| [`approveClaimLineItems`](https://developers.trendyol.com/v2.0/reference/approveclaimlineitems) | `PUT /integration/order/sellers/{sellerId}/claims/{claimId}/items/approve` | Prod / Sandbox |
| [`createClaimIssue`](https://developers.trendyol.com/v2.0/reference/createclaimissue) | `POST /integration/order/sellers/{sellerId}/claims/{claimId}/issue` | Prod / Sandbox |
| [`getClaimIssueReasons`](https://developers.trendyol.com/v2.0/reference/getclaimissuereasons) | `GET /integration/order/claim-issue-reasons` | Prod / Sandbox |
| [`getClaimItemAudits`](https://developers.trendyol.com/v2.0/reference/getclaimitemaudits) | `GET /integration/order/sellers/{sellerId}/claims/items/{claimItemsId}/audit` | Prod / Sandbox |
| [`createTestOrder`](https://developers.trendyol.com/v2.0/reference/createtestorder) | `POST /integration/test/order/orders/core` | Sandbox |
| [`updateTestOrderStatus`](https://developers.trendyol.com/v2.0/reference/updatetestorderstatus) | `PUT /integration/test/order/sellers/{sellerId}/shipment-packages/{packageId}/status` | Sandbox |
| [`updateTestClaimToWaitingInAction`](https://developers.trendyol.com/v2.0/reference/updatetestclaimtowaitinginaction) | `PUT /integration/test/order/sellers/{sellerId}/claims/waiting-in-action` | Sandbox |
| [`createWebhook`](https://developers.trendyol.com/v2.0/reference/createwebhook) | `POST /integration/webhook/sellers/{sellerId}/webhooks` | Prod / Sandbox |
| [`getWebhooks`](https://developers.trendyol.com/v2.0/reference/getwebhooks) | `GET /integration/webhook/sellers/{sellerId}/webhooks` | Prod / Sandbox |
| [`updateWebhook`](https://developers.trendyol.com/v2.0/reference/updatewebhook) | `PUT /integration/webhook/sellers/{sellerId}/webhooks/{Id}` | Prod / Sandbox |
| [`deleteWebhook`](https://developers.trendyol.com/v2.0/reference/deletewebhook) | `DELETE /integration/webhook/sellers/{sellerId}/webhooks/{Id}` | Prod / Sandbox |
| [`activateWebhook`](https://developers.trendyol.com/v2.0/reference/activatewebhook) | `PUT /integration/webhook/sellers/{sellerId}/webhooks/{Id}/activate` | Prod / Sandbox |
| [`deactivateWebhook`](https://developers.trendyol.com/v2.0/reference/deactivatewebhook) | `PUT /integration/webhook/sellers/{sellerId}/webhooks/{Id}/deactivate` | Prod / Sandbox |
| [`sendInvoiceLink`](https://developers.trendyol.com/v2.0/reference/sendinvoicelink) | `POST /integration/sellers/{sellerId}/seller-invoice-links` | Prod / Sandbox |
| [`deleteInvoiceLink`](https://developers.trendyol.com/v2.0/reference/deleteinvoicelink) | `POST /integration/sellers/{sellerId}/seller-invoice-links/delete` | Prod / Sandbox |
| [`uploadInvoiceFile`](https://developers.trendyol.com/v2.0/reference/uploadinvoicefile) | `POST /integration/sellers/{sellerId}/seller-invoice-file` | Prod / Sandbox |
| [`getSuppliersAddresses`](https://developers.trendyol.com/v2.0/reference/getsuppliersaddresses) | `GET /integration/sellers/{sellerId}/addresses` | Prod / Sandbox |
| [`createCommonLabel`](https://developers.trendyol.com/v2.0/reference/createcommonlabel) | `POST /integration/sellers/{sellerId}/common-label/{cargoTrackingNumber}` | Prod / Sandbox |
| [`getCommonLabel`](https://developers.trendyol.com/v2.0/reference/getcommonlabel) | `GET /integration/sellers/{sellerId}/common-label/{cargoTrackingNumber}` | Prod / Sandbox |
| [`getCompensationTickets`](https://developers.trendyol.com/v2.0/reference/getcompensationtickets) | `GET /integration/tex/compensation/sellers/{sellerId}/tickets` | Prod / Sandbox |
| [`getQuestionFilter`](https://developers.trendyol.com/v2.0/reference/getquestionfilter) | `GET /integration/qna/sellers/{sellerId}/questions/filter` | Prod / Sandbox |
| [`getQuestion`](https://developers.trendyol.com/v2.0/reference/getquestion) | `GET /integration/qna/sellers/{sellerId}/questions/{id}` | Prod / Sandbox |
| [`answerQuestion`](https://developers.trendyol.com/v2.0/reference/answerquestion) | `POST /integration/qna/sellers/{sellerId}/questions/{id}/answers` | Prod / Sandbox |
| [`getSettlements`](https://developers.trendyol.com/v2.0/reference/getsettlements) | `GET /integration/finance/che/sellers/{sellerId}/settlements` | Prod / Sandbox |
| [`getOtherFinancials`](https://developers.trendyol.com/v2.0/reference/getotherfinancials) | `GET /integration/finance/che/sellers/{sellerId}/otherfinancials` | Prod / Sandbox |
| [`getCargoInvoiceItems`](https://developers.trendyol.com/v2.0/reference/getcargoinvoiceitems) | `GET /integration/finance/che/sellers/{sellerId}/cargo-invoice/{invoiceSerialNumber}/items` | Prod / Sandbox |
| [`getBrands`](https://developers.trendyol.com/v2.0/reference/getbrands) | `GET /integration/product/brands` | Prod / Sandbox |
| [`getBrandsByName`](https://developers.trendyol.com/v2.0/reference/getbrandsbyname) | `GET /integration/product/brands/by-name` | Prod / Sandbox |
| [`createBrand`](https://developers.trendyol.com/v2.0/reference/createbrand) | `POST /integration/product/sellers/{sellerId}/brands` | Prod / Sandbox |
| [`getCategoryTree`](https://developers.trendyol.com/v2.0/reference/getcategorytree) | `GET /integration/product/product-categories` | Prod / Sandbox |
| [`getCategoryAttributes`](https://developers.trendyol.com/v2.0/reference/getcategoryattributes) | `GET /integration/product/categories/{categoryId}/attributes` | Prod / Sandbox |
| [`getCategoryAttributeValues`](https://developers.trendyol.com/v2.0/reference/getcategoryattributevalues) | `GET /integration/product/categories/{categoryId}/attributes/{attributeId}/values` | Prod / Sandbox |
| [`createProducts`](https://developers.trendyol.com/v2.0/reference/createproducts) | `POST /integration/product/sellers/{sellerId}/v2/products` | Prod / Sandbox |
| [`getProductBase`](https://developers.trendyol.com/v2.0/reference/getproductbase) | `GET /integration/product/sellers/{sellerId}/product/{barcode}` | Prod / Sandbox |
| [`filterUnapprovedProducts`](https://developers.trendyol.com/v2.0/reference/filterunapprovedproducts) | `GET /integration/product/sellers/{sellerId}/products/unapproved` | Prod / Sandbox |
| [`filterApprovedProducts`](https://developers.trendyol.com/v2.0/reference/filterapprovedproducts) | `GET /integration/product/sellers/{sellerId}/products/approved` | Prod / Sandbox |
| [`filterApprovedProductsInventoryAndPrice`](https://developers.trendyol.com/v2.0/reference/filterapprovedproductsinventoryandprice) | `GET /integration/product/sellers/{sellerId}/products/approved/inventory-and-price` | Prod / Sandbox |
| [`deleteProducts`](https://developers.trendyol.com/v2.0/reference/deleteproducts) | `DELETE /integration/product/sellers/{sellerId}/products` | Prod / Sandbox |
| [`archiveProducts`](https://developers.trendyol.com/v2.0/reference/archiveproducts) | `PUT /integration/product/sellers/{sellerId}/products/archive-state` | Prod / Sandbox |
| [`getBuyboxInformation`](https://developers.trendyol.com/v2.0/reference/getbuyboxinformation) | `POST /integration/product/sellers/{sellerId}/products/buybox-information` | Prod / Sandbox |
| [`unlockProducts`](https://developers.trendyol.com/v2.0/reference/unlockproducts) | `PUT /integration/product/sellers/{sellerId}/products/unlock` | Prod / Sandbox |
| [`updateUnapprovedProducts`](https://developers.trendyol.com/v2.0/reference/updateunapprovedproducts) | `POST /integration/product/sellers/{sellerId}/products/unapproved-bulk-update` | Prod / Sandbox |
| [`updateContentBulk`](https://developers.trendyol.com/v2.0/reference/updatecontentbulk) | `POST /integration/product/sellers/{sellerId}/products/content-bulk-update` | Prod / Sandbox |
| [`updateVariantBulk`](https://developers.trendyol.com/v2.0/reference/updatevariantbulk) | `POST /integration/product/sellers/{sellerId}/products/variant-bulk-update` | Prod / Sandbox |
| [`updateDeliveryInfoBulk`](https://developers.trendyol.com/v2.0/reference/updatedeliveryinfobulk) | `POST /integration/product/sellers/{sellerId}/products/delivery-info-bulk-update` | Prod / Sandbox |
| [`getUpdateAudits`](https://developers.trendyol.com/v2.0/reference/getupdateaudits) | `GET /integration/product/sellers/{sellerId}/products/{contentId}/update-audits` | Prod / Sandbox |
| [`updatePriceAndInventory`](https://developers.trendyol.com/v2.0/reference/updatepriceandinventory) | `POST /integration/inventory/sellers/{sellerId}/products/price-and-inventory` | Prod / Sandbox |
| [`getBatchRequestResult`](https://developers.trendyol.com/v2.0/reference/getbatchrequestresult) | `GET /integration/product/sellers/{sellerId}/products/batch-requests/{batchRequestId}` | Prod / Sandbox |
| [`getCargoProviders`](https://developers.trendyol.com/v2.0/reference/getcargoproviders) | `GET /integration/product/lookup/cargo-providers` | Prod / Sandbox |

## International

| Rehber | SDK veya kapsam |
|---|---|
| [1. Marketplace Business Models](https://developers.trendyol.com/v3.0/docs/marketplace-business-model) | İş modeli ve başlangıç · TrendyolClient |
| [2. Getting Started](https://developers.trendyol.com/v3.0/docs/getting-started-1) | İş modeli ve başlangıç · TrendyolClient |
| [3. Frequently Asked Questions](https://developers.trendyol.com/v3.0/docs/4-frequently-asked-questions) | Bilgilendirme, panel veya dış hizmet · SDK işlemi yok |
| [4. Regions and Store Front Codes](https://developers.trendyol.com/v3.0/docs/5-regions-and-store-front-codes) | storeFrontCode, acceptLanguage |
| [5. Service Limitations](https://developers.trendyol.com/v3.0/docs/6-service-limitations) | Grup limitleri · src/rate-limit.ts |
| [6. Service Responses](https://developers.trendyol.com/v3.0/docs/7-service-responses) | Yanıt ve hata modeli · ApiResponse, normalizeTrendyolError |
| [1. Product Integration V1 API Endpoints](https://developers.trendyol.com/v3.0/docs/1product-integration-api-endpoints) | Eski ürün akışı · V2 ürün metotlarına geçiş |
| [2. Order Integration API Endpoints](https://developers.trendyol.com/v3.0/docs/2-order-integration-api-endpoints) | Sipariş yaşam döngüsü · TrendyolOrder, updatePackageStatus |
| [1. Product Services Best Practices](https://developers.trendyol.com/v3.0/docs/1-product-services-best-practices) | V2 ürün akışı · getCategoryAttributesV2, getCategoryAttributeValuesV2 |
| [2. Product Create V1](https://developers.trendyol.com/v3.0/docs/2-product-create) | Eski ürün akışı · V2 ürün metotlarına geçiş |
| [3. Product Update V1](https://developers.trendyol.com/v3.0/docs/3-product-update) | Eski ürün akışı · V2 ürün metotlarına geçiş |
| [4. Product Filter V1](https://developers.trendyol.com/v3.0/docs/4-product-filter) | Eski ürün akışı · V2 ürün metotlarına geçiş |
| [5. Trendyol Brand List](https://developers.trendyol.com/v3.0/docs/5-trendyol-brand-list) | getBrands, getBrandByName |
| [6. Trendyol Category List](https://developers.trendyol.com/v3.0/docs/6-trendyol-category-list) | getCategories |
| [7. Trendyol Category-Attribute List V1](https://developers.trendyol.com/v3.0/docs/7-trendyol-category-attribute-list) | Eski ürün akışı · V2 ürün metotlarına geçiş |
| [9. Check Batchrequest Result](https://developers.trendyol.com/v3.0/docs/8-check-batchrequest-result) | getBatchRequestResult |
| [10. Stock and Price Update](https://developers.trendyol.com/v3.0/docs/9-stock-and-price-update) | updatePriceAndInventory |
| [11. Product Archive](https://developers.trendyol.com/v3.0/docs/10-product-archive) | archiveProducts |
| [12. Product Delete](https://developers.trendyol.com/v3.0/docs/11-product-delete) | deleteProducts |
| [13. Product Buybox Check](https://developers.trendyol.com/v3.0/docs/12-product-buybox-check) | getBuyboxInformation |
| [14. Product Unlock](https://developers.trendyol.com/v3.0/docs/13-product-unlock) | unlockProducts |
| [Origin Value List](https://developers.trendyol.com/v3.0/docs/origin-value-list-1) | PRODUCT_ORIGINS, normalizeProductOrigin |
| [0. Order Process Flow](https://developers.trendyol.com/v3.0/docs/order-process-flow) | Sipariş yaşam döngüsü · TrendyolOrder, updatePackageStatus |
| [1. Order Services Best Practices](https://developers.trendyol.com/v3.0/docs/order-services-best-practices) | Sipariş yaşam döngüsü · TrendyolOrder, updatePackageStatus |
| [2. Get Shipment Packages](https://developers.trendyol.com/v3.0/docs/2-get-shipment-packages) | getShipmentPackages · V2 |
| [3. Get Shipment Packages With Cursor (getShipmentPackagesStream)](https://developers.trendyol.com/v3.0/docs/get-shipment-packages-stream) | getShipmentPackagesStream, streamShipmentPackages |
| [5. Update Tracking Number](https://developers.trendyol.com/v3.0/docs/4-update-tracking-number) | internationalUpdateTrackingNumber |
| [6. Update Package Status](https://developers.trendyol.com/v3.0/docs/5-update-package-status) | updatePackageStatus |
| [7. Cancel Package](https://developers.trendyol.com/v3.0/docs/6-cancel-package) | cancelOrderPackageItem / internationalCancelPackage |
| [8. Split Shipment Packages](https://developers.trendyol.com/v3.0/docs/7-split-shipment-packages) | splitShipmentPackage ve miktar bazlı bölme işlemleri |
| [9. Carrier Companies](https://developers.trendyol.com/v3.0/docs/8-carrier-companies) | Taşıyıcı kodları · getCargoProviders |
| [10. Shipping Alternative Delivery](https://developers.trendyol.com/v3.0/docs/9-shipping-alternative-delivery) | sendDigitalDelivery, processAlternativeDelivery, manuel teslim ve iade |
| [11. Create a Test Order](https://developers.trendyol.com/v3.0/docs/10-create-a-test-order) | Sandbox · createTestOrder / Europe / Gulf |
| [12. Status Updates on Test Orders](https://developers.trendyol.com/v3.0/docs/11-status-updates-on-test-orders) | Sandbox · updateTestOrderStatus, updateTestClaimToWaitingInAction |
| [13. Change Cargo Provider](https://developers.trendyol.com/v3.0/docs/12-change-cargo-provider) | changeCargoProvider |
| [14. Notify Deci and Box Quantity Information](https://developers.trendyol.com/v3.0/docs/13-notify-deci-and-box-quantity-information) | updateBoxInfo · CEE ölçüleri |
| [15. Discount Representations in the Get Shipment Packages Service](https://developers.trendyol.com/v3.0/docs/discount-representations-in-the-get-shipment-packages-service) | İndirim alanları · TrendyolOrderLine |
| [1. Webhook Model](https://developers.trendyol.com/v3.0/docs/1-webhook-model) | Webhook olay gövdesi · TrendyolOrder |
| [2. Webhook Create](https://developers.trendyol.com/v3.0/docs/2-webhook-create) | createWebhook |
| [3. Webhook Filter](https://developers.trendyol.com/v3.0/docs/3-webhook-filter) | getWebhooks |
| [4. Webhook Update](https://developers.trendyol.com/v3.0/docs/4-webhook-update) | updateWebhook |
| [5. Webhook Delete](https://developers.trendyol.com/v3.0/docs/5-webhook-delete) | deleteWebhook |
| [6. Webhook Active/Passive Status](https://developers.trendyol.com/v3.0/docs/6-webhook-activepassive-status) | activateWebhook, deactivateWebhook |
| [1. Getting Common Label (getCommonLabel)](https://developers.trendyol.com/v3.0/docs/1-getting-common-label-getcommonlabel) | getInternationalCommonLabel |
| [0. Returned Order Flow Process](https://developers.trendyol.com/v3.0/docs/copy-of-returned-order-flow-process-1) | İade akışı · TrendyolClaim |
| [1. Create a Return Request](https://developers.trendyol.com/v3.0/docs/1-create-a-return-request-2) | createClaim / Europe / Gulf |
| [2. Getting Returned Orders](https://developers.trendyol.com/v3.0/docs/2-getting-returned-orders-2) | getClaims / Europe / Gulf |
| [0. Returned Order Flow Process](https://developers.trendyol.com/v3.0/docs/returned-order-flow-process) | İade akışı · TrendyolClaim |
| [1. Create a Return Request](https://developers.trendyol.com/v3.0/docs/1-create-a-return-request) | createClaim / Europe / Gulf |
| [2. Getting Returned Orders](https://developers.trendyol.com/v3.0/docs/2-getting-returned-orders) | getClaims / Europe / Gulf |
| [3. Return Reasons](https://developers.trendyol.com/v3.0/docs/3-return-reasons) | Müşteri iade sebebi listesi · rehber |
| [4. Approve Returned Orders](https://developers.trendyol.com/v3.0/docs/4-approve-returned-orders) | approveClaimLineItems / Europe / Gulf |
| [5. Reject Returned Orders](https://developers.trendyol.com/v3.0/docs/5-reject-returned-orders) | createClaimIssue / Europe / Gulf |
| [6. Claim Issue Reasons](https://developers.trendyol.com/v3.0/docs/6-claim-issue-reasons) | getClaimIssueReasons / Europe / Gulf |
| [createClaimIssue](https://developers.trendyol.com/v3.0/docs/5-reject-returned-orders) | createClaimIssue / Europe / Gulf |
| [7. Get Claim Audit Information](https://developers.trendyol.com/v3.0/docs/7-get-claim-audit-information) | getClaimItemAudits, internationalGetClaimAudits… |
| [8. Rejected Package Update Tracking Number](https://developers.trendyol.com/v3.0/docs/8-rejected-package-update-tracking-number) | internationalUpdateRejectedTrackingNumberEurope / Gulf |
| [0. Returned Order Flow Process](https://developers.trendyol.com/v3.0/docs/copy-of-returned-order-flow-process) | İade akışı · TrendyolClaim |
| [1. Create a Return Request](https://developers.trendyol.com/v3.0/docs/1-create-a-return-request-1) | createClaim / Europe / Gulf |
| [2. Getting Returned Orders](https://developers.trendyol.com/v3.0/docs/2-getting-returned-orders-1) | getClaims / Europe / Gulf |
| [3. Return Reasons](https://developers.trendyol.com/v3.0/docs/3-return-reasons-1) | Müşteri iade sebebi listesi · rehber |
| [4. Approve Returned Orders](https://developers.trendyol.com/v3.0/docs/4-approve-returned-orders-1) | approveClaimLineItems / Europe / Gulf |
| [5. Reject Returned Orders](https://developers.trendyol.com/v3.0/docs/5-reject-returned-orders-1) | createClaimIssue / Europe / Gulf |
| [6. Claim Issue Reasons](https://developers.trendyol.com/v3.0/docs/6-claim-issue-reasons-1) | getClaimIssueReasons / Europe / Gulf |
| [7. Get Claim Audit Information](https://developers.trendyol.com/v3.0/docs/7-get-claim-audit-information-1) | getClaimItemAudits, internationalGetClaimAudits… |
| [8. Rejected Package Update Tracking Number](https://developers.trendyol.com/v3.0/docs/8-rejected-package-update-tracking-number-1) | internationalUpdateRejectedTrackingNumberEurope / Gulf |
| [1. Return and Shipping Address Information (getSuppliersAddresses)](https://developers.trendyol.com/v3.0/docs/1-return-and-shipping-address-information-getsuppliersaddresses) | getSuppliersAddresses |
| [1. Send Customer Invoice Link (sendInvoiceLink)](https://developers.trendyol.com/v3.0/docs/1-send-customer-invoice-link-sendinvoicelink) | sendInvoiceLink |
| [2. Delete Invoice Link](https://developers.trendyol.com/v3.0/docs/3-send-customer-invoice-file) | deleteInvoiceLink |
| [3. Send Customer Invoice File](https://developers.trendyol.com/v3.0/docs/2-delete-invoice-link) | uploadInvoiceFile |
| [Product V2- API Endpoint](https://developers.trendyol.com/v3.0/docs/product-v2-api-endpoint) | V2 ürün akışı · getCategoryAttributesV2, getCategoryAttributeValuesV2 |
| [Product Services Best Practices](https://developers.trendyol.com/v3.0/docs/copy-of-1-product-services-best-practices) | V2 ürün akışı · getCategoryAttributesV2, getCategoryAttributeValuesV2 |
| [Product Create Flow](https://developers.trendyol.com/v3.0/docs/product-create-flow) | V2 ürün akışı · getCategoryAttributesV2, getCategoryAttributeValuesV2 |
| [Product Create v2](https://developers.trendyol.com/v3.0/docs/product-create-v2) | createProductV2 |
| [Product Update - Unapproved Product v2](https://developers.trendyol.com/v3.0/docs/product-update-unapproved-product-v2) | updateUnapprovedProductV2 |
| [Product Update - Approved Product v2](https://developers.trendyol.com/v3.0/docs/product-update-approved-product-v2) | updateApprovedContentV2, updateApprovedVariantV2, updateDeliveryOptionV2 |
| [Product Filter - Base Information v2](https://developers.trendyol.com/v3.0/docs/product-filter-base-information-v2) | getProductBasicInfoV2 |
| [Product Filter - Unapproved Product v2](https://developers.trendyol.com/v3.0/docs/product-filter-unapproved-product-v2) | getUnapprovedProductsV2 |
| [Product Filter - Approved Product v2](https://developers.trendyol.com/v3.0/docs/product-filter-approved-product-v2) | getApprovedProductsV2 |
| [Product Filtering - Approved Products Stock and Price](https://developers.trendyol.com/v3.0/docs/product-filtering-approved-products-stock-and-price) | getApprovedProductsInventoryAndPrice |
| [Trendyol Brand List](https://developers.trendyol.com/v3.0/docs/5-trendyol-brand-list-1) | getBrands, getBrandByName |
| [Trendyol Category List](https://developers.trendyol.com/v3.0/docs/6-trendyol-category-list-1) | getCategories |
| [Category Attribute List v2](https://developers.trendyol.com/v3.0/docs/category-attribute-list-v2) | V2 ürün akışı · getCategoryAttributesV2, getCategoryAttributeValuesV2 |
| [Category Attribute Value List v2](https://developers.trendyol.com/v3.0/docs/category-attribute-value-list-v2) | V2 ürün akışı · getCategoryAttributesV2, getCategoryAttributeValuesV2 |
| [List of Categories Requiring SGR Definition](https://developers.trendyol.com/v3.0/docs/list-of-categories-requiring-sgr-definition) | SGR_CATEGORY_IDS, calculateSgrPrice |
| [Check Batchrequest Result](https://developers.trendyol.com/v3.0/docs/check-batchrequest-result) | getBatchRequestResult |
| [Stock and Price Update](https://developers.trendyol.com/v3.0/docs/9-stock-and-price-update-1) | updatePriceAndInventory |
| [Product Archive](https://developers.trendyol.com/v3.0/docs/10-product-archive-1) | archiveProducts |
| [Product Delete](https://developers.trendyol.com/v3.0/docs/11-product-delete-1) | deleteProducts |
| [Product Buybox Check](https://developers.trendyol.com/v3.0/docs/12-product-buybox-check-1) | getBuyboxInformation |
| [Product Unlock](https://developers.trendyol.com/v3.0/docs/13-product-unlock-1) | unlockProducts |
| [Video Upload / Listing Services](https://developers.trendyol.com/v3.0/docs/video-upload-filtering-services) | createProductVideo, getProductVideos |
| [Origin Value List](https://developers.trendyol.com/v3.0/docs/origin-value-list) | PRODUCT_ORIGINS, normalizeProductOrigin |
| [Brand Create Service](https://developers.trendyol.com/v3.0/docs/brand-create-service) | createBrand |
| [Product QC Approval Status Check Service](https://developers.trendyol.com/v3.0/docs/product-qc-approval-status-check-service) | getUpdateAudits |
| [Cargo Providers Service](https://developers.trendyol.com/v3.0/docs/cargo-providers-service) | getCargoProviders |
| [12. Acceptable Test Cases](https://developers.trendyol.com/v3.0/docs/e2e-stage-sandbox-environment-test-scenarios) | Bilgilendirme, panel veya dış hizmet · SDK işlemi yok |
| [13. Test Environment IP Whitelist Management](https://developers.trendyol.com/v3.0/docs/test-environment-ip-whitelist-management) | getStageIpWhitelist, addStageIp, removeStageIp · production |
| [Getting Customer Questions](https://developers.trendyol.com/v3.0/docs/getting-customer-questions) | getQuestions, getQuestion |
| [Answering Customer Questions](https://developers.trendyol.com/v3.0/docs/answering-customer-questions) | answerQuestion |
| [1.Current Account Statement Integration](https://developers.trendyol.com/v3.0/docs/1current-account-statement-integration) | getSettlements, getOtherFinancials · Türkiye için getPaymentOrders |
| [9. Support Request](https://developers.trendyol.com/v3.0/docs/support-request) | Bilgilendirme, panel veya dış hizmet · SDK işlemi yok |
| [10. How Can I Create a Ticket](https://developers.trendyol.com/v3.0/docs/11-how-can-i-create-a-ticket) | Bilgilendirme, panel veya dış hizmet · SDK işlemi yok |
| [Api HealthCheck](https://developers.trendyol.com/v3.0/docs/api-status) | Bilgilendirme, panel veya dış hizmet · SDK işlemi yok |

| client.api | Yöntem ve SDK yolu | Ortam |
|---|---|---|
| [`internationalGetShipmentPackages`](https://developers.trendyol.com/v3.0/reference/getshipmentpackages) | `GET /integration/order/sellers/{sellerId}/v2/orders` | Prod / Sandbox |
| [`internationalGetShipmentPackagesStream`](https://developers.trendyol.com/v3.0/reference/getshipmentpackagesstream) | `GET /integration/order/sellers/{sellerId}/orders/stream` | Prod / Sandbox |
| [`internationalUpdateTrackingNumber`](https://developers.trendyol.com/v3.0/reference/updatetrackingnumber) | `PUT /integration/order/sellers/{sellerId}/shipment-packages/{packageId}/tracking-details` | Prod / Sandbox |
| [`internationalUpdatePackageStatus`](https://developers.trendyol.com/v3.0/reference/updatepackagestatus) | `PUT /integration/order/sellers/{sellerId}/shipment-packages/{packageId}` | Prod / Sandbox |
| [`internationalCancelPackage`](https://developers.trendyol.com/v3.0/reference/cancelpackage) | `PUT /integration/order/sellers/{sellerId}/shipment-packages/{packageId}/items/unsupplied` | Prod / Sandbox |
| [`internationalChangeCargoProvider`](https://developers.trendyol.com/v3.0/reference/changecargoprovider) | `PUT /integration/order/sellers/{sellerId}/shipment-packages/{packageId}/cargo-providers` | Prod / Sandbox |
| [`internationalUpdateBoxInfo`](https://developers.trendyol.com/v3.0/reference/updateboxinfo) | `PUT /integration/order/sellers/{sellerId}/shipment-packages/{packageId}/box-info` | Prod / Sandbox |
| [`internationalSplitMultiPackagesByQuantity`](https://developers.trendyol.com/v3.0/reference/splitmultipackagesbyquantity) | `POST /integration/order/sellers/{sellerId}/shipment-packages/{packageId}/split-packages` | Prod / Sandbox |
| [`internationalSplitShipmentPackage`](https://developers.trendyol.com/v3.0/reference/splitshipmentpackage) | `POST /integration/order/sellers/{sellerId}/shipment-packages/{packageId}/split` | Prod / Sandbox |
| [`internationalSplitShipmentPackageByQuantity`](https://developers.trendyol.com/v3.0/reference/splitshipmentpackagebyquantity) | `POST /integration/order/sellers/{sellerId}/shipment-packages/{packageId}/quantity-split` | Prod / Sandbox |
| [`internationalMultiSplitShipmentPackage`](https://developers.trendyol.com/v3.0/reference/multisplitshipmentpackage) | `POST /integration/order/sellers/{sellerId}/shipment-packages/{packageId}/multi-split` | Prod / Sandbox |
| [`internationalProcessAlternativeDelivery`](https://developers.trendyol.com/v3.0/reference/processalternativedelivery) | `PUT /integration/order/sellers/{sellerId}/shipment-packages/{packageId}/alternative-delivery` | Prod / Sandbox |
| [`internationalManualDeliverByTrackingNumber`](https://developers.trendyol.com/v3.0/reference/manualdeliverbytrackingnumber) | `PUT /integration/order/sellers/{sellerId}/manual-deliver/{cargoTrackingNumber}` | Prod / Sandbox |
| [`internationalManualDeliverByPackageId`](https://developers.trendyol.com/v3.0/reference/manualdeliverbypackageid) | `PUT /integration/order/sellers/{sellerId}/shipment-packages/{packageId}/manual-deliver` | Prod / Sandbox |
| [`internationalManualReturnByTrackingNumber`](https://developers.trendyol.com/v3.0/reference/manualreturnbytrackingnumber) | `PUT /integration/order/sellers/{sellerId}/manual-return/{cargoTrackingNumber}` | Prod / Sandbox |
| [`internationalManualReturnByPackageId`](https://developers.trendyol.com/v3.0/reference/manualreturnbypackageid) | `PUT /integration/order/sellers/{sellerId}/shipment-packages/{packageId}/manual-return` | Prod / Sandbox |
| [`internationalCreateClaimAsAcceptedEurope`](https://developers.trendyol.com/v3.0/reference/createclaimasacceptedeurope) | `POST /integration/order/sellers/{sellerId}/claims/as-accepted` | Prod / Sandbox |
| [`internationalCreateClaimEurope`](https://developers.trendyol.com/v3.0/reference/createclaimeurope) | `POST /integration/order/sellers/{sellerId}/claims/create` | Prod / Sandbox |
| [`internationalGetClaimsEurope`](https://developers.trendyol.com/v3.0/reference/getclaimseurope) | `GET /integration/order/sellers/{sellerId}/claims` | Prod / Sandbox |
| [`internationalApproveClaimLineItemsEurope`](https://developers.trendyol.com/v3.0/reference/approveclaimlineitemseurope) | `PUT /integration/order/sellers/{sellerId}/claims/{claimId}/items/approve` | Prod / Sandbox |
| [`internationalCreateClaimIssueEurope`](https://developers.trendyol.com/v3.0/reference/createclaimissueeurope) | `POST /integration/order/sellers/{sellerId}/claims/{claimId}/issue` | Prod / Sandbox |
| [`internationalGetClaimsIssueReasonsEurope`](https://developers.trendyol.com/v3.0/reference/getclaimsissuereasonseurope) | `GET /integration/order/claim-issue-reasons` | Prod / Sandbox |
| [`internationalGetClaimAuditsEurope`](https://developers.trendyol.com/v3.0/reference/getclaimauditseurope) | `GET /integration/order/sellers/{sellerId}/claims/items/{claimItemsId}/audit` | Prod / Sandbox |
| [`internationalUpdateRejectedTrackingNumberEurope`](https://developers.trendyol.com/v3.0/reference/updaterejectedtrackingnumbereurope) | `PUT /integration/order/sellers/{sellerId}/shipment-packages/{packageId}/tracking-details-rejected-europe` | Prod / Sandbox |
| [`internationalCreateClaimGulf`](https://developers.trendyol.com/v3.0/reference/createclaimgulf) | `POST /integration/order/sellers/{sellerId}/claims/create-gulf` | Prod / Sandbox |
| [`internationalGetClaimsGulf`](https://developers.trendyol.com/v3.0/reference/getclaimsgulf) | `GET /integration/order/sellers/{sellerId}/claims-gulf` | Prod / Sandbox |
| [`internationalApproveClaimLineItemsGulf`](https://developers.trendyol.com/v3.0/reference/approveclaimlineitemsgulf) | `PUT /integration/order/sellers/{sellerId}/claims/{claimId}/items/approve-gulf` | Prod / Sandbox |
| [`internationalCreateClaimIssueGulf`](https://developers.trendyol.com/v3.0/reference/createclaimissuegulf) | `POST /integration/order/sellers/{sellerId}/claims/{claimId}/issue-gulf` | Prod / Sandbox |
| [`internationalGetClaimsIssueReasonsGulf`](https://developers.trendyol.com/v3.0/reference/getclaimsissuereasonsgulf) | `GET /integration/order/claim-issue-reasons-gulf` | Prod / Sandbox |
| [`internationalUpdateRejectedTrackingNumberGulf`](https://developers.trendyol.com/v3.0/reference/updaterejectedtrackingnumbergulf) | `PUT /integration/order/sellers/{sellerId}/shipment-packages/{packageId}/tracking-details-rejected-gulf` | Prod / Sandbox |
| [`internationalGetClaimAuditsGulf`](https://developers.trendyol.com/v3.0/reference/getclaimauditsgulf) | `GET /integration/order/sellers/{sellerId}/claims/items/{claimItemsId}/audit-gulf` | Prod / Sandbox |
| [`internationalCreateTestOrderGulf`](https://developers.trendyol.com/v3.0/reference/createtestordergulf) | `POST /integration/test/order/orders/local-gulf` | Sandbox |
| [`internationalCreateTestOrderEurope`](https://developers.trendyol.com/v3.0/reference/createtestordereurope) | `POST /integration/test/order/orders/eu` | Sandbox |
| [`internationalUpdateTestOrderStatus`](https://developers.trendyol.com/v3.0/reference/updatetestorderstatus) | `PUT /integration/test/order/sellers/{sellerId}/shipment-packages/{packageId}/status` | Sandbox |
| [`internationalUpdateTestClaimToWaitingInAction`](https://developers.trendyol.com/v3.0/reference/updatetestclaimtowaitinginaction) | `PUT /integration/test/order/sellers/{sellerId}/claims/waiting-in-action` | Sandbox |
| [`internationalCreateWebhook`](https://developers.trendyol.com/v3.0/reference/createwebhook) | `POST /integration/webhook/sellers/{sellerId}/webhooks` | Prod / Sandbox |
| [`internationalGetWebhooks`](https://developers.trendyol.com/v3.0/reference/getwebhooks) | `GET /integration/webhook/sellers/{sellerId}/webhooks` | Prod / Sandbox |
| [`internationalUpdateWebhook`](https://developers.trendyol.com/v3.0/reference/updatewebhook) | `PUT /integration/webhook/sellers/{sellerId}/webhooks/{Id}` | Prod / Sandbox |
| [`internationalDeleteWebhook`](https://developers.trendyol.com/v3.0/reference/deletewebhook) | `DELETE /integration/webhook/sellers/{sellerId}/webhooks/{Id}` | Prod / Sandbox |
| [`internationalActivateWebhook`](https://developers.trendyol.com/v3.0/reference/activatewebhook) | `PUT /integration/webhook/sellers/{sellerId}/webhooks/{Id}/activate` | Prod / Sandbox |
| [`internationalDeactivateWebhook`](https://developers.trendyol.com/v3.0/reference/deactivatewebhook) | `PUT /integration/webhook/sellers/{sellerId}/webhooks/{Id}/deactivate` | Prod / Sandbox |
| [`internationalSendInvoiceLink`](https://developers.trendyol.com/v3.0/reference/sendinvoicelink) | `POST /integration/sellers/{sellerId}/seller-invoice-links` | Prod / Sandbox |
| [`internationalDeleteInvoiceLink`](https://developers.trendyol.com/v3.0/reference/deleteinvoicelink) | `POST /integration/sellers/{sellerId}/seller-invoice-links/delete` | Prod / Sandbox |
| [`internationalUploadInvoiceFile`](https://developers.trendyol.com/v3.0/reference/uploadinvoicefile) | `POST /integration/sellers/{sellerId}/seller-invoice-file` | Prod / Sandbox |
| [`internationalGetSuppliersAddresses`](https://developers.trendyol.com/v3.0/reference/getsuppliersaddresses) | `GET /integration/sellers/{sellerId}/addresses` | Prod / Sandbox |
| [`internationalGetSettlements`](https://developers.trendyol.com/v3.0/reference/getsettlements) | `GET /integration/finance/che/sellers/{sellerId}/settlements` | Prod / Sandbox |
| [`internationalGetOtherFinancials`](https://developers.trendyol.com/v3.0/reference/getotherfinancials) | `GET /integration/finance/che/sellers/{sellerId}/otherfinancials` | Prod / Sandbox |
| [`internationalGetBrands`](https://developers.trendyol.com/v3.0/reference/getbrands) | `GET /integration/product/brands` | Prod / Sandbox |
| [`internationalGetBrandsByName`](https://developers.trendyol.com/v3.0/reference/getbrandsbyname) | `GET /integration/product/brands/by-name` | Prod / Sandbox |
| [`internationalCreateBrand`](https://developers.trendyol.com/v3.0/reference/createbrand) | `POST /integration/product/sellers/{sellerId}/brands` | Prod / Sandbox |
| [`internationalGetCategoryTree`](https://developers.trendyol.com/v3.0/reference/getcategorytree) | `GET /integration/product/product-categories` | Prod / Sandbox |
| [`internationalGetCategoryAttributes`](https://developers.trendyol.com/v3.0/reference/getcategoryattributes) | `GET /integration/product/categories/{categoryId}/attributes` | Prod / Sandbox |
| [`internationalGetCategoryAttributeValues`](https://developers.trendyol.com/v3.0/reference/getcategoryattributevalues) | `GET /integration/product/categories/{categoryId}/attributes/{attributeId}/values` | Prod / Sandbox |
| [`internationalCreateProducts`](https://developers.trendyol.com/v3.0/reference/createproducts) | `POST /integration/product/sellers/{sellerId}/v2/products` | Prod / Sandbox |
| [`internationalGetProductBase`](https://developers.trendyol.com/v3.0/reference/getproductbase) | `GET /integration/product/sellers/{sellerId}/product/{barcode}` | Prod / Sandbox |
| [`internationalFilterUnapprovedProducts`](https://developers.trendyol.com/v3.0/reference/filterunapprovedproducts) | `GET /integration/product/sellers/{sellerId}/products/unapproved` | Prod / Sandbox |
| [`internationalFilterApprovedProducts`](https://developers.trendyol.com/v3.0/reference/filterapprovedproducts) | `GET /integration/product/sellers/{sellerId}/products/approved` | Prod / Sandbox |
| [`internationalFilterApprovedProductsInventoryAndPrice`](https://developers.trendyol.com/v3.0/reference/filterapprovedproductsinventoryandprice) | `GET /integration/product/sellers/{sellerId}/products/approved/inventory-and-price` | Prod / Sandbox |
| [`internationalDeleteProducts`](https://developers.trendyol.com/v3.0/reference/deleteproducts) | `DELETE /integration/product/sellers/{sellerId}/products` | Prod / Sandbox |
| [`internationalArchiveProducts`](https://developers.trendyol.com/v3.0/reference/archiveproducts) | `PUT /integration/product/sellers/{sellerId}/products/archive-state` | Prod / Sandbox |
| [`internationalGetBuyboxInformation`](https://developers.trendyol.com/v3.0/reference/getbuyboxinformation) | `POST /integration/product/sellers/{sellerId}/products/buybox-information` | Prod / Sandbox |
| [`internationalUnlockProducts`](https://developers.trendyol.com/v3.0/reference/unlockproducts) | `PUT /integration/product/sellers/{sellerId}/products/unlock` | Prod / Sandbox |
| [`internationalUpdateUnapprovedProducts`](https://developers.trendyol.com/v3.0/reference/updateunapprovedproducts) | `POST /integration/product/sellers/{sellerId}/products/unapproved-bulk-update` | Prod / Sandbox |
| [`internationalUpdateContentBulk`](https://developers.trendyol.com/v3.0/reference/updatecontentbulk) | `POST /integration/product/sellers/{sellerId}/products/content-bulk-update` | Prod / Sandbox |
| [`internationalUpdateVariantBulk`](https://developers.trendyol.com/v3.0/reference/updatevariantbulk) | `POST /integration/product/sellers/{sellerId}/products/variant-bulk-update` | Prod / Sandbox |
| [`internationalUpdateDeliveryInfoBulk`](https://developers.trendyol.com/v3.0/reference/updatedeliveryinfobulk) | `POST /integration/product/sellers/{sellerId}/products/delivery-info-bulk-update` | Prod / Sandbox |
| [`internationalGetUpdateAudits`](https://developers.trendyol.com/v3.0/reference/getupdateaudits) | `GET /integration/product/sellers/{sellerId}/products/{contentId}/update-audits` | Prod / Sandbox |
| [`internationalUpdatePriceAndInventory`](https://developers.trendyol.com/v3.0/reference/updatepriceandinventory) | `POST /integration/inventory/sellers/{sellerId}/products/price-and-inventory` | Prod / Sandbox |
| [`internationalGetBatchRequestResult`](https://developers.trendyol.com/v3.0/reference/getbatchrequestresult) | `GET /integration/product/sellers/{sellerId}/products/batch-requests/{batchRequestId}` | Prod / Sandbox |
| [`internationalGetCargoProviders`](https://developers.trendyol.com/v3.0/reference/getcargoproviders) | `GET /integration/product/lookup/cargo-providers` | Prod / Sandbox |
