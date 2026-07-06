/**
 * v3.0.0 yeni servis ve davranış testleri
 * (Trendyol changelog: 05.03.2026 → 26.06.2026 arası güncellemeler)
 */
import * as http from 'http';
import { TrendyolClient } from '../src/client';
import {
    buildOrdersStreamEndpoint,
    buildVideosEndpoint,
    buildCreateStageQuestionEndpoint,
    buildOriginsEndpoint,
    buildCommonLabelsWithProductLabelsEndpoint,
    buildDigitalDeliverEndpoint,
} from '../src/endpoints';
import {
    isDigitalGoodsOrder,
    getDigitalGoodsLines,
    isDigitalGoodsBusinessUnitError,
} from '../src/utils';
import type { TrendyolOrder } from '../src/types';

// ============================================
// Kayıt tutan mock sunucu
// ============================================

interface RecordedRequest {
    method: string;
    url: string;
    body: any;
}

interface MockResponse {
    status: number;
    body: any;
    headers?: Record<string, string>;
}

let server: http.Server | undefined;

/**
 * Her (METHOD path) anahtarı için sıralı yanıt listesi destekler;
 * liste tükenirse son yanıt tekrarlanır. Gelen istekleri kaydeder.
 */
function createRecordingServer(
    responseMap: Record<string, MockResponse | MockResponse[]>,
    requests: RecordedRequest[],
): Promise<number> {
    const counters: Record<string, number> = {};

    return new Promise((resolve) => {
        server = http.createServer((req, res) => {
            let raw = '';
            req.on('data', (chunk) => { raw += chunk; });
            req.on('end', () => {
                const url = req.url || '';
                const key = `${req.method} ${url.split('?')[0]}`;

                requests.push({
                    method: req.method || '',
                    url,
                    body: raw ? JSON.parse(raw) : undefined,
                });

                const entry = responseMap[key];
                let mock: MockResponse;
                if (!entry) {
                    mock = { status: 404, body: { error: 'Not found' } };
                } else if (Array.isArray(entry)) {
                    const idx = Math.min(counters[key] ?? 0, entry.length - 1);
                    counters[key] = (counters[key] ?? 0) + 1;
                    mock = entry[idx];
                } else {
                    mock = entry;
                }

                res.writeHead(mock.status, {
                    'Content-Type': 'application/json',
                    ...(mock.headers ?? {}),
                });
                res.end(JSON.stringify(mock.body));
            });
        });

        server.listen(0, () => {
            const addr = server!.address();
            resolve(typeof addr === 'object' && addr ? addr.port : 0);
        });
    });
}

function makeClient(port: number, overrides: Record<string, any> = {}): TrendyolClient {
    const client = new TrendyolClient({
        supplierId: '100',
        apiKey: 'key',
        apiSecret: 'secret',
        environment: 'production',
        retry: { maxRetries: 2, initialDelayMs: 5, maxDelayMs: 20 },
        ...overrides,
    });
    (client as any).baseUrl = `http://localhost:${port}`;
    return client;
}

afterEach((done) => {
    if (server) {
        server.close(() => { server = undefined; done(); });
    } else {
        done();
    }
});

// ============================================
// ENDPOINT BUILDER TESTLERİ
// ============================================

describe('Yeni endpoint builderlar', () => {
    test('buildOrdersStreamEndpoint', () => {
        expect(buildOrdersStreamEndpoint('123'))
            .toBe('/integration/order/sellers/123/orders/stream');
    });

    test('buildVideosEndpoint', () => {
        expect(buildVideosEndpoint('123'))
            .toBe('/integration/video/sellers/123/videos');
    });

    test('buildCreateStageQuestionEndpoint', () => {
        expect(buildCreateStageQuestionEndpoint('123'))
            .toBe('/integration/qna/sellers/123/questions');
    });

    test('buildOriginsEndpoint', () => {
        expect(buildOriginsEndpoint('123'))
            .toBe('/integration/ecgw/v1/123/lookup/origins');
    });

    test('buildCommonLabelsWithProductLabelsEndpoint', () => {
        expect(buildCommonLabelsWithProductLabelsEndpoint('123', 'CTN-001'))
            .toBe('/integration/sellers/123/common-labels/CTN-001/with-product-labels');
    });

    test('buildDigitalDeliverEndpoint (resmi: alternative-delivery-digital)', () => {
        expect(buildDigitalDeliverEndpoint('123', 555))
            .toBe('/integration/order/sellers/123/shipment-packages/555/alternative-delivery-digital');
    });
});

