import Database from "better-sqlite3";
import path from "path";

const DB_PATH = path.join(process.cwd(), "gym-pos.db");

const db = new Database(DB_PATH);

db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

export function initializeDatabase() {
  db.exec(`
    -- Staff / Users
    CREATE TABLE IF NOT EXISTS staff (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      pin TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'staff' CHECK(role IN ('admin','manager','staff')),
      phone TEXT,
      status TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('active','inactive')),
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    -- Members
    CREATE TABLE IF NOT EXISTS members (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      member_code TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      email TEXT,
      phone TEXT,
      address TEXT,
      photo_url TEXT,
      date_of_birth TEXT,
      gender TEXT CHECK(gender IN ('male','female','other')),
      emergency_contact TEXT,
      status TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('active','inactive','suspended')),
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    -- Membership Plans
    CREATE TABLE IF NOT EXISTS membership_plans (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT,
      duration_days INTEGER NOT NULL,
      price REAL NOT NULL,
      category TEXT DEFAULT 'regular',
      status TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('active','inactive')),
      created_at TEXT DEFAULT (datetime('now'))
    );

    -- Member Memberships (purchases)
    CREATE TABLE IF NOT EXISTS member_memberships (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      member_id INTEGER NOT NULL REFERENCES members(id),
      plan_id INTEGER NOT NULL REFERENCES membership_plans(id),
      start_date TEXT NOT NULL,
      end_date TEXT NOT NULL,
      amount_paid REAL NOT NULL,
      payment_method TEXT NOT NULL DEFAULT 'cash',
      status TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('active','expired','cancelled')),
      sold_by INTEGER REFERENCES staff(id),
      created_at TEXT DEFAULT (datetime('now'))
    );

    -- Visit Check-ins
    CREATE TABLE IF NOT EXISTS visits (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      member_id INTEGER NOT NULL REFERENCES members(id),
      check_in_time TEXT DEFAULT (datetime('now')),
      check_out_time TEXT,
      checked_in_by INTEGER REFERENCES staff(id),
      notes TEXT
    );

    -- Product Categories
    CREATE TABLE IF NOT EXISTS product_categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT,
      type TEXT NOT NULL DEFAULT 'food' CHECK(type IN ('food','beverage','supplement','merchandise')),
      status TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('active','inactive')),
      created_at TEXT DEFAULT (datetime('now'))
    );

    -- Products (Food & Beverage)
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      category_id INTEGER REFERENCES product_categories(id),
      price REAL NOT NULL,
      cost REAL DEFAULT 0,
      stock INTEGER DEFAULT 0,
      min_stock INTEGER DEFAULT 5,
      unit TEXT DEFAULT 'pcs',
      image_url TEXT,
      status TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('active','inactive')),
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    -- Sales / Transactions
    CREATE TABLE IF NOT EXISTS transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      transaction_code TEXT UNIQUE NOT NULL,
      type TEXT NOT NULL CHECK(type IN ('membership','product')),
      member_id INTEGER REFERENCES members(id),
      total_amount REAL NOT NULL,
      payment_method TEXT NOT NULL DEFAULT 'cash',
      amount_paid REAL NOT NULL DEFAULT 0,
      change_amount REAL NOT NULL DEFAULT 0,
      sold_by INTEGER REFERENCES staff(id),
      notes TEXT,
      created_at TEXT DEFAULT (datetime('now'))
    );

    -- Transaction Items
    CREATE TABLE IF NOT EXISTS transaction_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      transaction_id INTEGER NOT NULL REFERENCES transactions(id),
      product_id INTEGER REFERENCES products(id),
      plan_id INTEGER REFERENCES membership_plans(id),
      item_name TEXT NOT NULL,
      quantity INTEGER NOT NULL DEFAULT 1,
      unit_price REAL NOT NULL,
      subtotal REAL NOT NULL
    );

    -- Create indexes
    CREATE INDEX IF NOT EXISTS idx_members_code ON members(member_code);
    CREATE INDEX IF NOT EXISTS idx_members_status ON members(status);
    CREATE INDEX IF NOT EXISTS idx_visits_member ON visits(member_id);
    CREATE INDEX IF NOT EXISTS idx_visits_checkin ON visits(check_in_time);
    CREATE INDEX IF NOT EXISTS idx_transactions_code ON transactions(transaction_code);
    CREATE INDEX IF NOT EXISTS idx_transactions_date ON transactions(created_at);
    CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_id);
  `);
}

export default db;
