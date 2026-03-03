import type {
  Product,
  ProductSearchFilters,
  ProductSearchOptions,
  ProductSearchResult,
  Store,
  StoreAvailability,
  StoredVivinoRating,
  SyncLog,
} from '../types/index.js';

// Simple mock products for testing
const MOCK_PRODUCTS: Product[] = [
  {
    id: '004246',
    name: 'Château Margaux 2015',
    producer: 'Château Margaux',
    ean: '3277280004246',
    price: 899.00,
    pricePerLiter: 1198.67,
    bottleSize: '0.75 l',
    packagingType: 'lasipullo',
    closureType: 'korkki',
    type: 'punaviinit',
    subtype: 'Mehukas & Täyteläinen',
    specialGroup: null,
    beerType: null,
    sortCode: 1,
    country: 'Ranska',
    region: 'Bordeaux',
    vintage: 2015,
    grapes: 'Cabernet Sauvignon, Merlot',
    labelNotes: null,
    description: 'Hienostunut punaviini, jolla on pitkä jälkimaku',
    notes: null,
    tasteProfile: 'Mustaherukka, kirsikka, tammi',
    usageTips: 'Juha nautitaan punaisen lihan kanssa',
    servingSuggestion: '16-18°C',
    foodPairings: ['naudanliha', 'metsäeläimet'],
    certificates: null,
    ingredients: null,
    smokiness: null,
    smokinessLabel: null,
    alcoholPercentage: 13.5,
    acids: null,
    sugar: null,
    energy: null,
    originalGravity: null,
    colorEBC: null,
    bitternessEBU: null,
    assortment: 'tilausvalikoima',
    isNew: false,
    updatedAt: { toDate: () => new Date() } as never,
    createdAt: { toDate: () => new Date() } as never,
  },
  {
    id: '006782',
    name: 'Opus One 2018',
    producer: 'Opus One',
    ean: '085000006782',
    price: 595.00,
    pricePerLiter: 793.33,
    bottleSize: '0.75 l',
    packagingType: 'lasipullo',
    closureType: 'korkki',
    type: 'punaviinit',
    subtype: 'Täyteläinen & Voimakas',
    specialGroup: null,
    beerType: null,
    sortCode: 1,
    country: 'USA',
    region: 'Napa Valley',
    vintage: 2018,
    grapes: 'Cabernet Sauvignon, Merlot, Cabernet Franc, Malbec, Petit Verdot',
    labelNotes: null,
    description: 'Viiniköynnös, hedelmäinen, tammi',
    notes: null,
    tasteProfile: 'Tumma hedelmä, viiniköynnös, suklaa',
    usageTips: 'Erinomainen nautittavaksi grillatun lihan kanssa',
    servingSuggestion: '16-18°C',
    foodPairings: ['naudanliha', 'lammas'],
    certificates: null,
    ingredients: null,
    smokiness: null,
    smokinessLabel: null,
    alcoholPercentage: 14.5,
    acids: null,
    sugar: null,
    energy: null,
    originalGravity: null,
    colorEBC: null,
    bitternessEBU: null,
    assortment: 'tilausvalikoima',
    isNew: false,
    updatedAt: { toDate: () => new Date() } as never,
    createdAt: { toDate: () => new Date() } as never,
  },
];

/**
 * Mock Firestore service using in-memory test data
 */
export class MockFirestoreService {
  private products: Product[] = MOCK_PRODUCTS;
  private stores: Store[] = [
    {
      id: '001',
      name: 'Helsinki Kamppi',
      city: 'Helsinki',
      address: 'Urho Kekkosen katu 1',
      postalCode: '00100',
      coordinates: { lat: 60.1689, lng: 24.9384 },
      storeLink: '/myymalat-palvelut/001/',
      phone: '020-123456',
      email: 'kamppi@alko.fi',
      openingHoursToday: '09:00-20:00',
      openingHoursTomorrow: '09:00-18:00',
      updatedAt: { toDate: () => new Date() } as never,
    },
    {
      id: '002',
      name: 'Tampere Keskusta',
      city: 'Tampere',
      address: 'Hämeenkatu 12',
      postalCode: '33100',
      coordinates: { lat: 61.4991, lng: 23.7871 },
      storeLink: '/myymalat-palvelut/002/',
      phone: '020-234567',
      email: 'tampere@alko.fi',
      openingHoursToday: '09:00-20:00',
      openingHoursTomorrow: '09:00-18:00',
      updatedAt: { toDate: () => new Date() } as never,
    },
  ];

