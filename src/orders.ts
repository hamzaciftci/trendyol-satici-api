import type { BoxInfoRequest, OrderFilters, ShipmentPackagesStreamFilters } from './types';
import { buildQueryString, dateToTimestamp } from './utils';

const DAY = 86_400_000;
const WINDOW = 14 * DAY;
const ORDER_HISTORY = 30 * DAY;

/** KLG / CEE için ölçüler cm cinsindendir. Taşıyıcıya özgü desi sınırını servis uygular. */
export function validateBoxInfo(body: unknown, storeFrontCode?: string): asserts body is BoxInfoRequest {
    const box = body as BoxInfoRequest | undefined;
    if (!box || !Number.isSafeInteger(box.boxQuantity) || box.boxQuantity < 1) {
        throw new Error('boxQuantity pozitif bir tam sayı olmalıdır');
    }
    if (!Number.isFinite(box.deci) || box.deci <= 0) throw new Error('deci pozitif olmalıdır');
    const cee = ['GR', 'SK', 'RO', 'CZ', 'BG'].includes(storeFrontCode?.toUpperCase() ?? '');
    const limits = { width: 210, length: 400, height: 200 };
    for (const key of Object.keys(limits) as (keyof typeof limits)[]) {
        const value = box[key];
        if (value === undefined && !cee) continue;
        if (value === undefined || !Number.isFinite(value) || value < 1 || (cee && value > limits[key])) {
            throw new Error(cee ? `${key} zorunludur ve 1–${limits[key]} cm aralığında olmalıdır` : `Geçersiz ${key}`);
        }
    }
}

function validateRange(start: number | undefined, end: number | undefined, earliest: number): void {
    for (const date of [start, end]) {
        if (date !== undefined && !Number.isSafeInteger(date)) {
            throw new Error('Tarih milisaniye cinsinden bir tam sayı olmalıdır');
        }
        if (date !== undefined && date < earliest) {
            throw new Error('Sipariş geçmişi en fazla 30 gün, streamShipmentPackages() için en fazla 3 aydır');
        }
    }
    if (start !== undefined && end !== undefined && start > end) {
        throw new Error('Başlangıç tarihi bitiş tarihinden sonra olamaz');
    }
}

function validateWindow(start?: number, end?: number): void {
    if (start !== undefined && end !== undefined && end - start > WINDOW) {
        throw new Error('Tek istekte en fazla 14 gün sorgulanabilir. Uzun aralıklar için streamShipmentPackages() kullanın');
    }
}

function pageSize(size?: number): number | undefined {
    if (size === undefined) return undefined;
    if (!Number.isSafeInteger(size) || size < 1) throw new Error('size pozitif bir tam sayı olmalıdır');
    return Math.min(size, 200);
}

export function buildOrderQuery(filters: OrderFilters, now: number): string {
    const { page, orderNumber, barcode, storeFrontCode, supplierId, orderByField, orderByDirection } = filters;
    const size = pageSize(filters.size);
    if (page !== undefined && (!Number.isSafeInteger(page) || page < 0)) {
        throw new Error('page sıfır veya pozitif bir tam sayı olmalıdır');
    }
    if (((page ?? 0) + 1) * (size ?? 200) > 10_000) {
        throw new Error('10.000 paket sınırı aşıldı. Büyük taramalar için streamShipmentPackages() kullanın');
    }

    const { shipmentPackageIds: ids, status } = filters;
    if (ids !== undefined) {
        const list = Array.isArray(ids) ? ids : [ids];
        if (!list.length || list.length > 50 || list.some(id => !Number.isSafeInteger(id) || id <= 0)) {
            throw new Error('shipmentPackageIds 1–50 pozitif paket ID değerinden oluşmalıdır');
        }
    }
    const startDate = typeof filters.startDate === 'string' ? dateToTimestamp(filters.startDate) : filters.startDate;
    const endDate = typeof filters.endDate === 'string' ? dateToTimestamp(filters.endDate) : filters.endDate;
    validateRange(startDate, endDate, now - ORDER_HISTORY);
    validateWindow(startDate, endDate);
    return buildQueryString({
        page, size, orderNumber, barcode, storeFrontCode, supplierId, orderByField, orderByDirection,
        status: Array.isArray(status) ? status.join(',') : status,
        shipmentPackageIds: Array.isArray(ids) ? ids.join(',') : ids,
        startDate, endDate,
    });
}

// Her aralıkta yeni bir cursor zinciri başlar. Uçlar dahil, son değişiklikten eskiye.
function* intervals(start: number, end: number) {
    while (end >= start) {
        const from = Math.max(start, end - WINDOW);
        yield { startDate: from, endDate: end, last: from === start };
        end = from - 1;
    }
}

export function recentOrderWindows(days: number, now: number) {
    if (!Number.isFinite(days) || days <= 0 || days > 30) {
        throw new Error('getRecentOrders pozitif ve en fazla 30 gün destekler. Daha eski veriler için streamShipmentPackages() kullanın');
    }
    return intervals(now - Math.round(days * DAY), now);
}

// Üç takvim ayı geriye giderken ay sonunu koru (örn. 31 Mayıs → 28/29 Şubat).
function streamHistoryStart(now: number): number {
    const date = new Date(now);
    const day = date.getUTCDate();
    date.setUTCMonth(date.getUTCMonth() - 2, 0);
    date.setUTCDate(Math.min(day, date.getUTCDate()));
    return date.getTime();
}

export function buildStreamQuery(filters: ShipmentPackagesStreamFilters, now: number): string {
    const { lastModifiedStartDate: start, lastModifiedEndDate: end, packageItemStatuses, nextCursor } = filters;
    validateRange(start, end ?? now, streamHistoryStart(now));
    validateWindow(start, end ?? now);
    return buildQueryString({
        size: pageSize(filters.size), nextCursor,
        packageItemStatuses: Array.isArray(packageItemStatuses) ? packageItemStatuses.join(',') : packageItemStatuses,
        lastModifiedStartDate: start, lastModifiedEndDate: end,
    });
}

export function* streamWindows(filters: ShipmentPackagesStreamFilters, now: number) {
    const { lastModifiedStartDate: start, lastModifiedEndDate: end, size, packageItemStatuses } = filters;
    // Bir tarama, başlatıldığı anda henüz gerçekleşmemiş değişiklikleri içeremez.
    const until = Math.min(end ?? now, now);
    validateRange(start, until, streamHistoryStart(now));
    // Tüketici döngü içinde kendi dizisini değiştirse bile aktif akışın filtreleri sabit kalır.
    const fixed = { size, packageItemStatuses: Array.isArray(packageItemStatuses) ? [...packageItemStatuses] : packageItemStatuses };
    if (start === undefined) {
        yield { ...fixed, lastModifiedEndDate: end };
        return;
    }
    for (const range of intervals(start, until)) {
        yield { ...fixed, lastModifiedStartDate: range.startDate, lastModifiedEndDate: range.endDate };
    }
}
