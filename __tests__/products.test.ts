import * as http from 'http';
import { TrendyolClient } from '../src/client';
import { PRODUCT_ORIGINS, SGR_CATEGORY_IDS, calculateSgrPrice, normalizeProductOrigin } from '../src/products';
import type { CreateProductV2Item } from '../src/types';

const item: CreateProductV2Item = {
    barcode: 'ABC-42', productMainId: 'ABC', brandId: 1, categoryId: 411, title: 'Ayakkabı',
    description: 'Test', origin: 'TR', salePrice: 75, listPrice: 100, quantity: 1, vatRate: 10,
    attributes: [{ attributeId: 1, attributeValueId: 5 }], images: [{ url: 'https://example.com/a.jpg' }],
};
const requests: { url: string; method: string; type: string; body: string }[] = [];
let response: unknown;
let status: number;
const server = http.createServer((req, res) => {
    const chunks: Buffer[] = [];
    req.on('data', chunk => chunks.push(chunk));
    req.on('end', () => {
        requests.push({
            url: req.url!, method: req.method!, type: req.headers['content-type']!, body: Buffer.concat(chunks).toString(),
        });
        res.writeHead(status, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(response));
    });
});

function makeClient(storeFrontCode = 'TR') {
    const client = new TrendyolClient({
        supplierId: '100', apiKey: 'test', apiSecret: 'test', storeFrontCode, environment: 'sandbox',
    });
    const address = server.address();
    if (!address || typeof address === 'string') throw new Error('Test sunucusu başlatılamadı.');
    Object.assign(client, { baseUrl: 'http://127.0.0.1:' + address.port });
    return client;
}

beforeAll(done => { server.listen(0, '127.0.0.1', done); });
afterAll(done => { server.close(done); });
beforeEach(() => {
    requests.length = 0;
    status = 200;
    response = { batchRequestId: 'b-1' };
});

test('TR iki harfli kodları ve önceki ülke adlarını destekler', () => {
    expect(Object.keys(PRODUCT_ORIGINS)).toHaveLength(235);
    expect(normalizeProductOrigin('Türkiye')).toBe('TR');
    expect(normalizeProductOrigin('Çin')).toBe('CN');
    expect(normalizeProductOrigin('kk')).toBe('KK');
    expect(() => normalizeProductOrigin('ZZ')).toThrow(/origin/);
});

test('onaysız ve varyant güncellemelerinde origin zorunlu, boş kanal listesi geçersiz', async () => {
    const client = makeClient();
    const items = [{ barcode: 'SKU', origin: '' }];
    await expect(client.updateUnapprovedProductV2({ items })).rejects.toThrow(/origin/);
    await expect(client.updateApprovedVariantV2({ items })).rejects.toThrow(/origin/);
    await expect(client.updateApprovedVariantV2({ items: [{ barcode: 'SKU', origin: 'TR', channels: [] }] }))
        .rejects.toThrow(/channels/);
    expect(requests).toHaveLength(0);
});

test('eski teslimat alanları dönüştürülür ve girdi nesnesi değişmez', async () => {
    const client = makeClient();
    const legacy = { deliveryDuration: 1, fastDeliveryType: 'SAME_DAY_SHIPPING' as const };
    await client.createProductV2({ items: [{ ...item, deliveryOption: legacy, cargoProviders: ['TEST'] }] });
    expect(JSON.parse(requests[0].body).items[0]).toEqual({
        ...item, deliveryOption: { deliveryDuration: 0 }, cargoProviders: ['TEST'],
    });
    expect(legacy.deliveryDuration).toBe(1);
    await client.updateApprovedVariantV2({ items: [{ barcode: 'ABC', origin: 'Çin', channels: ['CORE', 'LUXE'] }] });
    expect(JSON.parse(requests[1].body).items[0]).toEqual({ barcode: 'ABC', origin: 'CN', channels: ['CORE', 'LUXE'] });
});

test('Romanya SGR paket başına hesaplanır ve ilgili kategorilerde zorunludur', async () => {
    const client = makeClient('RO');
    expect(SGR_CATEGORY_IDS).toHaveLength(38);
    const beverage = { ...item, categoryId: 1420 };
    await expect(client.createProductV2({ items: [beverage] })).rejects.toThrow(/sgrPrice/);
    await client.createProductV2({ items: [{ ...beverage, sgrPrice: calculateSgrPrice(5) }] });
    expect(JSON.parse(requests[0].body).items[0].sgrPrice).toBe(2.5);
});

test('stok ve fiyat filtreleri ve kategori zorunluluk filtresi iletilir', async () => {
    const client = makeClient();
    await client.getApprovedProductsInventoryAndPrice({ barcodes: ['A', 'B'], size: 120, orderByDirection: 'desc' });
    const url = new URL(requests[0].url, 'http://localhost');
    expect(url.pathname).toBe('/integration/product/sellers/100/products/approved/inventory-and-price');
    expect(Object.fromEntries(url.searchParams)).toEqual({ barcodes: 'A,B', size: '100', orderByDirection: 'desc' });
    await client.getCategoryAttributesV2(2, { required: false });
    expect(requests[1].url).toBe('/integration/product/categories/2/attributes?required=false');
    await expect(client.getApprovedProductsV2({ barcodes: Array(51).fill('A') })).rejects.toThrow(/50/);
    await expect(client.getUnapprovedProductsV2({ page: 11, size: 1000 })).rejects.toThrow(/nextPageToken/);
});

