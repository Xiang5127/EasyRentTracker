import type { SQLiteDatabase } from 'expo-sqlite';

/**
 * Bump DATABASE_VERSION and add an `if (currentDbVersion === N)` block to migrate.
 * Runs in SQLiteProvider `onInit` before any screen renders.
 */
const DATABASE_VERSION = 1;

export async function migrateDbIfNeeded(db: SQLiteDatabase) {
  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  let currentDbVersion = row?.user_version ?? 0;

  if (currentDbVersion >= DATABASE_VERSION) return;

  if (currentDbVersion === 0) {
    await db.execAsync(`
      PRAGMA journal_mode = 'wal';

      CREATE TABLE IF NOT EXISTS rooms (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        type TEXT,
        condo_name TEXT,
        address TEXT,
        lat REAL,
        lng REAL,
        travel_distance_km REAL,
        travel_time_min REAL,
        travel_src_lat REAL,
        travel_src_lng REAL,
        travel_work_lat REAL,
        travel_work_lng REAL,
        contact_name TEXT,
        contact_phone TEXT,
        contact_fb TEXT,
        source TEXT,
        bed_size TEXT,
        aircond INTEGER NOT NULL DEFAULT 0,
        furniture TEXT,
        num_rooms INTEGER,
        num_toilets INTEGER,
        floor_level TEXT,
        has_lift INTEGER NOT NULL DEFAULT 0,
        facilities TEXT,
        rental_fee REAL,
        utility_included INTEGER NOT NULL DEFAULT 0,
        utility_notes TEXT,
        wifi INTEGER NOT NULL DEFAULT 0,
        parking_available INTEGER NOT NULL DEFAULT 0,
        parking_included INTEGER NOT NULL DEFAULT 0,
        parking_fee REAL,
        num_tenants INTEGER,
        tenants_info TEXT,
        toilet_share_people INTEGER,
        share_layout TEXT,
        score INTEGER NOT NULL DEFAULT 0,
        viewing_status TEXT NOT NULL DEFAULT 'not_contacted',
        viewing_date TEXT,
        notes TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_rooms_score ON rooms (score DESC);

      CREATE TABLE IF NOT EXISTS settings (
        key TEXT PRIMARY KEY NOT NULL,
        value TEXT
      );
    `);
    currentDbVersion = 1;
  }

  // Future migrations:
  // if (currentDbVersion === 1) { ...; currentDbVersion = 2; }

  await db.execAsync(`PRAGMA user_version = ${DATABASE_VERSION}`);
}
