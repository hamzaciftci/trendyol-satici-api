import { createServer, IncomingHttpHeaders, ServerResponse } from 'http';
import { AddressInfo } from 'net';
import { TrendyolClient, TrendyolConfig, operations } from '../src';
import { createRequestLimiter } from '../src/rate-limit';

const seen: { url: string; method?: string; headers: IncomingHttpHeaders; bytes: Buffer }[] = [];
let reply: (res: ServerResponse) => void;
const server = createServer((req, res) => {
    const chunks: Buffer[] = [];
    req.on('data', chunk => chunks.push(chunk));
    req.on('end', () => {
        seen.push({ method: req.method, url: req.url!, headers: req.headers, bytes: Buffer.concat(chunks) });
        reply(res);
    });
});

beforeAll(done => { server.listen(0, '127.0.0.1', done); });
afterAll(done => { server.close(done); });
beforeEach(() => {
    seen.length = 0;
    reply = res => res.end('{}');
});

function local(options: Partial<TrendyolConfig> = {}) {
    const client = new TrendyolClient({ supplierId: '77', apiKey: 'local', apiSecret: 'mock', ...options });
    Object.assign(client, { baseUrl: 'http://127.0.0.1:' + (server.address() as AddressInfo).port });
    return client;
}

const file = { data: Buffer.from([0, 255, 10, 13, 150]), filename: 'data.pdf', contentType: 'application/pdf' };

test('UTF-8 parçaları, x-paging-key, query ve satıcı User-Agent', async () => {
    reply = res => {
        const bytes = Buffer.from('[{"name":"Türkiye"}]');
        const cut = bytes.indexOf(0xc3) + 1;
        res.setHeader('x-paging-key', 'cursor');
        res.write(bytes.subarray(0, cut));
        setTimeout(() => res.end(bytes.subarray(cut)), 10);
    };
    await expect(local().api.autoftListProducts()).rejects.toThrow('autoftClientIp');
    const result = await local({ autoftClientIp: '192.0.2.1' }).api.autoftListProducts({ pageKey: 'x/y+z' });
    expect(seen[0].headers).toMatchObject({
        'x-clientip': '192.0.2.1', 'x-agentname': 'SelfIntegration',
        'x-correlationid': expect.stringMatching(/^[a-f0-9-]{36}$/),
    });
    expect(result).toMatchObject({ success: true, data: [{ name: 'Türkiye' }], pagingKey: 'cursor' });
    expect(seen[0].headers['user-agent']).toBe('77 - SelfIntegration');
    expect(seen[0].url).toBe('/integration/ecgw/v2/77/products?pageKey=x%2Fy%2Bz');
});

test('yarım gövde başarısız sonuç döndürür', async () => {
    reply = res => {
        res.writeHead(200, { 'Content-Length': 80 });
        res.write('{"data":');
        setTimeout(() => res.destroy(), 15);
    };
    await expect(local({ timeout: 500 }).api.getBrands()).resolves.toMatchObject({ success: false, statusCode: 0 });
});

test('yazma varsayılan olarak tekrarlanmaz, GET Retry-After sınırını aşınca erken tekrarlanmaz', async () => {
    reply = res => res.writeHead(503, { 'Retry-After': '0' }).end('{}');
    await local().answerQuestion({ questionId: 7, text: 'Örnek cevap metni' });
    expect(seen).toHaveLength(1);
    reply = res => res.writeHead(429, { 'Retry-After': '120' }).end('{}');
    const result = await local().api.getBrands();
    expect(result.statusCode).toBe(429);
    expect(seen).toHaveLength(2);
});

test('uluslararası başlıklar, metin yanıtı ve kodlanmış yol', async () => {
    reply = res => res.end('OK');
    const client = local({ storeFrontCode: 'RO', acceptLanguage: 'ro', integratorName: 'Test123' });
    const result = await client.api.internationalActivateWebhook({ Id: 'a/b' });
    expect(result.data).toBe('OK');
    expect(seen[0].url).toBe('/integration/webhook/sellers/77/webhooks/a%2Fb/activate');
    expect(seen[0].headers).toMatchObject({ storefrontcode: 'RO', 'accept-language': 'ro', 'user-agent': '77 - Test123' });
    await expect(local().api.internationalGetShipmentPackages()).rejects.toThrow('storeFrontCode');
    expect(seen).toHaveLength(1);
});

