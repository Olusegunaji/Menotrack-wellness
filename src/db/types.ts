import { SymptomKey } from '@/constants/symptoms';

export interface SymptomLog {
  id: string;
  symptom_key: SymptomKey;
  severity: 1 | 2 | 3 | 4 | 5;
  logged_at: string; // ISO datetime
  notes: string | null;
  created_at: string;
}

export interface CycleLog {
  id: string;
  start_date: string; // ISO date (yyyy-MM-dd)
  end_date: string | null;
  flow_notes: string | null;
  created_at: string;
}

export interface Medication {
  id: string;
  name: string;
  dose: string | null;
  schedule_times: string[]; // ["08:00", "20:00"]
  active: boolean;
  notification_ids: string[];
  created_at: string;
}

export interface MedicationLog {
  id: string;
  medication_id: string;
  taken_at: string;
  scheduled_time: string | null;
  created_at: string;
}

export interface SleepLog {
  id: string;
  date: string; // ISO date (yyyy-MM-dd), one per day
  hours_slept: number | null;
  quality: 1 | 2 | 3 | 4 | 5 | null;
  night_sweat_wakeups: number;
  notes: string | null;
  created_at: string;
}

export type MenopauseStage = 'perimenopause' | 'menopause' | 'postmenopause' | 'not_sure';
export type HrtStatus = 'yes' | 'no' | 'not_sure';

// Stored as a single JSON blob under the `settings` table (see profileRepo) — this is
// one row of lightweight self-reported context, not a log series, so it doesn't need its
// own table. Every field is optional; nothing here gates any part of the app.
export interface UserProfile {
  name: string | null;
  age: number | null;
  stage: MenopauseStage | null;
  hrtStatus: HrtStatus | null;
  topSymptoms: SymptomKey[];
}
