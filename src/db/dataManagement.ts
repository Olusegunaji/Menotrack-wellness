import { getDb } from './client';
import { getAllSymptomLogs } from './symptomRepo';
import { getAllCycleLogs } from './cycleRepo';
import { getAllMedications, getAllMedicationLogs } from './medicationRepo';
import { getAllSleepLogs } from './sleepRepo';

export interface FullExportData {
  exportedAt: string;
  symptomLogs: Awaited<ReturnType<typeof getAllSymptomLogs>>;
  cycleLogs: Awaited<ReturnType<typeof getAllCycleLogs>>;
  medications: Awaited<ReturnType<typeof getAllMedications>>;
  medicationLogs: Awaited<ReturnType<typeof getAllMedicationLogs>>;
  sleepLogs: Awaited<ReturnType<typeof getAllSleepLogs>>;
}

export async function buildFullExport(): Promise<FullExportData> {
  const [symptomLogs, cycleLogs, medications, medicationLogs, sleepLogs] = await Promise.all([
    getAllSymptomLogs(),
    getAllCycleLogs(),
    getAllMedications(),
    getAllMedicationLogs(),
    getAllSleepLogs(),
  ]);
  return {
    exportedAt: new Date().toISOString(),
    symptomLogs,
    cycleLogs,
    medications,
    medicationLogs,
    sleepLogs,
  };
}

function toCsvValue(value: unknown): string {
  if (value === null || value === undefined) return '';
  const str = String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function rowsToCsv(rows: Record<string, unknown>[]): string {
  if (rows.length === 0) return '';
  const headers = Object.keys(rows[0]);
  const lines = [headers.join(',')];
  for (const row of rows) {
    lines.push(headers.map((h) => toCsvValue(row[h])).join(','));
  }
  return lines.join('\n');
}

export function buildCsvExport(data: FullExportData): Record<string, string> {
  return {
    'symptom_logs.csv': rowsToCsv(data.symptomLogs as unknown as Record<string, unknown>[]),
    'cycle_logs.csv': rowsToCsv(data.cycleLogs as unknown as Record<string, unknown>[]),
    'medications.csv': rowsToCsv(
      data.medications.map((m) => ({ ...m, schedule_times: m.schedule_times.join(' | ') })) as unknown as Record<
        string,
        unknown
      >[]
    ),
    'medication_logs.csv': rowsToCsv(data.medicationLogs as unknown as Record<string, unknown>[]),
    'sleep_logs.csv': rowsToCsv(data.sleepLogs as unknown as Record<string, unknown>[]),
  };
}

// Irreversibly wipes every table. Used by the "Delete All Data" privacy control.
export async function deleteAllData(): Promise<void> {
  const db = await getDb();
  await db.execAsync(`
    DELETE FROM symptom_logs;
    DELETE FROM cycle_logs;
    DELETE FROM medication_logs;
    DELETE FROM medications;
    DELETE FROM sleep_logs;
    DELETE FROM settings;
  `);
}
