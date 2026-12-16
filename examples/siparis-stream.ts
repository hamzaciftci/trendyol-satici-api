/**
 * Sipariş Paketleri V2 ve stream örneği
 *
 * getShipmentPackages V2 ile en fazla 10.000 paket ve 30 günlük geçmişe
 * erişilebilir. Stream son üç ayı kapsar. İki serviste de her sorgu
 * penceresi en fazla 14 gün olabilir.
 *
 * NOT: Stream yanitinda totalElements / totalPages / page alanlari DONMEZ;
 * sayfalama hasMore + nextCursor ile yapilir.
 *
 * Calistirmak icin:
 *   npx ts-node examples/siparis-stream.ts
 */

import { sleep, TrendyolClient } from '../src';

const client = new TrendyolClient({
    supplierId: process.env.TRENDYOL_SUPPLIER_ID ?? 'SUPPLIER_ID',
    apiKey: process.env.TRENDYOL_API_KEY ?? 'API_KEY',
    apiSecret: process.env.TRENDYOL_API_SECRET ?? 'API_SECRET',
    environment: 'sandbox',
});

async function main() {
    const page = await client.getShipmentPackages({ size: 50, status: 'Delivered' });
    if (!page.success || !page.data) throw new Error(page.error ?? 'Paketler alınamadı');
    console.log('V2 ile eşleşen paket sayısı:', page.data.totalElements);

    // --- Yöntem 1: 30 gün için 14 günlük aralıkları ve cursor geçişlerini SDK yönetir. ---
    console.log('Teslim edilen paketler taraniyor (async iterator)...');
    let count = 0;
    const now = Date.now();
    for await (const pkg of client.streamShipmentPackages({
        size: 200,
        packageItemStatuses: 'Delivered',
        lastModifiedStartDate: now - 30 * 24 * 60 * 60 * 1000,
        lastModifiedEndDate: now,
    })) {
        count++;
        if (count <= 5) {
            console.log(`  #${pkg.shipmentPackageId} - ${pkg.orderNumber} (is4P: ${pkg.is4P ?? false})`);
        }
    }
    console.log(`Toplam ${count} paket tarandi.`);

    // --- Yöntem 2: Son iki hafta için filtreleri değiştirmeden iki sayfa çek. ---
    console.log('\nManuel cursor ile ilk 2 sayfa:');
    let cursor: string | undefined;
    for (let page = 0; page < 2; page++) {
        await sleep(5000);
        const res = await client.getShipmentPackagesStream({ size: 50, nextCursor: cursor });
        if (!res.success || !res.data) {
            console.error('Hata:', res.error);
            break;
        }
        console.log(`  Sayfa ${page + 1}: ${res.data.content.length} paket, hasMore=${res.data.hasMore}`);
        if (!res.data.hasMore) break;
        if (!res.data.nextCursor || cursor === res.data.nextCursor) throw new Error('Geçersiz nextCursor');
        cursor = res.data.nextCursor;
    }
}

main().catch(console.error);
