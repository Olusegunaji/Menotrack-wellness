import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { getAllCycleLogs } from '@/db/cycleRepo';
import { getAllMedications, getMedicationLogsBetween } from '@/db/medicationRepo';
import { getSleepLogsBetween } from '@/db/sleepRepo';
import { getSymptomLogsBetween } from '@/db/symptomRepo';
import { CycleLog, Medication, MedicationLog, SleepLog, SymptomLog } from '@/db/types';
import { getSymptom, SymptomKey } from '@/constants/symptoms';
import palette from '@/constants/colors';
import { formatDisplayDate, formatDisplayDateTime } from './date';

export interface ReportRange {
  startIso: string;
  endIso: string;
  startDateOnly: string;
  endDateOnly: string;
}

interface ReportData {
  symptomLogs: SymptomLog[];
  cycleLogs: CycleLog[];
  medications: Medication[];
  medicationLogs: MedicationLog[];
  sleepLogs: SleepLog[];
}

async function gatherReportData(range: ReportRange): Promise<ReportData> {
  const [symptomLogs, cycleLogs, medications, medicationLogs, sleepLogs] = await Promise.all([
    getSymptomLogsBetween(range.startIso, range.endIso),
    getAllCycleLogs(),
    getAllMedications(),
    getMedicationLogsBetween(range.startIso, range.endIso),
    getSleepLogsBetween(range.startDateOnly, range.endDateOnly),
  ]);
  return { symptomLogs, cycleLogs, medications, medicationLogs, sleepLogs };
}

function medicationName(medications: Medication[], id: string): string {
  return medications.find((m) => m.id === id)?.name ?? 'Unknown medication';
}

function buildSummaryRows(symptomLogs: SymptomLog[]): string {
  const bySymptom = new Map<SymptomKey, { count: number; total: number }>();
  for (const log of symptomLogs) {
    const entry = bySymptom.get(log.symptom_key) ?? { count: 0, total: 0 };
    entry.count += 1;
    entry.total += log.severity;
    bySymptom.set(log.symptom_key, entry);
  }
  const rows = [...bySymptom.entries()]
    .sort((a, b) => b[1].count - a[1].count)
    .map(
      ([key, { count, total }]) =>
        `<tr><td>${getSymptom(key).label}</td><td>${count}</td><td>${(total / count).toFixed(1)} / 5</td></tr>`
    )
    .join('');
  return rows || '<tr><td colspan="3">No symptoms logged in this range.</td></tr>';
}

function buildSymptomLogRows(symptomLogs: SymptomLog[]): string {
  const rows = symptomLogs
    .slice()
    .reverse()
    .map(
      (log) =>
        `<tr><td>${formatDisplayDateTime(log.logged_at)}</td><td>${getSymptom(log.symptom_key).label}</td><td>${log.severity} / 5</td><td>${log.notes ?? ''}</td></tr>`
    )
    .join('');
  return rows || '<tr><td colspan="4">No symptoms logged in this range.</td></tr>';
}

function buildMedicationRows(medications: Medication[], medicationLogs: MedicationLog[]): string {
  const rows = medicationLogs
    .slice()
    .reverse()
    .map(
      (log) =>
        `<tr><td>${formatDisplayDateTime(log.taken_at)}</td><td>${medicationName(medications, log.medication_id)}</td></tr>`
    )
    .join('');
  return rows || '<tr><td colspan="2">No medication doses logged in this range.</td></tr>';
}

function buildCycleRows(cycleLogs: CycleLog[]): string {
  const rows = cycleLogs
    .slice(0, 12)
    .map(
      (log) =>
        `<tr><td>${formatDisplayDate(log.start_date)}</td><td>${log.end_date ? formatDisplayDate(log.end_date) : 'Ongoing'}</td></tr>`
    )
    .join('');
  return rows || '<tr><td colspan="2">No cycle data logged.</td></tr>';
}

