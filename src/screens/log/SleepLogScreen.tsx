import React, { useCallback, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Slider from '@react-native-community/slider';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { ScreenContainer } from '@/components/ScreenContainer';
import { SectionHeader } from '@/components/SectionHeader';
import { Card } from '@/components/Card';
import { Button } from '@/components/Button';
import { EmptyState } from '@/components/EmptyState';
import { DateField } from '@/components/DateTimeField';
import { useTheme } from '@/contexts/ThemeContext';
import { typography } from '@/constants/typography';
import { spacing, radius } from '@/constants/spacing';
import { getSleepLogsBetween, upsertSleepLog } from '@/db/sleepRepo';
import { SleepLog } from '@/db/types';
import { formatRelativeDay, lastNDaysRange, toDateOnly } from '@/utils/date';

const QUALITY_LABELS = ['Poor', 'Fair', 'Okay', 'Good', 'Great'];

export function SleepLogScreen() {
  const { theme } = useTheme();
  const [date, setDate] = useState(new Date());
  const [hours, setHours] = useState(7);
  const [quality, setQuality] = useState(3);
  const [wakeups, setWakeups] = useState(0);
  const [recent, setRecent] = useState<SleepLog[]>([]);
  const [saving, setSaving] = useState(false);
  const [syncedDate, setSyncedDate] = useState<string | null>(null);

  const load = useCallback(async () => {
    const range = lastNDaysRange(7);
    setRecent(await getSleepLogsBetween(range.startIso.slice(0, 10), range.endIso.slice(0, 10)));
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const dateOnly = toDateOnly(date);
  const existingLog = recent.find((r) => r.date === dateOnly);
  if (existingLog && syncedDate !== dateOnly) {
    setSyncedDate(dateOnly);
    setHours(existingLog.hours_slept ?? 7);
    setQuality(existingLog.quality ?? 3);
    setWakeups(existingLog.night_sweat_wakeups);
  }

  const save = async () => {
    setSaving(true);
    await upsertSleepLog({
      date: toDateOnly(date),
      hoursSlept: hours,
      quality: quality as 1 | 2 | 3 | 4 | 5,
      nightSweatWakeups: wakeups,
    });
    setSaving(false);
    load();
  };

  return (
    <ScreenContainer>
      <SectionHeader title="Date" />
      <DateField label="Night of" value={date} onChange={setDate} />

      <SectionHeader title="Hours slept" />
      <Card>
        <Text style={[typography.headline, { color: theme.text, textAlign: 'center' }]}>{hours.toFixed(1)} hrs</Text>
        <Slider
          style={styles.slider}
          minimumValue={0}
          maximumValue={12}
          step={0.5}
          value={hours}
          onValueChange={setHours}
          minimumTrackTintColor={theme.primary}
          maximumTrackTintColor={theme.border}
          thumbTintColor={theme.primary}
        />
      </Card>

      <SectionHeader title="Sleep quality" />
      <Card>
        <Text style={[typography.bodyMedium, { color: theme.text, textAlign: 'center' }]}>{QUALITY_LABELS[quality - 1]}</Text>
        <Slider
          style={styles.slider}
          minimumValue={1}
          maximumValue={5}
          step={1}
          value={quality}
          onValueChange={setQuality}
          minimumTrackTintColor={theme.secondary}
          maximumTrackTintColor={theme.border}
          thumbTintColor={theme.secondary}
        />
      </Card>

      <SectionHeader title="Night sweat wakeups" />
      <Card>
        <View style={styles.stepper}>
          <Pressable
            style={[styles.stepperButton, { borderColor: theme.border }]}
            onPress={() => setWakeups(Math.max(0, wakeups - 1))}
          >
            <Ionicons name="remove" size={20} color={theme.text} />
          </Pressable>
          <Text style={[typography.headline, { color: theme.text, marginHorizontal: spacing.lg }]}>{wakeups}</Text>
          <Pressable style={[styles.stepperButton, { borderColor: theme.border }]} onPress={() => setWakeups(wakeups + 1)}>
            <Ionicons name="add" size={20} color={theme.text} />
          </Pressable>
        </View>
      </Card>

      <View style={{ marginTop: spacing.lg }}>
        <Button label="Save sleep log" onPress={save} loading={saving} />
      </View>

      <SectionHeader title="Last 7 days" />
      {recent.length === 0 ? (
        <Card>
          <EmptyState icon="bed-outline" title="No sleep logs yet" />
        </Card>
      ) : (
        <Card style={{ padding: 0 }}>
          {recent.map((log, index) => (
            <View
              key={log.id}
              style={[styles.row, index < recent.length - 1 && { borderBottomWidth: 1, borderBottomColor: theme.border }]}
            >
              <Text style={[typography.bodyMedium, { color: theme.text }]}>{formatRelativeDay(log.date)}</Text>
              <Text style={[typography.small, { color: theme.textSecondary }]}>
                {log.hours_slept ?? '–'} hrs · {log.quality ? QUALITY_LABELS[log.quality - 1] : '–'} · {log.night_sweat_wakeups} wakeups
              </Text>
            </View>
          ))}
        </Card>
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  slider: {
    width: '100%',
    height: 40,
    marginTop: spacing.sm,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepperButton: {
    width: 40,
    height: 40,
    borderRadius: radius.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.md,
  },
});
