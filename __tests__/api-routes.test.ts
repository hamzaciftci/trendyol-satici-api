import { TrendyolClient } from '../src/client';
import { operations } from '../src/generated';
import { HttpClient } from '../src/http';
import type { OperationName, RequestOf } from '../src/api';
import type { ApiResponse } from '../src/types';

const names = Object.keys(operations) as OperationName[];
const config = { supplierId: '123', apiKey: 'test', apiSecret: 'test', autoftClientIp: '192.0.2.1' };
const image = { data: new Uint8Array([1]), filename: 'test.png', contentType: 'image/png' };
const product = {
    barcode: 'SKU-1', origin: 'Türkiye', title: 'Ürün', description: 'Ürün açıklaması',
    productMainId: 'GROUP', stockCode: 'STOCK', brandId: 1, categoryId: 2, quantity: 1,
    dimensionalWeight: 1, salePrice: 10, listPrice: 12, vatRate: 20,
    images: [{ url: 'https://example.org/test.png' }], attributes: [],
} satisfies RequestOf<'createProducts'>['body']['items'][number];
const claim = {
    claimIssueReasonId: 1651, claimItemIdList: 'a,b', description: 'Teslim edilmedi & kontrol', files: [image],
} satisfies RequestOf<'createClaimIssue'>['body'];
const box = { boxQuantity: 1, deci: 30, width: 50, length: 100, height: 30 };

// Sadece yönlendirmeyi sınayan işlemlerde gövde bir işaretçidir. Doğrulanan
// ve dönüştürülen gövdeler için gerçek istek alanlarını kullanıyoruz.
function requestBody(name: OperationName) {
    switch (name.replace(/^international/, '').toLowerCase()) {
        case 'answerquestion': return { text: 'Sorunuz için teşekkürler' };
        case 'createbrand': return { name: 'Test', images: [image] };
        case 'createclaimissue':
        case 'createclaimissueeurope':
        case 'createclaimissuegulf': return claim;
        case 'uploadinvoicefile': return { shipmentPackageId: 99, file: image };
        case 'updateboxinfo': return box;
        case 'createproducts': return { items: [product] };
        case 'updatevariantbulk':
        case 'updateunapprovedproducts': return { items: [{ barcode: 'SKU-1', origin: 'Türkiye' }] };
        case 'updatecontentbulk': return { items: [{ contentId: 1, title: 'Ürün' }] };
        case 'updatepriceandinventory': return { items: [{ barcode: 'SKU-1', quantity: 0 }] };
        case 'updatedeliveryinfobulk': return { items: [{ barcode: 'SKU-1', deliveryOptions: { deliveryDuration: 0 } }] };
        case 'processalternativedeliverydigital':
            return { isPhoneNumber: true, trackingInfo: '5551112233', params: { digitalCode: 'ABC123' } };
        default: return { marker: name };
    }
}

function routeInput(name: OperationName): Record<string, unknown> {
    const input: Record<string, unknown> = {};
    for (const key of operations[name].required) {
        if (/^storefrontcode$/i.test(key)) continue; // istemci ayarından
        input[key] = key === 'body' ? requestBody(name) : key === 'name' ? 'A & B' : 42;
    }
    if (/get(settlements|otherfinancials)$/i.test(name)) {
        input.transactionType = /settlements$/i.test(name) ? 'Sale' : 'DeductionInvoices';
        if (name.startsWith('international')) {
            input.startDate = Date.UTC(2026, 0, 1);
            input.endDate = Date.UTC(2026, 0, 2);
        } else input.paymentOrderId = 1234;
    }
    if (name === 'getPaymentOrders') input.size = 10;
    return input;
}

afterEach(() => { jest.restoreAllMocks(); });

test('TR ve uluslararası servis sayıları ile HTTP yöntemleri referans envanterine uyar', () => {
    const methods = (intl: boolean) => {
        const counts: Record<string, number> = {};
        for (const name of names.filter(k => k.startsWith('international') === intl)) {
            const method = operations[name].method;
            counts[method] = (counts[method] ?? 0) + 1;
        }
        return counts;
    };
    expect(methods(false)).toEqual({ GET: 44, PUT: 21, POST: 25, DELETE: 2 });
    expect(methods(true)).toEqual({ GET: 24, PUT: 21, POST: 23, DELETE: 2 });
});

test.each(names)('client.api.%s isteğini HTTP katmanına bir kez iletir', async name => {
    const request = jest.spyOn(HttpClient.prototype, 'request').mockResolvedValue({ success: true, statusCode: 200 });
    const op = operations[name];
    const stage = op.path.startsWith('/integration/test/');
    const storeFrontCode = name.startsWith('international') ? (name.endsWith('Gulf') ? 'SA' : 'RO') : 'TR';
    const client = new TrendyolClient({ ...config, storeFrontCode, environment: stage ? 'sandbox' : 'production' });
    // İşlem adı çalışma anında seçildiği için yalnız bu sınırda dinamik parametre kullanılır.
    const invoke = client.api[name] as (input: Record<string, unknown>) => Promise<ApiResponse<unknown>>;
    const input = routeInput(name);
    await expect(invoke(input)).resolves.toMatchObject({ success: true });
    expect(request).toHaveBeenCalledTimes(1);
    const [method, address, body, options] = request.mock.calls[0];
    const url = new URL(address);
    expect(url.origin).toBe(stage ? 'https://stageapigw.trendyol.com' : 'https://apigw.trendyol.com');
    expect(op.stage).toBe(stage);
    expect(method).toBe(op.method);
    expect(url.pathname).toBe(op.path.replace(/\{(sellerId|supplierId)\}/gi, '123').replace(/\{[^}]+\}/g, '42'));
    for (const key of op.query) {
        if (input[key] != null) expect(url.searchParams.get(key)).toBe(String(input[key]));
    }
    for (const key of op.headers) {
        if (/^storefrontcode$/i.test(key)) expect(options?.headers?.[key]).toBe(storeFrontCode);
        if (/^sellerid$/i.test(key)) expect(options?.headers?.[key]).toBe('123');
    }
    expect(options?.multipart).toBe(op.contentType === 'multipart/form-data');
    if (/createclaimissue/i.test(name)) {
        expect(body).toEqual({ files: [image] });
        expect(Object.fromEntries(url.searchParams)).toEqual({
            claimIssueReasonId: '1651', claimItemIdList: 'a,b', description: claim.description,
        });
    } else if (/^(international)?(createproducts|updatevariantbulk|updateunapprovedproducts)$/i.test(name)) {
        expect(body).toMatchObject({ items: [{ barcode: 'SKU-1', origin: 'TR' }] });
    } else {
        expect(body).toEqual(input.body);
    }
});

test('TR ve uluslararası paket listeleri V2, dijital teslimat güncel rehber yolunu kullanır', () => {
    const root = '/integration/order/sellers/{sellerId}';
    expect(operations.getShipmentPackages.path).toBe(root + '/v2/orders');
    expect(operations.internationalGetShipmentPackages.path).toBe(root + '/v2/orders');
    expect(operations.processAlternativeDeliveryDigital.path).toBe(root + '/shipment-packages/{packageId}/alternative-delivery');
});
