/**
 * Basit istemci tarafı rate limiter (sliding window)
 *
 * Trendyol servis limitleri (17.03.2026 changelog — 27 Mart 2026'dan itibaren):
 * - Müşteri sorularını çekme: 1.000 istek/dakika
 * - Müşteri sorusu cevaplama: 500 istek/dakika
 *
 * @see https://developers.trendyol.com/docs/1-servis-limitleri
 *
 * @author Hamza ÇİFTÇİ <hamzaciftci80@gmail.com>
 * @license MIT
 */

import { operations } from './generated';
import type { TrendyolConfig } from './types';

/** ms cinsinden bekleme */
export function sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Sliding-window rate limiter.
 *
 * `acquire()` çağrısı, pencere doluysa yer açılana kadar bekler.
 * SDK içinde opsiyoneldir: `TrendyolConfig.rateLimiting: true` ile aktifleşir.
 *
 * @example
 * ```typescript
 * const limiter = new RateLimiter(1000); // 1000 istek/dakika
 * await limiter.acquire();
 * // ... isteği gönder
 * ```
 */
export class RateLimiter {
    private timestamps: number[] = [];

    /**
     * @param maxRequests Pencere başına maksimum istek sayısı
     * @param windowMs Pencere süresi (varsayılan 60.000 ms = 1 dakika)
     */
    constructor(
        private readonly maxRequests: number,
        private readonly windowMs: number = 60_000,
    ) {
        if (!Number.isSafeInteger(maxRequests) || maxRequests <= 0 || !Number.isFinite(windowMs) || windowMs <= 0) {
            throw new Error('RateLimiter: maxRequests pozitif olmalıdır');
        }
    }

    /** Tüm pencerelerde eşzamanlı yer ayır. Beklerken diğer kotaları tüketme. */
    static async acquireAll(windows: RateLimiter[]): Promise<void> {
        for (;;) {
            const now = Date.now();
            let delay = 0;
            for (const window of windows) {
                window.prune(now);
                if (window.timestamps.length >= window.maxRequests) {
                    delay = Math.max(delay, window.timestamps[0] + window.windowMs - now);
                }
            }
            if (!delay) {
                for (const window of windows) window.timestamps.push(now);
                return;
            }
            await sleep(Math.max(delay, 1));
        }
    }

    acquire(): Promise<void> {
        return RateLimiter.acquireAll([this]);
    }

    /** Şu an beklemeden istek yapılabilir mi? */
    canProceed(): boolean {
        this.prune(Date.now());
        return this.timestamps.length < this.maxRequests;
    }

    /** Pencereden düşen kayıtları temizle */
    private prune(now: number): void {
        const cutoff = now - this.windowMs;
        while (this.timestamps.length > 0 && this.timestamps[0] <= cutoff) {
            this.timestamps.shift();
        }
    }
}

/**
 * Trendyol resmi servis limitleri (istek/dakika)
 * @see https://developers.trendyol.com/docs/1-servis-limitleri
 */
export const TRENDYOL_RATE_LIMITS = {
    /** Müşteri sorularını çekme (17.03.2026 changelog) */
    QUESTIONS_GET_PER_MINUTE: 1000,
    /** Müşteri sorusu cevaplama (17.03.2026 changelog) */
    QUESTIONS_ANSWER_PER_MINUTE: 500,
    /** Video yükleme (08.04.2026 changelog) */
    VIDEO_CREATE_PER_MINUTE: 200,
    /** Video listeleme (08.04.2026 changelog) */
    VIDEO_LIST_PER_MINUTE: 1000,
} as const;


// 14 Eylül 2026 grup limitleri. Sütunlar satıcının listeleme kotasına göre seçilir.
// https://developers.trendyol.com/docs/1-servis-limitleri
// https://developers.trendyol.com/v3.0/docs/6-service-limitations
const domestic = {
    tiers: [50000, 75000, 150000, 500000, 'unlimited'],
    read: [1000, 1250, 1500, 1750, 2000], write: [200, 300, 400, 500, 600],
    inventory: [350, 500, 1000, 1500, 2000], orders: [30, 40, 50, 100, 100],
    standard: [100, 100, 200, 0, 0], status: [300, 300, 500, 0, 0], manual: [1000, 1000, 1500, 0, 0],
};
const international = {
    tiers: [100000, 350000, 500000, 'unlimited'],
    read: [1000, 1250, 1500, 2000], write: [200, 300, 400, 500],
    inventory: [350, 500, 1000, 1500], orders: [30, 40, 100, 100],
    standard: [100, 100, 200, 0], status: [300, 300, 500, 0], manual: [1000, 1000, 1500, 0],
};

