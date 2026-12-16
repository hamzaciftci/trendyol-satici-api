/**
 * Urun Video Yukleme & Onay Takibi Ornegi (08.04.2026)
 *
 * Gereksinimler: .mp4/.mov, max 500 MB, 8-120 saniye.
 * Limitler: yukleme 200 istek/dk, listeleme 1000 istek/dk.
 * Video isApproved=true olana kadar son kullaniciya gosterilmez.
 *
 * Calistirmak icin:
 *   npx ts-node examples/video-yukleme.ts
 */

import { TrendyolClient } from '../src';

const client = new TrendyolClient({
    supplierId: process.env.TRENDYOL_SUPPLIER_ID ?? 'SUPPLIER_ID',
    apiKey: process.env.TRENDYOL_API_KEY ?? 'API_KEY',
    apiSecret: process.env.TRENDYOL_API_SECRET ?? 'API_SECRET',
    environment: 'sandbox', // Yalnız stage mağazası kimlik bilgileri ile çalıştırın.
});

async function main() {
    // 1. Video yukle
    const upload = await client.createProductVideo({
        title: 'Urun Tanitim Videosu',           // 3-50 karakter
        description: 'Yeni sezon urun tanitimi', // max 500 karakter
        videoUrl: 'https://cdn.example.com/video.mp4',
        productContentIds: ['123456'],           // max 100 content; content basina 1 aktif video
        videoContentType: 'PRODUCT_PROMOTION',
        // Diger turler: ASSEMBLY_AND_INSTALLATION, PACKAGING, STORE_PROMOTION,
        //               ADVERTISEMENT, PRODUCT_USAGE_AND_EXPERIENCE
    });

    if (!upload.success || !upload.data) {
        console.error('Video yuklenemedi:', upload.error);
        return;
    }
    const videoId = upload.data.videoId;
    console.log('Video yuklendi, ID:', videoId);

    // 2. Isleme durumunu takip et (asenkron islenir)
    const status = await client.getProductVideos({ id: videoId });
    const video = status.data?.data[0];

    switch (video?.status) {
        case 'IN_PROGRESS':
            console.log('Video isleniyor... daha sonra tekrar sorgulayin.');
            break;
        case 'FAILED':
            // Ornek hata kodlari: seller.integration.video.format.invalid,
            // seller.integration.video.size.exceeded, seller.integration.video.duration.invalid
            console.error('Video islenemedi:', video.errorCode);
            break;
        case 'SUCCESS':
            console.log('Video islendi. Onay durumu:', video.isApproved ? 'ONAYLI (yayinda)' : 'onay bekliyor');
            if (video.optimizedVideoUrl) {
                console.log('Optimize video:', video.optimizedVideoUrl);
            }
            break;
    }

    // 3. Basarisiz videolari listele
    const failed = await client.getProductVideos({ sellerIntegrationStatus: 'FAILED', size: 50 });
    console.log(`\nBasarisiz video sayisi: ${failed.data?.meta.total ?? 0}`);
}

main().catch(console.error);
