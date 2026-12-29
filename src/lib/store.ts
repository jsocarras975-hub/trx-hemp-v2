import fs from "fs/promises";
import path from "path";
import crypto from "crypto";
import type {
  Announcement,
  CategorySlug,
  CustomerAccount,
  LabReportCOA,
  OrderLineItem,
  OrderStatus,
  PickupOrder,
  Product,
  StockAlertSubscription,
  StockStatus,
  StoreDatabase,
} from "./types";
import { createSeedDatabase } from "./seed-data";
import { computeTier, STORE_CONFIG } from "./site-config";
import { hashPassword, verifyPassword } from "./auth";

let resolvedPath: string | null = null;
let writeQueue: Promise<unknown> = Promise.resolve();

async function getStorePath(): Promise<string> {
  if (resolvedPath) return resolvedPath;
  const projectDataDir = path.join(process.cwd(), "data");
  const candidate = path.join(projectDataDir, "trx-store.json");
  try {
    await fs.mkdir(projectDataDir, { recursive: true });
    const testFile = path.join(projectDataDir, ".write-check");
    await fs.writeFile(testFile, "ok", "utf8");
    await fs.unlink(testFile);
    resolvedPath = candidate;
    return candidate;
  } catch {
    resolvedPath = path.join("/tmp", "trx-store.json");
    return resolvedPath;
  }
}

async function readDb(): Promise<StoreDatabase> {
  const filePath = await getStorePath();
  try {
    const raw = await fs.readFile(filePath, "utf8");
    return JSON.parse(raw) as StoreDatabase;
  } catch {
    const seeded = createSeedDatabase();
    await writeDb(seeded);
    return seeded;
  }
}

async function writeDb(db: StoreDatabase): Promise<void> {
  const filePath = await getStorePath();
  const dir = path.dirname(filePath);
  await fs.mkdir(dir, { recursive: true });
  const tmpPath = `${filePath}.${crypto.randomBytes(4).toString("hex")}.tmp`;
  await fs.writeFile(tmpPath, JSON.stringify(db, null, 2), "utf8");
  await fs.rename(tmpPath, filePath);
}

function withWriteLock<T>(fn: (db: StoreDatabase) => Promise<T> | T): Promise<T> {
  const next = writeQueue.then(async () => {
    const db = await readDb();
    const result = await fn(db);
    await writeDb(db);
    return result;
  });
  writeQueue = next.catch(() => undefined);
  return next;
}

export function deriveStockStatus(qty: number): StockStatus {
  if (qty <= 0) return "out";
  if (qty <= 4) return "low";
  return "in";
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 72);
}

// ─── PRODUCTS & MENU ─────────────────────────────────────────────────
export async function listProducts(includeInactive = false): Promise<Product[]> {
  const db = await readDb();
  return includeInactive ? db.products : db.products.filter((p) => p.active);
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const db = await readDb();
  return db.products.find((p) => p.slug === slug && p.active) ?? null;
}

export async function getProductById(id: string): Promise<Product | null> {
  const db = await readDb();
  return db.products.find((p) => p.id === id) ?? null;
}

export async function createProduct(
  input: Omit<Product, "id" | "slug" | "updatedAt"> & { slug?: string }
): Promise<Product> {
  return withWriteLock((db) => {
    const id = `prod_${crypto.randomBytes(4).toString("hex")}`;
    const baseSlug = slugify(input.slug || input.name);
    let slug = baseSlug || id;
    let suffix = 2;
    while (db.products.some((p) => p.slug === slug)) {
      slug = `${baseSlug}-${suffix++}`;
    }
    const product: Product = {
      ...input,
      id,
      slug,
      variants: input.variants.map((v, i) => ({
        ...v,
        id: v.id || `var_${crypto.randomBytes(4).toString("hex")}_${i}`,
        stockStatus: deriveStockStatus(v.stockQty),
      })),
      updatedAt: new Date().toISOString(),
    };
    db.products.unshift(product);
    return product;
  });
}

