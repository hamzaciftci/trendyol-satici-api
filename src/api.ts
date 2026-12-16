import { operations } from './generated';
import { randomUUID } from 'crypto';
import { isIPv4 } from 'net';
import type { Contracts, UploadFile } from './generated';
import type { HttpClient, HttpMethod } from './http';
import type { ApiResponse, TrendyolConfig } from './types';
import { financeParams, validateFinance } from './finance';
import { buildOrderQuery, buildStreamQuery, validateBoxInfo } from './orders';
import { buildProductFilterQuery, prepareProductItem, normalizeDeliveryOption, validatePriceAndInventory, validateProductBatch } from './products';

export type OperationName = keyof Contracts;
export type RequestOf<K extends OperationName> = Contracts[K]['request'];
export type ResponseOf<K extends OperationName> = Contracts[K]['response'];
export type MarketplaceApi = {
    readonly [K in OperationName]: (...args: {} extends RequestOf<K>
        ? [request?: RequestOf<K>] : [request: RequestOf<K>]) => Promise<ApiResponse<ResponseOf<K>>>;
};

type Fields = Record<string, unknown>;
const retiredReasons = new Set([251, 1701, 1751, 2201, 2001, 2151]);

function validateForm(name: string, body: Fields) {
    if (/createClaimIssue/i.test(name)) {
        const reason = Number(body.claimIssueReasonId);
        const retired = retiredReasons.has(reason) && (reason !== 2001 || name === 'createClaimIssue');
        if (!Number.isSafeInteger(reason) || reason < 1 || retired) throw new Error('Geçersiz veya kaldırılmış iade ret sebebi');
        const files = (body.files ?? []) as UploadFile[];
        if (!String(body.claimItemIdList ?? '').trim() || !String(body.description ?? '').trim() ||
            String(body.description).length > 500) throw new Error('İade kalemleri ve 1–500 karakter açıklama gerekli');
        const optional = name.endsWith('Europe') ? [1651, 451] : [1651, 451, 2101];
        if (!files.length && !optional.includes(reason)) throw new Error('Bu iade nedeni için dosya gerekli');
        if (files.some(file => file.data.byteLength > 5 * 1024 ** 2)) throw new Error('Her ek en fazla 5 MB olabilir');
    }
    if (/uploadInvoiceFile$/i.test(name)) {
        const file = body.file as UploadFile;
        if (!file || !['application/pdf', 'image/jpeg', 'image/png'].includes(file.contentType)
            || file.data.byteLength > 10 * 1024 ** 2) throw new Error('Fatura PDF, JPEG veya PNG ve en fazla 10 MB olmalıdır');
        if (!body.shipmentPackageId) throw new Error('shipmentPackageId gerekli');
    }
    if (/createBrand$/i.test(name) && (!body.name || !Array.isArray(body.images) ||
        body.images.length < 1 || body.images.length > 3)) throw new Error('Marka adı ve 1–3 görsel gerekli');
}

function required(key: string, value: unknown) {
    if (value == null || value === '' || (Array.isArray(value) && !value.length)) {
        throw new Error(`${key} zorunludur`);
    }
}

