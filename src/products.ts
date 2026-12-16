import type {
    ApprovedProductFiltersV2,
    CreateProductV2Item,
    DeliveryOptionV2,
    InventoryAndPriceFilters,
    PriceAndInventoryItem,
    UnapprovedProductFiltersV2,
    UpdateApprovedContentV2Item,
    UpdateApprovedVariantV2Item,
    UpdateUnapprovedProductV2Item,
} from './types';
import { buildQueryString } from './utils';

/**
 * Türkiye Pazaryeri → Ürün V2 → Menşei Değerleri Listesi.
 * Trendyol'a özel kodları da içerir. AutoFT lookup ayrı bir servistir.
 */
export const PRODUCT_ORIGINS = Object.freeze({
    AD: 'Andorra', AE: 'Birleşik Arap Emirlikleri', AF: 'Afganistan', AG: 'Antigua Ve Barbuda',
    AI: 'Anguilla', AL: 'Arnavutluk', AM: 'Ermenistan', AO: 'Angola',
    AQ: 'Antarktika', AR: 'Arjantin', AS: 'Amerikan Samoası', AT: 'Avusturya',
    AU: 'Avustralya', AW: 'Aruba', AZ: 'Azerbaycan', BA: 'Bosna Hersek',
    BB: 'Barbados', BD: 'Bangladeş', BE: 'Belçika', BF: 'Burkina Faso',
    BG: 'Bulgaristan', BH: 'Bahreyn', BI: 'Burundi', BJ: 'Benin',
    BM: 'Bermuda', BN: 'Brunei', BO: 'Bolivya', BR: 'Brezilya',
    BS: 'Bahama Adaları', BT: 'Bhutan', BV: 'Bouvet Adası', BW: 'Botswana',
    BY: 'Beyaz Rusya', BZ: 'Belize', CA: 'Kanada', CC: 'Cocos (Keeling) Adaları',
    CD: 'Kongo Demokratik Cumhuriyeti', CF: 'Orta Afrika Cumhuriyeti', CG: 'Kongo', CH: 'İsviçre',
    CI: 'Fildişi Kıyısı', CK: 'Cook Adası', CL: 'Şili', CM: 'Kamerun',
    CN: 'Çin', CO: 'Kolombiya', CR: 'Kosta Rika', CU: 'Küba',
    CV: 'Cape Verde', CX: 'Christmas Adası', CY: 'Güney Kıbrıs', CZ: 'Çekya',
    DE: 'Almanya', DJ: 'Cibuti', DK: 'Danimarka', DM: 'Dominika',
    DO: 'Dominik Cumhuriyeti', DZ: 'Cezayir', EC: 'Ekvador', EE: 'Estonya',
    EG: 'Mısır', ER: 'Eritre', ES: 'İspanya', ET: 'Etiyopya',
    FI: 'Finlandiya', FJ: 'Fiji', FK: 'Falkland Adaları', FM: 'Mikronezya Federal Devletleri',
    FO: 'Faroe Adaları', FR: 'Fransa', GA: 'Gabon', GB: 'İngiltere',
    GD: 'Grenada', GE: 'Gürcistan', GH: 'Gana', GI: 'Gibraltar',
    GL: 'Grönland', GM: 'Gambiya', GN: 'Gine', GQ: 'Ekvator Ginesi',
    GR: 'Yunanistan', GS: 'Güney Georgia ve Güney Sandwich Adaları', GT: 'Guatemala', GU: 'Guam',
    GW: 'Gine-Bissau', GY: 'Guyana', HK: 'Hong Kong', HM: 'Heard Adası ve McDonald Adaları',
    HN: 'Honduras', HR: 'Hırvatistan', HT: 'Haiti', HU: 'Macaristan',
    ID: 'Endonezya', IE: 'İrlanda', IL: 'İsrail', IN: 'Hindistan',
    IO: 'Britanya Hint Okyanusu Bölgesi', IQ: 'Irak', IR: 'İran', IS: 'İzlanda',
    IT: 'İtalya', JM: 'Jamaika', JO: 'Ürdün', JP: 'Japonya',
    KE: 'Kenya', KG: 'Kırgızistan', KH: 'Kamboçya', KI: 'Kiribati',
    KK: 'Kuzey Kıbrıs Tc', KM: 'Komorlar', KN: 'Santa Kitts Ve Nevis', KP: 'Kuzey Kore',
    KR: 'Güney Kore', KW: 'Kuveyt', KY: 'Cayman Adaları', KZ: 'Kazakistan',
    LA: 'Laos', LB: 'Lübnan', LC: 'Santa Lucia', LI: 'Liechtenstein',
    LK: 'Sri Lanka', LR: 'Liberya', LS: 'Lesotho', LT: 'Litvanya',
    LU: 'Lüksemburg', LV: 'Letonya', LY: 'Libya', MA: 'Fas',
    MD: 'Moldova Cumhuriyeti', ME: 'Karadağ', MG: 'Madagaskar', MH: 'Marshall Adaları',
    MK: 'Kuzey Makedonya', ML: 'Mali', MM: 'Mıanmar', MN: 'Moğolistan',
    MO: 'Makao', MP: 'Kuzey Marina Adaları', MR: 'Moritanya', MS: 'Montserrat',
    MT: 'Malta', MU: 'Mauritius', MV: 'Maldiv Adaları', MW: 'Malavi',
    MX: 'Meksika', MY: 'Malezya', MZ: 'Mozambik', NA: 'Namibia',
    NC: 'Yeni Kaledonya', NE: 'Nijer', NF: 'Norfolk Adası', NG: 'Nijerya',
    NI: 'Nikaragua', NL: 'Hollanda', NO: 'Norveç', NP: 'Nepal',
    NR: 'Nauru', NU: 'Niue', NZ: 'Yeni Zelanda', OM: 'Umman',
    PA: 'Panama', PE: 'Peru', PF: 'Fransız Polinezyası', PG: 'Papua-Yeni Gine',
    PH: 'Filipinler', PK: 'Pakistan', PL: 'Polonya', PM: 'Saint Pierre and Miquelon',
    PN: 'Pitcairn Adaları', PS: 'Filistin', PT: 'Portekiz', PW: 'Palau Adaları',
    PY: 'Paraguay', QA: 'Katar', RO: 'Romanya', RS: 'Sırbistan',
    RU: 'Rusya Federasyonu', RW: 'Ruanda', SA: 'Suudi Arabistan', SB: 'Solomon Adalary',
    SC: 'Seyşeller', SD: 'Sudan', SE: 'İsveç', SG: 'Singapur',
    SH: 'Saint Helena', SI: 'Slovenya', SK: 'Slovakya', SL: 'Sierra Leone',
    SM: 'San Marino', SN: 'Senegal', SO: 'Somali', SR: 'Surinam',
    SS: 'Güney Sudan', ST: 'Sao Tome', SV: 'El Salvador', SY: 'Suriye',
    SZ: 'Svaziland', TD: 'Çad', TF: 'Fransız Güney Toprakları', TG: 'Togo',
    TH: 'Tayland', TJ: 'Tacikistan', TK: 'Tokelau', TL: 'Doğu Timor',
    TM: 'Türkmenistan', TN: 'Tunus', TO: 'Tonga', TR: 'Türkiye',
    TT: 'Trinidad Ve Tobago', TV: 'Tuvalu', TW: 'Tayvan', TZ: 'Tanzanya',
    UA: 'Ukrayna', UG: 'Uganda', UM: 'Amerikan Küçük Dış Adaları', US: 'Amerika Birleşik Devletleri',
    UY: 'Uruguay', UZ: 'Özbekistan', VA: 'Vatikan', VC: 'Santa Vincent Ve Grenadines',
    VE: 'Venezuela', VG: 'İngiliz Virgin Adaları', VI: 'Amerikan Virgin Adaları', VN: 'Vietnam',
    VU: 'Vanuatu', WF: 'Wallis ve Futuna Adaları', WS: 'Batı Samoa', XC: 'Ceuta',
    XK: 'Kosova', XL: 'Melilla', YE: 'Yemen', YT: 'Mayotte',
    ZA: 'Güney Afrika', ZM: 'Zambiya', ZW: 'Zimbabve',
} as const);

