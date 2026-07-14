import React, { useCallback, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { ScreenContainer } from '@/components/ScreenContainer';
import { SectionHeader } from '@/components/SectionHeader';
import { Card } from '@/components/Card';
import { Button } from '@/components/Button';
import { TextField } from '@/components/TextField';
import { DateField } from '@/components/DateTimeField';
import { EmptyState } from '@/components/EmptyState';
import { useTheme } from '@/contexts/ThemeContext';
import { typography } from '@/constants/typography';
import { spacing } from '@/constants/spacing';
import { createCycleLog, getAllCycleLogs, getCurrentCycleLog, predictNextCycle, updateCycleLog } from '@/db/cycleRepo';
import { CycleLog } from '@/db/types';
import { formatDisplayDate, toDateOnly, daysBetween } from '@/utils/date';

export function CycleLogScreen() {
  const { theme } = useTheme();
  const [cycles, setCycles] = useState<CycleLog[]>([]);
  const [current, setCurrent] = useState<CycleLog | null>(null);
  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(new Date());
  const [flowNotes, setFlowNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    const [all, currentCycle] = await Promise.all([getAllCycleLogs(), getCurrentCycleLog()]);
    setCycles(all);
    setCurrent(currentCycle);
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const prediction = predictNextCycle(cycles);

  const startPeriod = async () => {
    setSaving(true);
    await createCycleLog({ startDate: toDateOnly(startDate), flowNotes: flowNotes.trim() || null });
    setFlowNotes('');
    setSaving(false);
    load();
  };

  const endPeriod = async () => {
    if (!current) return;
    setSaving(true);
    await updateCycleLog(current.id, { end_date: toDateOnly(endDate) });
    setSaving(false);
    load();
  };

  return (
    <ScreenContainer>
      {current ? (
        <Card>
          <Text style={[typography.bodyMedium, { color: theme.text }]}>Period in progress</Text>
          <Text style={[typography.small, { color: theme.textSecondary, marginTop: spacing.xs }]}>
            Started {formatDisplayDate(current.start_date)} · Day {daysBetween(current.start_date, new Date().toISOString()) + 1}
          </Text>
          <View style={{ marginTop: spacing.md }}>
            <DateField label="End date" value={endDate} onChange={setEndDate} />
            <Button label="End period" variant="accent" onPress={endPeriod} loading={saving} />
          </View>
        </Card>
      ) : (
        <Card>
          <Text style={[typography.bodyMedium, { color: theme.text }]}>Start a new period</Text>
          <View style={{ marginTop: spacing.md }}>
            <DateField label="Start date" value={startDate} onChange={setStartDate} />
            <TextField placeholder="Flow notes (optional)" value={flowNotes} onChangeText={setFlowNotes} />
            <Button label="Start period" variant="accent" onPress={startPeriod} loading={saving} />
          </View>
        </Card>
      )}

      <SectionHeader title="Prediction" />
      <Card>
        {prediction.confidence === 'none' ? (
          <Text style={[typography.small, { color: theme.textSecondary }]}>
            Log at least two periods to see a predicted range.
          </Text>
        ) : (
          <>
            <Text style={[typography.bodyMedium, { color: theme.text }]}>
              Next period estimated {formatDisplayDate(prediction.nextStartEarliest!)} – {formatDisplayDate(prediction.nextStartLatest!)}
            </Text>
            <Text style={[typography.caption, { color: theme.textMuted, marginTop: spacing.xs }]}>
              Estimate only, based on your average cycle length of {prediction.averageLengthDays} days. Perimenopause
              cycles are often irregular, so treat this as a rough guide.
            </Text>
          </>
        )}
      </Card>

      <SectionHeader title="History" />
      {cycles.length === 0 ? (
        <Card>
          <EmptyState icon="water-outline" title="No cycles logged yet" />
        </Card>
      ) : (
        <Card style={{ padding: 0 }}>
          {cycles.map((c, index) => (
            <View
              key={c.id}
              style={[styles.row, index < cycles.length - 1 && { borderBottomWidth: 1, borderBottomColor: theme.border }]}
            >
              <Text style={[typography.bodyMedium, { color: theme.text }]}>{formatDisplayDate(c.start_date)}</Text>
              <Text style={[typography.small, { color: theme.textSecondary }]}>
                {c.end_date ? `${daysBetween(c.start_date, c.end_date) + 1} days` : 'Ongoing'}
              </Text>
            </View>
          ))}
        </Card>
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.md,
  },
});
