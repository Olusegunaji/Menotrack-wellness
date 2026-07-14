import { CycleLog, MedicationLog, SymptomLog } from '@/db/types';
import { getSymptom, SymptomKey } from '@/constants/symptoms';
import { daysBetween, toDateOnly } from './date';

export interface SymptomCount {
  key: SymptomKey;
  count: number;
}

export function getSymptomFrequencyCounts(logs: SymptomLog[]): SymptomCount[] {
  const counts = new Map<SymptomKey, number>();
  for (const log of logs) {
    counts.set(log.symptom_key, (counts.get(log.symptom_key) ?? 0) + 1);
  }
  return [...counts.entries()].map(([key, count]) => ({ key, count })).sort((a, b) => b.count - a.count);
}

export interface SymptomAverageSeverity {
  key: SymptomKey;
  avgSeverity: number;
  count: number;
}

export function getAverageSeverityBySymptom(logs: SymptomLog[]): SymptomAverageSeverity[] {
  const bySymptom = new Map<SymptomKey, number[]>();
  for (const log of logs) {
    const list = bySymptom.get(log.symptom_key) ?? [];
    list.push(log.severity);
    bySymptom.set(log.symptom_key, list);
  }
  return [...bySymptom.entries()]
    .map(([key, severities]) => ({
      key,
      avgSeverity: severities.reduce((a, b) => a + b, 0) / severities.length,
      count: severities.length,
    }))
    .sort((a, b) => b.avgSeverity - a.avgSeverity);
}

export interface DailyPoint {
  date: string; // yyyy-MM-dd
  count: number;
  avgSeverity: number | null;
}

// One point per calendar day for the last `days` days (oldest first), optionally filtered to a symptom.
export function buildDailySeries(logs: SymptomLog[], days: number, symptomKey?: SymptomKey): DailyPoint[] {
  const byDate = new Map<string, number[]>();
  for (const log of logs) {
    if (symptomKey && log.symptom_key !== symptomKey) continue;
    const date = log.logged_at.slice(0, 10);
    const list = byDate.get(date) ?? [];
    list.push(log.severity);
    byDate.set(date, list);
  }

  const points: DailyPoint[] = [];
  const today = new Date();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const dateOnly = toDateOnly(d);
    const severities = byDate.get(dateOnly) ?? [];
    points.push({
      date: dateOnly,
      count: severities.length,
      avgSeverity: severities.length > 0 ? severities.reduce((a, b) => a + b, 0) / severities.length : null,
    });
  }
  return points;
}

const TIME_BUCKETS = [
  { key: 'morning', label: 'the morning (5am–12pm)', from: 5, to: 11 },
  { key: 'afternoon', label: 'the afternoon (12pm–5pm)', from: 12, to: 16 },
  { key: 'evening', label: 'the evening (5pm–10pm)', from: 17, to: 21 },
  { key: 'night', label: 'overnight (10pm–5am)', from: 22, to: 4 },
] as const;

function bucketForHour(hour: number): (typeof TIME_BUCKETS)[number] {
  return TIME_BUCKETS.find((b) => (b.from <= b.to ? hour >= b.from && hour <= b.to : hour >= b.from || hour <= b.to))!;
}

// "Your hot flashes are most frequent in the evening (5pm–10pm)." — needs at least 3 logs to be meaningful.
export function getTimeOfDayInsight(logs: SymptomLog[], symptomKey: SymptomKey): string | null {
  const relevant = logs.filter((l) => l.symptom_key === symptomKey);
  if (relevant.length < 3) return null;

  const counts = new Map<string, number>();
  for (const log of relevant) {
    const hour = new Date(log.logged_at).getHours();
    const bucket = bucketForHour(hour).key;
    counts.set(bucket, (counts.get(bucket) ?? 0) + 1);
  }

  const [topBucketKey, topCount] = [...counts.entries()].sort((a, b) => b[1] - a[1])[0];
  if (topCount / relevant.length < 0.4) return null; // no clear pattern

  const bucket = TIME_BUCKETS.find((b) => b.key === topBucketKey)!;
  const label = getSymptom(symptomKey).label;
  return `Your ${label} tend to happen most in ${bucket.label}.`;
}

