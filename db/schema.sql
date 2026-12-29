-- TRX Hemp Co. v2 — Production PostgreSQL Schema
-- Optional upgrade path for Neon / Vercel Postgres / Supabase.
-- Matches entities in src/lib/types.ts and src/lib/store.ts.

CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  brand TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('edibles', 'drinks', 'botanical-hemp', 'accessories')),
  image TEXT NOT NULL,
  short_tagline TEXT NOT NULL,
  description TEXT NOT NULL,
  potency_summary TEXT NOT NULL,
  potency_tier TEXT NOT NULL CHECK (potency_tier IN ('zero-thc', 'low-dose', 'standard', 'high-potency', 'non-consumable')),
  effects JSONB NOT NULL DEFAULT '[]'::jsonb,
  ingredients TEXT NOT NULL DEFAULT '',
  coa_batch_id TEXT,
  featured BOOLEAN NOT NULL DEFAULT FALSE,
  new_drop BOOLEAN NOT NULL DEFAULT FALSE,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS product_variants (
  id TEXT PRIMARY KEY,
  product_id TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  label TEXT NOT NULL,
  sku TEXT UNIQUE NOT NULL,
  price_cents INTEGER NOT NULL CHECK (price_cents >= 0),
  stock_qty INTEGER NOT NULL DEFAULT 0 CHECK (stock_qty >= 0),
  stock_status TEXT NOT NULL CHECK (stock_status IN ('in', 'low', 'out')),
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS lab_reports (
  batch_id TEXT PRIMARY KEY,
  product_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
  product_names JSONB NOT NULL DEFAULT '[]'::jsonb,
  category TEXT NOT NULL,
  lab_name TEXT NOT NULL,
  accreditation TEXT NOT NULL,
  test_date DATE NOT NULL,
  delta9_thc_pct NUMERIC(6, 4) NOT NULL,
  thca_pct NUMERIC(6, 4) NOT NULL,
  total_thc_pct NUMERIC(6, 4) NOT NULL,
  cbd_pct NUMERIC(6, 4) NOT NULL,
  mg_per_serving NUMERIC(8, 2),
  servings_per_container INTEGER,
  panel_results JSONB NOT NULL,
  notes TEXT NOT NULL DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS customers (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  phone TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  password_salt TEXT NOT NULL,
  points INTEGER NOT NULL DEFAULT 0 CHECK (points >= 0),
  tier TEXT NOT NULL CHECK (tier IN ('Bronze', 'Silver', 'Gold')),
  referral_code TEXT UNIQUE NOT NULL,
  birthday_month INTEGER CHECK (birthday_month BETWEEN 1 AND 12),
  marketing_opt_in BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS pickup_orders (
  order_code TEXT PRIMARY KEY,
  customer_id TEXT REFERENCES customers(id) ON DELETE SET NULL,
  guest_name TEXT NOT NULL,
  guest_phone TEXT NOT NULL,
  guest_email TEXT,
  items JSONB NOT NULL,
  subtotal_cents INTEGER NOT NULL,
  estimated_tax_cents INTEGER NOT NULL,
  estimated_total_cents INTEGER NOT NULL,
  pickup_window TEXT NOT NULL,
  drive_minutes INTEGER,
  gift_recipient TEXT,
  notes TEXT,
  referral_code TEXT,
  status TEXT NOT NULL CHECK (status IN ('placed', 'preparing', 'ready', 'picked_up', 'cancelled')),
  points_awarded INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id TEXT PRIMARY KEY,
  badge TEXT NOT NULL,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  cta_label TEXT NOT NULL,
  cta_href TEXT NOT NULL,
  category_slug TEXT,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  published_at DATE NOT NULL DEFAULT CURRENT_DATE
);

CREATE TABLE IF NOT EXISTS stock_alerts (
  id TEXT PRIMARY KEY,
  alert_type TEXT NOT NULL CHECK (alert_type IN ('restock', 'new-drop')),
  contact TEXT NOT NULL,
  channel TEXT NOT NULL CHECK (channel IN ('email', 'sms')),
  product_id TEXT REFERENCES products(id) ON DELETE SET NULL,
  product_name TEXT,
  variant_label TEXT,
  age_confirmed BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_products_category ON products(category) WHERE active = TRUE;
CREATE INDEX IF NOT EXISTS idx_variants_product ON product_variants(product_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON pickup_orders(status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_customer ON pickup_orders(customer_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_alerts_created ON stock_alerts(created_at DESC);
