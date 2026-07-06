<div align="center">

<img src=".github/assets/banner.svg" alt="Trendyol Satıcı API — Modern TypeScript SDK" width="100%" />

<br/>
<br/>

[![Version](https://img.shields.io/badge/version-3.0.0-F27A1A.svg?style=for-the-badge)](https://github.com/hamzaciftci/trendyol-satici-api/releases)
[![Tests](https://img.shields.io/badge/tests-68%20passed-success.svg?style=for-the-badge&logo=jest&logoColor=white)](#-test)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0+-3178C6.svg?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Node.js](https://img.shields.io/badge/Node.js-18+-339933.svg?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge)](LICENSE)

**Trendyol Marketplace'te satış yapan mağazalar için tip güvenli, sıfır bağımlılıklı TypeScript/Node.js SDK**

Resmi Trendyol changelog'u (Mart–Haziran 2026) ile birebir uyumlu · v2 Content-Based ürün modeli · Otomatik 429 retry/backoff

[⚡ Hızlı Başlangıç](#-hızlı-başlangıç) &nbsp;·&nbsp;
[📚 API Referansı](#-api-referansı) &nbsp;·&nbsp;
[🔄 Migration](#-migration-rehberi) &nbsp;·&nbsp;
[📖 English](./README.en.md)

</div>

---

## 📑 İçindekiler

- [✨ Öne Çıkanlar](#-öne-çıkanlar)
- [📅 Kritik Tarihler](#-kritik-tarihler)
- [🚀 Kurulum](#-kurulum)
- [⚙️ Yapılandırma](#️-yapılandırma)
- [⚡ Hızlı Başlangıç](#-hızlı-başlangıç)
- [📦 Siparişler: Normal Sorgu & Stream](#-siparişler-normal-sorgu--stream)
- [🌍 Origin (Menşei) Alanı](#-origin-menşei-alanı)
- [💳 Digital Goods — Alternatif Teslimat](#-digital-goods--alternatif-teslimat)
- [🎬 Ürün Video Yükleme](#-ürün-video-yükleme)
- [✈️ Yurt Dışı Aracılığı / is4P](#️-yurt-dışı-aracılığı--is4p)
- [💬 Müşteri Soru & Cevap](#-müşteri-soru--cevap)
- [💰 Finans: Platform Hizmet Bedeli](#-finans-platform-hizmet-bedeli)
- [📚 API Referansı](#-api-referansı)
- [🔄 Migration Rehberi](#-migration-rehberi)
- [🗂️ Proje Yapısı](#️-proje-yapısı)
- [🧪 Test](#-test)
- [🔐 Güvenlik](#-güvenlik)

---

## ✨ Öne Çıkanlar

<table>
<tr>
<td width="50%" valign="top">

### 🧩 v2 Content-Based Ürün Modeli
Ürün yaratma, filtreleme ve güncelleme servislerinin tamamı Trendyol'un yeni content bazlı yapısıyla birebir uyumlu. `contentId` + varyant modeli, `nextPageToken` sayfalaması.

### 🌊 Sipariş Stream (Async Iterator)
10.000 kayıt limitine takılmadan son 3 aylık siparişi cursor tabanlı tarayın:
`for await (const pkg of client.streamShipmentPackages())`

### 🛡️ Güçlendirilmiş HTTP Katmanı
Timeout · 429/5xx exponential backoff retry · `Retry-After` desteği · Trendyol hata gövdesi normalize · JSON parse koruması

</td>
<td width="50%" valign="top">

### 🌍 Origin (Menşei) Desteği
30 Haziran 2026'da zorunlu olan `origin` alanı tüm create/update/filter tiplerinde. `getOrigins()` lookup servisi ve runtime validasyonu dahil.

### 🎬 Video · 💳 Digital Goods · ✈️ 4P
Ürün video yükleme/onay takibi, dijital kod gönderimi (`businessUnit` yardımcılarıyla), Romanya Yurt Dışı Aracılığı (`is4P`) + AB ürün etiketi servisi.

### 🔒 Tip Güvenli & Sıfır Bağımlılık
Strict TypeScript, ~1.700 satır resmi dokümana dayalı tip tanımı, yalnızca Node.js built-in modülleri. 68 Jest testi.

</td>
</tr>
</table>

---

## 📅 Kritik Tarihler

> [!WARNING]
> Aşağıdaki tarihler Trendyol'un [resmi changelog](https://developers.trendyol.com/changelog/changelog)'undan alınmıştır ve entegrasyonunuzu doğrudan etkiler.

| Tarih | Değişiklik | SDK'daki karşılığı |
|:-----:|-----------|--------------------|
| 🔴 **30 Haziran 2026** | `origin` (menşei) alanı urun servislerinde **ZORUNLU** | `createProductV2` runtime validasyonu + `getOrigins()` |
| 🔴 **10 Ağustos 2026** | v1 barkod bazlı ürün servisleri **KAPANIYOR** | v1 metodları `@deprecated`, v2 metodları hazır |
| 🟠 8 Haziran 2026 | getShipmentPackage max **10.000 kayıt** (aşan → 429) | Client-side guard + stream yönlendirmesi |
| 🟠 27 Mart 2026 | Soru çekme 1.000/dk, cevaplama 500/dk | `rateLimiting: true` + otomatik backoff |
| 🟡 5 Mart 2026 | Sipariş sorgusu max **30 gün** geriye | Açıklayıcı hata + `streamShipmentPackages()` |

<details>
<summary><b>📋 v3.0.0'da uygulanan tüm changelog maddeleri (10 madde)</b></summary>
<br/>

| Resmi Changelog | Özellik | SDK |
|-----------------|---------|-----|
| 26.06.2026 | Stage ortamda müşteri sorusu oluşturma | `createStageQuestion()` — yalnızca sandbox |
| 02.06.2026 | 10.000 kayıt limiti + cursor stream | `streamShipmentPackages()`, `getShipmentPackagesStream()` |
| 13.05.2026 | Menşei bağımsız alan oldu | `origin` alanı + `getOrigins()` |
| 20.04.2026 | Yurt Dışı Aracılığı (Romanya, 4P) | `is4P` + `getCommonLabelsWithProductLabels()` |
| 08.04.2026 | Ürün video servisleri | `createProductVideo()`, `getProductVideos()` |
| 02.04.2026 | Sipariş alan yeniden adlandırmaları | Yeni alan adları + `cancelledBy/cancelReason/cancelReasonCode` |
| 18.03.2026 | Platform Hizmet Bedeli filtresi | `transactionSubType: 'PlatformServiceFee'` |
| 17.03.2026 | Soru & cevap servis limitleri | `rateLimiting: true` + 429 backoff |
| 16.03.2026 | Digital Goods `businessUnit` | `isDigitalGoodsOrder()`, `getDigitalGoodsLines()` |
| 05.03.2026 | 30 günlük sipariş sorgu limiti | Guard + stream yönlendirmesi |

</details>

---

## 🚀 Kurulum

```bash
git clone https://github.com/hamzaciftci/trendyol-satici-api.git
cd trendyol-satici-api
npm install
npm run build
```

---

## ⚙️ Yapılandırma

### 1️⃣ API bilgilerinizi alın

[Trendyol Partner Panel](https://partner.trendyol.com/) → mağaza adınız → **Hesap Bilgilerim** → **Entegrasyon Bilgileri**

### 2️⃣ `.env` dosyası oluşturun *(önerilen — `.gitignore` içindedir)*

```bash
TRENDYOL_SUPPLIER_ID=123456
TRENDYOL_API_KEY=AbCdEfGh...
TRENDYOL_API_SECRET=XyZ123...
TRENDYOL_ENVIRONMENT=production
```

### 3️⃣ İstemciyi oluşturun

```typescript
import { TrendyolClient } from 'trendyol-satici-api';

const client = new TrendyolClient({
    supplierId: process.env.TRENDYOL_SUPPLIER_ID!,
    apiKey: process.env.TRENDYOL_API_KEY!,
    apiSecret: process.env.TRENDYOL_API_SECRET!,
    environment: 'production',       // veya 'sandbox' (test/stage)

    // ── Opsiyonel gelişmiş ayarlar ──────────────────────────────
    timeout: 30000,                  // istek timeout (ms)
    retry: {                         // 429/5xx otomatik retry (varsayılan açık)
        maxRetries: 2,
        initialDelayMs: 500,
        maxDelayMs: 10000,
    },
    rateLimiting: true,              // soru servislerinde istemci tarafı bekleme
});
```

| Ortam | Base URL |
|-------|----------|
| 🟢 Production | `https://apigw.trendyol.com` |
| 🧪 Sandbox (Stage) | `https://stageapigw.trendyol.com` |

> [!TIP]
> API key/secret **asla loglanmaz**; Basic auth başlığı yalnızca istek anında üretilir. Gerçek bilgileri koda yazıp commit etmeyin — `.env` kullanın.

---

## ⚡ Hızlı Başlangıç

```typescript
// 1️⃣ Geçerli menşei değerlerini al (origin 30.06.2026'dan itibaren ZORUNLU)
const origins = await client.getOrigins();
console.log(origins.data?.items.map(o => o.name)); // ["Türkiye", "Çin", ...]

// 2️⃣ v2: Ürün oluştur
const result = await client.createProductV2({
    items: [{
        barcode: '1234567890',
        title: 'Örnek Ürün',
        description: '<p>Açıklama</p>',
        productMainId: 'MAIN-001',
        brandId: 1791,
        categoryId: 411,
        quantity: 100,
        stockCode: 'STK-001',
        origin: 'Türkiye',                    // ⚠️ ZORUNLU
        dimensionalWeight: 2,
        listPrice: 199.99,
        salePrice: 149.99,
        vatRate: 10,
        images: [{ url: 'https://example.com/img.jpg' }],
        attributes: [{ attributeId: 338, attributeValueIds: [6980] }],
    }],
});
console.log('Batch ID:', result.data?.batchRequestId);

// 3️⃣ v2: Onaylı ürünleri listele (content-based)
const products = await client.getApprovedProductsV2({ status: 'onSale', size: 50 });
products.data?.content.forEach(content => {
    console.log(`Content ${content.contentId}: ${content.title}`);
    content.variants?.forEach(v =>
        console.log(`  ${v.barcode} — ${v.price?.salePrice} TL (menşei: ${v.origin})`));
});
```

---

## 📦 Siparişler: Normal Sorgu & Stream

### Normal sorgu — *max 30 gün / 10.000 kayıt*

```typescript
const orders = await client.getRecentOrders(7);

const shipped = await client.getOrders({
    status: 'Shipped',
    startDate: Date.now() - 15 * 24 * 60 * 60 * 1000,
    endDate: Date.now(),
    size: 200,
});
```

> [!IMPORTANT]
> Bu servis maksimum **30 gün** geriye gider (05.03.2026) ve en fazla **10.000 kayda** erişebilir (08.06.2026'dan itibaren; aşan istekler 429 alır). SDK her iki limiti aşan istekleri açıklayıcı hata ile engeller ve stream servisine yönlendirir.

### 🌊 Stream — *son 3 ay, kayıt limiti yok*

```typescript
// Async iterator (önerilen) — cursor sayfalaması otomatik
for await (const pkg of client.streamShipmentPackages({
    size: 200,
    packageItemStatuses: ['Delivered', 'Shipped'],
    lastModifiedStartDate: Date.now() - 90 * 24 * 60 * 60 * 1000,
})) {
    console.log(pkg.shipmentPackageId, pkg.orderNumber);
}

// veya manuel cursor yönetimi
let cursor: string | undefined;
do {
    const res = await client.getShipmentPackagesStream({ size: 200, nextCursor: cursor });
    if (!res.success || !res.data) break;
    process(res.data.content);
    cursor = res.data.hasMore ? res.data.nextCursor : undefined;
} while (cursor);
```

> [!NOTE]
> Stream yanıtında `totalElements`, `totalPages`, `page` alanları **dönmez**; sayfalama `hasMore` + `nextCursor` ile yapılır. Veriler `lastModifiedDate` DESC sıralı döner.

<details>
<summary><b>📝 Sipariş alan adı değişiklikleri (02.04.2026)</b></summary>
<br/>

SDK tipleri Trendyol'un 2 Nisan 2026'da yenilediği alan adlarını kullanır:

| Eski | Yeni | | Eski | Yeni |
|------|------|-|------|------|
| `merchantSku` | `stockCode` | | `grossAmount` | `packageGrossAmount` |
| `merchantId` | `sellerId` | | `totalDiscount` | `packageSellerDiscount` |
| `id` (paket) | `shipmentPackageId` | | `totalTyDiscount` | `packageTyDiscount` |
| `id` (satır) | `lineId` | | `totalPrice` | `packageTotalPrice` |
| `amount` | `lineGrossAmount` | | `productCode` | `contentId` |
| `discount` | `lineSellerDiscount` | | `vatBaseAmount` | `vatRate` |
| `tyDiscount` | `lineTyDiscount` | | `price` | `lineUnitPrice` |
| `lineItemDiscount` | `lineItemSellerDiscount` | | | |

**Yeni alanlar:** `cancelledBy`, `cancelReason`, `cancelReasonCode`, `lineTotalDiscount`, `packageTotalDiscount`, `shipmentNumber`, `businessUnit`, `is4P`

**Kaldırılan alanlar** (artık dönmez): `sku`, `scheduledDeliveryStoreId`, `agreedDeliveryDateExtendible`, `extendedAgreedDeliveryDate`, `agreedDeliveryExtensionEndDate`, `agreedDeliveryExtensionStartDate`, `groupDeal`

</details>

---

## 🌍 Origin (Menşei) Alanı

> [!WARNING]
> **13.05.2026:** Menşei bilgisi attribute bazlı yapıdan bağımsız `origin` alanına taşındı. **30 Haziran 2026 itibarıyla origin alanı ZORUNLUDUR.** Attribute üzerinden menşei gönderimi deprecated'dır.

```typescript
// Geçerli değerleri lookup servisinden alın
const origins = await client.getOrigins();

// Ürün yaratmada zorunlu — eksikse SDK açıklayıcı hata fırlatır
await client.createProductV2({ items: [{ /* ... */ origin: 'Türkiye' }] });

// Onaysız ürün / onaylı varyant güncellemede
await client.updateUnapprovedProductV2({ items: [{ barcode: 'B1', origin: 'Çin' }] });
await client.updateApprovedVariantV2({ items: [{ barcode: 'B1', origin: 'Türkiye' }] });

// Filtrelemede
await client.getApprovedProductsV2({ origin: 'Türkiye' });
```

---

## 💳 Digital Goods — Alternatif Teslimat

`businessUnit === "Digital Goods"` olan siparişlerde müşteri telefonu `null` döner ve dijital kod Alternatif Teslimat servisiyle gönderilir.

```typescript
import { isDigitalGoodsBusinessUnitError } from 'trendyol-satici-api';

const orders = await client.getRecentOrders(7);
for (const order of orders.data ?? []) {
    if (!client.isDigitalGoodsOrder(order)) continue;    // ✅ helper

    const lines = client.getDigitalGoodsLines(order);     // dijital satırlar

    const result = await client.sendDigitalDelivery(order.shipmentPackageId!, {
        digitalCode: 'XXXX-YYYY-ZZZZ',   // 6-120 karakter
        trackingInfo: '5551112233',       // müşteri telefonu (zorunlu)
    });

    if (isDigitalGoodsBusinessUnitError(result)) {
        // digital.good.business.unit.not.valid → paket dijital değil
        console.error('Paket Digital Goods değil!');
    }
}
```

📄 Tam örnek: [`examples/digital-goods-teslimat.ts`](examples/digital-goods-teslimat.ts)

---

## 🎬 Ürün Video Yükleme

| | |
|---|---|
| 📼 Format | `.mp4` / `.mov`, max 500 MB, 8–120 saniye |
| ⏱️ Limitler | Yükleme 200 istek/dk · Listeleme 1.000 istek/dk |
| 👁️ Yayın | `isApproved: true` olana kadar video gösterilmez |

```typescript
const upload = await client.createProductVideo({
    title: 'Ürün Tanıtım Videosu',            // 3-50 karakter
    videoUrl: 'https://cdn.example.com/v.mp4',
    productContentIds: ['123456'],            // max 100; content başına 1 aktif video
    videoContentType: 'PRODUCT_PROMOTION',
});

// Durum takibi (asenkron işlenir)
const status = await client.getProductVideos({ id: upload.data!.videoId });
const video = status.data?.data[0];
console.log(video?.status, video?.isApproved, video?.errorCode);
```

📄 Tam örnek: [`examples/video-yukleme.ts`](examples/video-yukleme.ts)

---

## ✈️ Yurt Dışı Aracılığı / is4P

> **20.04.2026 — Romanya:** Trendyol aracılığıyla yönetilen uluslararası siparişlerde `is4P: true` döner. Bu siparişlerin gönderiminde **AB Ürün Etiketi + Kargo Etiketi** zorunludur.

```typescript
const orders = await client.getRecentOrders(7);
for (const order of orders.data ?? []) {
    if (order.is4P && order.cargoTrackingNumber) {
        const labels = await client.getCommonLabelsWithProductLabels(
            order.cargoTrackingNumber,
            'PDF',  // veya 'ZPL' — kargo etiketleri her zaman ZPL döner
        );
        labels.data?.forEach(l => console.log(l.labelType, l.format, l.message));
    }
}
```

> [!NOTE]
> - `is4P` siparişlerde fatura adresi **"DSM Grup Danışmanlık"** bilgileriyle dönebilir.
> - İade edilen 4P siparişlerde `customerFirstName`/`customerLastName` **"DSM Grup Danışmanlık"** olarak dönebilir.
> - TY Pays + TEX/Aras: AB ürün etiketi **+** kargo etiketi · Seller Pays: yalnızca AB ürün etiketi.

📄 Tam örnek: [`examples/yurtdisi-araciligi-is4p.ts`](examples/yurtdisi-araciligi-is4p.ts)

---

## 💬 Müşteri Soru & Cevap

| Servis | Resmi Limit (27.03.2026'dan itibaren) |
|--------|:---:|
| `getQuestions()` — soru çekme | 1.000 istek/dk |
| `answerQuestion()` — cevaplama | 500 istek/dk |

```typescript
// rateLimiting: true → SDK limitlere göre istemci tarafında bekler;
// 429 yanıtlarında ayrıca exponential backoff ile yeniden dener.
const client = new TrendyolClient({ /* ... */ rateLimiting: true });

const sorular = await client.getUnansweredQuestions(50);
await client.answerQuestion({ questionId: 'Q-1', text: 'Evet, %100 pamuktur.' });
```

### 🧪 Stage Ortamda Test Sorusu Oluşturma *(26.06.2026)*

```typescript
// YALNIZCA environment: 'sandbox' istemcilerde çalışır — production'da SDK hata fırlatır
const stageClient = new TrendyolClient({ /* stage bilgileri */ environment: 'sandbox' });

const q = await stageClient.createStageQuestion({
    text: 'Bu ürünün kumaşı pamuk mu?',
    contentId: 2397814,
    userId: 4147346,
    showUserName: false,
    channelId: 1,
});
console.log('Test sorusu:', q.data?.questionId);
```

📄 Tam örnek: [`examples/stage-soru-olusturma.ts`](examples/stage-soru-olusturma.ts)

---

## 💰 Finans: Platform Hizmet Bedeli

```typescript
// transactionSubType YALNIZCA DeductionInvoices ile kullanılabilir — SDK validate eder
const fees = await client.getOtherFinancials({
    transactionType: 'DeductionInvoices',
    transactionSubType: 'PlatformServiceFee',
    startDate: Date.now() - 14 * 24 * 60 * 60 * 1000,  // max 15 gün aralık
    endDate: Date.now(),
});
```

---

## 📚 API Referansı

<details open>
<summary><b>🧩 v2 Ürün İşlemleri (Content-Based)</b></summary>
<br/>

| Metod | Açıklama |
|-------|----------|
| `createProductV2(data)` | Ürün oluştur (max 1.000 adet, `origin` zorunlu) |
| `getProductBasicInfoV2(barcode)` | Barkod ile temel bilgi sorgula |
| `getUnapprovedProductsV2(filters)` | Onaysız ürünleri listele (red nedenleri + origin filtresi) |
| `getApprovedProductsV2(filters)` | Onaylı ürünleri listele (content + varyant) |
| `updateUnapprovedProductV2(data)` | Onaysız ürün güncelle |
| `updateApprovedContentV2(data)` | Onaylı ürün content güncelle |
| `updateApprovedVariantV2(data)` | Onaylı ürün varyant güncelle (origin dahil) |
| `updateDeliveryOptionV2(data)` | Teslimat bilgisi güncelle (`delivery-info-bulk-update`) |
| `getCategoryAttributesV2(categoryId)` | Kategori özellikleri |
| `getCategoryAttributeValuesV2(catId, attrId, filters)` | Özellik değerleri |
| `getOrigins()` | Geçerli menşei değerleri |

</details>

<details>
<summary><b>📦 Sipariş & Teslimat</b></summary>
<br/>

| Metod | Açıklama |
|-------|----------|
| `getOrders(filters)` | Sipariş listesi (max 30 gün / 10.000 kayıt) |
| `getRecentOrders(days, size)` | Son X günün siparişleri (max 30 gün) |
| `getShipmentPackagesStream(filters)` | Cursor tabanlı stream — tek sayfa |
| `streamShipmentPackages(filters)` | Async iterator — tüm sayfalar (son 3 ay) |
| `sendDigitalDelivery(packageId, data)` | Dijital kod gönderimi (PUT, Digital Goods) |
| `isDigitalGoodsOrder(order)` | Digital Goods kontrolü |
| `getDigitalGoodsLines(order)` | Dijital satırları getir |
| `getCommonLabelsWithProductLabels(ctn, format)` | AB ürün + kargo etiketi (is4P) |

</details>

<details>
<summary><b>🎬 Video · 💬 Soru & Cevap · 💰 Finans · 🔗 Diğer</b></summary>
<br/>

| Kategori | Metod | Açıklama |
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
| **Kategoriler** | `getCategories()` | Kategori ağacı |
| **Webhook** | `getWebhooks()`, `createWebhook()`, `deleteWebhook()` | Webhook yönetimi |

</details>

<details>
<summary><b>⚠️ Deprecated v1 Metodları (10 Ağustos 2026'da kapanıyor)</b></summary>
<br/>

| v1 (deprecated) | v2 karşılığı |
|-----------------|--------------|
| `getProducts()` | `getApprovedProductsV2()` / `getUnapprovedProductsV2()` |
| `getProductByBarcode()` | `getProductBasicInfoV2()` |
| `getCategoryAttributes()` | `getCategoryAttributesV2()` |

</details>

---

## 🔄 Migration Rehberi

### v1 → v2: Content-Based Yapı

```
Content (contentId: 9510902)
  ├── title, description, images, attributes        ← content seviyesi
  ├── Varyant 1 (barcode: RED-42,  price, stock, origin, deliveryOptions)
  ├── Varyant 2 (barcode: BLUE-42, price, stock, origin, deliveryOptions)
  └── Varyant 3 (barcode: RED-43,  price, stock, origin, deliveryOptions)
```

- Aynı `productMainId` ile gönderilen barkodlar aynı content altında **varyant** olur.
- Content seviyesi: başlık, açıklama, görsel → `updateApprovedContentV2`
- Varyant seviyesi: stok kodu, KDV, desi, menşei → `updateApprovedVariantV2`
- Teslimat: `updateDeliveryOptionV2` · Sayfalama: `nextPageToken` (10.000+ kayıt)

📄 Detaylı örnek: [`examples/v2/migration-v1-to-v2.ts`](examples/v2/migration-v1-to-v2.ts)

### v2.x → v3.0.0: Breaking Değişiklikler

| # | Değişiklik | Yapmanız gereken |
|:-:|-----------|------------------|
| 1 | `CreateProductV2Item.origin` zorunlu | Tüm item'lara `origin` ekleyin (`getOrigins()` ile) |
| 2 | `sendDigitalDelivery` imzası değişti | `trackingInfo` (müşteri telefonu) ekleyin — istek resmi `PUT .../alternative-delivery-digital` biçimine dönüştürülür |
| 3 | `updateDeliveryOptionV2` endpoint düzeltildi | Bir şey yapmanıza gerek yok — `deliveryOption` otomatik `deliveryOptions`a çevrilir; yeni kodda `deliveryOptions` kullanın |
| 4 | 429/5xx otomatik retry varsayılan açık | Eski davranış için `retry: false` |
| 5 | 30+ gün / 10.000+ kayıt sorguları | `streamShipmentPackages()`e geçin |

---

## 🗂️ Proje Yapısı

```
trendyol-satici-api/
├── 📄 config.ts                   # Yapılandırma (env değişkenleri önerilir)
├── 📁 src/
│   ├── index.ts                   # Ana export
│   ├── client.ts                  # TrendyolClient (v1 + v2 + yeni servisler)
│   ├── http.ts                    # HTTP katmanı (timeout, retry, 429 backoff)
│   ├── rate-limit.ts              # RateLimiter + resmi limit sabitleri
│   ├── version.ts                 # SDK sürümü + User-Agent
│   ├── types.ts                   # TypeScript tipleri (~1.700 satır)
│   ├── endpoints.ts               # Endpoint sabitleri ve builder'lar
│   └── utils.ts                   # Yardımcılar (Digital Goods helpers dahil)
├── 📁 __tests__/                  # 68 Jest testi (3 suite)
├── 📁 examples/
│   ├── siparis-stream.ts          # 🌊 Stream / async iterator
│   ├── yurtdisi-araciligi-is4p.ts # ✈️ is4P + AB etiket
│   ├── video-yukleme.ts           # 🎬 Video yükleme & takip
│   ├── digital-goods-teslimat.ts  # 💳 Dijital teslimat
│   ├── stage-soru-olusturma.ts    # 🧪 Stage soru
│   └── v2/                        # 🧩 v2 ürün örnekleri + migration
└── 📄 jest.config.js
```

---

## 🧪 Test

```bash
npm test          # 68 Jest testi (3 suite)
npm run build     # TypeScript strict derleme
```

Testler gerçek bir HTTP mock sunucusu üzerinde çalışır: 429 retry/backoff, stream cursor takibi, origin validasyonu, alan adı değişiklikleri, Digital Goods, PlatformServiceFee, video, stage soru ve AB etiket senaryoları dahil.

---

## 🔐 Güvenlik

- 🔑 API key/secret **asla loglanmaz**; Basic auth başlığı yalnızca istek anında üretilir
- 🙊 Hata mesajları credential içermez
- 📦 `.env` dosyası `.gitignore` içindedir — bilgileri ortam değişkenleriyle verin
- 🧹 `config.ts` yalnızca placeholder içerir; gerçek bilgileri commit etmeyin

---

## 📖 Kaynaklar

[Trendyol Developer Portal](https://developers.trendyol.com/) · [Resmi Changelog](https://developers.trendyol.com/changelog/changelog) · [Partner Panel](https://partner.trendyol.com/) · [CHANGELOG.md](CHANGELOG.md)

---

<div align="center">

**Hamza ÇİFTÇİ** — [hamzaciftci80@gmail.com](mailto:hamzaciftci80@gmail.com)

MIT License — [LICENSE](LICENSE)

⭐ **Bu projeyi faydalı bulduysanız yıldız vermeyi unutmayın!** ⭐

</div>