test('test servisleri gerçek ortama, IP yönetimi sandbox ortamına gönderilmez', async () => {
    const client = local();
    for (const [name, op] of Object.entries(operations)) {
        if (op.stage) await expect((client.api[name as keyof typeof operations] as () => Promise<unknown>)()).rejects.toThrow('sandbox');
    }
    expect(() => local({ environment: 'sandbox' }).getStageIpWhitelist()).toThrow('production');
    expect(() => client.addStageIp('256.0.0.0')).toThrow('IPv4');
    expect(seen).toHaveLength(0);
    await client.addStageIp('192.0.2.5');
    expect(JSON.parse(seen[0].bytes.toString())).toEqual({ ip: '192.0.2.5' });
    reply = res => res.writeHead(204).end();
    await client.removeStageIp('192.0.2.5');
    expect(seen[1].url).toBe('/integration/product/sellers/77/ip-whitelists/192.0.2.5');
    expect(seen[1].method).toBe('DELETE');
});

test('fatura yüklemesi binary veriyi olduğu gibi gönderir', async () => {
    const client = local();
    const body = { shipmentPackageId: 33, file };
    await client.api.uploadInvoiceFile({ body });
    const { bytes, headers } = seen[0];
    expect(headers['content-type']).toMatch(/^multipart\/form-data; boundary=/);
    const boundary = headers['content-type']!.split('boundary=')[1];
    expect(bytes.includes(file.data)).toBe(true);
    expect(bytes.toString()).toContain('name="shipmentPackageId"\r\n\r\n33');
    expect(bytes.toString().endsWith('--' + boundary + '--\r\n')).toBe(true);
    expect(Number(headers['content-length'])).toBe(bytes.length);
    await expect(client.api.uploadInvoiceFile({ body: { ...body, file: { ...file, filename: 'a\r\nb' } } })).rejects.toThrow('dosya');
    expect(seen).toHaveLength(1);
});

test('geçersiz dijital kod, fatura tarihi ve boş barkod ağdan önce reddedilir', async () => {
    const client = local();
    await expect(client.api.processAlternativeDeliveryDigital({ packageId: 123,
        body: { isPhoneNumber: true, trackingInfo: 'test', params: { digitalCode: '123' } } })).rejects.toThrow('6–120');
    await expect(client.api.uploadInvoiceFile({ body: { shipmentPackageId: 2, file, invoiceDateTime: Date.now() + 10000 } })).rejects.toThrow('invoiceDateTime');
    await expect(client.getProductByBarcode('')).rejects.toThrow('barcode');
    expect(seen).toHaveLength(0);
});

test('ret gerekçeleri, çoklu ekler ve iade filtresi', async () => {
    const client = local();
    const body = { claimItemIdList: '3,4', description: 'Kontrol & iade', claimIssueReasonId: 2079 };
    await expect(client.api.createClaimIssue({ claimId: '5', body })).rejects.toThrow('dosya');
    await expect(client.api.createClaimIssue({ claimId: '5', body: { ...body, claimIssueReasonId: 251 } })).rejects.toThrow('kaldırılmış');
    await client.api.createClaimIssue({ claimId: '5', body: { ...body, files: [file, file] } });
    expect(seen[0].bytes.toString().match(/name="files"/g)).toHaveLength(2);
    expect(seen[0].url).toContain('description=Kontrol+%26+iade');
    await client.getClaimIssueReasons();
    expect(seen[1].url).toBe('/integration/order/claim-issue-reasons');
    await client.getClaims({ claimItemStatus: 'WaitingInAction' });
    expect(seen[2].url).toContain('claimItemStatus=WaitingInAction');
    await client.api.getClaims({ claimIds: ['a-b', 'c-d'] });
    expect(seen[3].url).toContain('claimIds=a-b%2Cc-d');
});

test('ödeme emri ve ödeme tarihi filtreleri ile işlem türü önceliği', async () => {
    const client = local();
    await client.getSettlements({ transactionType: 'PayByLink', paymentOrderId: 235 });
    expect(seen[0].url).toContain('paymentOrderId=235');
    expect(seen[0].url).not.toContain('startDate');
    await client.api.getOtherFinancials({ transactionTypes: ['WireTransfer','DeductionInvoices'], paymentDate: '2026-11-04' });
    expect(seen[1].url).toContain('transactionTypes=WireTransfer%2CDeductionInvoices');
    await expect(client.getOtherFinancials({ transactionType: 'DeductionInvoices', transactionTypes: ['WireTransfer'],
        paymentOrderId: 3, transactionSubType: 'PlatformServiceFee' })).rejects.toThrow('DeductionInvoices');
    await expect(client.getSettlements({ transactionType: 'Sale', startDate: 1, endDate: 16 * 86400000 })).rejects.toThrow('15');
    expect(seen).toHaveLength(2);
});

