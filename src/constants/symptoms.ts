export type SymptomKey =
  | 'hot_flashes'
  | 'night_sweats'
  | 'mood_swings'
  | 'anxiety'
  | 'brain_fog'
  | 'sleep_disruption'
  | 'joint_muscle_aches'
  | 'headaches'
  | 'fatigue'
  | 'irregular_heartbeat'
  | 'vaginal_dryness'
  | 'low_libido'
  | 'weight_changes';

export interface SymptomDefinition {
  key: SymptomKey;
  label: string;
  icon: string; // Ionicons name
  quickLoggable: boolean;
}

export const SYMPTOMS: SymptomDefinition[] = [
  { key: 'hot_flashes', label: 'Hot Flashes', icon: 'flame-outline', quickLoggable: true },
  { key: 'night_sweats', label: 'Night Sweats', icon: 'moon-outline', quickLoggable: true },
  { key: 'mood_swings', label: 'Mood Swings', icon: 'happy-outline', quickLoggable: false },
  { key: 'anxiety', label: 'Anxiety', icon: 'pulse-outline', quickLoggable: false },
  { key: 'brain_fog', label: 'Brain Fog', icon: 'cloud-outline', quickLoggable: false },
  { key: 'sleep_disruption', label: 'Sleep Disruption', icon: 'bed-outline', quickLoggable: false },
  { key: 'joint_muscle_aches', label: 'Joint / Muscle Aches', icon: 'body-outline', quickLoggable: false },
  { key: 'headaches', label: 'Headaches', icon: 'medkit-outline', quickLoggable: false },
  { key: 'fatigue', label: 'Fatigue', icon: 'battery-half-outline', quickLoggable: false },
  { key: 'irregular_heartbeat', label: 'Irregular Heartbeat', icon: 'heart-outline', quickLoggable: false },
  { key: 'vaginal_dryness', label: 'Vaginal Dryness', icon: 'water-outline', quickLoggable: false },
  { key: 'low_libido', label: 'Low Libido', icon: 'heart-half-outline', quickLoggable: false },
  { key: 'weight_changes', label: 'Weight Changes', icon: 'scale-outline', quickLoggable: false },
];

export const SEVERITY_LABELS: Record<number, string> = {
  1: 'Barely noticeable',
  2: 'Mild',
  3: 'Moderate',
  4: 'Strong',
  5: 'Severe',
};

export function getSymptom(key: SymptomKey): SymptomDefinition {
  const found = SYMPTOMS.find((s) => s.key === key);
  if (!found) throw new Error(`Unknown symptom key: ${key}`);
  return found;
}
