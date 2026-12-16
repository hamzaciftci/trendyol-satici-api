/**
 * SDK sürüm bilgisi
 *
 * User-Agent başlığında kullanılır. Sürüm package.json'dan okunur;
 * okunamazsa (ör. bundler ortamı) fallback değer kullanılır.
 *
 * @author Hamza ÇİFTÇİ <hamzaciftci80@gmail.com>
 * @license MIT
 */

/** package.json okunamazsa kullanılacak fallback sürüm */
const FALLBACK_VERSION = '4.0.0';

function readPackageVersion(): string {
    try {
        // dist/version.js -> ../package.json (yayınlanan pakette kök package.json)
        // src/version.ts (ts-node) -> ../package.json (proje kökü)
        // eslint-disable-next-line @typescript-eslint/no-var-requires
        const pkg = require('../package.json') as { version?: unknown };
        if (pkg && typeof pkg.version === 'string' && pkg.version.length > 0) {
            return pkg.version;
        }
    } catch {
        // bundler / farklı dizin yapısı: fallback kullan
    }
    return FALLBACK_VERSION;
}

/** SDK sürümü (package.json ile senkron) */
export const SDK_VERSION: string = readPackageVersion();

/** Bağımsız HttpClient için varsayılan. TrendyolClient satıcı kimliğini ve entegratör adını kullanır. */
export const SDK_USER_AGENT = `TrendyolSaticiAPI/${SDK_VERSION} (+https://github.com/hamzaciftci/trendyol-satici-api)`;
