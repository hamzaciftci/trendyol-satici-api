# Changelog incelemesi

[Resmi changelog](https://developers.trendyol.com/changelog/changelog) · 16 Aralık 2026 · [Servis ve sayfa dizini](coverage.md)

Üç sekmedeki 242 duyuru kaynak sırasıyla listelendi. Aynı değişikliğin farklı dildeki duyuruları ayrı satırlardır. Sıra numaraları bu incelemeye aittir. Tarih duyurunun tarihidir, yürürlük tarihleri farklı olabilir. Satırlar ilgili SDK alanını veya dışarıda kalan operasyonel konuyu gösterir. Sunucuda kabul testi yapıldığı anlamına gelmez.

## Uygulama kararları

- Türkiye için 30 Kasım duyurusundaki 16 Aralık tarihi geçerlidir. İptal edilen takvimler kullanılmadı. Ürün rehberlerindeki iki karakterli origin alanı esas alındı. Attribute zorunluluğu hakkında sorgu ve canlı doğrulama yapılmadı.
- Türkiye ve uluslararası siparişlerde 15 Ekim geçiş uyarısı ile V2 rehberleri esas alındı. Uzun taramalarda cursor zinciri doğrulanır ve aralıklar bölünür.
- Türkiye iade retlerinde pasif 251, 1701, 1751, 2201, 2001 ve 2151 reddedilir. Uluslararası listede 2001 pasif olarak gösterilmemiştir. Yeni kimlikleri sabit bir izin listesine bağlamak yerine güncel nedenler sorgulanır.
- International finans rehberindeki CommissionInvoice yazımı ve paymentOrderId sorgusu eklendi. Referanstaki CommissionInvocie yazımı da türde tutuldu. Sunucunun hangisini kabul ettiği doğrulanmadı.
- Kesinti dönemlerinde eksik kayıtları yeniden çekmek, satıcının finans ve vergi kararları, mağaza erişimi, taşıyıcı sözleşmesi ve panel işlemleri SDK tarafından otomatik olarak yapılmaz.

## Türkiye · Türkçe

| Sıra | Tarih | SDK alanı veya değerlendirme |
|---:|---|---|
| 1 | 30.11.2026 | Menşei · TR ürünlerinde 16 Aralık geçişi ve kod listesi |
| 2 | 08.10.2026 | Menşei · eski takvim, sonraki duyuru esas alındı |
| 3 | 06.10.2026 | Geçici kesinti, gecikme veya bakım · kalıcı istek değişikliği yok |
| 4 | 23.09.2026 | İade ret sebepleri · dinamik liste, pasif kimlikler ve dosya kontrolü |
| 5 | 09.09.2026 | Ödeme biçimi · TrendyolOrder.paymentMethod ve webhook |
| 6 | 08.09.2026 | Geçici kesinti, gecikme veya bakım · kalıcı istek değişikliği yok |
| 7 | 02.09.2026 | Geçici kesinti, gecikme veya bakım · kalıcı istek değişikliği yok |
| 8 | 17.08.2026 | Menşei · eski takvim, sonraki duyuru esas alındı |
| 9 | 17.08.2026 | Teslimat süresi · normalizeDeliveryOption |
| 10 | 31.07.2026 | Luxe · channels, marka uygunluğu ve channelId |
| 11 | 30.07.2026 | Paket listesi · V2 rota geçişi |
| 12 | 21.07.2026 | Ürün V2 · içerik, varyant, kategori ve güncelleme işlemleri |
| 13 | 02.06.2026 | Sipariş · 10.000 kayıt ve cursor ile tarama |
| 14 | 13.05.2026 | Menşei · eski takvim, sonraki duyuru esas alındı |
| 15 | 22.04.2026 | Geçici kesinti, gecikme veya bakım · kalıcı istek değişikliği yok |
| 16 | 20.04.2026 | 4P · is4P ve ürün etiketi sorgusu |
| 17 | 08.04.2026 | Video gönderme ve işleme durumunu izleme |
| 18 | 06.04.2026 | Geçici kesinti, gecikme veya bakım · kalıcı istek değişikliği yok |
| 19 | 02.04.2026 | Sipariş ve webhook yanıt alanları · TrendyolOrder ve satır tipleri |
| 20 | 18.03.2026 | Geçici kesinti, gecikme veya bakım · kalıcı istek değişikliği yok |
| 21 | 18.03.2026 | Finans · PlatformServiceFee ve DeductionInvoices |
| 22 | 17.03.2026 | Soru servislerinin okuma ve yazma kotaları |
| 23 | 16.03.2026 | Dijital ürünler · businessUnit ve teslimat gövdesi |
| 24 | 09.03.2026 | Geçici kesinti, gecikme veya bakım · kalıcı istek değişikliği yok |
| 25 | 05.03.2026 | Sipariş geçmişi ve tarih aralığı · src/orders.ts |
| 26 | 25.02.2026 | Teslimat numarası · shipmentNumber |
| 27 | 10.02.2026 | Ürün V2 · içerik, varyant, kategori ve güncelleme işlemleri |
| 28 | 30.12.2025 | Mali hareketler, tarih ve işlem türü filtreleri |
| 29 | 08.12.2025 | Sipariş ve webhook yanıt alanları · TrendyolOrder ve satır tipleri |
| 30 | 08.12.2025 | İade yanıtı ve kalem durumları · getClaims |
| 31 | 29.08.2025 | Geçici kesinti, gecikme veya bakım · kalıcı istek değişikliği yok |
| 32 | 31.07.2025 | Arşiv işlemi · archiveProducts |
| 33 | 24.06.2025 | Paket oluşumu · createdBy ve originPackageIds |
| 34 | 26.05.2025 | Eski sunucular ve geçiş takvimi · güncel API Gateway kullanılıyor |
| 35 | 22.05.2025 | Adres ve kargo ölçüleri · sipariş ve webhook alanları |
| 36 | 09.05.2025 | Toplu işlem · stok ve fiyat için kalem bazında durum |
| 37 | 08.05.2025 | Taşıyıcı kodu veya teslimat modeli · kargo sağlayıcısı sorgusu ve pazar kuralı |
| 38 | 08.05.2025 | Kategori ve ürün özellikleri · dinamik V2 değerleri |
| 39 | 11.04.2025 | Kategori ve işçilik bedeli · sipariş satırları |
| 40 | 09.04.2025 | Servis durumu · dokümandaki HealthCheck paneli |
| 41 | 04.04.2025 | Tazmin · getCompensationTickets |
| 42 | 28.03.2025 | Kategori ve ürün özellikleri · dinamik V2 değerleri |
| 43 | 21.03.2025 | Mali hareketler, tarih ve işlem türü filtreleri |
| 44 | 18.03.2025 | Kimlik bilgisi alanı · identityNumber |
| 45 | 17.03.2025 | Fatura bağlantısı veya dosya gönderimi · mikro ihracatta ek alanlar |
| 46 | 14.03.2025 | İade yanıtı ve kalem durumları · getClaims |
| 47 | 05.03.2025 | Kategori ve ürün özellikleri · dinamik V2 değerleri |
| 48 | 03.03.2025 | Test ortamı erişimi · sandbox seçimi ve IP yönetimi |
| 49 | 27.02.2025 | Kampanya veya dönemsel kapasite duyurusu · kalıcı API değişikliği yok |
| 50 | 27.02.2025 | Satıcı listeleme kotası ve paylaşılan servis grupları · src/rate-limit.ts |
| 51 | 26.02.2025 | Eski sunucular ve geçiş takvimi · güncel API Gateway kullanılıyor |
| 52 | 25.02.2025 | Eski sunucular ve geçiş takvimi · güncel API Gateway kullanılıyor |
| 53 | 11.02.2025 | Adres ve kargo ölçüleri · sipariş ve webhook alanları |
| 54 | 31.01.2025 | Adres ve kargo ölçüleri · sipariş ve webhook alanları |
| 55 | 07.01.2025 | Geçici kesinti, gecikme veya bakım · kalıcı istek değişikliği yok |
| 56 | 02.01.2025 | Geçici kesinti, gecikme veya bakım · kalıcı istek değişikliği yok |
| 57 | 02.01.2025 | Kategori ve ürün özellikleri · dinamik V2 değerleri |
| 58 | 27.12.2024 | Test siparişi · yalnız sandbox işlemleri |
| 59 | 27.12.2024 | Taşıyıcı kodu veya teslimat modeli · kargo sağlayıcısı sorgusu ve pazar kuralı |
| 60 | 27.12.2024 | Mali hareketler, tarih ve işlem türü filtreleri |
| 61 | 25.12.2024 | İşçilik maliyeti · updateLaborCosts |
| 62 | 23.12.2024 | Geçici kesinti, gecikme veya bakım · kalıcı istek değişikliği yok |
| 63 | 23.12.2024 | Test siparişi · yalnız sandbox işlemleri |
| 64 | 18.12.2024 | Geçici kesinti, gecikme veya bakım · kalıcı istek değişikliği yok |
| 65 | 13.12.2024 | Webhook aboneliği ve teslimat davranışı |
| 66 | 09.12.2024 | Kategori ve ürün özellikleri · dinamik V2 değerleri |
| 67 | 08.03.2024 | Fatura bağlantısı veya dosya gönderimi · mikro ihracatta ek alanlar |
| 68 | 20.12.2023 | Bölgesel teslimat · adres ve mağaza bilgisi, iş ortağı kuralları |
| 69 | 21.11.2023 | Bölgesel teslimat · adres ve mağaza bilgisi, iş ortağı kuralları |
| 70 | 19.10.2023 | Ürün menşei · sipariş satırı productOrigin |
| 71 | 25.08.2023 | Fatura bağlantısını silme · deleteInvoiceLink |
| 72 | 21.08.2023 | Test iadesi · updateTestClaimToWaitingInAction |
| 73 | 11.08.2023 | Kargo faturası detayları · getCargoInvoiceItems |
| 74 | 27.07.2023 | Fatura bağlantısı veya dosya gönderimi · mikro ihracatta ek alanlar |
| 75 | 12.07.2023 | Fatura bağlantısı veya dosya gönderimi · mikro ihracatta ek alanlar |
| 76 | 11.07.2023 | Fatura bağlantısı veya dosya gönderimi · mikro ihracatta ek alanlar |
| 77 | 07.07.2023 | Ülke ve dönem bazlı KDV · vatRate satıcıdan gelir |
| 78 | 03.07.2023 | Bölgesel teslimat · adres ve mağaza bilgisi, iş ortağı kuralları |
| 79 | 15.06.2023 | Fatura bağlantısı veya dosya gönderimi · mikro ihracatta ek alanlar |
| 80 | 15.06.2023 | Bölgesel teslimat · adres ve mağaza bilgisi, iş ortağı kuralları |
| 81 | 12.06.2023 | Test siparişi · yalnız sandbox işlemleri |
| 82 | 29.05.2023 | Kargo ücret tarifesi · işletme bilgisi, sabit fiyat yok |
| 83 | 16.05.2023 | Fatura bağlantısı veya dosya gönderimi · mikro ihracatta ek alanlar |

## Türkiye · İngilizce

| Sıra | Tarih | SDK alanı veya değerlendirme |
|---:|---|---|
| 84 | 30.11.2026 | Menşei · TR ürünlerinde 16 Aralık geçişi ve kod listesi |
| 85 | 16.11.2026 | Geçici kesinti, gecikme veya bakım · kalıcı istek değişikliği yok |
| 86 | 08.10.2026 | Menşei · eski takvim, sonraki duyuru esas alındı |
| 87 | 06.10.2026 | Geçici kesinti, gecikme veya bakım · kalıcı istek değişikliği yok |
| 88 | 23.09.2026 | İade ret sebepleri · dinamik liste, pasif kimlikler ve dosya kontrolü |
| 89 | 09.09.2026 | Ödeme biçimi · TrendyolOrder.paymentMethod ve webhook |
| 90 | 08.09.2026 | Geçici kesinti, gecikme veya bakım · kalıcı istek değişikliği yok |
| 91 | 02.09.2026 | Geçici kesinti, gecikme veya bakım · kalıcı istek değişikliği yok |
| 92 | 17.08.2026 | Menşei · eski takvim, sonraki duyuru esas alındı |
| 93 | 17.08.2026 | Teslimat süresi · normalizeDeliveryOption |
| 94 | 31.07.2026 | Luxe · channels, marka uygunluğu ve channelId |
| 95 | 30.07.2026 | Paket listesi · V2 rota geçişi |
| 96 | 06.07.2026 | Satıcı listeleme kotası ve paylaşılan servis grupları · src/rate-limit.ts |
| 97 | 26.06.2026 | Test sorusu · createStageQuestion |
| 98 | 02.06.2026 | Sipariş · 10.000 kayıt ve cursor ile tarama |
| 99 | 13.05.2026 | Menşei · eski takvim, sonraki duyuru esas alındı |
| 100 | 22.04.2026 | Geçici kesinti, gecikme veya bakım · kalıcı istek değişikliği yok |
| 101 | 08.04.2026 | Video gönderme ve işleme durumunu izleme |
| 102 | 06.04.2026 | Geçici kesinti, gecikme veya bakım · kalıcı istek değişikliği yok |
| 103 | 02.04.2026 | Sipariş ve webhook yanıt alanları · TrendyolOrder ve satır tipleri |
| 104 | 18.03.2026 | Geçici kesinti, gecikme veya bakım · kalıcı istek değişikliği yok |
| 105 | 18.03.2026 | Finans · PlatformServiceFee ve DeductionInvoices |
| 106 | 17.03.2026 | Soru servislerinin okuma ve yazma kotaları |
| 107 | 16.03.2026 | Dijital ürünler · businessUnit ve teslimat gövdesi |
| 108 | 09.03.2026 | Geçici kesinti, gecikme veya bakım · kalıcı istek değişikliği yok |
| 109 | 05.03.2026 | Sipariş geçmişi ve tarih aralığı · src/orders.ts |
| 110 | 25.02.2026 | Teslimat numarası · shipmentNumber |
| 111 | 10.02.2026 | Ürün V2 · içerik, varyant, kategori ve güncelleme işlemleri |
| 112 | 30.12.2025 | Mali hareketler, tarih ve işlem türü filtreleri |
| 113 | 08.12.2025 | Sipariş ve webhook yanıt alanları · TrendyolOrder ve satır tipleri |
| 114 | 08.12.2025 | İade yanıtı ve kalem durumları · getClaims |
| 115 | 29.08.2025 | Geçici kesinti, gecikme veya bakım · kalıcı istek değişikliği yok |
| 116 | 31.07.2025 | Arşiv işlemi · archiveProducts |
| 117 | 24.06.2025 | Paket oluşumu · createdBy ve originPackageIds |
| 118 | 26.05.2025 | Eski sunucular ve geçiş takvimi · güncel API Gateway kullanılıyor |
| 119 | 22.05.2025 | Adres ve kargo ölçüleri · sipariş ve webhook alanları |
| 120 | 09.05.2025 | Toplu işlem · stok ve fiyat için kalem bazında durum |
| 121 | 08.05.2025 | Taşıyıcı kodu veya teslimat modeli · kargo sağlayıcısı sorgusu ve pazar kuralı |
| 122 | 08.05.2025 | Kategori ve ürün özellikleri · dinamik V2 değerleri |
| 123 | 11.04.2025 | Kategori ve işçilik bedeli · sipariş satırları |
| 124 | 09.04.2025 | Servis durumu · dokümandaki HealthCheck paneli |
| 125 | 04.04.2025 | Tazmin · getCompensationTickets |
| 126 | 28.03.2025 | Kategori ve ürün özellikleri · dinamik V2 değerleri |
| 127 | 21.03.2025 | Mali hareketler, tarih ve işlem türü filtreleri |
| 128 | 18.03.2025 | Kimlik bilgisi alanı · identityNumber |
| 129 | 14.03.2025 | İade yanıtı ve kalem durumları · getClaims |
| 130 | 05.03.2025 | Kategori ve ürün özellikleri · dinamik V2 değerleri |
| 131 | 27.02.2025 | Test ortamı erişimi · sandbox seçimi ve IP yönetimi |
| 132 | 27.02.2025 | Satıcı listeleme kotası ve paylaşılan servis grupları · src/rate-limit.ts |
| 133 | 26.02.2025 | Eski sunucular ve geçiş takvimi · güncel API Gateway kullanılıyor |
| 134 | 25.02.2025 | Eski sunucular ve geçiş takvimi · güncel API Gateway kullanılıyor |
| 135 | 11.02.2025 | Adres ve kargo ölçüleri · sipariş ve webhook alanları |
| 136 | 04.02.2025 | Eski sunucular ve geçiş takvimi · güncel API Gateway kullanılıyor |
| 137 | 31.01.2025 | Adres ve kargo ölçüleri · sipariş ve webhook alanları |
| 138 | 27.12.2024 | Test siparişi · yalnız sandbox işlemleri |
| 139 | 27.12.2024 | Taşıyıcı kodu veya teslimat modeli · kargo sağlayıcısı sorgusu ve pazar kuralı |
| 140 | 27.12.2024 | Mali hareketler, tarih ve işlem türü filtreleri |
| 141 | 25.12.2024 | İşçilik maliyeti · updateLaborCosts |
| 142 | 24.12.2024 | Geçici kesinti, gecikme veya bakım · kalıcı istek değişikliği yok |
| 143 | 23.12.2024 | Geçici kesinti, gecikme veya bakım · kalıcı istek değişikliği yok |
| 144 | 23.12.2024 | Test siparişi · yalnız sandbox işlemleri |
| 145 | 18.12.2024 | Sipariş sorgusu · güncel alan ve filtreler |
| 146 | 13.12.2024 | Webhook aboneliği ve teslimat davranışı |
| 147 | 09.12.2024 | Kategori ve ürün özellikleri · dinamik V2 değerleri |
| 148 | 19.10.2023 | Ürün menşei · sipariş satırı productOrigin |
| 149 | 25.08.2023 | Fatura bağlantısını silme · deleteInvoiceLink |
| 150 | 21.08.2023 | Test iadesi · updateTestClaimToWaitingInAction |
| 151 | 10.08.2023 | Kargo faturası detayları · getCargoInvoiceItems |
| 152 | 27.07.2023 | Fatura bağlantısı veya dosya gönderimi · mikro ihracatta ek alanlar |
| 153 | 12.07.2023 | Bölgesel teslimat · adres ve mağaza bilgisi, iş ortağı kuralları |
| 154 | 11.07.2023 | Fatura bağlantısı veya dosya gönderimi · mikro ihracatta ek alanlar |
| 155 | 07.07.2023 | Ülke ve dönem bazlı KDV · vatRate satıcıdan gelir |
| 156 | 15.06.2023 | Fatura bağlantısı veya dosya gönderimi · mikro ihracatta ek alanlar |
| 157 | 15.06.2023 | Bölgesel teslimat · adres ve mağaza bilgisi, iş ortağı kuralları |
| 158 | 12.06.2023 | Test siparişi · yalnız sandbox işlemleri |
| 159 | 16.05.2023 | Fatura bağlantısı veya dosya gönderimi · mikro ihracatta ek alanlar |

## International Marketplace

| Sıra | Tarih | SDK alanı veya değerlendirme |
|---:|---|---|
| 160 | 07.12.2026 | Paket hazırlığı · isPacked ve packedDate |
| 161 | 16.11.2026 | Geçici kesinti, gecikme veya bakım · kalıcı istek değişikliği yok |
| 162 | 08.10.2026 | Romanya · KLG ve CEE için koli ölçüleri |
| 163 | 06.10.2026 | Geçici kesinti, gecikme veya bakım · kalıcı istek değişikliği yok |
| 164 | 24.09.2026 | Uluslararası soru ve cevap · mağaza ve dil başlıkları |
| 165 | 23.09.2026 | İade ret sebepleri · dinamik liste, pasif kimlikler ve dosya kontrolü |
| 166 | 08.09.2026 | Geçici kesinti, gecikme veya bakım · kalıcı istek değişikliği yok |
| 167 | 02.09.2026 | Geçici kesinti, gecikme veya bakım · kalıcı istek değişikliği yok |
| 168 | 01.09.2026 | Teslimat süresi · normalizeDeliveryOption |
| 169 | 28.08.2026 | Geçici kesinti, gecikme veya bakım · kalıcı istek değişikliği yok |
| 170 | 13.08.2026 | Taşıyıcı kodu veya teslimat modeli · kargo sağlayıcısı sorgusu ve pazar kuralı |
| 171 | 31.07.2026 | BoxNow · teslimat yöntemi, OTP ve teslim alma noktası |
| 172 | 30.07.2026 | Paket listesi · V2 rota geçişi |
| 173 | 06.07.2026 | Mali kimlik geçişi · eski kayıtları yeniden eşleştirmek tüketiciye ait |
| 174 | 06.07.2026 | Satıcı listeleme kotası ve paylaşılan servis grupları · src/rate-limit.ts |
| 175 | 30.06.2026 | Taşıyıcı kodu veya teslimat modeli · kargo sağlayıcısı sorgusu ve pazar kuralı |
| 176 | 29.06.2026 | Ülkeye özel webhook · countryCodes |
| 177 | 02.06.2026 | Sipariş · 10.000 kayıt ve cursor ile tarama |
| 178 | 13.05.2026 | Uluslararası menşei · alan desteklenir, zorunluluk rehberle teyit edilmeli |
| 179 | 29.04.2026 | Romanya · SGR_CATEGORY_IDS ve calculateSgrPrice |
| 180 | 22.04.2026 | Geçici kesinti, gecikme veya bakım · kalıcı istek değişikliği yok |
| 181 | 08.04.2026 | Video gönderme ve işleme durumunu izleme |
| 182 | 06.04.2026 | Geçici kesinti, gecikme veya bakım · kalıcı istek değişikliği yok |
| 183 | 06.04.2026 | İade gönderim kararı · dontShipBack |
| 184 | 02.04.2026 | Sipariş ve webhook yanıt alanları · TrendyolOrder ve satır tipleri |
| 185 | 27.03.2026 | Geçici kesinti, gecikme veya bakım · kalıcı istek değişikliği yok |
| 186 | 16.03.2026 | Sipariş satırları · businessUnit |
| 187 | 12.03.2026 | Taşıyıcı kodu veya teslimat modeli · kargo sağlayıcısı sorgusu ve pazar kuralı |
| 188 | 09.03.2026 | Geçici kesinti, gecikme veya bakım · kalıcı istek değişikliği yok |
| 189 | 05.03.2026 | Sipariş geçmişi ve tarih aralığı · src/orders.ts |
| 190 | 27.02.2026 | Çeviri ve mağaza başlıkları · Accept-Language ve storeFrontCode |
| 191 | 25.02.2026 | Teslimat numarası · shipmentNumber |
| 192 | 17.02.2026 | Taşıyıcı kodu veya teslimat modeli · kargo sağlayıcısı sorgusu ve pazar kuralı |
| 193 | 10.02.2026 | Ürün V2 · içerik, varyant, kategori ve güncelleme işlemleri |
| 194 | 10.02.2025 | Çeviri ve mağaza başlıkları · Accept-Language ve storeFrontCode |
| 195 | 08.12.2025 | Sipariş ve webhook yanıt alanları · TrendyolOrder ve satır tipleri |
| 196 | 08.12.2025 | İade yanıtı ve kalem durumları · getClaims |
| 197 | 29.08.2025 | Romanya mutabakat para birimi · sunucudaki değer korunur |
| 198 | 29.08.2025 | Geçici kesinti, gecikme veya bakım · kalıcı istek değişikliği yok |
| 199 | 19.08.2025 | Gulf alternatif teslimat ve durum bildirimleri |
| 200 | 31.07.2025 | Arşiv işlemi · archiveProducts |
| 201 | 31.07.2025 | Ülke ve dönem bazlı KDV · vatRate satıcıdan gelir |
| 202 | 07.07.2025 | Kategori ve ürün özellikleri · dinamik V2 değerleri |
| 203 | 24.06.2025 | Paket oluşumu · createdBy ve originPackageIds |
| 204 | 19.06.2025 | Mali hareketler, tarih ve işlem türü filtreleri |
| 205 | 19.06.2025 | Taşıyıcı değişimi · changeCargoProvider |
| 206 | 22.05.2025 | Adres ve kargo ölçüleri · sipariş ve webhook alanları |
| 207 | 20.05.2025 | Satıcı adresleri · getSuppliersAddresses |
| 208 | 09.05.2025 | Toplu işlem · stok ve fiyat için kalem bazında durum |
| 209 | 15.04.2025 | İade yanıtı ve kalem durumları · getClaims |
| 210 | 15.04.2025 | Servis durumu · dokümandaki HealthCheck paneli |
| 211 | 14.04.2025 | İade yanıtı ve kalem durumları · getClaims |
| 212 | 11.04.2025 | Geçici kesinti, gecikme veya bakım · kalıcı istek değişikliği yok |
| 213 | 11.04.2025 | Kategori ve işçilik bedeli · sipariş satırları |
| 214 | 03.04.2025 | Gulf adresleri · getDistrictsByCity |
| 215 | 25.03.2025 | İade yanıtı ve kalem durumları · getClaims |
| 216 | 18.03.2025 | Kimlik bilgisi alanı · identityNumber |
| 217 | 14.03.2025 | İade yanıtı ve kalem durumları · getClaims |
| 218 | 11.03.2025 | Müşteri iptali · sipariş yaşam döngüsü |
| 219 | 03.03.2025 | Test ortamı erişimi · sandbox seçimi ve IP yönetimi |
| 220 | 27.02.2025 | Kampanya veya dönemsel kapasite duyurusu · kalıcı API değişikliği yok |
| 221 | 27.02.2025 | Taşıyıcı kodu veya teslimat modeli · kargo sağlayıcısı sorgusu ve pazar kuralı |
| 222 | 27.02.2025 | Geçici kesinti, gecikme veya bakım · kalıcı istek değişikliği yok |
| 223 | 26.02.2025 | Taşıyıcı kodu veya teslimat modeli · kargo sağlayıcısı sorgusu ve pazar kuralı |
| 224 | 26.02.2025 | Fatura bağlantısını silme · deleteInvoiceLink |
| 225 | 25.02.2025 | Eski sunucular ve geçiş takvimi · güncel API Gateway kullanılıyor |
| 226 | 20.02.2025 | Taşıyıcı kodu veya teslimat modeli · kargo sağlayıcısı sorgusu ve pazar kuralı |
| 227 | 17.02.2025 | Ülke ve dönem bazlı KDV · vatRate satıcıdan gelir |
| 228 | 14.02.2025 | Adres ve kargo ölçüleri · sipariş ve webhook alanları |
| 229 | 12.02.2025 | Gulf alternatif teslimat ve durum bildirimleri |
| 230 | 11.02.2025 | Adres ve kargo ölçüleri · sipariş ve webhook alanları |
| 231 | 04.02.2025 | Eski sunucular ve geçiş takvimi · güncel API Gateway kullanılıyor |
| 232 | 31.01.2025 | Adres ve kargo ölçüleri · sipariş ve webhook alanları |
| 233 | 27.12.2024 | Test siparişi · yalnız sandbox işlemleri |
| 234 | 24.12.2024 | Geçici kesinti, gecikme veya bakım · kalıcı istek değişikliği yok |
| 235 | 23.12.2024 | Geçici kesinti, gecikme veya bakım · kalıcı istek değişikliği yok |
| 236 | 23.12.2024 | Test siparişi · yalnız sandbox işlemleri |
| 237 | 13.12.2024 | Webhook aboneliği ve teslimat davranışı |
| 238 | 08.09.2023 | İade oluşturma · bölgesel işlemler |
| 239 | 04.09.2023 | Önceki sürüm duyurusu · güncel referansa göre geçiş |
| 240 | 09.06.2023 | Önceki sürüm duyurusu · güncel referansa göre geçiş |
| 241 | 05.06.2023 | Önceki sürüm duyurusu · güncel referansa göre geçiş |
| 242 | 10.05.2023 | Önceki sürüm duyurusu · güncel referansa göre geçiş |
