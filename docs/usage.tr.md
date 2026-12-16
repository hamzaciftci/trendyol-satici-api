# Trendyol Satıcı API kullanım kılavuzu

[Proje](../README.tr.md) · [English guide](usage.md) · [Servis kapsamı](coverage.md) · [Duyuru incelemesi](changelog-audit.md)

[Kurulum](#kurulum) · [Ürünler](#ürünler) · [Siparişler](#siparişler) · [Finans](#finans) · [AutoFT](#autoft) · [Test ortamı](#test-ortamı) · [Metotlar](#metotlar)

Bu kılavuz v4.0.0 ile bir test mağazasının ürünlerini okumayı, stok değişikliklerini izlemeyi ve siparişleri taramayı gösterir. Örnekleri kendi test verilerinizle çalıştırın.

> **v4.0.0** · [v3’ten geçiş rehberi](../CHANGELOG.md#400---2026-12-16). Yükseltmeden önce menşei, AutoFT, otomatik tekrar ve sipariş sorgularındaki değişiklikleri inceleyin. Satıcı izinlerini ve iş akışlarınızı önce sandbox ortamında doğrulayın.

## Kurulum

Node.js 18 veya üzeriyle [GitHub Releases](https://github.com/hamzaciftci/trendyol-satici-api/releases/tag/v4.0.0) üzerinden derlenmiş paketi kurun.

```bash
npm install https://github.com/hamzaciftci/trendyol-satici-api/releases/download/v4.0.0/trendyol-satici-api-4.0.0.tgz
```

## Yapılandırma

[Partner Paneli](https://partner.trendyol.com/) üzerinden ilgili ortamın satıcı kimliğini ve API bilgilerini alın. Aşağıdaki değişkenleri uygulamayı başlatmadan önce tanımlayın. Yerel bir `.env` dosyası kullanıyorsanız dosyayı uygulamanız yüklemelidir. Anahtarları Git'e veya günlüklere yazmayın.

```typescript
import { TrendyolClient, PRODUCT_ORIGINS, calculateSgrPrice } from 'trendyol-satici-api';

function required(name: string): string {
    const value = process.env[name]?.trim();
    if (!value) throw new Error(name);
    return value;
}

const config = {
    supplierId: required('TRENDYOL_SUPPLIER_ID'),
    apiKey: required('TRENDYOL_API_KEY'),
    apiSecret: required('TRENDYOL_API_SECRET'),
    environment: 'sandbox' as const,
    integratorName: 'SelfIntegration',
    timeout: 30_000,
    rateLimiting: true,
    retry: { maxRetries: 2, initialDelayMs: 500, maxDelayMs: 10_000 },
};
const client = new TrendyolClient(config);
```

- `sandbox`, `stageapigw.trendyol.com` adresini kullanır. `environment` verilmezse `production` ve `apigw.trendyol.com` seçilir. Canlı ve test mağazalarının kimlik bilgileri ve ürün ID'leri farklı olabilir.
- İstemci Basic Auth ve `{supplierId} - {integratorName}` biçiminde `User-Agent` gönderir. Entegratör adı 1–30 alfanümerik karakterdir. Varsayılanı `SelfIntegration`.
- `rateLimiting: true` aynı istemcide servis ve satıcı kotasına göre bekler. `listingLimit` değerini mağazanın listeleme kotasına göre seçin. Belirtilmezse en düşük kademe kullanılır. Ayrı süreçler sayaç paylaşmaz.
- Varsayılan olarak yalnız GET istekleri 429, 500, 502, 503 ve 504 yanıtlarında en fazla iki kez yinelenir. `Retry-After` beklemesi `maxDelayMs` sınırını aşarsa hata döner. `retry: false` tekrarları kapatır. `retry.retryWrites` seçeneğini yalnız mükerrer işlem riskini yönettiğinizde açın.
- Normal isteklerde `success`, `statusCode` ve duruma göre `data`, `error` veya `errors` alanlarını kontrol edin. Yerel doğrulamalar ve akış hataları istisna fırlatabilir.

## Ürünler

Aşağıdaki parçaları üstteki istemciyle ayrı `async` fonksiyonlar içinde kullanın. İlk sorgu satıştaki ürünleri okur. Yazma örneklerinde test mağazanızın geçerli kimliklerini ve barkodlarını kullanın. Ürün oluştururken görsel adresini `TRENDYOL_IMAGE_URL` değişkenine atayın.

```typescript
const products = await client.getApprovedProductsV2({ status: 'onSale', size: 50 });
if (!products.success) throw new Error(products.error);
for (const content of products.data?.content ?? []) {
    for (const variant of content.variants ?? []) {
        console.log(content.contentId, variant.barcode, variant.stock?.quantity,
                    variant.price?.priceSeenByCustomer, variant.channels);
    }
}
```

### Ürün V2 ve menşei

Türkiye'de 16 Aralık 2026 itibarıyla ürün oluşturma, onaysız ürün güncelleme ve onaylı varyant güncellemede `origin` zorunlu. İki harfli kod kullanın. `PRODUCT_ORIGINS.TR` değeri `Türkiye` olur. İstemci önceki örneklerdeki ülke adlarını kodlara dönüştürür. `getOrigins()` ve `client.api.autoftGetOrigins()` AutoFT isim listesini getirir.

```typescript
console.log(PRODUCT_ORIGINS.TR);
const created = await client.createProductV2({
    items: [{
        barcode: 'ORNEK-42', title: 'Örnek Ürün', description: 'Örnek açıklama',
        productMainId: 'MODEL-1', brandId: 1791, categoryId: 411,
        quantity: 100, stockCode: 'STK-42', origin: 'TR',
        dimensionalWeight: 2, listPrice: 199.99, salePrice: 149.99, vatRate: 10,
        deliveryOption: { deliveryDuration: 0 },
        images: [{ url: required('TRENDYOL_IMAGE_URL') }],
        attributes: [{ attributeId: 338, attributeValueIds: [6980] }],
    }],
});
if (created.success && created.data) console.log(created.data.batchRequestId);
```

- Başlık, açıklama, görseller ve özellikler `contentId` üzerinden, varyant bilgileri barkod üzerinden güncellenir. Özellik değiştirirken tüm özellikleri gönderin. Güncellemede `null` mevcut değeri silebilir. Değişmeyecek alanları atlayın.
- `deliveryDuration` için bugün kargoda `0`, en geç yarın `1` kullanın. Eski `1 + SAME_DAY_SHIPPING` birleşimi `0` olur. `fastDeliveryType` isteğe eklenmez. Teslimat güncellemesinde `deliveryOptions` kullanın.
- `channels` yalnız onaylı varyantlarda kullanılır. Türkiye'de `CORE` ve `LUXE` geçerli. Boş liste geçersizdir. Marka ve mağazanın LUXE uygunluğunu kontrol edin. `cargoProviders` için `client.api.getCargoProviders()` çıktısındaki kodları kullanın.
- Onaylı ürünlerde sayfa başına 100, onaysızlarda 1.000, çoklu barkod sorgusunda 50 barkod desteklenir. 10.000 kaydı aşan taramalar için `nextPageToken` kullanın.

### Stok, fiyat ve toplu işlem

Örnek, barkodu eşleşen test ürününün stok miktarını **sıfıra indirir**. Ürün bulunamazsa veya miktar pozitif değilse güncelleme göndermez.

```typescript
const barcode = 'ORNEK-42';
const snapshot = await client.getApprovedProductsInventoryAndPrice({ barcodes: [barcode] });
if (!snapshot.success) throw new Error(snapshot.error);

const variant = snapshot.data?.content
    ?.flatMap(product => product.variants ?? [])
    .find(item => item.barcode === barcode);

if (variant && variant.quantity > 0) {
    const updated = await client.updatePriceAndInventory({ items: [{ barcode, quantity: 0 }] });
    if (!updated.success || !updated.data) throw new Error(updated.error);

    const { batchRequestId } = updated.data;
    const batch = await client.getBatchRequestResult(batchRequestId);
    if (!batch.success) throw new Error(batch.error);
    for (const item of batch.data?.items ?? []) {
        console.log(batchRequestId, item.status, item.failureReasons);
    }
}
```

En fazla 1.000 satır ve barkod başına 20.000 stok gönderin. Yalnız değişen stok veya fiyatı gönderin. Aynı isteği 15 dakika içinde yinelemeyin. `batchRequestId` işlemin kuyruğa alındığını bildirir. Sonuçlar dört saat sorgulanabilir. Stok ve fiyat işlemlerinde üst düzey `status` gelmeyebilir. Her satırın `status` ve `failureReasons` alanlarını kontrol edin.

Bir satırın durumu `IN_PROGRESS` ise aynı `batchRequestId` ile daha sonra `getBatchRequestResult` çağrısını yineleyin. Stok güncellemesini tekrar göndermeyin.

## Siparişler

| Metot | Kullanım |
| --- | --- |
| `getShipmentPackages` | Sayfalama bilgileriyle paket listesi |
| `getOrders` | Aynı servisin `content` dizisi |
| `getRecentOrders(days, size)` | En fazla 30 günlük geçmişte en yeni kayıtlar, en çok 200 paket |
| `getShipmentPackagesStream` | Tek sayfa, devam için `hasMore` ve `nextCursor` |
| `streamShipmentPackages` | Üç takvim ayına kadar, tarih aralığını ve cursor'ları otomatik yönetir |

`getShipmentPackages` ve `getOrders` için `/v2/orders` kullanılır. Normal sorguda son 30 gün içinde tek istekte en fazla 14 gün, sayfa başına 200 paket ve sayfalama ile toplam 10.000 kayıt sınırı vardır. Tarihler milisaniyedir. Trendyol `orderDate` için GMT+3, `createdDate` için GMT belirtir. SDK ham zaman değerlerini döndürür.

```typescript
const end = Date.now();
const page = await client.getShipmentPackages({
    startDate: end - 7 * 86_400_000, endDate: end, status: 'Shipped', size: 100,
});
if (page.success) console.log(page.data?.totalElements);

for await (const pkg of client.streamShipmentPackages({
    size: 200, packageItemStatuses: ['Delivered', 'Shipped'],
    lastModifiedStartDate: end - 60 * 86_400_000,
    lastModifiedEndDate: end,
})) {
    console.log(pkg.shipmentPackageId, pkg.paymentMethod, pkg.channelId);
}
```

Akışta tarih verilmezse servisin varsayılanı son iki haftadır. Iterator uzun aralıkları 14 günlük parçalara ayırır, istekler arasında varsayılan olarak en az 5 saniye bırakır. Eksik veya yinelenen cursor için hata verir. [Akış örneği](../examples/siparis-stream.ts)

<details>
<summary>Sipariş alan adı değişiklikleri (2 Nisan 2026)</summary>

Paket ve satır alanlarını eşlerken aşağıdaki adları kullanın.

| Eski | Yeni |
| --- | --- |
| `merchantSku` | `stockCode` |
| `grossAmount` | `packageGrossAmount` |
| `merchantId` | `sellerId` |
| `totalDiscount` | `packageSellerDiscount` |
| `id` (paket) | `shipmentPackageId` |
| `totalTyDiscount` | `packageTyDiscount` |
| `id` (satır) | `lineId` |
| `totalPrice` | `packageTotalPrice` |
| `amount` | `lineGrossAmount` |
| `productCode` | `contentId` |
| `discount` | `lineSellerDiscount` |
| `vatBaseAmount` | `vatRate` |
| `tyDiscount` | `lineTyDiscount` |
| `price` | `lineUnitPrice` |
| `lineItemDiscount` | `lineItemSellerDiscount` |

**Ek alanlar** `cancelledBy`, `cancelReason`, `cancelReasonCode`, `lineTotalDiscount`, `packageTotalDiscount`, `shipmentNumber`, `businessUnit`, `is4P`

**Eski alanlar** `sku`, `scheduledDeliveryStoreId`, `agreedDeliveryDateExtendible`, `extendedAgreedDeliveryDate`, `agreedDeliveryExtensionEndDate`, `agreedDeliveryExtensionStartDate`, `groupDeal`

</details>

### Dijital ürünler ve diğer teslimatlar

`sendDigitalDelivery` yalnız `businessUnit: "Digital Goods"` paketlerinde kullanılmalıdır. Bu işlem müşteriye otomatik SMS ve e-posta gönderebilir. `trackingInfo` için iletişim telefonu, `digitalCode` için pakete ait 6–120 karakterlik kod gerekir.

```typescript
async function deliver(pkg: import('trendyol-satici-api').TrendyolOrder, digitalCode: string, trackingInfo: string) {
    if (!pkg.shipmentPackageId || !client.isDigitalGoodsOrder(pkg)) return;
    return client.sendDigitalDelivery(pkg.shipmentPackageId, { digitalCode, trackingInfo });
}
```

SDK, teslimat rehberindeki `PUT .../alternative-delivery` yoluna `isPhoneNumber: true` ve `params.digitalCode` gönderir. OpenAPI sayfasında yol `alternative-delivery-digital` olarak geçtiği için gerçek teslimat öncesi test ortamında doğrulayın. [Dijital teslimat örneği](../examples/digital-goods-teslimat.ts)

- `manualDeliverByPackageId` ve `manualReturnByPackageId` alternatif teslimatlarda paket bazında bildirim yapar. Takip numarası için `manualDeliverByTrackingNumber` ve `manualReturnByTrackingNumber` kullanılabilir.
- `updateBoxInfo` ile koli sayısı ve desi gönderin. CEE mağazalarında `width`, `length`, `height` santimetre cinsinden zorunludur.
- `is4P` paketlerinde `getCommonLabelsWithProductLabels` ile kargo ve AB ürün etiketlerini alın. Uluslararası mağazalarda `getInternationalCommonLabel` kullanılabilir. [4P örneği](../examples/yurtdisi-araciligi-is4p.ts)

## Finans

```typescript
const fees = await client.getOtherFinancials({
    transactionType: 'DeductionInvoices', transactionSubType: 'PlatformServiceFee',
    paymentDate: '2026-12-01', size: 500,
});
const payments = await client.api.getPaymentOrders({ page: 0, size: 10 });
```

`getSettlements` ve `getOtherFinancials` için `transactionType` veya `transactionTypes` gönderin. Filtre önceliği `paymentOrderId`, `paymentDate`, ardından en fazla 15 günlük `startDate` ve `endDate` aralığıdır. `paymentDate` için `yyyy-MM-dd` kullanın. Sayısal değerler `Europe/Istanbul` saatine göre dönüştürülür. Sayfa boyutu 500 veya 1.000 olabilir.

### Dosya gönderimi

`UploadFile` için dosya adını, MIME türünü ve dosya içeriğini `Uint8Array` olarak verin.

```typescript
async function uploadWarranty(shipmentPackageId: number, lineId: number, data: Uint8Array) {
    return client.sendWarrantyDocument({
        shipmentPackageId, lineId,
        file: { filename: 'garanti.pdf', contentType: 'application/pdf', data },
    });
}
```

SDK `multipart/form-data` gövdesini oluşturur. `client.api.uploadInvoiceFile` ile fatura, `client.api.createBrand` ile 1–3 marka görseli ve `client.api.createClaimIssue` ile iade eki gönderebilirsiniz. [Ürün videosu örneğinde](../examples/video-yukleme.ts) ise dosya URL'si kullanılır. Video `isApproved: true` olana kadar yayımlanmaz.

## AutoFT

International Marketplace ve AutoFT için ayrı istemciler oluşturun. Örnekte Romanya mağazası ve AutoFT için aynı test hesabının yetkili olduğu varsayılır.

```typescript
const roClient = new TrendyolClient({
    ...config, storeFrontCode: 'RO', acceptLanguage: 'ro', listingLimit: 100000,
});
const brands = await roClient.api.internationalGetBrands({ page: 0, size: 100 });
console.log(calculateSgrPrice(5));

const autoft = new TrendyolClient({
    ...config, autoftClientIp: required('TRENDYOL_AUTOFT_CLIENT_IP'),
});
const origins = await autoft.api.autoftGetOrigins();
if (origins.success) console.log(origins.data?.items?.length);
```

`getOrigins()` ve 13 `client.api.autoft…` işlemi için `autoftClientIp` zorunludur. Sunucunun dış IPv4 adresini `TRENDYOL_AUTOFT_CLIENT_IP` ortam değişkenine atayın. SDK bunu `x-clientip` başlığına, entegratör adını veya `SelfIntegration` değerini `x-agentname` başlığına ekler. `x-correlationid` için her çağrıda UUID üretir. Sayfalama anahtarı dönerse `response.pagingKey` üzerinden okunur.

Romanya'da `SGR_CATEGORY_IDS` içindeki kategorilerde `sgrPrice` gerekir. `calculateSgrPrice(5)` birim başına 0,50 RON üzerinden beşli paket için 2,50 RON döndürür. `client.api` metotlarında yol ve sorgu parametrelerini doğrudan, gövdeyi `body` altında iletin. Satıcı ID'si istemciden alınır. `RequestOf` ve `ResponseOf` tipleriyle metot sözleşmelerine erişebilirsiniz.

## Test ortamı

`client.api.createTestOrder`, `client.api.updateTestOrderStatus` ve `createStageQuestion` yalnız `sandbox` ortamında çalışır. [Test sorusu örneği](../examples/stage-soru-olusturma.ts)

Stage erişimi için **canlı kimlik bilgileriyle oluşturulan ayrı bir production istemcisi** üzerinden `getStageIpWhitelist()`, `addStageIp(ip)` ve `removeStageIp(ip)` kullanılır. Aynı anda 7 IPv4 kaydı, günde 7 ekleme sınırı vardır. `expiresAt` UTC'dir. Silme günlük kotayı sıfırlamaz.

## Metotlar

Aşağıdaki tablolar `TrendyolClient` metotlarını gösterir. Üretilen `client.api` işlemleri için [servis kapsamına](coverage.md) bakın.

<details open>
<summary>Ürün V2</summary>

| Metot | Açıklama |
|-------|----------|
| `createProductV2(data)` | Ürün oluştur (en fazla 1.000 ürün, Türkiye’de `origin` zorunlu) |
| `getProductBasicInfoV2(barcode)` | Barkod ile temel bilgi sorgula |
| `getUnapprovedProductsV2(filters)` | Onaysız ürünleri listele (ret nedenleri ve menşei filtresi) |
| `getApprovedProductsV2(filters)` | Onaylı ürünleri listele (içerik ve varyantlar) |
| `updateUnapprovedProductV2(data)` | Onaysız ürün güncelle |
| `updateApprovedContentV2(data)` | Onaylı ürün içeriğini güncelle |
| `updateApprovedVariantV2(data)` | Onaylı ürünün varyantını güncelle (`origin` dahil) |
| `updateDeliveryOptionV2(data)` | Teslimat bilgisi güncelle (`delivery-info-bulk-update`) |
| `getCategoryAttributesV2(categoryId, filters)` | Kategori özellikleri |
| `getCategoryAttributeValuesV2(catId, attrId, filters)` | Özellik değerleri |
| `getOrigins()` | AutoFT menşei isimleri |

</details>

<details>
<summary>Sipariş ve teslimat</summary>

| Metot | Açıklama |
|-------|----------|
| `getOrders(filters)` | Tek sorguda 14 günlük aralık, sayfalama ile 10.000 kayıt |
| `getRecentOrders(days, size)` | Son 30 gün içinde en güncel paketler |
| `getShipmentPackagesStream(filters)` | Cursor tabanlı stream — tek sayfa |
| `streamShipmentPackages(filters)` | Async iterator — tüm sayfalar (son 3 ay) |
| `sendDigitalDelivery(packageId, data)` | Dijital kod gönderimi (PUT, Digital Goods) |
| `isDigitalGoodsOrder(order)` | Digital Goods kontrolü |
| `getDigitalGoodsLines(order)` | Dijital satırları getir |
| `getCommonLabelsWithProductLabels(ctn, format)` | AB ürün + kargo etiketi (is4P) |

</details>

<details>
<summary>Video, sorular, finans ve diğer servisler</summary>

| Kategori | Metot | Açıklama |
|----------|-------|----------|
| **Video** | `createProductVideo(data)` | Video yükleme (200 istek/dk) |
| | `getProductVideos(filters)` | Listeleme / onay takibi (1.000 istek/dk) |
| **Sorular** | `getQuestions(filters)` | Müşteri soruları (1.000 istek/dk) |
| | `getUnansweredQuestions(size)` | Bekleyen sorular |
| | `answerQuestion(answer)` | Soru cevaplama (500 istek/dk) |
| | `createStageQuestion(data)` | Stage test sorusu (yalnızca sandbox) |
| **Finans** | `getSettlements(filters)` | Satış/iade/indirim kayıtları |
| | `getOtherFinancials(filters)` | Havale/fatura/kesinti (+ PlatformServiceFee) |
| **İadeler** | `getClaims()`, `getRecentClaims()`, `getClaimIssueReasons()` | İade yönetimi |
| **Markalar** | `getBrands()`, `getBrandByName()` | Marka sorgulama |
| **Kategoriler** | `getCategories({ name })` | Kategori ağacı |
| **Webhook** | `getWebhooks()`, `createWebhook()`, `deleteWebhook()` | Webhook yönetimi |

</details>

<details>
<summary>V1 geçiş tablosu (V1 rehberindeki kapanış tarihi 15 Ekim 2026)</summary>

| V1 | V2 karşılığı |
|-----------------|--------------|
| `getProducts()` | `getApprovedProductsV2()` / `getUnapprovedProductsV2()` |
| `getProductByBarcode()` | `getProductBasicInfoV2()` |
| `getCategoryAttributes()` | `getCategoryAttributesV2()` |

</details>

[Ürün oluşturma](../examples/v2/urun-yaratma.ts) · [Kategori özellikleri](../examples/v2/kategori-ozellikleri.ts) · [Filtreleme](../examples/v2/urun-filtreleme.ts) · [Güncelleme](../examples/v2/urun-guncelleme.ts) · [V1 → V2 geçişi](../examples/v2/migration-v1-to-v2.ts)

## Geliştirme ve doğrulama

Kaynak kodu klonladıktan sonra proje dizininde `npm ci` ve `npm run check` çalıştırın.

- `src/client.ts` üst düzey metotları, `src/api.ts` üretilen işlemlerin isteklerini, `src/http.ts` ağ katmanını içerir.
- `src/generated.ts` dosyasını [Python üreticisi](../scripts/generate-api.py) oluşturur. Kaynaklarla farkı kontrol etmek için Python 3.10+ ile `python scripts/generate-api.py --live --check` kullanın.
- `npm run check` ile yerel kontrolleri, `npm run build` ile TypeScript derlemesini, `npm test` ile Jest testlerini çalıştırın. `npm run test:legacy` gerçek API'ye bağlanabilir.

[Trendyol Developer Portal](https://developers.trendyol.com/) · [Resmî duyurular](https://developers.trendyol.com/changelog/changelog) · [MIT](../LICENSE)