// ============================================
// 429 RETRY / BACKOFF (02.06.2026 + HTTP katmanı)
// ============================================

describe('429 retry ve backoff', () => {
    test('429 sonrasi otomatik yeniden dener ve basarili olur', async () => {
        const requests: RecordedRequest[] = [];
        const port = await createRecordingServer({
            'GET /integration/product/brands': [
                { status: 429, body: { message: 'Rate limit exceeded' } },
                { status: 429, body: { message: 'Rate limit exceeded' } },
                { status: 200, body: { brands: [{ id: 1, name: 'Marka' }] } },
            ],
        }, requests);

        const client = makeClient(port);
        const result = await client.getBrands();

        expect(result.success).toBe(true);
        expect(requests.length).toBe(3); // 1 istek + 2 retry
        expect(result.retries).toBe(2); // kac kez yeniden denedigi raporlanir
    });

    test('retry tukenirse 429 hatasi doner', async () => {
        const requests: RecordedRequest[] = [];
        const port = await createRecordingServer({
            'GET /integration/product/brands': { status: 429, body: { message: 'Rate limit exceeded' } },
        }, requests);

        const client = makeClient(port);
        const result = await client.getBrands();

        expect(result.success).toBe(false);
        expect(result.statusCode).toBe(429);
        expect(requests.length).toBe(3); // 1 + maxRetries(2)
        expect(result.retries).toBe(2);
    });

    test('retry: false ile tek istek atilir', async () => {
        const requests: RecordedRequest[] = [];
        const port = await createRecordingServer({
            'GET /integration/product/brands': { status: 429, body: { message: 'Rate limit' } },
        }, requests);

        const client = makeClient(port, { retry: false });
        const result = await client.getBrands();

        expect(result.success).toBe(false);
        expect(requests.length).toBe(1);
    });

    test('400 hatasi retry edilmez', async () => {
        const requests: RecordedRequest[] = [];
        const port = await createRecordingServer({
            'GET /integration/product/brands': { status: 400, body: { message: 'Bad request' } },
        }, requests);

        const client = makeClient(port);
        const result = await client.getBrands();

        expect(result.success).toBe(false);
        expect(result.statusCode).toBe(400);
        expect(requests.length).toBe(1);
    });

    test('Trendyol errors[] govdesi normalize edilir', async () => {
        const port = await createRecordingServer({
            'GET /integration/product/brands': {
                status: 400,
                body: { errors: [{ key: 'some.error.key', message: 'Detayli hata', errorCode: 'E100' }] },
            },
        }, []);

        const client = makeClient(port, { retry: false });
        const result = await client.getBrands();

        expect(result.success).toBe(false);
        expect(result.error).toBe('Detayli hata');
        expect(result.errors?.[0].key).toBe('some.error.key');
        expect(result.errors?.[0].errorCode).toBe('E100');
    });
});

// ============================================
// STREAM SERVİSİ (02.06.2026)
// ============================================

