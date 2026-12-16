/**
 * Trendyol Yurt Disi Araciligi Modeli (4P) Ornegi (20.04.2026, Romanya)
 *
 * 12 Mayis 2026'da devreye alinan aracilik modelinde:
 * - Siparis ve webhook yanitlarinda is4P alani doner (true = aracilik siparisi).
 * - is4P siparislerde fatura adresi "DSM Grup Danismanlik" bilgileriyle donebilir.
 * - Gonderim icin AB Urun Etiketi & Kargo Etiketi servisi kullanilmalidir:
 *   - TY Pays + TEX/Aras: AB urun etiketi + kargo etiketi birlikte doner.
 *   - Seller Pays / diger kargolar: yalnizca AB urun etiketi doner (kargo etiketi ZPL'dir).
 * - Iade edilen siparislerde customerFirstName/customerLastName
 *   "DSM Grup Danismanlik" olarak donebilir.
 *
 * Calistirmak icin:
 *   npx ts-node examples/yurtdisi-araciligi-is4p.ts
 */

import { TrendyolClient } from '../src';

const client = new TrendyolClient({
    supplierId: process.env.TRENDYOL_SUPPLIER_ID ?? 'SUPPLIER_ID',
    apiKey: process.env.TRENDYOL_API_KEY ?? 'API_KEY',
    apiSecret: process.env.TRENDYOL_API_SECRET ?? 'API_SECRET',
    environment: 'sandbox',
});

async function main() {
    // 1. Son siparislerden is4P olanlari bul
    const orders = await client.getShipmentPackages({ size: 50 });
    if (!orders.success || !orders.data) {
        console.error('Siparisler alinamadi:', orders.error);
        return;
    }

    const intermediaryOrders = orders.data.content.filter(o => o.is4P === true);
    console.log(`İlk sayfadaki ${orders.data.content.length} paketin ${intermediaryOrders.length} tanesi 4P.`);

    for (const order of intermediaryOrders) {
        console.log(`\nPaket #${order.shipmentPackageId} - ${order.orderNumber}`);
        // is4P siparislerde fatura adresi DSM Grup Danismanlik bilgileriyle donebilir
        console.log('  Fatura adresi:', order.invoiceAddress?.fullName ?? '-');
        if (order.invoiceStatus === 'Rejected') {
            console.log('  Fatura ret nedenleri:', order.invoiceRejectedReasonKeys ?? []);
        }
        if (order.invoiceStatus !== 'Invoiced') continue;

        // 2. AB Urun Etiketi + Kargo Etiketi al (gonderim icin zorunlu)
        if (order.cargoTrackingNumber) {
            const labels = await client.getCommonLabelsWithProductLabels(
                order.cargoTrackingNumber,
                'PDF', // veya 'ZPL'
            );

            if (labels.success && labels.data) {
                for (const label of labels.data) {
                    if (label.message) {
                        // Ornek: "Bu urun icin AB urun etiketi gerekmemektedir" (muafiyet)
                        console.log(`  [${label.labelType}] ${label.barcode ?? ''}: ${label.message}`);
                    } else {
                        console.log(`  [${label.labelType}] format=${label.format} etiket alindi`);
                        // label.label -> PDF URL veya ZPL string; yazdirma sisteminize iletin
                    }
                }
            } else {
                console.error('  Etiket alinamadi:', labels.error);
            }
        }
    }

    // 3. Iadelerde DSM Grup Danismanlik kontrolu
    const claims = await client.getRecentClaims(7);
    claims.data?.forEach(claim => {
        if (claim.customerFirstName === 'DSM Grup Danışmanlık') {
            console.log(`Iade ${claim.claimId}: Yurt Disi Araciligi iadesi (musteri bilgisi DSM Grup).`);
        }
    });
}

main().catch(console.error);