type OriginCode = keyof typeof PRODUCT_ORIGINS;
const countryNames = new Map<string, OriginCode>();
for (const key of Object.keys(PRODUCT_ORIGINS) as OriginCode[]) {
    countryNames.set(PRODUCT_ORIGINS[key].toLocaleLowerCase('tr-TR'), key);
}
countryNames.set('abd', 'US');

/** İki harfli kodları doğrular, eski istemci örneklerindeki ülke adlarını dönüştürür. */
export function normalizeProductOrigin(value: string): OriginCode {
    const input = typeof value === 'string' ? value.trim() : '';
    const code = input.toUpperCase();
    if (Object.prototype.hasOwnProperty.call(PRODUCT_ORIGINS, code)) return code as OriginCode;
    const byName = countryNames.get(input.toLocaleLowerCase('tr-TR'));
    if (byName) return byName;
    throw new Error('origin geçerli bir Trendyol menşei kodu olmalıdır (ör. TR, CN).');
}

/** Romanya, List of Categories Requiring SGR Definition. */
export const SGR_CATEGORY_IDS: readonly number[] = Object.freeze([
    1415, 1417, 1419, 1420, 1421, 1422, 1439, 2401, 2404, 2405, 2728, 2891, 2892,
    2893, 2894, 2900, 3541, 4089, 4091, 5067, 5068, 5069, 5643, 5644, 5645, 5646,
    5647, 5648, 5649, 5650, 5651, 5652, 5653, 5654, 5655, 5656, 5657, 5658,
]);