describe('getShipmentPackagesStream / streamShipmentPackages', () => {
    test('cursor takibi ile tum sayfalar dolasilir (async iterator)', async () => {
        const requests: RecordedRequest[] = [];
        const port = await createRecordingServer({
            'GET /integration/order/sellers/100/orders/stream': [
                {
                    status: 200,
                    body: {
                        content: [{ shipmentPackageId: 1 }, { shipmentPackageId: 2 }],
                        size: 2,
                        hasMore: true,
                        nextCursor: 'cursor-abc',
                    },
                },
                {
                    status: 200,
                    body: {
                        content: [{ shipmentPackageId: 3 }],
                        size: 1,
                        hasMore: false,
                    },
                },
            ],
        }, requests);

        const client = makeClient(port);
        const ids: number[] = [];
        for await (const pkg of client.streamShipmentPackages({ size: 2 })) {
            ids.push(pkg.shipmentPackageId!);
        }

        expect(ids).toEqual([1, 2, 3]);
        expect(requests.length).toBe(2);
        // Ilk istekte cursor yok, ikincide var
        expect(requests[0].url).not.toContain('nextCursor');
        expect(requests[1].url).toContain('nextCursor=cursor-abc');
    });

    test('stream yaniti klasik pagination alanlari icermez, hasMore/nextCursor icerir', async () => {
        const port = await createRecordingServer({
            'GET /integration/order/sellers/100/orders/stream': {
                status: 200,
                body: { content: [], size: 0, hasMore: false },
            },
        }, []);

        const client = makeClient(port);
        const result = await client.getShipmentPackagesStream();

        expect(result.success).toBe(true);
        expect(result.data?.hasMore).toBe(false);
        expect((result.data as any)?.totalElements).toBeUndefined();
        expect((result.data as any)?.totalPages).toBeUndefined();
    });

    test('packageItemStatuses listesi virgulle birlestirilir, size 200 ile sinirlanir', async () => {
        const requests: RecordedRequest[] = [];
        const port = await createRecordingServer({
            'GET /integration/order/sellers/100/orders/stream': {
                status: 200,
                body: { content: [], size: 0, hasMore: false },
            },
        }, requests);

        const client = makeClient(port);
        await client.getShipmentPackagesStream({
            size: 999,
            packageItemStatuses: ['Delivered', 'Shipped'],
        });

        expect(requests[0].url).toContain('size=200');
        expect(requests[0].url).toContain('packageItemStatuses=Delivered%2CShipped');
    });

    test('stream hata durumunda iterator hata firlatir', async () => {
        const port = await createRecordingServer({
            'GET /integration/order/sellers/100/orders/stream': { status: 401, body: { message: 'Unauthorized' } },
        }, []);

        const client = makeClient(port, { retry: false });
        const iterate = async () => {
            for await (const _pkg of client.streamShipmentPackages()) { /* no-op */ }
        };
        await expect(iterate()).rejects.toThrow(/401/);
    });
});

// ============================================
// SİPARİŞ LİMİTLERİ (05.03.2026 + 02.06.2026)
// ============================================

describe('getOrders limitleri', () => {
    test('30 gunden eski startDate hata firlatir ve stream servisine yonlendirir', async () => {
        const client = makeClient(1);
        const eski = Date.now() - 40 * 24 * 60 * 60 * 1000;
        await expect(client.getOrders({ startDate: eski })).rejects.toThrow(/streamShipmentPackages/);
    });

    test('10.000 kayit sinirini asan page*size hata firlatir', async () => {
        const client = makeClient(1);
        await expect(client.getOrders({ page: 50, size: 200 })).rejects.toThrow(/10000|10\.000/);
    });

    test('getRecentOrders 30 gunden fazlasini reddeder', async () => {
        const client = makeClient(1);
        await expect(client.getRecentOrders(45)).rejects.toThrow(/30 gün/);
    });
});

// ============================================
// SİPARİŞ ALAN DEĞİŞİKLİKLERİ (02.04.2026)
// ============================================