export async function updateProduct(
  id: string,
  patch: Partial<Omit<Product, "id">>
): Promise<Product | null> {
  return withWriteLock((db) => {
    const idx = db.products.findIndex((p) => p.id === id);
    if (idx === -1) return null;
    const current = db.products[idx];
    const nextVariants = patch.variants
      ? patch.variants.map((v) => ({
          ...v,
          stockStatus: v.stockStatus ?? deriveStockStatus(v.stockQty),
        }))
      : current.variants;
    const updated: Product = {
      ...current,
      ...patch,
      id: current.id,
      variants: nextVariants,
      updatedAt: new Date().toISOString(),
    };
    db.products[idx] = updated;
    return updated;
  });
}

export async function deleteProduct(id: string): Promise<boolean> {
  return withWriteLock((db) => {
    const before = db.products.length;
    db.products = db.products.filter((p) => p.id !== id);
    return db.products.length < before;
  });
}

// ─── LAB REPORTS (COAs) ──────────────────────────────────────────────
export async function listCOAs(): Promise<LabReportCOA[]> {
  const db = await readDb();
  return [...db.coas].sort((a, b) => b.testDate.localeCompare(a.testDate));
}

export async function getCOAByBatch(batchId: string): Promise<LabReportCOA | null> {
  const db = await readDb();
  return (
    db.coas.find(
      (c) => c.batchId.toLowerCase() === batchId.trim().toLowerCase()
    ) ?? null
  );
}

export async function upsertCOA(coa: LabReportCOA): Promise<LabReportCOA> {
  return withWriteLock((db) => {
    const totalThcPct = Number(
      (coa.delta9ThcPct + 0.877 * coa.thcaPct).toFixed(4)
    );
    const normalized: LabReportCOA = {
      ...coa,
      totalThcPct,
    };
    const idx = db.coas.findIndex(
      (c) => c.batchId.toLowerCase() === coa.batchId.toLowerCase()
    );
    if (idx === -1) {
      db.coas.unshift(normalized);
    } else {
      db.coas[idx] = normalized;
    }
    // Keep linked products pointed at this COA batch
    for (const p of db.products) {
      if (normalized.productIds.includes(p.id)) {
        p.coaBatchId = normalized.batchId;
      }
    }
    return normalized;
  });
}

// ─── ANNOUNCEMENTS (WITH SMART STOCK GUARD) ──────────────────────────
export async function listAnnouncements(onlyActive = true): Promise<Announcement[]> {
  const db = await readDb();
  const list = onlyActive
    ? db.announcements.filter((a) => a.active)
    : db.announcements;
  return [...list].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}

export async function getActiveBannerAnnouncement(): Promise<Announcement | null> {
  const db = await readDb();
  const active = db.announcements
    .filter((a) => a.active)
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));

  for (const ann of active) {
    if (ann.categorySlug) {
      const hasStock = db.products.some(
        (p) =>
          p.active &&
          p.category === ann.categorySlug &&
          p.variants.some((v) => v.stockQty > 0)
      );
      if (!hasStock) continue; // Prevent advertising out-of-stock categories
    }
    return ann;
  }
  return null;
}

export async function upsertAnnouncement(
  ann: Omit<Announcement, "id"> & { id?: string }
): Promise<Announcement> {
  return withWriteLock((db) => {
    const id = ann.id || `ann_${crypto.randomBytes(4).toString("hex")}`;
    const saved: Announcement = { ...ann, id };
    const idx = db.announcements.findIndex((a) => a.id === id);
    if (idx === -1) db.announcements.unshift(saved);
    else db.announcements[idx] = saved;
    return saved;
  });
}

export async function deleteAnnouncement(id: string): Promise<boolean> {
  return withWriteLock((db) => {
    const before = db.announcements.length;
    db.announcements = db.announcements.filter((a) => a.id !== id);
    return db.announcements.length < before;
  });
}

