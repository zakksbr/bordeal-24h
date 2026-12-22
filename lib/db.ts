import "server-only";
import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import path from "node:path";
import { seed } from "./seed";

// Base SQLite stockée dans un simple fichier (data/bordeal.db par défaut).
// Elle est créée et remplie avec des annonces d'exemple au premier lancement.
const DB_PATH =
  process.env.DATABASE_PATH ?? path.join(/*turbopackIgnore: true*/ process.cwd(), "data", "bordeal.db");

const SCHEMA = `
CREATE TABLE IF NOT EXISTS users (
  id            TEXT PRIMARY KEY,
  email         TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  prenom        TEXT NOT NULL DEFAULT '',
  nom           TEXT NOT NULL DEFAULT '',
  telephone     TEXT NOT NULL DEFAULT '',
  created_at    TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS sessions (
  token      TEXT PRIMARY KEY,
  user_id    TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS annonces (
  id          TEXT PRIMARY KEY,
  user_id     TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  titre       TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  prix        REAL NOT NULL DEFAULT 0,
  location    TEXT NOT NULL DEFAULT '',
  categorie   TEXT,
  images      TEXT NOT NULL DEFAULT '[]', -- tableau JSON d'URL
  is_hidden   INTEGER NOT NULL DEFAULT 0,
  created_at  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS favoris (
  user_id    TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  annonce_id TEXT NOT NULL REFERENCES annonces(id) ON DELETE CASCADE,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  PRIMARY KEY (user_id, annonce_id)
);

CREATE TABLE IF NOT EXISTS messages (
  id          TEXT PRIMARY KEY,
  sender_id   TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  receiver_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  annonce_id  TEXT REFERENCES annonces(id) ON DELETE SET NULL,
  content     TEXT NOT NULL,
  created_at  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_annonces_created ON annonces(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_messages_users ON messages(sender_id, receiver_id);
`;

function open(): DatabaseSync {
  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
  const db = new DatabaseSync(DB_PATH);
  db.exec("PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;");
  db.exec(SCHEMA);

  const { n } = db.prepare("SELECT COUNT(*) AS n FROM users").get() as {
    n: number;
  };
  if (n === 0) seed(db);

  return db;
}

// On garde une seule connexion, même quand Next recharge les modules en dev.
const globalForDb = globalThis as unknown as { bordealDb?: DatabaseSync };

export function getDb(): DatabaseSync {
  if (!globalForDb.bordealDb) globalForDb.bordealDb = open();
  return globalForDb.bordealDb;
}
