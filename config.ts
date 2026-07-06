/**
 * Trendyol API Yapılandırma Dosyası
 * 
 * ⚠️ API BİLGİLERİNİZİ SADECE BU DOSYADA GİRİN
 * Tüm proje bu dosyadaki bilgileri kullanacaktır.
 * 
 * API bilgilerinizi almak için:
 * 1. https://partner.trendyol.com adresine giriş yapın
 * 2. Sağ üst köşeden mağaza adınıza tıklayın
 * 3. "Hesap Bilgilerim" > "Entegrasyon Bilgileri"
 */

import { TrendyolConfig } from './src/types';

// ============================================
// ⚠️ API BİLGİLERİNİZİ ORTAM DEĞİŞKENLERİ İLE VERİN (ÖNERİLEN)
//
// .env dosyası kullanın (dotenv vb. ile yükleyin) veya ortam değişkeni tanımlayın:
//   TRENDYOL_SUPPLIER_ID=...
//   TRENDYOL_API_KEY=...
//   TRENDYOL_API_SECRET=...
//   TRENDYOL_ENVIRONMENT=production|sandbox
//
// ⚠️ Gerçek API bilgilerini ASLA bu dosyaya yazıp commit etmeyin.
// (.env dosyası .gitignore içindedir.)
// ============================================

export const API_CONFIG: TrendyolConfig = {
    // Tedarikçi ID'niz (Supplier ID)
    supplierId: process.env.TRENDYOL_SUPPLIER_ID ?? 'SUPPLIER_ID_BURAYA',

    // API Anahtarınız (API Key)
    apiKey: process.env.TRENDYOL_API_KEY ?? 'API_KEY_BURAYA',

    // API Gizli Anahtarınız (API Secret)
    apiSecret: process.env.TRENDYOL_API_SECRET ?? 'API_SECRET_BURAYA',

    // Ortam: 'production' (gerçek) veya 'sandbox' (test)
    environment: (process.env.TRENDYOL_ENVIRONMENT as 'production' | 'sandbox') ?? 'production'
};

// ============================================
// KONTROL
// ============================================

export function isConfigured(): boolean {
    return (
        API_CONFIG.supplierId !== 'SUPPLIER_ID_BURAYA' &&
        API_CONFIG.apiKey !== 'API_KEY_BURAYA' &&
        API_CONFIG.apiSecret !== 'API_SECRET_BURAYA'
    );
}

export function printConfigWarning(): void {
    console.log('\n⚠️  UYARI: API bilgilerinizi henüz girmediniz!');
    console.log('   config.ts dosyasını düzenleyin.\n');
    console.log('   API bilgilerinizi almak için:');
    console.log('   1. https://partner.trendyol.com adresine giriş yapın');
    console.log('   2. Sağ üst köşeden mağaza adınıza tıklayın');
    console.log('   3. "Hesap Bilgilerim" > "Entegrasyon Bilgileri"\n');
}
