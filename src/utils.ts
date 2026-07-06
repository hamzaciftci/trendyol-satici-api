/**
 * Trendyol API Utilities
 * 
 * @author Hamza ÇİFTÇİ <hamzaciftci80@gmail.com>
 * @license MIT
 * @see https://github.com/hamzaciftci/trendyol-api-client
 */

// ============================================
// DATE UTILITIES
// ============================================

export function isValidDate(dateString: string): boolean {
    const date = new Date(dateString);
    return !isNaN(date.getTime());
}

export function dateToTimestamp(date: string | Date): number {
    if (date instanceof Date) {
        return date.getTime();
    }
    
    const parsedDate = new Date(date);
    if (isNaN(parsedDate.getTime())) {
        throw new Error(`Invalid date format: ${date}`);
    }
    
    return parsedDate.getTime();
}

export function timestampToDate(timestamp: number): Date {
    return new Date(timestamp);
}

export function timestampToISO(timestamp: number): string {
    return new Date(timestamp).toISOString();
}

export function daysAgo(days: number): number {
    return Date.now() - (days * 24 * 60 * 60 * 1000);
}

export function startOfToday(): number {
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    return now.getTime();
}

export function endOfToday(): number {
    const now = new Date();
    now.setHours(23, 59, 59, 999);
    return now.getTime();
}

// ============================================
// QUERY STRING UTILITIES
// ============================================

export function buildQueryString(params: Record<string, any>): string {
    const filtered = Object.entries(params)
        .filter(([_, value]) => value !== undefined && value !== null && value !== '')
        .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`);
    
    return filtered.length > 0 ? '?' + filtered.join('&') : '';
}

export function buildPaginationParams(page?: number, size?: number): Record<string, number> {
    const params: Record<string, number> = {};
    
    if (page !== undefined) {
        params.page = page;
    }
    
    if (size !== undefined) {
        params.size = Math.min(size, 200);
    }
    
    return params;
}

// ============================================
// VALIDATION UTILITIES
// ============================================

export function validateRequired(value: any, paramName: string): void {
    if (value === undefined || value === null || value === '') {
        throw new Error(`Required parameter "${paramName}" is missing or empty`);
    }
}

export function validateSupplierId(supplierId: string): void {
    if (!supplierId || !/^\d+$/.test(supplierId)) {
        throw new Error('Invalid supplier ID format. Must be numeric.');
    }
}

// ============================================
// RESPONSE UTILITIES
// ============================================

export function extractContent<T>(response: any): T[] {
    if (Array.isArray(response)) {
        return response;
    }
    
    if (response.content && Array.isArray(response.content)) {
        return response.content;
    }
    
    if (response.products && Array.isArray(response.products)) {
        return response.products;
    }
    
    if (response.brands && Array.isArray(response.brands)) {
        return response.brands;
    }
    
    if (response.categories && Array.isArray(response.categories)) {
        return response.categories;
    }
    
    if (response.questions && Array.isArray(response.questions)) {
        return response.questions;
    }
    
    if (response.claims && Array.isArray(response.claims)) {
        return response.claims;
    }
    
    return [];
}

export function isPaginated(response: any): boolean {
    return response &&
           typeof response.totalPages === 'number' &&
           typeof response.totalElements === 'number';
}

// ============================================
// DIGITAL GOODS HELPERS (16.03.2026)
// ============================================

import type { TrendyolOrder, TrendyolOrderLine, ApiResponse } from './types';

/** Digital Goods siparişlerini işaretleyen businessUnit değeri */
export const DIGITAL_GOODS_BUSINESS_UNIT = 'Digital Goods';

/** Dijital olmayan pakete dijital kod gönderilince dönen Trendyol hata anahtarı */
export const DIGITAL_GOODS_INVALID_ERROR_KEY = 'digital.good.business.unit.not.valid';

/**
 * Sipariş paketi Digital Goods siparişi mi?
 * Satırlardan en az biri businessUnit === "Digital Goods" ise true.
 *
 * ⚠️ Digital Goods siparişlerde müşteri telefon numarası null döner.
 */
export function isDigitalGoodsOrder(order: TrendyolOrder): boolean {
    return getDigitalGoodsLines(order).length > 0;
}

/** Sipariş paketinin Digital Goods satırlarını döndürür. */
export function getDigitalGoodsLines(order: TrendyolOrder): TrendyolOrderLine[] {
    return (order.lines ?? []).filter(
        (line) => line.businessUnit === DIGITAL_GOODS_BUSINESS_UNIT,
    );
}

/**
 * Yanıt "digital.good.business.unit.not.valid" hatası mı içeriyor?
 * (Dijital olmayan pakete dijital kod gönderimi)
 */
export function isDigitalGoodsBusinessUnitError(response: ApiResponse<unknown>): boolean {
    if (response.success) return false;
    if (response.errors?.some((e) => e.key === DIGITAL_GOODS_INVALID_ERROR_KEY)) return true;
    return typeof response.error === 'string'
        && response.error.includes(DIGITAL_GOODS_INVALID_ERROR_KEY);
}
