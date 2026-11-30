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
    CREATE TABLE IF NOT EXISTS audit_log (
      id TEXT PRIMARY KEY, admin_id TEXT NOT NULL REFERENCES users(id),
      action TEXT NOT NULL, target_id TEXT, detail TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    CREATE INDEX IF NOT EXISTS idx_notes_status_created ON notes(status, created_at);
    CREATE INDEX IF NOT EXISTS idx_events_created_type ON analytics_events(created_at, event_type);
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