describe('Siparis yeni alan isimleri (02.04.2026)', () => {
    test('yeni alanlar (is4P, businessUnit, cancelledBy, lineId...) parse edilir', async () => {
        const mockOrder = {
            shipmentPackageId: 3330111111,
            orderNumber: 'ORD-1',
            shipmentNumber: 'SHP-1',
            packageGrossAmount: 498.9,
            packageSellerDiscount: 10,
            packageTyDiscount: 5,
            packageTotalDiscount: 15,
            packageTotalPrice: 483.9,
            is4P: true,
            lines: [{
                lineId: 4765111111,
                stockCode: 'STK-1',
                sellerId: 100,
                contentId: 1239111111,
                lineGrossAmount: 498.9,
                lineSellerDiscount: 10,
                lineTyDiscount: 5,
                lineTotalDiscount: 15,
                lineUnitPrice: 498.9,
                vatRate: 20,
                cancelledBy: '',
                cancelReason: '',
                cancelReasonCode: 0,
                businessUnit: 'Digital Goods',
                productOrigin: 'Türkiye',
            }],
        };

        const port = await createRecordingServer({
            'GET /integration/order/sellers/100/orders': {
                status: 200,
                body: { content: [mockOrder], page: 0, size: 50, totalElements: 1, totalPages: 1 },
            },
        }, []);

        const client = makeClient(port);
        const result = await client.getOrders({ size: 50 });

        expect(result.success).toBe(true);
        const order = result.data![0];
        expect(order.shipmentPackageId).toBe(3330111111);
        expect(order.is4P).toBe(true);
        expect(order.packageGrossAmount).toBe(498.9);
        expect(order.packageTotalDiscount).toBe(15);

        const line = order.lines![0];
        expect(line.lineId).toBe(4765111111);
        expect(line.stockCode).toBe('STK-1');
        expect(line.contentId).toBe(1239111111);
        expect(line.lineTotalDiscount).toBe(15);
        expect(line.businessUnit).toBe('Digital Goods');
        expect(line.cancelReasonCode).toBe(0);
        expect(line.productOrigin).toBe('Türkiye');
    });

    test('shipmentPackageIds dizi olarak virgulle gonderilir', async () => {
        const requests: RecordedRequest[] = [];
        const port = await createRecordingServer({
            'GET /integration/order/sellers/100/orders': {
                status: 200,
                body: { content: [] },
            },
        }, requests);

        const client = makeClient(port);
        await client.getOrders({ shipmentPackageIds: [111, 222] });
        expect(requests[0].url).toContain('shipmentPackageIds=111%2C222');
    });
});

// ============================================
// ORIGIN ZORUNLULUĞU (13.05.2026, 30.06.2026'dan itibaren)
// ============================================

describe('origin (mensei) zorunlulugu', () => {
    const baseItem = {
        barcode: 'B1',
        title: 'Urun',
        description: 'Aciklama',
        productMainId: 'M1',
        brandId: 1,
        categoryId: 1,
        quantity: 1,
        stockCode: 'S1',
        dimensionalWeight: 1,
        listPrice: 10,
        salePrice: 10,
        vatRate: 10 as const,
        images: [{ url: 'https://example.com/i.jpg' }],
        attributes: [],
    };

    test('origin olmadan createProductV2 hata firlatir', async () => {
        const client = makeClient(1);
        await expect(
            client.createProductV2({ items: [{ ...baseItem } as any] })
        ).rejects.toThrow(/origin/);
    });

    test('origin ile createProductV2 payload origin icerir', async () => {
        const requests: RecordedRequest[] = [];
        const port = await createRecordingServer({
            'POST /integration/product/sellers/100/v2/products': {
                status: 200,
                body: { batchRequestId: 'b1' },
            },
        }, requests);

        const client = makeClient(port);
        const result = await client.createProductV2({
            items: [{ ...baseItem, origin: 'Türkiye' }],
        });

        expect(result.success).toBe(true);
        expect(requests[0].body.items[0].origin).toBe('Türkiye');
    });

    test('getOrigins mensei listesini doner', async () => {
        const port = await createRecordingServer({
            'GET /integration/ecgw/v1/100/lookup/origins': {
                status: 200,
                body: { items: [{ name: 'Türkiye' }, { name: 'Çin' }] },
            },
        }, []);

        const client = makeClient(port);
        const result = await client.getOrigins();

        expect(result.success).toBe(true);
        expect(result.data?.items.map(i => i.name)).toEqual(['Türkiye', 'Çin']);
    });

    test('approved filtre origin parametresini gonderir', async () => {
        const requests: RecordedRequest[] = [];
        const port = await createRecordingServer({
            'GET /integration/product/sellers/100/products/approved': {
                status: 200,
                body: { totalElements: 0, totalPages: 0, page: 0, size: 50, content: [] },
            },
        }, requests);

        const client = makeClient(port);
        await client.getApprovedProductsV2({ origin: 'Türkiye' });
        expect(requests[0].url).toContain('origin=T%C3%BCrkiye');
    });
});