function buildSleepSummary(sleepLogs: SleepLog[]): string {
  if (sleepLogs.length === 0) return '<p>No sleep data logged in this range.</p>';
  const avgHours =
    sleepLogs.filter((s) => s.hours_slept != null).reduce((sum, s) => sum + (s.hours_slept ?? 0), 0) /
    Math.max(1, sleepLogs.filter((s) => s.hours_slept != null).length);
  const avgQuality =
    sleepLogs.filter((s) => s.quality != null).reduce((sum, s) => sum + (s.quality ?? 0), 0) /
    Math.max(1, sleepLogs.filter((s) => s.quality != null).length);
  const totalWakeups = sleepLogs.reduce((sum, s) => sum + s.night_sweat_wakeups, 0);
  return `<p>Average sleep: <strong>${avgHours.toFixed(1)} hrs/night</strong> · Average quality: <strong>${avgQuality.toFixed(1)} / 5</strong> · Night-sweat wakeups: <strong>${totalWakeups}</strong> across ${sleepLogs.length} logged nights.</p>`;
}

function buildHtml(range: ReportRange, data: ReportData): string {
  return `
  <html>
    <head>
      <meta charset="utf-8" />
      <style>
        body { font-family: -apple-system, Helvetica, Arial, sans-serif; color: ${palette.neutral900}; padding: 24px; }
        h1 { color: ${palette.blue700}; font-size: 22px; margin-bottom: 4px; }
        .subtitle { color: ${palette.neutral600}; font-size: 13px; margin-bottom: 24px; }
        h2 { color: ${palette.blue600}; font-size: 16px; margin-top: 28px; border-bottom: 2px solid ${palette.blue100}; padding-bottom: 4px; }
        table { width: 100%; border-collapse: collapse; margin-top: 8px; font-size: 12px; }
        th { text-align: left; background: ${palette.blue50}; color: ${palette.blue700}; padding: 6px 8px; }
        td { padding: 6px 8px; border-bottom: 1px solid ${palette.neutral200}; }
        .footer { margin-top: 32px; font-size: 11px; color: ${palette.neutral500}; }
      </style>
    </head>
    <body>
      <h1>MenoTrack Symptom Report</h1>
      <div class="subtitle">${formatDisplayDate(range.startIso)} &ndash; ${formatDisplayDate(range.endIso)} · Generated ${formatDisplayDate(new Date().toISOString())}</div>

      <h2>Symptom Summary</h2>
      <table>
        <tr><th>Symptom</th><th>Times Logged</th><th>Average Severity</th></tr>
        ${buildSummaryRows(data.symptomLogs)}
      </table>

      <h2>Symptom Log Detail</h2>
      <table>
        <tr><th>Date &amp; Time</th><th>Symptom</th><th>Severity</th><th>Notes</th></tr>
        ${buildSymptomLogRows(data.symptomLogs)}
      </table>

      <h2>Sleep</h2>
      ${buildSleepSummary(data.sleepLogs)}

      <h2>Medications &amp; HRT</h2>
      <table>
        <tr><th>Date &amp; Time</th><th>Medication</th></tr>
        ${buildMedicationRows(data.medications, data.medicationLogs)}
      </table>

      <h2>Cycle History</h2>
      <table>
        <tr><th>Start</th><th>End</th></tr>
        ${buildCycleRows(data.cycleLogs)}
      </table>

      <div class="footer">Generated by MenoTrack. All data is self-reported and stored locally on the user's device.</div>
    </body>
  </html>`;
}

export async function generateAndShareDoctorReport(range: ReportRange): Promise<void> {
  const data = await gatherReportData(range);
  const html = buildHtml(range, data);
  const { uri } = await Print.printToFileAsync({ html });
  const available = await Sharing.isAvailableAsync();
  if (available) {
    await Sharing.shareAsync(uri, {
      mimeType: 'application/pdf',
      dialogTitle: 'Share Doctor Report',
      UTI: 'com.adobe.pdf',
    });
  }
}
