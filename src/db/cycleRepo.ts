import { getDb, newId, nowIso } from './client';
import { CycleLog } from './types';

export interface CreateCycleLogInput {
  startDate: string;
  endDate?: string | null;
  flowNotes?: string | null;
}

export async function createCycleLog(input: CreateCycleLogInput): Promise<CycleLog> {
  const db = await getDb();
  const log: CycleLog = {
    id: newId(),
    start_date: input.startDate,
    end_date: input.endDate ?? null,
    flow_notes: input.flowNotes ?? null,
    created_at: nowIso(),
  };
  await db.runAsync(
    `INSERT INTO cycle_logs (id, start_date, end_date, flow_notes, created_at) VALUES (?, ?, ?, ?, ?)`,
    [log.id, log.start_date, log.end_date, log.flow_notes, log.created_at]
  );
  return log;
}

export async function updateCycleLog(
  id: string,
  updates: Partial<Pick<CycleLog, 'start_date' | 'end_date' | 'flow_notes'>>
): Promise<void> {
  const db = await getDb();
  const fields = Object.keys(updates);
  if (fields.length === 0) return;
  const setClause = fields.map((f) => `${f} = ?`).join(', ');
  const values = fields.map((f) => (updates as Record<string, unknown>)[f]) as (string | number | null)[];
  await db.runAsync(`UPDATE cycle_logs SET ${setClause} WHERE id = ?`, [...values, id]);
}

export async function deleteCycleLog(id: string): Promise<void> {
  const db = await getDb();
  await db.runAsync(`DELETE FROM cycle_logs WHERE id = ?`, [id]);
}

export async function getAllCycleLogs(): Promise<CycleLog[]> {
  const db = await getDb();
  return db.getAllAsync<CycleLog>(`SELECT * FROM cycle_logs ORDER BY start_date DESC`);
}

export async function getCurrentCycleLog(): Promise<CycleLog | null> {
  const db = await getDb();
  const row = await db.getFirstAsync<CycleLog>(
    `SELECT * FROM cycle_logs WHERE end_date IS NULL ORDER BY start_date DESC LIMIT 1`
  );
  return row ?? null;
}

export interface CyclePrediction {
  averageLengthDays: number | null;
  variabilityDays: number | null;
  nextStartEarliest: string | null;
  nextStartLatest: string | null;
  confidence: 'low' | 'medium' | 'none';
}

// Soft, clearly-estimated prediction based on the last several cycle start dates.
// Perimenopause cycles are often irregular, so this widens the window with fewer data points.
export function predictNextCycle(logs: CycleLog[]): CyclePrediction {
  const starts = logs
    .map((l) => l.start_date)
    .sort()
    .reverse();

  if (starts.length < 2) {
    return {
      averageLengthDays: null,
      variabilityDays: null,
      nextStartEarliest: null,
      nextStartLatest: null,
      confidence: 'none',
    };
  }

  const recentStarts = starts.slice(0, 6).map((d) => new Date(d).getTime());
  const lengths: number[] = [];
  for (let i = 0; i < recentStarts.length - 1; i++) {
    const diffDays = Math.round((recentStarts[i] - recentStarts[i + 1]) / 86400000);
    if (diffDays > 0 && diffDays < 90) lengths.push(diffDays);
  }

  if (lengths.length === 0) {
    return {
      averageLengthDays: null,
      variabilityDays: null,
      nextStartEarliest: null,
      nextStartLatest: null,
      confidence: 'none',
    };
  }

  const avg = lengths.reduce((a, b) => a + b, 0) / lengths.length;
  const variance = lengths.reduce((sum, l) => sum + Math.pow(l - avg, 2), 0) / lengths.length;
  const stdDev = Math.sqrt(variance);
  // Widen the window using variability so the estimate reflects real uncertainty.
  const window = Math.max(3, Math.round(stdDev)) + 2;

  const lastStart = new Date(recentStarts[0]);
  const earliest = new Date(lastStart);
  earliest.setDate(earliest.getDate() + Math.round(avg) - window);
  const latest = new Date(lastStart);
  latest.setDate(latest.getDate() + Math.round(avg) + window);

  return {
    averageLengthDays: Math.round(avg),
    variabilityDays: Math.round(stdDev),
    nextStartEarliest: earliest.toISOString().slice(0, 10),
    nextStartLatest: latest.toISOString().slice(0, 10),
    confidence: lengths.length >= 4 ? 'medium' : 'low',
  };
}
