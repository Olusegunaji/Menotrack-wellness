import React, { useCallback, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ScreenContainer } from '@/components/ScreenContainer';
import { SectionHeader } from '@/components/SectionHeader';
import { Card } from '@/components/Card';
import { Chip } from '@/components/Chip';
import { StatTile } from '@/components/StatTile';
import { ChartCard } from '@/components/ChartCard';
import { PremiumGate } from '@/components/PremiumGate';
import { EmptyState } from '@/components/EmptyState';
import { useTheme } from '@/contexts/ThemeContext';
import { useSubscription } from '@/contexts/SubscriptionContext';
import { typography } from '@/constants/typography';
import { spacing } from '@/constants/spacing';
import { getSymptom } from '@/constants/symptoms';
import { FREE_TIER_TREND_WINDOW_DAYS } from '@/constants/subscription';
import { getSymptomLogsBetween } from '@/db/symptomRepo';
import { getAllCycleLogs } from '@/db/cycleRepo';
import { getAllMedicationLogs } from '@/db/medicationRepo';
import { SymptomLog } from '@/db/types';
import { lastNDaysRange } from '@/utils/date';
import {
  buildDailySeries,
  getAverageSeverityBySymptom,
  getCyclePhaseCorrelation,
  getHrtTimingCorrelation,
  getSymptomFrequencyCounts,
  getTimeOfDayInsight,
} from '@/utils/insights';
import { TrendsStackParamList } from '@/navigation/types';

type Navigation = NativeStackNavigationProp<TrendsStackParamList>;

const RANGES = [7, 30, 90];

function thinLabels(labels: string[], maxVisible: number): string[] {
  if (labels.length <= maxVisible) return labels;
  const step = Math.ceil(labels.length / maxVisible);
  return labels.map((l, i) => (i % step === 0 ? l : ''));
}

