import { getDb, newId, nowIso } from './client';
import { SymptomLog } from './types';
import { SymptomKey } from '@/constants/symptoms';

export interface CreateSymptomLogInput {
  symptomKey: SymptomKey;
  severity: 1 | 2 | 3 | 4 | 5;
  loggedAt?: string;
  notes?: string | null;
}

export async function createSymptomLog(input: CreateSymptomLogInput): Promise<SymptomLog> {
  const db = await getDb();
  const log: SymptomLog = {
    id: newId(),
    symptom_key: input.symptomKey,
    severity: input.severity,
    logged_at: input.loggedAt ?? nowIso(),
    notes: input.notes ?? null,
    created_at: nowIso(),
  };
  await db.runAsync(
    `INSERT INTO symptom_logs (id, symptom_key, severity, logged_at, notes, created_at) VALUES (?, ?, ?, ?, ?, ?)`,
    [log.id, log.symptom_key, log.severity, log.logged_at, log.notes, log.created_at]
  );
  return log;
}

export async function updateSymptomLog(
  id: string,
  updates: Partial<Pick<SymptomLog, 'severity' | 'logged_at' | 'notes' | 'symptom_key'>>
): Promise<void> {
  const db = await getDb();
  const fields = Object.keys(updates);
  if (fields.length === 0) return;
  const setClause = fields.map((f) => `${f} = ?`).join(', ');
  const values = fields.map((f) => (updates as Record<string, unknown>)[f]) as (string | number | null)[];
  await db.runAsync(`UPDATE symptom_logs SET ${setClause} WHERE id = ?`, [...values, id]);
}

export async function deleteSymptomLog(id: string): Promise<void> {
  const db = await getDb();
  await db.runAsync(`DELETE FROM symptom_logs WHERE id = ?`, [id]);
}

export async function getSymptomLogsBetween(startIso: string, endIso: string): Promise<SymptomLog[]> {
  const db = await getDb();
  return db.getAllAsync<SymptomLog>(
    `SELECT * FROM symptom_logs WHERE logged_at BETWEEN ? AND ? ORDER BY logged_at DESC`,
    [startIso, endIso]
  );
}

export async function getRecentSymptomLogs(limit = 20): Promise<SymptomLog[]> {
  const db = await getDb();
  return db.getAllAsync<SymptomLog>(`SELECT * FROM symptom_logs ORDER BY logged_at DESC LIMIT ?`, [limit]);
}

export async function getTodaysSymptomLogs(): Promise<SymptomLog[]> {
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);
  const endOfDay = new Date();
  endOfDay.setHours(23, 59, 59, 999);
  return getSymptomLogsBetween(startOfDay.toISOString(), endOfDay.toISOString());
}

export async function getAllSymptomLogs(): Promise<SymptomLog[]> {
  const db = await getDb();
  return db.getAllAsync<SymptomLog>(`SELECT * FROM symptom_logs ORDER BY logged_at DESC`);
}
