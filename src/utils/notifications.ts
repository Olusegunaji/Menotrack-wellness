import * as Notifications from 'expo-notifications';
import { getSetting, getSettingBool, setSetting, setSettingBool } from '@/db/settingsRepo';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: false,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

const DAILY_ENABLED_KEY = 'daily_reminder_enabled';
const DAILY_TIME_KEY = 'daily_reminder_time'; // "HH:mm"
const DAILY_NOTIFICATION_ID_KEY = 'daily_reminder_notification_id';

function withTimeout<T>(promise: Promise<T>, ms: number, fallback: T): Promise<T> {
  return new Promise((resolve) => {
    const timer = setTimeout(() => resolve(fallback), ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      () => {
        clearTimeout(timer);
        resolve(fallback);
      }
    );
  });
}

// Some browsers never settle the permission prompt promise outside a direct user gesture
// (e.g. automated/headless contexts), so this never blocks a caller indefinitely.
export async function requestNotificationPermissions(): Promise<boolean> {
  const existing = await withTimeout(Notifications.getPermissionsAsync(), 5000, null);
  if (existing?.granted) return true;
  const result = await withTimeout(Notifications.requestPermissionsAsync(), 5000, null);
  return result?.granted ?? false;
}

export interface DailyReminderSettings {
  enabled: boolean;
  hour: number;
  minute: number;
}

export async function getDailyReminderSettings(): Promise<DailyReminderSettings> {
  const enabled = await getSettingBool(DAILY_ENABLED_KEY, false);
  const time = (await getSetting(DAILY_TIME_KEY)) ?? '09:00';
  const [hour, minute] = time.split(':').map(Number);
  return { enabled, hour, minute };
}

// Local notification scheduling is unavailable on web and can fail on native for reasons
// outside the app's control (OS state, permissions revoked mid-flight, etc). It's a
// best-effort side effect of saving a reminder/medication, so callers should never have a
// save action fail or hang because a notification couldn't be scheduled.
async function safeSchedule(request: Notifications.NotificationRequestInput): Promise<string | null> {
  try {
    return await Notifications.scheduleNotificationAsync(request);
  } catch (error) {
    console.warn('[Notifications] Could not schedule notification:', error);
    return null;
  }
}

async function safeCancel(id: string): Promise<void> {
  try {
    await Notifications.cancelScheduledNotificationAsync(id);
  } catch (error) {
    console.warn('[Notifications] Could not cancel notification:', error);
  }
}

// Gentle daily check-in reminder ("How are you feeling today?").
export async function scheduleDailyReminder(hour: number, minute: number): Promise<void> {
  await cancelDailyReminder();
  const granted = await requestNotificationPermissions();
  if (!granted) return;

  const id = await safeSchedule({
    content: {
      title: 'How are you feeling today?',
      body: 'Take a moment to log your symptoms in MenoTrack.',
    },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour, minute },
  });
  if (!id) return;

  await setSetting(DAILY_NOTIFICATION_ID_KEY, id);
  await setSetting(DAILY_TIME_KEY, `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`);
  await setSettingBool(DAILY_ENABLED_KEY, true);
}

export async function cancelDailyReminder(): Promise<void> {
  const id = await getSetting(DAILY_NOTIFICATION_ID_KEY);
  if (id) {
    await safeCancel(id);
  }
  await setSettingBool(DAILY_ENABLED_KEY, false);
}

// One repeating notification per scheduled dose time (e.g. ["08:00", "20:00"]).
export async function scheduleMedicationReminders(medicationName: string, times: string[]): Promise<string[]> {
  const granted = await requestNotificationPermissions();
  if (!granted) return [];

  const ids: string[] = [];
  for (const time of times) {
    const [hour, minute] = time.split(':').map(Number);
    const id = await safeSchedule({
      content: {
        title: 'Medication reminder',
        body: `Time for your ${medicationName}.`,
      },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour, minute },
    });
    if (id) ids.push(id);
  }
  return ids;
}

export async function cancelMedicationReminders(notificationIds: string[]): Promise<void> {
  await Promise.all(notificationIds.map(safeCancel));
}