// ============================================
// DIGITAL GOODS (16.03.2026)
// ============================================

describe('Digital Goods', () => {
    const digitalOrder: TrendyolOrder = {
        shipmentPackageId: 555,
        lines: [
            { lineId: 1, businessUnit: 'Digital Goods' },
            { lineId: 2, businessUnit: 'Sports Shoes' },
        ],
    };

    test('isDigitalGoodsOrder ve getDigitalGoodsLines', () => {
        expect(isDigitalGoodsOrder(digitalOrder)).toBe(true);
        expect(isDigitalGoodsOrder({ lines: [{ businessUnit: 'Sports Shoes' }] })).toBe(false);
        expect(isDigitalGoodsOrder({})).toBe(false);
        expect(getDigitalGoodsLines(digitalOrder).map(l => l.lineId)).toEqual([1]);
    });

    test('sendDigitalDelivery resmi PUT endpoint ve govdesini kullanir', async () => {
        const requests: RecordedRequest[] = [];
        const port = await createRecordingServer({
            'PUT /integration/order/sellers/100/shipment-packages/555/alternative-delivery-digital': {
                status: 200,
                body: {},
            },
        }, requests);

        const client = makeClient(port);
        const result = await client.sendDigitalDelivery(555, {
            digitalCode: 'ABC-123-DEF',
            trackingInfo: '5551112233',
        });

        expect(result.success).toBe(true);
        expect(requests[0].method).toBe('PUT');
        expect(requests[0].body).toEqual({
            isPhoneNumber: true,
            trackingInfo: '5551112233',
            params: { digitalCode: 'ABC-123-DEF' },
        });
    });

    test('digitalCode uzunluk validasyonu (6-120)', async () => {
        const client = makeClient(1);
        await expect(
            client.sendDigitalDelivery(555, { digitalCode: 'abc', trackingInfo: '5551112233' })
        ).rejects.toThrow(/6-120/);
    });

    test('digital.good.business.unit.not.valid hatasi tespit edilir', async () => {
        const port = await createRecordingServer({
            'PUT /integration/order/sellers/100/shipment-packages/555/alternative-delivery-digital': {
                status: 400,
                body: { errors: [{ key: 'digital.good.business.unit.not.valid', message: 'Not a digital goods package' }] },
            },
        }, []);

        const client = makeClient(port, { retry: false });
        const result = await client.sendDigitalDelivery(555, {
            digitalCode: 'ABC-123-DEF',
            trackingInfo: '5551112233',
        });

        expect(result.success).toBe(false);
        expect(isDigitalGoodsBusinessUnitError(result)).toBe(true);
    });
});

// ============================================
// FİNANS: transactionSubType (18.03.2026)
// ============================================

