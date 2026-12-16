import { TrendyolClient } from '../src/client';
import { HttpClient } from '../src/http';
import type { PackageItemStatus, TrendyolOrder } from '../src/types';

const DAY = 86_400_000;
const NOW = Date.UTC(2026, 11, 16);
const config = { supplierId: '123', apiKey: 'test', apiSecret: 'test', environment: 'sandbox' as const };
const base = 'https://stageapigw.trendyol.com/integration/order/sellers/123';

function mockRequest(...pages: unknown[]) {
    const request = jest.spyOn(HttpClient.prototype, 'request').mockImplementation(async () => {
        if (!pages.length) throw new Error('Beklenmeyen ek istek');
        return { success: true, statusCode: 200, data: pages.shift() };
    });
    const url = (index: number) => new URL(request.mock.calls[index][1]);
    return { request, url };
}

beforeEach(() => { jest.spyOn(Date, 'now').mockReturnValue(NOW); });
afterEach(() => { jest.restoreAllMocks(); jest.useRealTimers(); });

test('V2 sorgusunda filtreler ve gerçek paket sayısı korunur', async () => {
    const content: TrendyolOrder[] = [{
        channelId: 25, paymentMethod: 'Kredi Kartı', isPacked: true, packedDate: NOW,
        invoiceStatus: 'Rejected', invoiceRejectedReasonKeys: ['INVOICE_LINE_MISMATCH'],
        totalSgrFee: 1, lines: [{ lineSgrFee: 1, defectiveClaimListingInsight: 'Kırık', discountDetails: [{ lineItemId: '1' }] }],
    }];
    const page = { totalElements: 12540, totalPages: 63, page: 0, size: 200, content };
    const { url } = mockRequest(page, page);
    const client = new TrendyolClient(config);
    const response = await client.getShipmentPackages({
        page: 0, size: 999, barcode: 'A+B', storeFrontCode: 'RO', supplierId: 123,
        status: ['Cancelled', 'UnSupplied'], shipmentPackageIds: [123, 456],
    });
    expect(response.data).toEqual(page);
    expect(url(0).pathname).toBe('/integration/order/sellers/123/v2/orders');
    expect(Object.fromEntries(url(0).searchParams)).toMatchObject({
        barcode: 'A+B', size: '200', storeFrontCode: 'RO', supplierId: '123',
        status: 'Cancelled,UnSupplied', shipmentPackageIds: '123,456',
    });
    expect((await client.getOrders({ page: 49, size: 200 })).data).toEqual(content);
});

test('sınır dışı sorgular HTTP çağrısından önce reddedilir', async () => {
    const { request } = mockRequest();
    const client = new TrendyolClient(config);
    await expect(client.getOrders({ startDate: 0 })).rejects.toThrow(/30 gün/);
    await expect(client.getOrders({ startDate: NOW - 15 * DAY, endDate: NOW })).rejects.toThrow(/14 gün/);
    await expect(client.getOrders({ shipmentPackageIds: Array(51).fill(123) })).rejects.toThrow(/50/);
    await expect(client.getOrders({ page: -1 })).rejects.toThrow(/page/);
    await expect(client.getOrders({ size: 0 })).rejects.toThrow(/size/);
    await expect(client.getShipmentPackagesStream({ lastModifiedStartDate: NOW - 100 * DAY })).rejects.toThrow(/3 ay/);
    await expect(client.getShipmentPackagesStream({
        lastModifiedStartDate: NOW - 15 * DAY, lastModifiedEndDate: NOW,
    })).rejects.toThrow(/14 gün/);
    expect(request).not.toHaveBeenCalled();
});

test('30 günlük aralık tek saat okumasıyla, kesişmeyen 14 günlük sorgularla taranır', async () => {
    const { request, url } = mockRequest({ content: [] }, { content: [] }, { content: [{ shipmentPackageId: 9 }] });
    let now = NOW;
    jest.spyOn(Date, 'now').mockImplementation(() => now++);
    const result = await new TrendyolClient(config).getRecentOrders(30);
    expect(result.data).toEqual([{ shipmentPackageId: 9 }]);
    expect(request).toHaveBeenCalledTimes(3);
    const start = (i: number) => Number(url(i).searchParams.get('startDate'));
    const end = (i: number) => Number(url(i).searchParams.get('endDate'));
    expect(end(0) - start(2)).toBe(30 * DAY);
    for (const i of [0, 1]) {
        expect(end(i) - start(i)).toBe(14 * DAY);
        expect(end(i + 1)).toBe(start(i) - 1);
    }
});

test('son paket limiti dolduğunda ek sorgu yapılmaz', async () => {
    const { request } = mockRequest({ content: [{ shipmentPackageId: 1 }] });
    expect((await new TrendyolClient(config).getRecentOrders(30, 1)).data).toHaveLength(1);
    expect(request).toHaveBeenCalledTimes(1);
});