// ─── CUSTOMERS & LOYALTY ─────────────────────────────────────────────
export async function listCustomers(): Promise<CustomerAccount[]> {
  const db = await readDb();
  return [...db.customers].sort((a, b) => b.points - a.points);
}

export async function getCustomerById(id: string): Promise<CustomerAccount | null> {
  const db = await readDb();
  return db.customers.find((c) => c.id === id) ?? null;
}

export async function registerCustomer(input: {
  name: string;
  email: string;
  phone: string;
  password: string;
  birthdayMonth?: number;
  marketingOptIn?: boolean;
}): Promise<{ customer?: CustomerAccount; error?: string }> {
  return withWriteLock((db) => {
    const email = input.email.trim().toLowerCase();
    if (db.customers.some((c) => c.email === email)) {
      return { error: "An account with this email already exists." };
    }
    const { hash, salt } = hashPassword(input.password);
    const codeSuffix = crypto.randomBytes(2).toString("hex").toUpperCase();
    const first = input.name.trim().split(/\s+/)[0].replace(/[^a-zA-Z]/g, "").slice(0, 5).toUpperCase() || "TRX";
    const customer: CustomerAccount = {
      id: `cust_${crypto.randomBytes(5).toString("hex")}`,
      name: input.name.trim(),
      email,
      phone: input.phone.trim(),
      passwordHash: hash,
      passwordSalt: salt,
      points: 25, // Welcome bonus
      tier: "Bronze",
      referralCode: `TRX-${first}${codeSuffix}`,
      birthdayMonth: input.birthdayMonth,
      marketingOptIn: Boolean(input.marketingOptIn),
      createdAt: new Date().toISOString(),
    };
    db.customers.push(customer);
    return { customer };
  });
}

export async function authenticateCustomer(
  email: string,
  password: string
): Promise<CustomerAccount | null> {
  const db = await readDb();
  const normalized = email.trim().toLowerCase();
  const customer = db.customers.find((c) => c.email === normalized);
  if (!customer) return null;
  if (!verifyPassword(password, customer.passwordHash, customer.passwordSalt)) {
    return null;
  }
  return customer;
}

export async function updateCustomerProfile(
  id: string,
  patch: { marketingOptIn?: boolean; phone?: string; birthdayMonth?: number }
): Promise<CustomerAccount | null> {
  return withWriteLock((db) => {
    const c = db.customers.find((x) => x.id === id);
    if (!c) return null;
    if (typeof patch.marketingOptIn === "boolean") {
      c.marketingOptIn = patch.marketingOptIn;
    }
    if (typeof patch.phone === "string" && patch.phone.trim()) {
      c.phone = patch.phone.trim();
    }
    if (patch.birthdayMonth && patch.birthdayMonth >= 1 && patch.birthdayMonth <= 12) {
      c.birthdayMonth = patch.birthdayMonth;
    }
    return c;
  });
}

export async function adjustCustomerPoints(
  id: string,
  delta: number
): Promise<CustomerAccount | null> {
  return withWriteLock((db) => {
    const c = db.customers.find((x) => x.id === id);
    if (!c) return null;
    c.points = Math.max(0, c.points + Math.round(delta));
    c.tier = computeTier(c.points);
    return c;
  });
}