describe('getOtherFinancials transactionSubType', () => {
    test('DeductionInvoices olmadan transactionSubType hata firlatir', async () => {
        const client = makeClient(1);
        await expect(
            client.getOtherFinancials({
                transactionType: 'WireTransfer',
                transactionSubType: 'PlatformServiceFee',
                startDate: 1,
                endDate: 2,
            })
        ).rejects.toThrow(/DeductionInvoices/);
    });

    test('transactionType=DeductionInvoices ile PlatformServiceFee gonderilir', async () => {
        const requests: RecordedRequest[] = [];
        const port = await createRecordingServer({
            'GET /integration/finance/che/sellers/100/otherfinancials': {
                status: 200,
                body: { content: [], page: 0, size: 500, totalElements: 0, totalPages: 0 },
            },
        }, requests);

        const client = makeClient(port);
        const result = await client.getOtherFinancials({
            transactionType: 'DeductionInvoices',
            transactionSubType: 'PlatformServiceFee',
            startDate: 1706745600000,
            endDate: 1707004800000,
        });

        expect(result.success).toBe(true);
        expect(requests[0].url).toContain('transactionSubType=PlatformServiceFee');
        expect(requests[0].url).toContain('transactionType=DeductionInvoices');
    });

    test('transactionTypes icinde DeductionInvoices varsa kabul edilir', async () => {
        const requests: RecordedRequest[] = [];
        const port = await createRecordingServer({
            'GET /integration/finance/che/sellers/100/otherfinancials': {
                status: 200,
                body: { content: [] },
            },
        }, requests);

        const client = makeClient(port);
        const result = await client.getOtherFinancials({
            transactionTypes: ['WireTransfer', 'DeductionInvoices'],
            transactionSubType: 'PlatformServiceFee',
            startDate: 1,
            endDate: 2,
        });

        expect(result.success).toBe(true);
        expect(requests[0].url).toContain('transactionSubType=PlatformServiceFee');
    });
});

// ============================================
// VİDEO SERVİSİ (08.04.2026)
// ============================================

describe('Video servisi', () => {
    test('basarili video yukleme', async () => {
        const requests: RecordedRequest[] = [];
        const port = await createRecordingServer({
            'POST /integration/video/sellers/100/videos': {
                status: 200,
                body: { videoId: '627b8a1b-7bad-4eaf-9abb-99a9958540c2' },
            },
        }, requests);

        const client = makeClient(port);
        const result = await client.createProductVideo({
            title: 'Ürün Tanıtım Videosu',
            description: 'Yeni sezon',
            videoUrl: 'https://cdn.example.com/video.mp4',
            productContentIds: ['123456'],
            videoContentType: 'PRODUCT_PROMOTION',
        });

        expect(result.success).toBe(true);
        expect(result.data?.videoId).toBe('627b8a1b-7bad-4eaf-9abb-99a9958540c2');
        expect(requests[0].body.videoContentType).toBe('PRODUCT_PROMOTION');
    });

    test('title uzunluk validasyonu (3-50)', async () => {
        const client = makeClient(1);
        await expect(client.createProductVideo({
            title: 'ab',
            videoUrl: 'https://x.com/v.mp4',
            productContentIds: ['1'],
        })).rejects.toThrow(/3-50/);
    });

    test('gecersiz videoUrl reddedilir', async () => {
        const client = makeClient(1);
        await expect(client.createProductVideo({
            title: 'Gecerli Baslik',
            videoUrl: 'ftp://x.com/v.mp4',
            productContentIds: ['1'],
        })).rejects.toThrow(/http/);
    });

    test('100 adetten fazla productContentIds reddedilir', async () => {
        const client = makeClient(1);
        const ids = Array.from({ length: 101 }, (_, i) => String(i));
        await expect(client.createProductVideo({
            title: 'Gecerli Baslik',
            videoUrl: 'https://x.com/v.mp4',
            productContentIds: ids,
        })).rejects.toThrow(/100/);
    });

    test('video listeleme filtreleri gonderilir', async () => {
        const requests: RecordedRequest[] = [];
        const port = await createRecordingServer({
            'GET /integration/video/sellers/100/videos': {
                status: 200,
                body: {
                    meta: { page: 0, total: 1, totalPage: 1, size: 10 },
                    data: [{
                        id: 'vid-1',
                        title: 'Video',
                        status: 'SUCCESS',
                        isApproved: true,
                        productContentIds: ['123'],
                    }],
                },
            },
        }, requests);

        const client = makeClient(port);
        const result = await client.getProductVideos({ sellerIntegrationStatus: 'SUCCESS', page: 0, size: 10 });

        expect(result.success).toBe(true);
        expect(result.data?.data[0].isApproved).toBe(true);
        expect(requests[0].url).toContain('sellerIntegrationStatus=SUCCESS');
    });
});

// ============================================
// STAGE MÜŞTERİ SORUSU (26.06.2026)
// ============================================

