import { getDb, newId, nowIso } from './client';
import { Medication, MedicationLog } from './types';

interface MedicationRow {
  id: string;
  name: string;
  dose: string | null;
  schedule_times: string;
  active: number;
  notification_ids: string;
  created_at: string;
}

function rowToMedication(row: MedicationRow): Medication {
  return {
    ...row,
    active: !!row.active,
    schedule_times: JSON.parse(row.schedule_times || '[]'),
    notification_ids: JSON.parse(row.notification_ids || '[]'),
  };
}

export interface CreateMedicationInput {
  name: string;
  dose?: string | null;
  scheduleTimes: string[];
}

export async function createMedication(input: CreateMedicationInput): Promise<Medication> {
  const db = await getDb();
  const med: Medication = {
    id: newId(),
    name: input.name,
    dose: input.dose ?? null,
    schedule_times: input.scheduleTimes,
    active: true,
    notification_ids: [],
    created_at: nowIso(),
  };
  await db.runAsync(
    `INSERT INTO medications (id, name, dose, schedule_times, active, notification_ids, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [med.id, med.name, med.dose, JSON.stringify(med.schedule_times), 1, JSON.stringify(med.notification_ids), med.created_at]
  );
  return med;
}

export async function updateMedicationNotificationIds(id: string, notificationIds: string[]): Promise<void> {
  const db = await getDb();
  await db.runAsync(`UPDATE medications SET notification_ids = ? WHERE id = ?`, [JSON.stringify(notificationIds), id]);
}

export async function updateMedication(
  id: string,
  updates: Partial<Pick<Medication, 'name' | 'dose' | 'schedule_times'>>
): Promise<void> {
  const db = await getDb();
  const fields: string[] = [];
  const values: (string | null)[] = [];
  if (updates.name !== undefined) {
    fields.push('name = ?');
    values.push(updates.name);
  }
  if (updates.dose !== undefined) {
    fields.push('dose = ?');
    values.push(updates.dose);
  }
  if (updates.schedule_times !== undefined) {
    fields.push('schedule_times = ?');
    values.push(JSON.stringify(updates.schedule_times));
  }
  if (fields.length === 0) return;
  values.push(id);
  await db.runAsync(`UPDATE medications SET ${fields.join(', ')} WHERE id = ?`, values);
}

export async function getMedication(id: string): Promise<Medication | null> {
  const db = await getDb();
  const row = await db.getFirstAsync<MedicationRow>(`SELECT * FROM medications WHERE id = ?`, [id]);
  return row ? rowToMedication(row) : null;
}

export async function setMedicationActive(id: string, active: boolean): Promise<void> {
  const db = await getDb();
  await db.runAsync(`UPDATE medications SET active = ? WHERE id = ?`, [active ? 1 : 0, id]);
}

export async function deleteMedication(id: string): Promise<void> {
  const db = await getDb();
  await db.runAsync(`DELETE FROM medications WHERE id = ?`, [id]);
}

export async function getAllMedications(): Promise<Medication[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<MedicationRow>(`SELECT * FROM medications ORDER BY created_at DESC`);
  return rows.map(rowToMedication);
}

export async function getActiveMedications(): Promise<Medication[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<MedicationRow>(`SELECT * FROM medications WHERE active = 1 ORDER BY created_at DESC`);
  return rows.map(rowToMedication);
}

export async function logMedicationTaken(medicationId: string, scheduledTime?: string | null): Promise<MedicationLog> {
  const db = await getDb();
  const log: MedicationLog = {
    id: newId(),
    medication_id: medicationId,
    taken_at: nowIso(),
    scheduled_time: scheduledTime ?? null,
    created_at: nowIso(),
  };
  await db.runAsync(
    `INSERT INTO medication_logs (id, medication_id, taken_at, scheduled_time, created_at) VALUES (?, ?, ?, ?, ?)`,
    [log.id, log.medication_id, log.taken_at, log.scheduled_time, log.created_at]
  );
  return log;
}

export async function getMedicationLogsBetween(startIso: string, endIso: string): Promise<MedicationLog[]> {
  const db = await getDb();
  return db.getAllAsync<MedicationLog>(
    `SELECT * FROM medication_logs WHERE taken_at BETWEEN ? AND ? ORDER BY taken_at DESC`,
    [startIso, endIso]
  );
}

export async function getAllMedicationLogs(): Promise<MedicationLog[]> {
  const db = await getDb();
  return db.getAllAsync<MedicationLog>(`SELECT * FROM medication_logs ORDER BY taken_at DESC`);
}
