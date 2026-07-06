/**
 * Siparis Paketleri Stream Ornegi (02.06.2026)
 *
 * getShipmentPackage servisi 8 Haziran 2026'dan itibaren maksimum 10.000 kayda
 * erisim saglar ve 30 gunluk gecmisle sinirlidir. Buyuk veri taramalari ve
 * son 3 aylik veri icin cursor tabanli stream servisi kullanilir.
 *
 * NOT: Stream yanitinda totalElements / totalPages / page alanlari DONMEZ;
 * sayfalama hasMore + nextCursor ile yapilir.
 *
 * Calistirmak icin:
 *   npx ts-node examples/siparis-stream.ts
 */

import { TrendyolClient } from '../src';

const client = new TrendyolClient({
    supplierId: process.env.TRENDYOL_SUPPLIER_ID ?? 'SUPPLIER_ID',
    apiKey: process.env.TRENDYOL_API_KEY ?? 'API_KEY',
    apiSecret: process.env.TRENDYOL_API_SECRET ?? 'API_SECRET',
    environment: 'production',
});

async function main() {
    // --- Yontem 1: Async iterator (onerilen) ---
    console.log('Teslim edilen paketler taraniyor (async iterator)...');
    let count = 0;
    for await (const pkg of client.streamShipmentPackages({
        size: 200,
        packageItemStatuses: 'Delivered',
        // Son 3 aya kadar veri cekilebilir:
        lastModifiedStartDate: Date.now() - 90 * 24 * 60 * 60 * 1000,
        lastModifiedEndDate: Date.now(),
    })) {
        count++;
        if (count <= 5) {
            console.log(`  #${pkg.shipmentPackageId} - ${pkg.orderNumber} (is4P: ${pkg.is4P ?? false})`);
        }
    }
    console.log(`Toplam ${count} paket tarandi.`);

    // --- Yontem 2: Manuel cursor yonetimi ---
    console.log('\nManuel cursor ile ilk 2 sayfa:');
    let cursor: string | undefined;
    for (let page = 0; page < 2; page++) {
        const res = await client.getShipmentPackagesStream({ size: 50, nextCursor: cursor });
        if (!res.success || !res.data) {
            console.error('Hata:', res.error);
            break;
        }
        console.log(`  Sayfa ${page + 1}: ${res.data.content.length} paket, hasMore=${res.data.hasMore}`);
        if (!res.data.hasMore) break;
        cursor = res.data.nextCursor;
    }
}

main().catch(console.error);
