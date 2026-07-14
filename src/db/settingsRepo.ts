import { getDb } from './client';

export async function getSetting(key: string): Promise<string | null> {
  const db = await getDb();
  const row = await db.getFirstAsync<{ value: string | null }>(`SELECT value FROM settings WHERE key = ?`, [key]);
  return row?.value ?? null;
}

export async function setSetting(key: string, value: string): Promise<void> {
  const db = await getDb();
  await db.runAsync(`INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value`, [
    key,
    value,
  ]);
}

export async function getSettingBool(key: string, fallback = false): Promise<boolean> {
  const value = await getSetting(key);
  if (value === null) return fallback;
  return value === 'true';
}

export async function setSettingBool(key: string, value: boolean): Promise<void> {
  await setSetting(key, value ? 'true' : 'false');
}

export async function deleteSetting(key: string): Promise<void> {
  const db = await getDb();
  await db.runAsync(`DELETE FROM settings WHERE key = ?`, [key]);
}