/** Bir satış paketindeki birim sayısı üzerinden RON cinsinden depozito. */
export function calculateSgrPrice(unitsPerPack: number): number {
    if (!Number.isSafeInteger(unitsPerPack) || unitsPerPack < 1) {
        throw new Error('unitsPerPack pozitif bir tam sayı olmalıdır.');
    }
    return unitsPerPack * 0.5;
}

export function validateProductBatch(items: readonly unknown[]): void {
    if (!Array.isArray(items) || !items.length || items.length > 1000) {
        throw new Error('items dizisi 1–1000 kayıt içermelidir.');
    }
}

export function normalizeDeliveryOption({ deliveryDuration, fastDeliveryType }: DeliveryOptionV2): DeliveryOptionV2 {
    if (!Number.isInteger(deliveryDuration) || deliveryDuration < 0) {
        throw new Error('deliveryDuration negatif olmayan bir tam sayı olmalıdır.');
    }
    // 17.08.2026 geçişinde yalnız eski 1 + SAME_DAY_SHIPPING birleşimi 0 oldu.
    return { deliveryDuration: deliveryDuration === 1 && fastDeliveryType === 'SAME_DAY_SHIPPING' ? 0 : deliveryDuration };
}

export function validateBarcode(barcode: string): void {
    if (typeof barcode !== 'string' || !barcode.trim() || barcode === '.' || barcode === '..' || !/^[\p{L}\p{N} ._-]{1,40}$/u.test(barcode)) {
        throw new Error('barcode 1–40 karakter içermeli ve geçerli olmalıdır.');
    }
}

export function validatePriceAndInventory(item: PriceAndInventoryItem): void {
    const { barcode, quantity, salePrice, listPrice } = item;
    validateBarcode(barcode);
    if (quantity === undefined && salePrice === undefined && listPrice === undefined) {
        throw new Error('quantity, salePrice veya listPrice alanlarından en az biri gereklidir.');
    }
    if (quantity !== undefined && (!Number.isInteger(quantity) || quantity < 0 || quantity > 20000)) {
        throw new Error('quantity 0–20000 arasında bir tam sayı olmalıdır.');
    }
    for (const price of [salePrice, listPrice]) {
        if (price !== undefined && (!Number.isFinite(price) || price < 0)) {
            throw new Error('salePrice ve listPrice negatif olmayan birer sayı olmalıdır.');
        }
    }
    if (salePrice !== undefined && listPrice !== undefined && listPrice < salePrice) {
        throw new Error('listPrice salePrice değerinden düşük olamaz.');
    }
}

export function validateProductContent(item: UpdateApprovedContentV2Item | UpdateUnapprovedProductV2Item): void {
    if ('contentId' in item && (!Number.isSafeInteger(item.contentId) || item.contentId < 1)) {
        throw new Error('contentId geçersiz.');
    }
    if ((item.title?.length ?? 0) > 100 || (item.description?.length ?? 0) > 30000) {
        throw new Error('title en fazla 100, description en fazla 30000 karakter olabilir.');
    }
    if (item.images && (item.images.length > 8 || item.images.some(image => !/^https:\/\/[^/\s]+/i.test(image.url)))) {
        throw new Error('images en fazla 8 HTTPS görseli içerebilir.');
    }
}