describe('createStageQuestion', () => {
    const validRequest = {
        text: 'Bu ürünün kumaşı pamuk mu?',
        contentId: 2397814,
        userId: 4147346,
        userFullName: 'Test Kullanıcı',
        showUserName: false,
        channelId: 1,
    };

    test('production ortaminda hata firlatir (stage korumasi)', async () => {
        const client = makeClient(1, { environment: 'production' });
        await expect(client.createStageQuestion(validRequest)).rejects.toThrow(/sandbox/);
    });

    test('sandbox ortaminda soru olusturur', async () => {
        const requests: RecordedRequest[] = [];
        const port = await createRecordingServer({
            'POST /integration/qna/sellers/100/questions': {
                status: 200,
                body: { questionId: 42 },
            },
        }, requests);

        const client = makeClient(port, { environment: 'sandbox' });
        const result = await client.createStageQuestion(validRequest);

        expect(result.success).toBe(true);
        expect(result.data?.questionId).toBe(42);
        expect(requests[0].body.text).toBe(validRequest.text);
        expect(requests[0].body.contentId).toBe(2397814);
    });

    test('bos text reddedilir', async () => {
        const client = makeClient(1, { environment: 'sandbox' });
        await expect(
            client.createStageQuestion({ ...validRequest, text: '' })
        ).rejects.toThrow(/text/);
    });
});

// ============================================
// AB ÜRÜN ETİKETİ / 4P (20.04.2026)
// ============================================

describe('getCommonLabelsWithProductLabels (is4P)', () => {
    test('etiketleri productLabelType parametresi ile ceker', async () => {
        const requests: RecordedRequest[] = [];
        const port = await createRecordingServer({
            'GET /integration/sellers/100/common-labels/7260000167037306/with-product-labels': {
                status: 200,
                body: [
                    { label: '^XA...^XZ', format: 'ZPL', labelType: 'CARGO' },
                    { label: 'https://cdn.trendyol.com/label.pdf', format: 'PDF', labelType: 'PRODUCT', barcode: 'B-1' },
                    { labelType: 'PRODUCT', barcode: 'B-2', message: 'Bu ürün için AB ürün etiketi gerekmemektedir' },
                ],
            },
        }, requests);

        const client = makeClient(port);
        const result = await client.getCommonLabelsWithProductLabels('7260000167037306', 'PDF');

        expect(result.success).toBe(true);
        expect(result.data).toHaveLength(3);
        expect(result.data![0].labelType).toBe('CARGO');
        expect(result.data![2].message).toContain('gerekmemektedir');
        expect(requests[0].url).toContain('productLabelType=PDF');
    });

    test('productLabelType zorunludur', async () => {
        const client = makeClient(1);
        await expect(
            client.getCommonLabelsWithProductLabels('CTN-1', '' as any)
        ).rejects.toThrow(/productLabelType/);
    });
});

// ============================================
// TESLİMAT BİLGİSİ GÜNCELLEME (deliveryOptions normalizasyonu)
// ============================================

describe('updateDeliveryOptionV2 normalizasyonu', () => {
    test('eski deliveryOption alani resmi deliveryOptions alanina cevrilir', async () => {
        const requests: RecordedRequest[] = [];
        const port = await createRecordingServer({
            'POST /integration/product/sellers/100/products/delivery-info-bulk-update': {
                status: 200,
                body: { batchRequestId: 'b-d1' },
            },
        }, requests);

        const client = makeClient(port);
        const result = await client.updateDeliveryOptionV2({
            items: [{
                barcode: 'B1',
                deliveryOption: { deliveryDuration: 1, fastDeliveryType: 'SAME_DAY_SHIPPING' },
            }],
        });

        expect(result.success).toBe(true);
        expect(requests[0].body.items[0].deliveryOptions).toEqual({
            deliveryDuration: 1,
            fastDeliveryType: 'SAME_DAY_SHIPPING',
        });
        expect(requests[0].body.items[0].deliveryOption).toBeUndefined();
    });
});