export type CyclePhase = 'early' | 'mid' | 'late';

export interface CyclePhaseCorrelation {
  phase: CyclePhase;
  avgSeverity: number;
  count: number;
}

// Buckets symptom severity by where each log fell within its enclosing cycle (early/mid/late third).
export function getCyclePhaseCorrelation(symptomLogs: SymptomLog[], cycleLogs: CycleLog[]): CyclePhaseCorrelation[] {
  if (cycleLogs.length === 0) return [];

  const sortedCycles = [...cycleLogs].sort((a, b) => a.start_date.localeCompare(b.start_date));
  const lengths: number[] = [];
  for (let i = 0; i < sortedCycles.length - 1; i++) {
    const len = daysBetween(sortedCycles[i].start_date, sortedCycles[i + 1].start_date);
    if (len > 0 && len < 90) lengths.push(len);
  }
  const avgLength = lengths.length > 0 ? lengths.reduce((a, b) => a + b, 0) / lengths.length : 28;

  const byPhase: Record<CyclePhase, number[]> = { early: [], mid: [], late: [] };

  for (const log of symptomLogs) {
    const logDate = log.logged_at.slice(0, 10);
    let enclosingCycle: CycleLog | null = null;
    for (const cycle of sortedCycles) {
      if (cycle.start_date <= logDate) enclosingCycle = cycle;
      else break;
    }
    if (!enclosingCycle) continue;

    const dayInCycle = daysBetween(enclosingCycle.start_date, logDate) + 1;
    const position = dayInCycle / avgLength;
    const phase: CyclePhase = position < 0.34 ? 'early' : position < 0.67 ? 'mid' : 'late';
    byPhase[phase].push(log.severity);
  }

  return (['early', 'mid', 'late'] as CyclePhase[])
    .map((phase) => ({
      phase,
      avgSeverity: byPhase[phase].length > 0 ? byPhase[phase].reduce((a, b) => a + b, 0) / byPhase[phase].length : 0,
      count: byPhase[phase].length,
    }))
    .filter((p) => p.count > 0);
}

export type HrtTimingBucket = '0' | '1' | '2' | '3+';

export interface HrtTimingCorrelation {
  bucket: HrtTimingBucket;
  avgSeverity: number;
  count: number;
}

// Buckets symptom severity by how many days had passed since the most recent medication dose.
export function getHrtTimingCorrelation(symptomLogs: SymptomLog[], medicationLogs: MedicationLog[]): HrtTimingCorrelation[] {
  if (medicationLogs.length === 0) return [];

  const sortedDoses = [...medicationLogs].sort((a, b) => a.taken_at.localeCompare(b.taken_at));
  const byBucket: Record<HrtTimingBucket, number[]> = { '0': [], '1': [], '2': [], '3+': [] };

  for (const log of symptomLogs) {
    let lastDose: MedicationLog | null = null;
    for (const dose of sortedDoses) {
      if (dose.taken_at <= log.logged_at) lastDose = dose;
      else break;
    }
    if (!lastDose) continue;

    const daysSince = daysBetween(lastDose.taken_at, log.logged_at);
    if (daysSince < 0) continue;
    const bucket: HrtTimingBucket = daysSince >= 3 ? '3+' : (String(daysSince) as HrtTimingBucket);
    byBucket[bucket].push(log.severity);
  }

  return (['0', '1', '2', '3+'] as HrtTimingBucket[])
    .map((bucket) => ({
      bucket,
      avgSeverity: byBucket[bucket].length > 0 ? byBucket[bucket].reduce((a, b) => a + b, 0) / byBucket[bucket].length : 0,
      count: byBucket[bucket].length,
    }))
    .filter((b) => b.count > 0);
}