type ProductItem = CreateProductV2Item | UpdateUnapprovedProductV2Item | UpdateApprovedVariantV2Item;

export function prepareProductItem<T extends ProductItem>(
    item: T, storeFrontCode: string = 'TR', operation: 'create' | 'unapproved' | 'variant',
): T {
    const market = (storeFrontCode || 'TR').toUpperCase();
    const result = { ...item };
    validateBarcode(item.barcode);
    if (market === 'TR' || item.origin !== undefined) result.origin = normalizeProductOrigin(item.origin);
    if ((item.lotNumber?.length ?? 0) > 100 || (item.stockCode?.length ?? 0) > 100) {
        throw new Error('lotNumber ve stockCode en fazla 100 karakter olabilir.');
    }
    if (item.cargoProviders && !['TR', 'AE', 'SA'].includes(market)) {
        throw new Error('cargoProviders yalnız TR, SA ve AE mağazalarında desteklenir.');
    }
    if (item.cargoProviders && (!Array.isArray(item.cargoProviders) ||
        item.cargoProviders.some(code => typeof code !== 'string' || !code.trim()))) {
        throw new Error('cargoProviders kargo firması kodlarından oluşmalıdır.');
    }
    if ('channels' in item && item.channels !== undefined) {
        const { channels } = item;
        if (operation !== 'variant' || !Array.isArray(channels) || !channels.length ||
            channels.some(channel => channel !== 'CORE' && channel !== 'LUXE') ||
            new Set(channels).size !== channels.length || (market !== 'TR' && channels.includes('LUXE'))) {
            throw new Error('channels onaylı varyantlarda CORE ve/veya LUXE içermelidir. LUXE yalnız TR için geçerlidir.');
        }
    }
    if (item.sgrPrice !== undefined && (market !== 'RO' || !Number.isSafeInteger(item.sgrPrice * 2) || item.sgrPrice <= 0)) {
        throw new Error('sgrPrice yalnız RO için 0,50 RON katı olmalıdır.');
    }
    if (operation === 'create') {
        const product = item as CreateProductV2Item;
        if (market === 'RO' && SGR_CATEGORY_IDS.includes(product.categoryId) && product.sgrPrice === undefined) {
            throw new Error('Bu Romanya kategorisi için sgrPrice zorunludur.');
        }
        if (!product.title?.trim() || !product.description?.trim() || !product.productMainId?.trim() ||
            product.productMainId.length > 40 || !product.brandId || !product.categoryId ||
            !Array.isArray(product.images) || !product.images.length || !Array.isArray(product.attributes) ||
            product.salePrice === undefined || product.listPrice === undefined || product.quantity === undefined ||
            !Number.isInteger(product.vatRate)) {
            throw new Error('createProductV2 için gerekli ürün alanları eksik veya geçersiz.');
        }
        validatePriceAndInventory(product);
    }
    if (operation !== 'variant') validateProductContent(item);
    if ('deliveryOption' in result && result.deliveryOption) {
        result.deliveryOption = normalizeDeliveryOption(result.deliveryOption);
    }
    return result;
}

export function buildProductFilterQuery(
    filters: ApprovedProductFiltersV2 | UnapprovedProductFiltersV2 | InventoryAndPriceFilters,
    maxSize: number,
): string {
    const { barcodes, page, size } = filters;
    if (barcodes !== undefined && (!Array.isArray(barcodes) || barcodes.length < 1 || barcodes.length > 50)) {
        throw new Error('barcodes 1–50 barkod içermelidir.');
    }
    barcodes?.forEach(validateBarcode);
    if ((size !== undefined && (!Number.isInteger(size) || size < 1)) ||
        (page !== undefined && (!Number.isInteger(page) || page < 0))) {
        throw new Error('page ve size geçersiz.');
    }
    const cappedSize = size === undefined ? undefined : Math.min(size, maxSize);
    if (page !== undefined && cappedSize !== undefined && page * cappedSize > 10000) {
        throw new Error('page × size en fazla 10000 olabilir. Sonraki sayfalar için nextPageToken kullanın.');
    }
    return buildQueryString({
        ...filters,
        barcodes: barcodes?.join(','),
        brandIds: 'brandIds' in filters ? filters.brandIds?.join(',') : undefined,
        size: cappedSize,
        origin: 'origin' in filters && filters.origin !== undefined ? normalizeProductOrigin(filters.origin) : undefined,
    });
}