test('stok güncellemesinde miktar 0 korunur, batch satır durumları doğru okunur', async () => {
    const client = makeClient();
    const data = { items: [{ barcode: 'A', quantity: 0 }, { barcode: 'B', listPrice: 20, salePrice: 15 }] };
    const result = await client.updatePriceAndInventory(data);
    expect(requests[0].method).toBe('POST');
    expect(requests[0].url).toBe('/integration/inventory/sellers/100/products/price-and-inventory');
    expect(JSON.parse(requests[0].body)).toEqual(data);
    response = { batchRequestId: 'b-1', items: [{ status: 'SUCCESS' }, { status: 'FAILED', failureReasons: ['Test'] }] };
    const batch = await client.getBatchRequestResult(result.data!.batchRequestId);
    expect(requests[1].url).toBe('/integration/product/sellers/100/products/batch-requests/b-1');
    expect(batch.data?.status).toBeUndefined();
    expect(batch.data?.items[1].status).toBe('FAILED');
});

test('stok/fiyat yazma isteği geçici hata durumunda tekrarlanmaz', async () => {
    status = 503;
    const result = await makeClient().updatePriceAndInventory({ items: [{ barcode: 'A', quantity: 1 }] });
    expect(result.success).toBe(false);
    expect(requests).toHaveLength(1);
});

test('ürün ve stok limitleri ağ isteğinden önce denetlenir', async () => {
    const client = makeClient();
    await expect(client.createProductV2({ items: [{ ...item, listPrice: 0 }] })).rejects.toThrow(/listPrice/);
    await expect(client.createProductV2({ items: Array(1001).fill(item) })).rejects.toThrow(/1000/);
    await expect(client.updatePriceAndInventory({ items: [{ barcode: 'A', quantity: 20001 }] })).rejects.toThrow(/20000/);
    await expect(client.updatePriceAndInventory({ items: [{ barcode: 'A' }] })).rejects.toThrow(/quantity/);
    await expect(client.createProductVideo({ title: 'Video', videoUrl: 'https://', productContentIds: ['1'] }))
        .rejects.toThrow(/videoUrl/);
    expect(requests).toHaveLength(0);
});

test('garanti belgesini PDF ve iki metin alanıyla multipart gönderir', async () => {
    const client = makeClient();
    const file = { data: Buffer.from('%PDF-1.4'), contentType: 'application/pdf', filename: 'garanti.pdf' };
    await client.sendWarrantyDocument({ shipmentPackageId: 123, lineId: '42', file });
    expect(requests[0].method).toBe('POST');
    expect(requests[0].url).toBe('/integration/sellers/100/warranty-documents');
    expect(requests[0].type).toMatch(/^multipart\/form-data; boundary=/);
    expect(requests[0].body).toContain('name="shipmentPackageId"\r\n\r\n123');
    expect(requests[0].body).toContain('name="lineId"\r\n\r\n42');
    expect(requests[0].body).toContain('name="file"; filename="garanti.pdf"');
    expect(requests[0].body).toContain('application/pdf\r\n\r\n%PDF-1.4');
});

test('uluslararası varyant güncellemesi için origin opsiyonel, SGR yalnız Romanya içindir', async () => {
    await makeClient('RO').api.internationalUpdateVariantBulk({
        body: { items: [{ barcode: 'BEV', sgrPrice: 1, channels: ['CORE'] }] },
    });
    expect(JSON.parse(requests[0].body).items[0]).toEqual({ barcode: 'BEV', sgrPrice: 1, channels: ['CORE'] });
    await expect(makeClient('SA').updateApprovedVariantV2({
        items: [{ barcode: 'BEV', origin: 'TR', sgrPrice: 1 }],
    })).rejects.toThrow(/sgrPrice/);
    expect(requests).toHaveLength(1);
});

test('marka ve kategori sorguları büyük/küçük harf ile özel karakterleri korur', async () => {
    const client = makeClient();
    response = { brands: [{ id: 9, name: 'Örnek', luxe: true }] };
    const brands = await client.getBrands({ size: 499 });
    expect(requests[0].url).toBe('/integration/product/brands?page=0&size=200');
    expect(brands.data?.[0].luxe).toBe(true);
    await client.getBrands({ name: 'Örnek & A' });
    expect(requests[1].url).toBe('/integration/product/brands/by-name?name=%C3%96rnek%20%26%20A');
    await client.getCategories({ name: 'Saat' });
    expect(requests[2].url).toBe('/integration/product/product-categories?name=Saat');
});

test('onaysız güncelleme kargo ve menşei bilgisini taşır, null ve sıfır kaybolmaz', async () => {
    const client = makeClient();
    await client.updateUnapprovedProductV2({
        items: [{ ...item, origin: 'Türkiye', cargoProviders: ['ABC'], deliveryOption: { deliveryDuration: 0 } }],
    });
    expect(JSON.parse(requests[0].body).items[0]).toMatchObject({
        origin: 'TR', cargoProviders: ['ABC'], deliveryOption: { deliveryDuration: 0 },
    });
    await client.updateApprovedContentV2({ items: [{ contentId: 10, description: null }] });
    expect(JSON.parse(requests[1].body).items).toEqual([{ contentId: 10, description: null }]);
});
