export type CategorySlug =
  | "edibles"
  | "drinks"
  | "botanical-hemp"
  | "accessories";

export type StockStatus = "in" | "low" | "out";

export type PotencyTier =
  | "zero-thc"
  | "low-dose"
  | "standard"
  | "high-potency"
  | "non-consumable";

export type EffectTag =
  | "Relax"
  | "Mellow"
  | "Active"
  | "Social"
  | "Sleep"
  | "Everyday"
  | "Craft";

export type LoyaltyTier = "Bronze" | "Silver" | "Gold";

export type OrderStatus =
  | "placed"
  | "preparing"
  | "ready"
  | "picked_up"
  | "cancelled";

export interface ProductVariant {
  id: string;
  label: string;
  sku: string;
  priceCents: number;
  stockQty: number;
  stockStatus: StockStatus;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  brand: string;
  category: CategorySlug;
  image: string;
  shortTagline: string;
  description: string;
  potencySummary: string;
  potencyTier: PotencyTier;
  effects: EffectTag[];
  ingredients: string;
  servingNotes?: string;
  coaBatchId?: string;
  featured: boolean;
  newDrop: boolean;
  active: boolean;
  variants: ProductVariant[];
  updatedAt: string;
}

export interface PanelResults {
  pesticides: "PASS" | "PENDING";
  heavyMetals: "PASS" | "PENDING";
  microbials: "PASS" | "PENDING";
  residualSolvents: "PASS" | "PENDING";
  mycotoxins: "PASS" | "PENDING";
}

export interface LabReportCOA {
  batchId: string;
  productIds: string[];
  productNames: string[];
  category: CategorySlug;
  labName: string;
  accreditation: string;
  testDate: string;
  delta9ThcPct: number;
  thcaPct: number;
  totalThcPct: number;
  cbdPct: number;
  mgPerServing?: number;
  servingsPerContainer?: number;
  panelResults: PanelResults;
  notes: string;
}

export interface Announcement {
  id: string;
  badge: string;
  title: string;
  body: string;
  ctaLabel: string;
  ctaHref: string;
  categorySlug?: CategorySlug;
  active: boolean;
  publishedAt: string;
}

export interface CustomerAccount {
  id: string;
  name: string;
  email: string;
  phone: string;
  passwordHash: string;
  passwordSalt: string;
  points: number;
  tier: LoyaltyTier;
  referralCode: string;
  birthdayMonth?: number;
  marketingOptIn: boolean;
  createdAt: string;
}

export interface CustomerPublic {
  id: string;
  name: string;
  email: string;
  phone: string;
  points: number;
  tier: LoyaltyTier;
  referralCode: string;
  birthdayMonth?: number;
  marketingOptIn: boolean;
  createdAt: string;
}

export interface OrderLineItem {
  productId: string;
  productSlug: string;
  productName: string;
  variantId: string;
  variantLabel: string;
  unitPriceCents: number;
  quantity: number;
  lineTotalCents: number;
  image: string;
}

export interface PickupOrder {
  orderCode: string;
  customerId?: string;
  guestName: string;
  guestPhone: string;
  guestEmail?: string;
  items: OrderLineItem[];
  subtotalCents: number;
  estimatedTaxCents: number;
  estimatedTotalCents: number;
  pickupWindow: string;
  driveMinutes?: number;
  giftRecipient?: string;
  notes?: string;
  referralCode?: string;
  status: OrderStatus;
  pointsAwarded: number;
  createdAt: string;
  updatedAt: string;
}

export interface StockAlertSubscription {
  id: string;
  alertType: "restock" | "new-drop";
  contact: string;
  channel: "email" | "sms";
  productId?: string;
  productName?: string;
  variantLabel?: string;
  ageConfirmed: boolean;
  createdAt: string;
}

export interface StoreDatabase {
  version: number;
  products: Product[];
  coas: LabReportCOA[];
  announcements: Announcement[];
  customers: CustomerAccount[];
  orders: PickupOrder[];
  alerts: StockAlertSubscription[];
}

export interface CartItem {
  productId: string;
  productSlug: string;
  productName: string;
  brand: string;
  category: CategorySlug;
  variantId: string;
  variantLabel: string;
  unitPriceCents: number;
  quantity: number;
  image: string;
  maxQty: number;
}
