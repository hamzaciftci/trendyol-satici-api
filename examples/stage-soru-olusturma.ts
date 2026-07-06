/**
 * Stage Ortamda Test Musteri Sorusu Olusturma Ornegi (26.06.2026)
 *
 * Soru & cevap entegrasyonunu test etmek icin stage test saticisi urunlerine
 * urun sorusu olusturur.
 *
 * ⚠️ Bu servis YALNIZCA stage (sandbox) ortaminda calisir;
 *    production istemcisinde SDK hata firlatir.
 *
 * Calistirmak icin:
 *   npx ts-node examples/stage-soru-olusturma.ts
 */

import { TrendyolClient } from '../src';

// DIKKAT: environment 'sandbox' olmali (stageapigw.trendyol.com)
const stageClient = new TrendyolClient({
    supplierId: process.env.TRENDYOL_STAGE_SUPPLIER_ID ?? 'STAGE_SUPPLIER_ID',
    apiKey: process.env.TRENDYOL_STAGE_API_KEY ?? 'STAGE_API_KEY',
    apiSecret: process.env.TRENDYOL_STAGE_API_SECRET ?? 'STAGE_API_SECRET',
    environment: 'sandbox',
});

async function main() {
    // 1. Test sorusu olustur
    const created = await stageClient.createStageQuestion({
        text: 'Bu urunun kumasi pamuk mu?',  // bos olamaz
        contentId: 2397814,                   // stage urununuzun content ID'si
        userId: 4147346,
        userFullName: 'Test Kullanici',
        showUserName: false,
        channelId: 1,
    });

    if (!created.success || !created.data) {
        console.error('Soru olusturulamadi:', created.error);
        return;
    }
    console.log('Test sorusu olusturuldu, questionId:', created.data.questionId);
    console.log('(Soru, degerlendirme sonrasi yayinlanir.)');

    // 2. Cevaplanmamis sorulari cek ve cevapla (entegrasyon testi akisi)
    const questions = await stageClient.getUnansweredQuestions(10);
    for (const q of questions.data ?? []) {
        console.log(`Soru #${q.id}: ${q.text ?? q.questionText}`);
        // await stageClient.answerQuestion({ questionId: q.id, text: 'Evet, %100 pamuktur.' });
    }
}

main().catch(console.error);