export function TrendsScreen() {
  const { theme } = useTheme();
  const navigation = useNavigation<Navigation>();
  const { isPremium } = useSubscription();
  const [rangeDays, setRangeDays] = useState(7);
  const [logs, setLogs] = useState<SymptomLog[]>([]);
  const [cycleLogs, setCycleLogs] = useState<Awaited<ReturnType<typeof getAllCycleLogs>>>([]);
  const [medicationLogs, setMedicationLogs] = useState<Awaited<ReturnType<typeof getAllMedicationLogs>>>([]);

  const isLocked = rangeDays > FREE_TIER_TREND_WINDOW_DAYS && !isPremium;

  const load = useCallback(async () => {
    const range = lastNDaysRange(rangeDays);
    const [symptomLogs, cycles, medLogs] = await Promise.all([
      getSymptomLogsBetween(range.startIso, range.endIso),
      getAllCycleLogs(),
      getAllMedicationLogs(),
    ]);
    setLogs(symptomLogs);
    setCycleLogs(cycles);
    setMedicationLogs(medLogs);
  }, [rangeDays]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const frequencyCounts = useMemo(() => getSymptomFrequencyCounts(logs), [logs]);
  const severityBySymptom = useMemo(() => getAverageSeverityBySymptom(logs), [logs]);
  const dailySeries = useMemo(() => buildDailySeries(logs, rangeDays), [logs, rangeDays]);
  const cyclePhaseCorrelation = useMemo(() => getCyclePhaseCorrelation(logs, cycleLogs), [logs, cycleLogs]);
  const hrtCorrelation = useMemo(() => getHrtTimingCorrelation(logs, medicationLogs), [logs, medicationLogs]);

  const topSymptomInsights = useMemo(
    () =>
      frequencyCounts
        .slice(0, 2)
        .map((f) => getTimeOfDayInsight(logs, f.key))
        .filter((text): text is string => !!text),
    [frequencyCounts, logs]
  );

  const totalLogs = logs.length;
  const avgSeverityOverall =
    logs.length > 0 ? (logs.reduce((sum, l) => sum + l.severity, 0) / logs.length).toFixed(1) : '–';
  const topSymptomLabel = frequencyCounts[0] ? getSymptom(frequencyCounts[0].key).label : '–';

  const dailyLabels = thinLabels(
    dailySeries.map((p) => p.date.slice(5)),
    rangeDays <= 7 ? 7 : 8
  );

  return (
    <ScreenContainer>
      <View style={styles.rangeRow}>
        {RANGES.map((r) => (
          <Chip key={r} label={`${r} days`} selected={rangeDays === r} onPress={() => setRangeDays(r)} />
        ))}
      </View>

      {isLocked ? (
        <PremiumGate feature={`${rangeDays}-day trends`} description="Unlock full trend history, patterns, and correlations with MenoTrack Premium.">
          <View />
        </PremiumGate>
      ) : logs.length === 0 ? (
        <Card>
          <EmptyState icon="stats-chart-outline" title="Not enough data yet" subtitle="Log a few symptoms to start seeing trends." />
        </Card>
      ) : (
        <>
          <View style={styles.statRow}>
            <StatTile icon="list-outline" label="Logged" value={String(totalLogs)} accentColor={theme.primary} />
            <StatTile icon="flame-outline" label="Top symptom" value={topSymptomLabel} accentColor={theme.accent} />
            <StatTile icon="pulse-outline" label="Avg severity" value={`${avgSeverityOverall}/5`} accentColor={theme.secondary} />
          </View>

          <ChartCard
            title="Symptom frequency"
            type="bar"
            labels={frequencyCounts.slice(0, 6).map((f) => getSymptom(f.key).label.split(' ')[0])}
            data={frequencyCounts.slice(0, 6).map((f) => f.count)}
            color={theme.primary}
          />

          <ChartCard
            title="Average severity over time"
            type="line"
            labels={dailyLabels}
            data={dailySeries.map((p) => p.avgSeverity ?? 0)}
            color={theme.accentDark}
          />

          {topSymptomInsights.length > 0 ? (
            <>
              <SectionHeader title="Patterns" />
              <Card>
                {topSymptomInsights.map((text, i) => (
                  <Text
                    key={i}
                    style={[typography.body, { color: theme.text, marginBottom: i < topSymptomInsights.length - 1 ? spacing.sm : 0 }]}
                  >
                    💡 {text}
                  </Text>
                ))}
              </Card>
            </>
          ) : null}

          <SectionHeader title="Correlations" />
          <PremiumGate feature="Correlation insights" description="See how symptoms relate to your cycle phase and medication timing.">
            <>
              {cyclePhaseCorrelation.length > 0 ? (
                <ChartCard
                  title="Severity by cycle phase"
                  type="bar"
                  labels={cyclePhaseCorrelation.map((c) => c.phase)}
                  data={cyclePhaseCorrelation.map((c) => Number(c.avgSeverity.toFixed(1)))}
                  color={theme.secondary}
                  suffix="/5"
                />
              ) : (
                <Card>
                  <Text style={[typography.small, { color: theme.textSecondary }]}>
                    Log a few cycles alongside your symptoms to see this correlation.
                  </Text>
                </Card>
              )}
              {hrtCorrelation.length > 0 ? (
                <ChartCard
                  title="Severity by days since last dose"
                  type="bar"
                  labels={hrtCorrelation.map((h) => h.bucket)}
                  data={hrtCorrelation.map((h) => Number(h.avgSeverity.toFixed(1)))}
                  color={theme.accent}
                  suffix="/5"
                />
              ) : null}
            </>
          </PremiumGate>

          <SectionHeader title="By symptom" />
          <Card style={{ padding: 0 }}>
            {severityBySymptom.map((s, index) => (
              <Pressable
                key={s.key}
                onPress={() => navigation.navigate('SymptomTrendDetail', { symptomKey: s.key })}
                style={[
                  styles.symptomRow,
                  index < severityBySymptom.length - 1 && { borderBottomWidth: 1, borderBottomColor: theme.border },
                ]}
              >
                <Text style={[typography.bodyMedium, { color: theme.text }]}>{getSymptom(s.key).label}</Text>
                <Text style={[typography.small, { color: theme.textSecondary }]}>
                  {s.count}x · avg {s.avgSeverity.toFixed(1)}/5
                </Text>
              </Pressable>
            ))}
          </Card>
        </>
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  rangeRow: {
    flexDirection: 'row',
    marginBottom: spacing.sm,
  },
  statRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  symptomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.md,
  },
});