test('bozuk sayfa ve yarıda kalan tarama eksiksiz bir sonuç gibi dönmez', async () => {
    const { request } = mockRequest({ content: [] }, { content: [] });
    const client = new TrendyolClient(config);
    request.mockResolvedValueOnce({ success: true, statusCode: 200, data: {} });
    await expect(client.getOrders()).resolves.toMatchObject({ success: false, error: expect.stringMatching(/content/) });
    request.mockResolvedValueOnce({ success: true, statusCode: 200, data: { content: [{ shipmentPackageId: 1 }] } });
    request.mockResolvedValueOnce({ success: false, statusCode: 429, error: 'limit' });
    const result = await client.getRecentOrders(30);
    expect(result).toEqual({ success: false, statusCode: 429, error: 'limit' });
});

test('stream üç takvim ayı geriye giderken kısa ayın sonunu kullanır', async () => {
    jest.spyOn(Date, 'now').mockReturnValue(Date.UTC(2026, 4, 31));
    const { request } = mockRequest({ content: [], hasMore: false });
    const client = new TrendyolClient(config);
    const firstDay = Date.UTC(2026, 1, 28);
    await client.getShipmentPackagesStream({ lastModifiedStartDate: firstDay, lastModifiedEndDate: firstDay + DAY });
    await expect(client.getShipmentPackagesStream({
        lastModifiedStartDate: firstDay - 1, lastModifiedEndDate: firstDay + DAY,
    })).rejects.toThrow(/3 ay/);
    expect(request).toHaveBeenCalledTimes(1);
});

test('stream filtreleri sabit kalır, yeni zaman penceresinde cursor sıfırlanır', async () => {
    const { url } = mockRequest(
        { content: [{ shipmentPackageId: 1 }], hasMore: true, nextCursor: 'a&b+==' },
        { content: [], hasMore: false },
        { content: [{ shipmentPackageId: 2 }], hasMore: false },
    );
    const statuses: PackageItemStatus[] = ['Verified'];
    const ids = [];
    for await (const pkg of new TrendyolClient(config).streamShipmentPackages({
        packageItemStatuses: statuses, lastModifiedStartDate: NOW - 15 * DAY, lastModifiedEndDate: NOW,
    }, { minIntervalMs: 0 })) {
        statuses.push('Picking');
        ids.push(pkg.shipmentPackageId);
    }
    expect(ids).toEqual([1, 2]);
    expect(url(1).searchParams.get('nextCursor')).toBe('a&b+==');
    expect(url(1).searchParams.get('packageItemStatuses')).toBe('Verified');
    expect(url(2).searchParams.has('nextCursor')).toBe(false);
    expect(Number(url(2).searchParams.get('lastModifiedEndDate'))).toBe(NOW - 14 * DAY - 1);
});

test.each([undefined, 'abc'])('stream eksik veya aynı cursor ile devam etmez (%s)', async nextCursor => {
    mockRequest({ content: [], hasMore: true, nextCursor: 'abc' }, { content: [], hasMore: true, nextCursor });
    const stream = new TrendyolClient(config).streamShipmentPackages({}, { minIntervalMs: 0 });
    await expect(stream.next()).rejects.toThrow(/nextCursor/);
});

test('varsayılan stream istek aralığı beş saniyedir', async () => {
    jest.useFakeTimers({ now: NOW });
    const { request } = mockRequest({ content: [], hasMore: true, nextCursor: 'abc' }, { content: [], hasMore: false });
    const pending = new TrendyolClient(config).streamShipmentPackages().next();
    await jest.advanceTimersByTimeAsync(4999);
    expect(request).toHaveBeenCalledTimes(1);
    await jest.advanceTimersByTimeAsync(1);
    await expect(pending).resolves.toMatchObject({ done: true });
    expect(request).toHaveBeenCalledTimes(2);
});

test('alternatif teslim ve iade bildirimlerinde gövdesiz PUT kullanılır', async () => {
    const { request } = mockRequest(null, null, null, null);
    const client = new TrendyolClient(config);
    await client.manualDeliverByPackageId(1);
    await client.manualDeliverByTrackingNumber('00012');
    await client.manualReturnByPackageId(1);
    await client.manualReturnByTrackingNumber('00012');
    expect(request.mock.calls.map(call => call.slice(0, 3))).toEqual([
        ['PUT', base + '/shipment-packages/1/manual-deliver', undefined],
        ['PUT', base + '/manual-deliver/00012', undefined],
        ['PUT', base + '/shipment-packages/1/manual-return', undefined],
        ['PUT', base + '/manual-return/00012', undefined],
    ]);
});

test('Romanya KLG için cm cinsinden üç ölçü gerekir, TR için iki temel alan yeterlidir', async () => {
    const { request } = mockRequest(null, null);
    const ro = new TrendyolClient({ ...config, storeFrontCode: 'RO' });
    const box = { boxQuantity: 1, deci: 30 };
    await expect(ro.updateBoxInfo(1, box)).rejects.toThrow(/width/);
    const parcel = { ...box, width: 50, length: 100, height: 30 };
    await expect(ro.updateBoxInfo(1, { ...parcel, height: 201 })).rejects.toThrow(/height/);
    await ro.updateBoxInfo(1, parcel);
    await new TrendyolClient(config).updateBoxInfo(2, box);
    expect(request.mock.calls[0].slice(0, 3)).toEqual(['PUT', base + '/shipment-packages/1/box-info', parcel]);
    expect(request.mock.calls[1][2]).toEqual(box);
});
