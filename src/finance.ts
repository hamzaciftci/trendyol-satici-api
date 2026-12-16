interface FinanceQuery {
    transactionType?: string;
    transactionTypes?: string[];
    transactionSubType?: string;
    startDate?: number;
    endDate?: number;
    paymentDate?: string | number;
    paymentOrderId?: number;
    page?: number;
    size?: number;
}

/** Validate the effective transaction types, not a shadowed single-value filter. */
export function validateFinance(filters: FinanceQuery): void {
    const types = filters.transactionTypes?.length ? filters.transactionTypes
        : filters.transactionType ? [filters.transactionType] : [];
    if (!types.length) throw new Error('transactionType veya transactionTypes gerekli');
    if (filters.size != null && ![500, 1000].includes(filters.size)) throw new Error('size 500 veya 1000 olmalıdır');
    if (filters.transactionSubType && !types.includes('DeductionInvoices')) {
        throw new Error('transactionSubType yalnızca DeductionInvoices ile kullanılabilir');
    }
    const { startDate, endDate, paymentDate, paymentOrderId } = filters;
    if (paymentOrderId != null && (!Number.isSafeInteger(paymentOrderId) || paymentOrderId < 1)) {
        throw new Error('paymentOrderId pozitif tamsayı olmalıdır');
    }
    if (paymentDate != null && typeof paymentDate === 'string' && !/^\d{4}-\d{2}-\d{2}$/.test(paymentDate)) {
        throw new Error('paymentDate yyyy-MM-dd formatında olmalıdır');
    }
    if (paymentDate == null && paymentOrderId == null && (startDate == null || endDate == null ||
        !Number.isFinite(startDate) || !Number.isFinite(endDate) || endDate < startDate || endDate - startDate > 15 * 86400000)) {
        throw new Error('startDate ve endDate en fazla 15 günlük bir aralık oluşturmalıdır');
    }
}

export function financeParams(filters: FinanceQuery) {
    validateFinance(filters);
    const { paymentDate, paymentOrderId, startDate, endDate, transactionTypes, transactionType, transactionSubType } = filters;
    const date = typeof paymentDate === 'number'
        ? new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Istanbul' }).format(paymentDate) : paymentDate;
    return {
        paymentOrderId, paymentDate: paymentOrderId == null ? date : undefined,
        startDate: paymentOrderId == null && !date ? startDate : undefined,
        endDate: paymentOrderId == null && !date ? endDate : undefined,
        transactionTypes: transactionTypes?.length ? transactionTypes.join(',') : undefined,
        transactionType: transactionTypes?.length ? undefined : transactionType,
        transactionSubType, page: filters.page, size: filters.size,
    };
}