  async getProduct(_productId: string): Promise<Product | null> {
    return this.products[0];
  }

  async getProductCount(): Promise<number> {
    return this.products.length;
  }

  async searchProducts(filters: ProductSearchFilters, options: ProductSearchOptions): Promise<ProductSearchResult> {
    let filtered = [...this.products];

    if (filters.query) {
      const query = filters.query.toLowerCase();
      filtered = filtered.filter(p =>
        p.name.toLowerCase().includes(query) ||
        p.producer.toLowerCase().includes(query) ||
        (p.description && p.description.toLowerCase().includes(query))
      );
    }

    if (filters.type) {
      filtered = filtered.filter(p => p.type === filters.type);
    }

    if (filters.country) {
      filtered = filtered.filter(p => p.country.toLowerCase().includes(filters.country!.toLowerCase()));
    }

    if (filters.minPrice !== undefined) {
      filtered = filtered.filter(p => p.price >= filters.minPrice!);
    }

    if (filters.maxPrice !== undefined) {
      filtered = filtered.filter(p => p.price <= filters.maxPrice!);
    }

    const total = filtered.length;
    const offset = options.offset || 0;
    const limit = options.limit || 20;
    const paginated = filtered.slice(offset, offset + limit);

    return {
      products: paginated,
      total,
      limit,
      offset,
      hasMore: offset + limit < total,
    };
  }

  async listStores(filters?: { city?: string }): Promise<Store[]> {
    if (filters?.city) {
      return this.stores.filter(s => s.city.toLowerCase().includes(filters.city!.toLowerCase()));
    }
    return this.stores;
  }

  async getStoreHours(_storeId: string): Promise<Store | null> {
    return this.stores[0];
  }

  async getAvailability(productId: string, _city?: string): Promise<StoreAvailability[]> {
    return [{
      id: `${productId}_001`,
      productId: productId,
      storeId: '001',
      storeName: 'Helsinki Kamppi',
      storeLink: '/myymalat-palvelut/001/',
      quantity: 10,
      status: 'in_stock',
      lastUpdated: '03.03.',
      checkedAt: { toDate: () => new Date() } as never,
    }];
  }

  async getRecommendations(_options: any): Promise<Product[]> {
    return this.products.slice(0, 5);
  }

  async getVivinoRating(name: string): Promise<StoredVivinoRating | null> {
    return {
      cacheKey: name.toLowerCase(),
      wineName: name,
      winery: 'Test Winery',
      averageRating: 4.5,
      ratingsCount: 500,
      vivinoUrl: `https://www.vivino.com/search/wines?q=${encodeURIComponent(name)}`,
      fetchedAt: { toDate: () => new Date() } as never,
    };
  }

  async getSyncStatus(): Promise<SyncLog> {
    return {
      id: 'sync-1',
      type: 'product_sync',
      status: 'completed',
      productsProcessed: 10,
      productsAdded: 10,
      productsUpdated: 0,
      errors: [],
      startedAt: { toDate: () => new Date() } as never,
      completedAt: { toDate: () => new Date() } as never,
      sourceUrl: 'https://test.url',
    };
  }
}

let mockInstance: MockFirestoreService | null = null;

export function getMockFirestoreService(): MockFirestoreService {
  if (!mockInstance) {
    mockInstance = new MockFirestoreService();
  }
  return mockInstance;
}