// Different resource IDs must share the same endpoint window.
const routes = Array.from(new Set(Object.values(operations).map(op => op.path)), template => ({
    template, pattern: new RegExp('^' + template.replace(/\{[^}]+\}/g, '[^/]+') + '$'),
}));

/** Shared by all methods of a single client, including retries. */
export function createRequestLimiter(config: TrendyolConfig) {
    const limits = config.storeFrontCode && config.storeFrontCode !== 'TR' ? international : domestic;
    const tier = config.listingLimit === undefined ? 0 : limits.tiers.indexOf(config.listingLimit);
    if (tier < 0) throw new Error('listingLimit bu pazaryeri için geçersiz');
    const buckets = new Map<string, RateLimiter>();
    const barcodeBuckets = new Map<string, { last: number; pending: number; limiter: RateLimiter }>();
    let lastSweep = 0;
    return async (method: string, url: string, body: unknown) => {
        const windows: RateLimiter[] = [];
        const reserved: Array<{ last: number; pending: number }> = [];
        function groupLimit(group: string, count: number, windowMs = 60000) {
            if (!count) return;
            let limiter = buckets.get(group);
            if (!limiter) {
                limiter = new RateLimiter(count, windowMs);
                buckets.set(group, limiter);
            }
            windows.push(limiter);
        }
        const path = new URL(url).pathname;
        const read = method === 'GET';
        const template = routes.find(entry => entry.pattern.test(path))?.template;
        const route = method + ' ' + (template ?? path.replace(/\/(ip-whitelists|common-labels|product-categories)\/[^/]+/, '/$1/:id'));
        if (path.includes('/inventory/')) {
            const items = (body as { items?: { barcode: string; salePrice?: number; listPrice?: number }[] })?.items ?? [];
            const now = Date.now();
            if (now - lastSweep >= 60000) {
                lastSweep = now;
                for (const [key, entry] of barcodeBuckets) {
                    if (!entry.pending && entry.last <= now - 60000) barcodeBuckets.delete(key);
                }
            }
            const barcodes = new Set(items.filter(item => item.salePrice != null || item.listPrice != null)
                .map(item => item.barcode));
            for (const barcode of barcodes) {
                const entry = barcodeBuckets.get(barcode) ?? { last: now, pending: 0, limiter: new RateLimiter(30) };
                entry.pending++;
                barcodeBuckets.set(barcode, entry);
                reserved.push(entry);
                windows.push(entry.limiter);
            }
            groupLimit('inventory', limits.inventory[tier]);
        } else if (path.startsWith('/integration/product/') || path.endsWith('/addresses')) {
            groupLimit(read ? 'read' : 'write', read ? limits.read[tier] : limits.write[tier]);
        } else if (path.includes('/qna/')) {
            groupLimit(read ? 'questions' : 'answers', read ? TRENDYOL_RATE_LIMITS.QUESTIONS_GET_PER_MINUTE : TRENDYOL_RATE_LIMITS.QUESTIONS_ANSWER_PER_MINUTE);
        } else if (path.endsWith('/videos')) {
            groupLimit(route, read ? TRENDYOL_RATE_LIMITS.VIDEO_LIST_PER_MINUTE : TRENDYOL_RATE_LIMITS.VIDEO_CREATE_PER_MINUTE);
        } else if (path.includes('/claims')) {
            groupLimit(route, read ? 1000 : 5);
        } else if (path.includes('/finance/') || path.includes('/common-label')) {
            groupLimit(path.includes('/cargo-invoice/') ? 'cargo' : path.includes('/finance/') ? 'finance' : method + 'Label', 100);
        } else if (path.endsWith('/orders') || path.endsWith('/orders/stream')) {
            groupLimit('orders', limits.orders[tier]);
        } else if (path.includes('/shipment-packages/') || path.includes('/manual-')) {
            const group = path.includes('/manual-') ? 'manual'
                : /\/(tracking-details|warehouse|alternative-delivery(-digital)?|shipment-packages\/[^/]+)$/.test(path)
                    ? 'status' : 'standard';
            groupLimit(route, limits[group][tier]);
        }
        groupLimit('burst:' + route, 50, 10000);
        try {
            await RateLimiter.acquireAll(windows);
        } finally {
            for (const entry of reserved) {
                entry.pending--;
                entry.last = Date.now();
            }
        }
    };
}
