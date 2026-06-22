import type { SQLiteDatabase } from 'expo-sqlite';

export interface Workplace {
  label: string;
  lat: number;
  lng: number;
}

const WORKPLACE_KEY = 'workplace';

export async function getSetting(db: SQLiteDatabase, key: string): Promise<string | null> {
  const row = await db.getFirstAsync<{ value: string | null }>(
    'SELECT value FROM settings WHERE key = ?',
    [key]
  );
  return row?.value ?? null;
}

export async function setSetting(
  db: SQLiteDatabase,
  key: string,
  value: string
): Promise<void> {
  await db.runAsync(
    `INSERT INTO settings (key, value) VALUES (?, ?)
     ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
    [key, value]
  );
}

export async function getWorkplace(db: SQLiteDatabase): Promise<Workplace | null> {
  const raw = await getSetting(db, WORKPLACE_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Workplace;
    if (typeof parsed.lat === 'number' && typeof parsed.lng === 'number') return parsed;
    return null;
  } catch {
    return null;
  }
}

export async function setWorkplace(db: SQLiteDatabase, wp: Workplace): Promise<void> {
  await setSetting(db, WORKPLACE_KEY, JSON.stringify(wp));
}
