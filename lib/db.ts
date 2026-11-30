import "server-only";
import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";
import { randomBytes, randomUUID, scryptSync } from "node:crypto";

declare global {
  // eslint-disable-next-line no-var
  var __techOrbitDb: Database.Database | undefined;
}

function openDatabase() {
  const file = path.resolve(/*turbopackIgnore: true*/ process.env.DATABASE_PATH || "./data/techorbit.db");
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const db = new Database(file);
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL, role TEXT NOT NULL DEFAULT 'learner',
      status TEXT NOT NULL DEFAULT 'active', created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS notes (
      id TEXT PRIMARY KEY, slug TEXT NOT NULL UNIQUE, title TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '', subject TEXT NOT NULL DEFAULT '',
      topic TEXT NOT NULL DEFAULT '', language TEXT NOT NULL DEFAULT 'English',
      author TEXT NOT NULL DEFAULT 'TechOrbit', page_count INTEGER,
      price_cents INTEGER NOT NULL DEFAULT 0, access_type TEXT NOT NULL DEFAULT 'free',
      status TEXT NOT NULL DEFAULT 'draft', cover_color TEXT NOT NULL DEFAULT 'violet',
      file_key TEXT NOT NULL, file_size INTEGER NOT NULL, mime_type TEXT NOT NULL DEFAULT 'application/pdf',
      version INTEGER NOT NULL DEFAULT 1, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS entitlements (
      id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id),
      note_id TEXT NOT NULL REFERENCES notes(id), source TEXT NOT NULL DEFAULT 'admin',
      reason TEXT NOT NULL, granted_by TEXT NOT NULL REFERENCES users(id),
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, UNIQUE(user_id, note_id)
    );
    CREATE TABLE IF NOT EXISTS note_versions (
      id TEXT PRIMARY KEY, note_id TEXT NOT NULL REFERENCES notes(id),
      version INTEGER NOT NULL, file_key TEXT NOT NULL, file_size INTEGER NOT NULL,
      uploaded_by TEXT NOT NULL REFERENCES users(id),
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, UNIQUE(note_id, version)
    );
    CREATE TABLE IF NOT EXISTS analytics_events (
      id TEXT PRIMARY KEY, event_type TEXT NOT NULL, note_id TEXT REFERENCES notes(id),
      user_id TEXT REFERENCES users(id), session_id TEXT, page_number INTEGER,
      referrer TEXT, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS courses (
      slug TEXT PRIMARY KEY, title TEXT NOT NULL, category TEXT NOT NULL,
      level TEXT NOT NULL, description TEXT NOT NULL, price_cents INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'published', created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS course_modules (
      id TEXT PRIMARY KEY, course_slug TEXT NOT NULL REFERENCES courses(slug) ON DELETE CASCADE,
      title TEXT NOT NULL, description TEXT NOT NULL DEFAULT '', position INTEGER NOT NULL,
      UNIQUE(course_slug, position)
    );
    CREATE TABLE IF NOT EXISTS lessons (
      id TEXT PRIMARY KEY, module_id TEXT NOT NULL REFERENCES course_modules(id) ON DELETE CASCADE,
      title TEXT NOT NULL, position INTEGER NOT NULL, is_preview INTEGER NOT NULL DEFAULT 0,
      UNIQUE(module_id, position)
    );
    CREATE TABLE IF NOT EXISTS course_entitlements (
      id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id),
      course_slug TEXT NOT NULL REFERENCES courses(slug), source TEXT NOT NULL,
      reason TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(user_id, course_slug)
    );
    CREATE TABLE IF NOT EXISTS learning_progress (
      id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id),
      lesson_id TEXT NOT NULL REFERENCES lessons(id), completed_at TEXT,
      UNIQUE(user_id, lesson_id)
    );
    CREATE TABLE IF NOT EXISTS course_analytics_events (
      id TEXT PRIMARY KEY, event_type TEXT NOT NULL CHECK (event_type IN (
        'course_view', 'lesson_start', 'lesson_complete', 'add_to_cart',
        'checkout_start', 'purchase_success', 'membership_change'
      )),
      user_id TEXT REFERENCES users(id), course_slug TEXT REFERENCES courses(slug),
      lesson_id TEXT REFERENCES lessons(id), session_id TEXT,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS plans (
      id TEXT PRIMARY KEY, name TEXT NOT NULL, plan_type TEXT NOT NULL,
      price_cents INTEGER NOT NULL DEFAULT 0, billing_period TEXT NOT NULL DEFAULT 'once',
      is_active INTEGER NOT NULL DEFAULT 1
    );
    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id),
      status TEXT NOT NULL DEFAULT 'pending', subtotal_cents INTEGER NOT NULL,
      discount_cents INTEGER NOT NULL DEFAULT 0, tax_cents INTEGER NOT NULL DEFAULT 0,
      total_cents INTEGER NOT NULL, currency TEXT NOT NULL DEFAULT 'INR',
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS order_items (
      id TEXT PRIMARY KEY, order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      item_type TEXT NOT NULL, item_id TEXT NOT NULL, title_snapshot TEXT NOT NULL,
      unit_price_cents INTEGER NOT NULL, quantity INTEGER NOT NULL DEFAULT 1
    );
    CREATE TABLE IF NOT EXISTS payments (
      id TEXT PRIMARY KEY, order_id TEXT NOT NULL REFERENCES orders(id),
      provider TEXT NOT NULL, provider_reference TEXT, status TEXT NOT NULL DEFAULT 'pending',
      amount_cents INTEGER NOT NULL, idempotency_key TEXT NOT NULL UNIQUE,
      verified_at TEXT, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS coupons (
      code TEXT PRIMARY KEY, discount_type TEXT NOT NULL, discount_value INTEGER NOT NULL,
      starts_at TEXT, ends_at TEXT, max_redemptions INTEGER, redemption_count INTEGER NOT NULL DEFAULT 0,
      minimum_cart_cents INTEGER NOT NULL DEFAULT 0, is_active INTEGER NOT NULL DEFAULT 1
    );
    CREATE TABLE IF NOT EXISTS audit_log (
      id TEXT PRIMARY KEY, admin_id TEXT NOT NULL REFERENCES users(id),
      action TEXT NOT NULL, target_id TEXT, detail TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    CREATE INDEX IF NOT EXISTS idx_notes_status_created ON notes(status, created_at);
    CREATE INDEX IF NOT EXISTS idx_events_created_type ON analytics_events(created_at, event_type);
    CREATE INDEX IF NOT EXISTS idx_progress_user ON learning_progress(user_id, completed_at);
    CREATE INDEX IF NOT EXISTS idx_course_events_created_type ON course_analytics_events(created_at, event_type);
    CREATE INDEX IF NOT EXISTS idx_orders_user_created ON orders(user_id, created_at);
  `);

  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (adminEmail && adminPassword && !db.prepare("SELECT id FROM users WHERE email = ?").get(adminEmail)) {
    const salt = randomBytes(16).toString("hex");
    const passwordHash = `${salt}:${scryptSync(adminPassword, salt, 64).toString("hex")}`;
    db.prepare("INSERT INTO users (id, name, email, password_hash, role) VALUES (?, ?, ?, ?, 'admin')")
      .run(randomUUID(), "TechOrbit Admin", adminEmail, passwordHash);
  }
  return db;
}

export function getDb() {
  if (!globalThis.__techOrbitDb) globalThis.__techOrbitDb = openDatabase();
  return globalThis.__techOrbitDb;
}