export function createApi(http: HttpClient, config: TrendyolConfig, baseUrl: () => string): MarketplaceApi {
    const methods = Object.entries(operations).map(([name, op]) => [name, async (input: Fields = {}) => {
        if (op.stage && config.environment !== 'sandbox') throw new Error(name + ' yalnızca sandbox ortamında kullanılabilir');
        const args: Fields = { ...input };
        const headers: Record<string, string> = {};
        if (name.startsWith('autoft')) {
            if (!config.autoftClientIp || !isIPv4(config.autoftClientIp)) {
                throw new Error('AutoFT için autoftClientIp alanında çıkış IPv4 adresi gerekir');
            }
            headers['x-clientip'] = config.autoftClientIp;
            headers['x-agentname'] = config.integratorName ?? 'SelfIntegration';
            headers['x-correlationid'] = randomUUID();
        }
        const query = new URLSearchParams();
        const csv: readonly string[] = op.csv;
        for (const key of op.headers) {
            if (/^sellerid$/i.test(key)) args[key] = config.supplierId;
            if (/^storefrontcode$/i.test(key)) args[key] ??= config.storeFrontCode ?? (name === 'createBrand' ? 'TR' : undefined);
            if (/^accept-language$/i.test(key)) args[key] ??= config.acceptLanguage;
            if (args[key] != null) headers[key] = String(args[key]);
        }
        for (const key of op.required) required(key, args[key]);
        const path = op.path.replace(/\{([^}]+)\}/g, (_, key: string) => {
            const value = /^(seller|supplier)id$/i.test(key) ? config.supplierId : args[key];
            required(key, value);
            if (value === '.' || value === '..') throw new Error('Geçersiz yol parametresi');
            return encodeURIComponent(String(value));
        });
        if (name === 'getSettlements' || name === 'getOtherFinancials') Object.assign(args, financeParams(args));
        if (name === 'internationalGetSettlements' || name === 'internationalGetOtherFinancials') {
            // International date filters remain mandatory even when paymentOrderId is supplied.
            validateFinance({ ...args, paymentOrderId: undefined, paymentDate: undefined });
        }
        if (name === 'getPaymentOrders' && Number(args.size) > 10) throw new Error('Ödeme emri sayfa boyutu en fazla 10 olabilir');
        if (name === 'getQuestionFilter') {
            if (Number(args.size) > 50) args.size = 50;
            if (Number(args.endDate) - Number(args.startDate) > 14 * 86400000) throw new Error('En fazla 14 gün sorgulanabilir');
        }
        for (const key of op.query) {
            const value = args[key];
            if (value == null || value === '') continue;
            if (Array.isArray(value) && !csv.includes(key)) {
                for (const item of value) query.append(key, String(item));
            } else query.set(key, String(value));
        }
        const multipart = op.contentType === 'multipart/form-data';
        let body = args.body;
        const market = headers.storeFrontCode ?? config.storeFrontCode ?? 'TR';
        if (!/^[A-Z]{2}$/.test(market)) throw new Error('Geçersiz storeFrontCode');
        if (path.endsWith('/box-info')) validateBoxInfo(body, market);
        if (name === 'processAlternativeDeliveryDigital') {
            const delivery = body as RequestOf<'processAlternativeDeliveryDigital'>['body'];
            const code = delivery.params?.digitalCode;
            if (delivery.isPhoneNumber !== true || !delivery.trackingInfo?.trim() ||
                !code || code.length < 6 || code.length > 120) throw new Error('Dijital teslimat telefonu ve 6–120 karakter kod gerekli');
        }
        if (name === 'sendInvoiceLink' || name === 'uploadInvoiceFile') {
            const { invoiceDateTime, invoiceNumber } = body as RequestOf<'sendInvoiceLink'>['body'];
            if (invoiceDateTime != null && (!/^[1-9]\d{9}(?:\d{3})?$/.test(String(invoiceDateTime)) ||
                (invoiceDateTime < 1e10 ? invoiceDateTime * 1000 : invoiceDateTime) > Date.now())) {
                throw new Error('invoiceDateTime 10 veya 13 basamaklı olmalı ve gelecekte olmamalıdır');
            }
            if (invoiceNumber != null && !/^[A-Za-z0-9]{3}20[2-9]\d{10}$/.test(invoiceNumber)) {
                throw new Error('invoiceNumber geçersiz');
            }
        }
        if (name === 'answerQuestion') {
            const text = (body as { text?: string }).text;
            if (!text || text.length < 10 || text.length > 2000) throw new Error('Yanıt 10–2000 karakter olmalıdır');
        }
        if (/^(international)?(createProducts|updateUnapprovedProducts|updateVariantBulk)$/i.test(name)) {
            const mode = /createProducts$/i.test(name) ? 'create' : /variant/i.test(name) ? 'variant' : 'unapproved';
            const { items } = body as { items: Parameters<typeof prepareProductItem>[0][] };
            validateProductBatch(items);
            body = { items: items.map(item => prepareProductItem(item, market, mode)) };
        }
        if (/updatePriceAndInventory$/i.test(name)) {
            const { items } = body as RequestOf<'updatePriceAndInventory'>['body'];
            validateProductBatch(items);
            items.forEach(validatePriceAndInventory);
        }
        if (/updateDeliveryInfoBulk$/i.test(name)) {
            const { items } = body as { items: { barcode: string; deliveryOptions: Parameters<typeof normalizeDeliveryOption>[0] }[] };
            validateProductBatch(items);
            body = { items: items.map(({ barcode, deliveryOptions }) => {
                required('deliveryOptions', deliveryOptions);
                return { barcode, deliveryOptions: normalizeDeliveryOption(deliveryOptions) };
            }) };
        }
        if (multipart) validateForm(name, (body ?? {}) as Fields);
        // The guides put reason, item IDs and description in the query, only attachments in the form.
        if (/createClaimIssue/i.test(name)) {
            const { files, claimIssueReasonId, claimItemIdList, description } = body as Fields;
            query.set('claimIssueReasonId', String(claimIssueReasonId));
            query.set('claimItemIdList', String(claimItemIdList));
            query.set('description', String(description));
            body = { files };
        }
        let search = query.toString() ? '?' + query.toString() : '';
        if (/filter(Unapproved|Approved)Products/i.test(name)) {
            const fields = Object.fromEntries(op.query.map(key => [key, args[key]]));
            search = buildProductFilterQuery(fields, /unapproved/i.test(name) ? 1000 : 100);
        } else if (path.endsWith('/v2/orders')) {
            const filters = { ...args };
            if (headers.storeFrontCode) delete filters.storeFrontCode;
            search = buildOrderQuery(filters, Date.now());
        } else if (path.endsWith('/orders/stream')) search = buildStreamQuery(args, Date.now());
        return http.request(op.method as HttpMethod, baseUrl() + path + search, body, {
            headers, multipart, responseType: op.responseType, noRetry: /updatePriceAndInventory$/i.test(name),
        });
    }]);
    return Object.freeze(Object.fromEntries(methods)) as MarketplaceApi;
}
