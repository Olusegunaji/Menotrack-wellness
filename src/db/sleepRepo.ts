import { getDb, newId, nowIso } from './client';
import { SleepLog } from './types';

export interface UpsertSleepLogInput {
  date: string; // yyyy-MM-dd
  hoursSlept?: number | null;
  quality?: 1 | 2 | 3 | 4 | 5 | null;
  nightSweatWakeups?: number;
  notes?: string | null;
}

export async function upsertSleepLog(input: UpsertSleepLogInput): Promise<SleepLog> {
  const db = await getDb();
  const existing = await db.getFirstAsync<SleepLog>(`SELECT * FROM sleep_logs WHERE date = ?`, [input.date]);

  if (existing) {
    const updated: SleepLog = {
      ...existing,
      hours_slept: input.hoursSlept ?? existing.hours_slept,
      quality: input.quality ?? existing.quality,
      night_sweat_wakeups: input.nightSweatWakeups ?? existing.night_sweat_wakeups,
      notes: input.notes ?? existing.notes,
    };
    await db.runAsync(
      `UPDATE sleep_logs SET hours_slept = ?, quality = ?, night_sweat_wakeups = ?, notes = ? WHERE id = ?`,
      [updated.hours_slept, updated.quality, updated.night_sweat_wakeups, updated.notes, updated.id]
    );
    return updated;
  }

  const log: SleepLog = {
    id: newId(),
    date: input.date,
    hours_slept: input.hoursSlept ?? null,
    quality: input.quality ?? null,
    night_sweat_wakeups: input.nightSweatWakeups ?? 0,
    notes: input.notes ?? null,
    created_at: nowIso(),
  };
  await db.runAsync(
    `INSERT INTO sleep_logs (id, date, hours_slept, quality, night_sweat_wakeups, notes, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [log.id, log.date, log.hours_slept, log.quality, log.night_sweat_wakeups, log.notes, log.created_at]
  );
  return log;
}

export async function getSleepLogsBetween(startDate: string, endDate: string): Promise<SleepLog[]> {
  const db = await getDb();
  return db.getAllAsync<SleepLog>(`SELECT * FROM sleep_logs WHERE date BETWEEN ? AND ? ORDER BY date DESC`, [
    startDate,
    endDate,
  ]);
}

export async function getAllSleepLogs(): Promise<SleepLog[]> {
  const db = await getDb();
  return db.getAllAsync<SleepLog>(`SELECT * FROM sleep_logs ORDER BY date DESC`);
}

export async function deleteSleepLog(id: string): Promise<void> {
  const db = await getDb();
  await db.runAsync(`DELETE FROM sleep_logs WHERE id = ?`, [id]);
}