test('uluslararası finans tarihleri ve ödeme emri birlikte gönderilir', async () => {
    const client = local({ storeFrontCode: 'RO' });
    const filters = { transactionType: 'CommissionInvoice', startDate: 1, endDate: 2, paymentOrderId: 33 } as const;
    await client.api.internationalGetOtherFinancials(filters);
    expect(Object.fromEntries(new URL(seen[0].url, 'https://localhost').searchParams)).toEqual({
        paymentOrderId: '33', startDate: '1', endDate: '2', transactionType: 'CommissionInvoice',
    });
    await expect(client.api.internationalGetOtherFinancials({ ...filters, endDate: 16 * 86400000 })).rejects.toThrow('15');
});

test('uluslararası etiket ve ürün etiketli kargo cevabı', async () => {
    const client = local({ storeFrontCode: 'RO' });
    const labels = [{ format: 'PDF', label: 'https://example.org/label.pdf' }];
    reply = res => res.end(JSON.stringify({ data: labels }));
    expect((await client.getCommonLabelsWithProductLabels(42, 'PDF')).data).toEqual(labels);
    expect((await client.getInternationalCommonLabel('42')).data?.data).toEqual(labels);
    expect(seen[1].url).toBe('/integration/sellers/77/common-label/query?id=42');
});

test.each(['claims/items/ID/audit', 'products/ID/update-audits'])('10 saniyelik limit kimliğe göre bölünmez %s', async suffix => {
    jest.useFakeTimers();
    try {
        const wait = createRequestLimiter({ supplierId: '1', apiKey: 'x', apiSecret: 'x' });
        const domain = suffix.startsWith('claims') ? 'order' : 'product';
        const read = (id: number) => wait('GET', 'https://localhost/integration/' + domain + '/sellers/1/' + suffix.replace('ID', String(id)), undefined);
        for (let id = 0; id < 50; id++) await read(id);
        let done = false;
        const next = read(51).then(() => { done = true; });
        await jest.advanceTimersByTimeAsync(9999);
        expect(done).toBe(false);
        await jest.advanceTimersByTimeAsync(1);
        await next;
        expect(done).toBe(true);
    } finally { jest.useRealTimers(); }
});

test('ürün listeleme iki arayüzde de aynı filtre sınırlarını uygular', async () => {
    const client = local();
    const filters = { size: 101, barcodes: ['A', 'B'], origin: 'Türkiye' };
    await client.getApprovedProductsV2(filters);
    await client.api.filterApprovedProducts(filters);
    for (const req of seen) {
        expect(Object.fromEntries(new URL(req.url, 'https://localhost').searchParams)).toEqual({
            size: '100', barcodes: 'A,B', origin: 'TR',
        });
    }
    await expect(client.api.filterApprovedProducts({ barcodes: Array(51).fill('x') })).rejects.toThrow('50');
});

test('bekleyen fiyat isteği sonraki dakikanın barkod kotasına girer', async () => {
    jest.useFakeTimers();
    try {
        const wait = createRequestLimiter({ supplierId: '1', apiKey: 'x', apiSecret: 'x' });
        const send = () => wait('POST', 'https://localhost/integration/inventory/sellers/1/products/price-and-inventory',
            { items: [{ barcode: 'A', salePrice: 15 }] });
        await Promise.all(Array.from({ length: 30 }, send));
        const queued = send();
        await jest.advanceTimersByTimeAsync(60000);
        await queued;
        await Promise.all(Array.from({ length: 29 }, send));
        let done = false;
        const last = send().then(() => { done = true; });
        await jest.advanceTimersByTimeAsync(59999);
        expect(done).toBe(false);
        await jest.advanceTimersByTimeAsync(1);
        await last;
    } finally { jest.useRealTimers(); }
});

test('iade limiti tüm claimId değerlerinde ortaktır ve pencere dolunca açılır', async () => {
    jest.useFakeTimers();
    try {
        const wait = createRequestLimiter({ supplierId: '1', apiKey: 'x', apiSecret: 'x' });
        const approve = (i: number) => wait('PUT', 'https://localhost/integration/order/sellers/1/claims/' + i + '/items/approve', {});
        for (let i = 0; i < 5; i++) await approve(i);
        let done = false;
        const next = approve(6).then(() => { done = true; });
        await jest.advanceTimersByTimeAsync(59_999);
        expect(done).toBe(false);
        await jest.advanceTimersByTimeAsync(1);
        await next;
        expect(done).toBe(true);
    } finally { jest.useRealTimers(); }
});
