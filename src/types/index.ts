export type RegionId =
  | 'aosta-valley'
  | 'piedmont'
  | 'liguria'
  | 'lombardy'
  | 'trentino-south-tyrol'
  | 'veneto'
  | 'friuli-venezia-giulia'
  | 'emilia-romagna'
  | 'tuscany'
  | 'umbria'
  | 'marche'
  | 'lazio'
  | 'abruzzo'
  | 'molise'
  | 'campania'
  | 'apulia'
  | 'basilicata'
  | 'calabria'
  | 'sicily'
  | 'sardinia';

export type MacroArea = 'Nord' | 'Centro' | 'Sud e Isole';

export type DishCategory =
  | 'Primo'
  | 'Secondo'
  | 'Piatto Unico'
  | 'Antipasto / Lievitato'
  | 'Latticini'
  | 'Dolce';

export interface LocalIngredient {
  name: string;
  origin: string;
  certification?: string;
}

export interface Dish {
  id: string;
  name: string;
  category: DishCategory;
  description: string;
  season: string;
  price?: number;
  isCustom?: boolean;
  regionId?: RegionId;
  localIngredients: LocalIngredient[];
}

export interface CustomProductPayload {
  regionId: RegionId;
  name: string;
  category: DishCategory;
  description: string;
  season: string;
  price: number;
  localIngredients: LocalIngredient[];
  restaurantIds?: string[];
}

export interface StoredCustomProduct extends Dish {
  regionId: RegionId;
  price: number;
  restaurantIds: string[];
  createdAt: string;
  isCustom: true;
}

export interface LocalBeverage {
  id: string;
  name: string;
  type: 'Vino DOC/DOCG' | 'Birra Artigianale' | 'Liquore / Amaro' | 'Analcolico Locale';
  producerArea: string;
  pairingNote: string;
  price?: number;
  servingUnit?: string;
}

export interface CulturalStop {
  id: string;
  name: string;
  category: string;
  distanceLabel: string;
  visitDuration: string;
  hours: string;
  description: string;
}

export interface TransitOption {
  id: string;
  mode: 'Treno' | 'Bus';
  operator: string;
  lineCode: string;
  from: string;
  to: string;
  departures: string[];
  duration: string;
  price: number;
}

export interface CarRentalOption {
  id: string;
  agency: string;
  pickupPoint: string;
  model: string;
  category: string;
  transmission: 'Manuale' | 'Automatico';
  fuel: 'Ibrida' | 'Elettrica' | 'Benzina';
  dailyRate: number;
  seats: number;
}

export type PartnerTier = 'Osteria Aderente' | 'Eccellenza Regionale' | 'Circuito Turistico';

export interface Restaurant {
  id: string;
  name: string;
  regionId: RegionId;
  town: string;
  province: string;
  address: string;
  type: 'Osteria' | 'Trattoria' | 'Agriturismo' | 'Locanda Storica';
  partnerTier: PartnerTier;
  priceRange: '€' | '€€' | '€€€';
  copertoPrice?: number;
  waterBottlePrice?: number;
  hours: string;
  phone: string;
  dishIds: string[];
  specialtyNote: string;
  culturalTrailTitle: string;
  culturalTrailSummary: string;
  culturalStops: CulturalStop[];
  transitOptions: TransitOption[];
  carRentals: CarRentalOption[];
}

export interface RegionData {
  id: RegionId;
  italianName: string;
  capital: string;
  macroArea: MacroArea;
  color: string;
  hoverColor: string;
  labelCoords: { x: number; y: number };
  culinaryMotto: string;
  heroImage: string;
  dishes: Dish[];
  beverages: LocalBeverage[];
}

export type BookingItemType = 'transit' | 'car' | 'table';

export interface BookingItem {
  id: string;
  type: BookingItemType;
  title: string;
  subtitle: string;
  restaurantName: string;
  regionName: string;
  date: string;
  timeOrDuration: string;
  quantityLabel: string;
  unitPrice: number;
  totalPrice: number;
}

export interface ConfirmedTicket {
  bookingCode: string;
  createdAt: string;
  customerName: string;
  customerEmail: string;
  paymentMethod: string;
  totalPaid: number;
  items: BookingItem[];
}

export interface QuoteLineItem {
  id: string;
  name: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
  detail?: string;
}

export interface QuoteRequestPayload {
  restaurantId: string;
  restaurantName: string;
  regionId: RegionId;
  regionName: string;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  eventDate: string;
  eventTime: string;
  guests: number;
  copertoUnitPrice: number;
  waterBottles: number;
  waterUnitPrice: number;
  waterType: 'Naturale Locale' | 'Frizzante Locale' | 'Mista Naturale e Frizzante';
  dishItems: Array<{ id: string; name: string; unitPrice: number; quantity: number }>;
  wineItems: Array<{ id: string; name: string; servingUnit: string; unitPrice: number; quantity: number }>;
  notes?: string;
}

export interface SavedQuote {
  quoteCode: string;
  createdAt: string;
  status: 'Ricevuto dal Locale';
  restaurantId: string;
  restaurantName: string;
  regionId: RegionId;
  regionName: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  eventDate: string;
  eventTime: string;
  guests: number;
  copertoUnitPrice: number;
  copertoTotal: number;
  waterBottles: number;
  waterUnitPrice: number;
  waterType: string;
  waterTotal: number;
  dishItems: QuoteLineItem[];
  dishesTotal: number;
  wineItems: QuoteLineItem[];
  winesTotal: number;
  totalAmount: number;
  notes: string;
}
