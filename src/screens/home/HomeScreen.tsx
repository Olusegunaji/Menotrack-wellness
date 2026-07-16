import React, { useCallback, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { ScreenContainer } from '@/components/ScreenContainer';
import { SectionHeader } from '@/components/SectionHeader';
import { Card } from '@/components/Card';
import { Chip } from '@/components/Chip';
import { Button } from '@/components/Button';
import { EmptyState } from '@/components/EmptyState';
import { WellnessRing } from '@/components/WellnessRing';
import { useTheme } from '@/contexts/ThemeContext';
import { typography } from '@/constants/typography';
import { spacing } from '@/constants/spacing';
import { severityScale } from '@/constants/colors';
import { getSymptom, SEVERITY_LABELS, SYMPTOMS, SymptomKey } from '@/constants/symptoms';
import { createSymptomLog, getTodaysSymptomLogs } from '@/db/symptomRepo';
import { getAllCycleLogs, getCurrentCycleLog, predictNextCycle, CyclePrediction } from '@/db/cycleRepo';
import { getUserProfile } from '@/db/profileRepo';
import { SymptomLog, CycleLog } from '@/db/types';
import { formatDisplayDate, formatDisplayTime, currentCycleDay } from '@/utils/date';
import { HomeStackParamList } from '@/navigation/types';

type Navigation = NativeStackNavigationProp<HomeStackParamList>;

// A soft, encouraging daily target for the wellness ring — not a requirement, just enough
// to fill the ring and feel like a small win on a day with a few entries.
const DAILY_LOG_GOAL = 3;

function greeting(name: string | null): string {
  const hour = new Date().getHours();
  const base = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  return name ? `${base}, ${name}` : base;
}

export function HomeScreen() {
  const { theme } = useTheme();
  const navigation = useNavigation<Navigation>();
  const rootNavigation = useNavigation<any>();
  const [loading, setLoading] = useState(true);
  const [logging, setLogging] = useState(false);
  const [todaysLogs, setTodaysLogs] = useState<SymptomLog[]>([]);
  const [currentCycle, setCurrentCycle] = useState<CycleLog | null>(null);
  const [prediction, setPrediction] = useState<CyclePrediction | null>(null);
  const [profileName, setProfileName] = useState<string | null>(null);
  const [topSymptoms, setTopSymptoms] = useState<SymptomKey[]>([]);

  const load = useCallback(async () => {
    const [logs, current, allCycles, profile] = await Promise.all([
      getTodaysSymptomLogs(),
      getCurrentCycleLog(),
      getAllCycleLogs(),
      getUserProfile(),
    ]);
    setTodaysLogs(logs);
    setCurrentCycle(current);
    setPrediction(predictNextCycle(allCycles));
    setProfileName(profile.name);
    setTopSymptoms(profile.topSymptoms);
    setLoading(false);
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const logHotFlashNow = async () => {
    setLogging(true);
    await createSymptomLog({ symptomKey: 'hot_flashes', severity: 3 });
    await load();
    setLogging(false);
  };

  const quickSymptoms = topSymptoms.length > 0 ? topSymptoms.map(getSymptom) : SYMPTOMS.filter((s) => s.quickLoggable);

  if (loading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: theme.background }]}>
        <ActivityIndicator color={theme.primary} />
      </View>
    );
  }

  return (
    <ScreenContainer>
      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text style={[typography.headline, { color: theme.text }]}>{greeting(profileName)}</Text>
          <Text style={[typography.bodyLarge, { color: theme.textSecondary, marginTop: spacing.xs }]}>
            How are you feeling today?
          </Text>
        </View>
        <WellnessRing
          progress={todaysLogs.length / DAILY_LOG_GOAL}
          centerLabel={String(todaysLogs.length)}
          centerSubLabel="logged today"
        />
      </View>

      <View style={{ marginTop: spacing.lg }}>
        <Button
          label={logging ? 'Logging…' : 'Log a hot flash now'}
          variant="accent"
          loading={logging}
          onPress={logHotFlashNow}
        />
      </View>

      <SectionHeader title="Quick log" />
      <View style={styles.chipRow}>
        {quickSymptoms.map((s) => (
          <Chip
            key={s.key}
            label={s.label}
            icon={s.icon as never}
            onPress={() => navigation.navigate('SymptomLog', { symptomKey: s.key })}
          />
        ))}
        <Chip label="More symptoms…" icon="add-outline" onPress={() => navigation.navigate('SymptomLog', {})} />
      </View>

      <SectionHeader title="Cycle status" />
      <Card>
        {currentCycle ? (
          <>
            <Text style={[typography.bodyMedium, { color: theme.text }]}>
              Day {currentCycleDay(currentCycle.start_date)} of your current cycle
            </Text>
            <Text style={[typography.small, { color: theme.textSecondary, marginTop: spacing.xs }]}>
              Started {formatDisplayDate(currentCycle.start_date)}
            </Text>
          </>
        ) : prediction && prediction.confidence !== 'none' ? (
          <>
            <Text style={[typography.bodyMedium, { color: theme.text }]}>
              Next period estimated {formatDisplayDate(prediction.nextStartEarliest!)} – {formatDisplayDate(prediction.nextStartLatest!)}
            </Text>
            <Text style={[typography.small, { color: theme.textSecondary, marginTop: spacing.xs }]}>
              This is a soft estimate based on your recent cycles — not a guarantee.
            </Text>
          </>
        ) : (
          <Text style={[typography.small, { color: theme.textSecondary }]}>
            Log your period to start tracking cycle patterns.
          </Text>
        )}
        <View style={{ marginTop: spacing.md }}>
          <Button
            label={currentCycle ? 'Manage cycle' : 'Log period'}
            variant="outline"
            onPress={() => rootNavigation.navigate('LogTab', { screen: 'CycleLog' })}
          />
        </View>
      </Card>

      <SectionHeader title="Today's entries" />
      {todaysLogs.length === 0 ? (
        <Card>
          <EmptyState icon="sunny-outline" title="Nothing logged yet today" subtitle="Tap a quick-log chip above to get started." />
        </Card>
      ) : (
        <Card style={{ padding: 0 }}>
          {todaysLogs.map((log, index) => {
            const symptom = getSymptom(log.symptom_key);
            return (
              <View
                key={log.id}
                style={[
                  styles.logRow,
                  index < todaysLogs.length - 1 && { borderBottomWidth: 1, borderBottomColor: theme.border },
                ]}
              >
                <Ionicons name={symptom.icon as never} size={20} color={theme.textSecondary} />
                <View style={styles.logRowText}>
                  <Text style={[typography.bodyMedium, { color: theme.text }]}>{symptom.label}</Text>
                  <Text style={[typography.caption, { color: theme.textMuted }]}>
                    {formatDisplayTime(log.logged_at)} · {SEVERITY_LABELS[log.severity]}
                  </Text>
                </View>
                <View style={[styles.severityDot, { backgroundColor: severityScale[log.severity] }]} />
              </View>
            );
          })}
        </Card>
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerText: {
    flex: 1,
    marginRight: spacing.md,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  logRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
  },
  logRowText: {
    flex: 1,
    marginLeft: spacing.sm,
  },
  severityDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
});
