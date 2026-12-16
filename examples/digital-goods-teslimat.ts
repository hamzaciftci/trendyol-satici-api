/**
 * Digital Goods - Alternatif Teslimat ile Dijital Urun Gonderimi (16.03.2026)
 *
 * - Siparis satirlarindaki businessUnit alani "Digital Goods" ise dijital koddur.
 * - Digital Goods siparislerde musteri telefon numarasi null doner.
 * - Dijital olmayan pakete kod gonderilirse "digital.good.business.unit.not.valid" doner.
 *
 * Calistirmak icin:
 *   npx ts-node examples/digital-goods-teslimat.ts
 */

import { TrendyolClient, isDigitalGoodsBusinessUnitError } from '../src';

const client = new TrendyolClient({
    supplierId: process.env.TRENDYOL_SUPPLIER_ID ?? 'SUPPLIER_ID',
    apiKey: process.env.TRENDYOL_API_KEY ?? 'API_KEY',
    apiSecret: process.env.TRENDYOL_API_SECRET ?? 'API_SECRET',
    environment: 'sandbox', // Yalnız stage mağazası kimlik bilgileri ile çalıştırın.
});

async function main() {
    const orders = await client.getRecentOrders(7, 50);
    if (!orders.success || !orders.data) {
        console.error('Siparisler alinamadi:', orders.error);
        return;
    }

    for (const order of orders.data) {
        // 1. Helper ile Digital Goods kontrolu
        if (!client.isDigitalGoodsOrder(order)) continue;

        const digitalLines = client.getDigitalGoodsLines(order);
        console.log(
            `Paket #${order.shipmentPackageId}: ${digitalLines.length} dijital satir`,
            digitalLines.map(l => l.productName),
        );

        // 2. Dijital kodu gonder (Trendyol musteriye dogrudan iletir)
        if (!order.shipmentPackageId) continue;

        const result = await client.sendDigitalDelivery(order.shipmentPackageId, {
            digitalCode: 'XXXX-YYYY-ZZZZ-0001', // 6-120 karakter
            trackingInfo: '5551112233',          // musteri iletisim telefonu (zorunlu)
        });

        if (result.success) {
            console.log('  Dijital kod gonderildi.');
        } else if (isDigitalGoodsBusinessUnitError(result)) {
            // digital.good.business.unit.not.valid: paket aslinda dijital degil
            console.error('  Bu paket Digital Goods degil, kod gonderilemez.');
        } else {
            console.error('  Hata:', result.error);
        }
    }
}

main().catch(console.error);