// ─── PICKUP ORDERS ───────────────────────────────────────────────────
export async function listOrders(status?: OrderStatus): Promise<PickupOrder[]> {
  const db = await readDb();
  const filtered = status ? db.orders.filter((o) => o.status === status) : db.orders;
  return [...filtered].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function listOrdersByCustomer(customerId: string): Promise<PickupOrder[]> {
  const db = await readDb();
  return db.orders
    .filter((o) => o.customerId === customerId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function getOrderByCode(orderCode: string): Promise<PickupOrder | null> {
  const db = await readDb();
  const normalized = orderCode.trim().toUpperCase();
  return db.orders.find((o) => o.orderCode.toUpperCase() === normalized) ?? null;
}

export async function createOrder(input: {
  customerId?: string;
  guestName: string;
  guestPhone: string;
  guestEmail?: string;
  items: Array<{ productId: string; variantId: string; quantity: number }>;
  pickupWindow: string;
  driveMinutes?: number;
  giftRecipient?: string;
  notes?: string;
  referralCode?: string;
}): Promise<{ order?: PickupOrder; error?: string }> {
  return withWriteLock((db) => {
    if (!input.items.length) {
      return { error: "Your pickup bag is empty." };
    }

    const lineItems: OrderLineItem[] = [];
    let subtotalCents = 0;

    for (const reqItem of input.items) {
      const product = db.products.find((p) => p.id === reqItem.productId && p.active);
      if (!product) return { error: "One of the items in your bag is no longer available." };
      const variant = product.variants.find((v) => v.id === reqItem.variantId);
      if (!variant) return { error: `Selected option for ${product.name} was not found.` };
      if (variant.stockQty < reqItem.quantity) {
        return {
          error: `Only ${variant.stockQty} left of ${product.name} (${variant.label}).`,
        };
      }
      const lineTotalCents = variant.priceCents * reqItem.quantity;
      subtotalCents += lineTotalCents;
      lineItems.push({
        productId: product.id,
        productSlug: product.slug,
        productName: product.name,
        variantId: variant.id,
        variantLabel: variant.label,
        unitPriceCents: variant.priceCents,
        quantity: reqItem.quantity,
        lineTotalCents,
        image: product.image,
      });
    }

    // Reserve stock atomically inside the write lock
    for (const item of lineItems) {
      const product = db.products.find((p) => p.id === item.productId)!;
      const variant = product.variants.find((v) => v.id === item.variantId)!;
      variant.stockQty = Math.max(0, variant.stockQty - item.quantity);
      variant.stockStatus = deriveStockStatus(variant.stockQty);
      product.updatedAt = new Date().toISOString();
    }

    const estimatedTaxCents = Math.round(subtotalCents * STORE_CONFIG.taxRate);
    const estimatedTotalCents = subtotalCents + estimatedTaxCents;

    let orderCode = `TRX-${Math.floor(5100 + Math.random() * 4800)}`;
    while (db.orders.some((o) => o.orderCode === orderCode)) {
      orderCode = `TRX-${Math.floor(1000 + Math.random() * 8999)}`;
    }

    const now = new Date().toISOString();
    const order: PickupOrder = {
      orderCode,
      customerId: input.customerId,
      guestName: input.guestName.trim(),
      guestPhone: input.guestPhone.trim(),
      guestEmail: input.guestEmail?.trim().toLowerCase() || undefined,
      items: lineItems,
      subtotalCents,
      estimatedTaxCents,
      estimatedTotalCents,
      pickupWindow: input.pickupWindow,
      driveMinutes: input.driveMinutes,
      giftRecipient: input.giftRecipient?.trim() || undefined,
      notes: input.notes?.trim() || undefined,
      referralCode: input.referralCode?.trim().toUpperCase() || undefined,
      status: "placed",
      pointsAwarded: 0,
      createdAt: now,
      updatedAt: now,
    };

    db.orders.unshift(order);
    return { order };
  });
}

export async function updateOrderStatus(
  orderCode: string,
  nextStatus: OrderStatus
): Promise<PickupOrder | null> {
  return withWriteLock((db) => {
    const normalized = orderCode.trim().toUpperCase();
    const order = db.orders.find((o) => o.orderCode.toUpperCase() === normalized);
    if (!order) return null;

    const prevStatus = order.status;
    order.status = nextStatus;
    order.updatedAt = new Date().toISOString();

    // Idempotent loyalty point award when picked up
    if (nextStatus === "picked_up" && order.pointsAwarded === 0 && order.customerId) {
      const cust = db.customers.find((c) => c.id === order.customerId);
      if (cust) {
        const earned = Math.max(1, Math.floor(order.subtotalCents / 100));
        cust.points += earned;
        cust.tier = computeTier(cust.points);
        order.pointsAwarded = earned;
      }
    }

    // Restore reserved stock if cancelling an active unpaid order
    if (nextStatus === "cancelled" && prevStatus !== "cancelled" && prevStatus !== "picked_up") {
      for (const item of order.items) {
        const product = db.products.find((p) => p.id === item.productId);
        const variant = product?.variants.find((v) => v.id === item.variantId);
        if (variant && product) {
          variant.stockQty += item.quantity;
          variant.stockStatus = deriveStockStatus(variant.stockQty);
          product.updatedAt = new Date().toISOString();
        }
      }
    }

    return order;
  });
}

// ─── STOCK & DROP ALERTS ─────────────────────────────────────────────
export async function listStockAlerts(): Promise<StockAlertSubscription[]> {
  const db = await readDb();
  return [...db.alerts].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function addStockAlert(input: {
  alertType: "restock" | "new-drop";
  contact: string;
  channel: "email" | "sms";
  productId?: string;
  productName?: string;
  variantLabel?: string;
  ageConfirmed: boolean;
}): Promise<StockAlertSubscription> {
  return withWriteLock((db) => {
    const existing = db.alerts.find(
      (a) =>
        a.contact.toLowerCase() === input.contact.trim().toLowerCase() &&
        a.alertType === input.alertType &&
        a.productId === input.productId &&
        a.variantLabel === input.variantLabel
    );
    if (existing) return existing;

    const alert: StockAlertSubscription = {
      id: `alert_${crypto.randomBytes(4).toString("hex")}`,
      alertType: input.alertType,
      contact: input.contact.trim(),
      channel: input.channel,
      productId: input.productId,
      productName: input.productName,
      variantLabel: input.variantLabel,
      ageConfirmed: input.ageConfirmed,
      createdAt: new Date().toISOString(),
    };
    db.alerts.unshift(alert);
    return alert;
  });
}

// ─── DASHBOARD KPIs ──────────────────────────────────────────────────
export async function getDashboardStats() {
  const db = await readDb();
  const activeOrders = db.orders.filter(
    (o) => o.status === "placed" || o.status === "preparing" || o.status === "ready"
  );
  const readyOrders = db.orders.filter((o) => o.status === "ready");
  const allVariants = db.products.filter((p) => p.active).flatMap((p) => p.variants);
  const inStockVariants = allVariants.filter((v) => v.stockQty > 0);
  const lowStockVariants = allVariants.filter((v) => v.stockQty > 0 && v.stockQty <= 4);
  const outStockVariants = allVariants.filter((v) => v.stockQty <= 0);

  const categories: CategorySlug[] = [
    "edibles",
    "drinks",
    "botanical-hemp",
    "accessories",
  ];
  const zeroStockCategories = categories.filter(
    (cat) =>
      !db.products.some(
        (p) => p.active && p.category === cat && p.variants.some((v) => v.stockQty > 0)
      )
  );

  return {
    activeOrdersCount: activeOrders.length,
    readyOrdersCount: readyOrders.length,
    totalProducts: db.products.filter((p) => p.active).length,
    totalVariants: allVariants.length,
    inStockVariants: inStockVariants.length,
    lowStockCount: lowStockVariants.length,
    outOfStockCount: outStockVariants.length,
    zeroStockCategories,
    totalCustomers: db.customers.length,
    totalAlerts: db.alerts.length,
    totalCoas: db.coas.length,
    lowStockItems: db.products
      .filter((p) => p.active)
      .flatMap((p) =>
        p.variants
          .filter((v) => v.stockQty <= 4)
          .map((v) => ({
            productId: p.id,
            productName: p.name,
            variantLabel: v.label,
            stockQty: v.stockQty,
            stockStatus: v.stockStatus,
          }))
      ),
    recentOrders: [...db.orders]
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, 6),
  };
}
