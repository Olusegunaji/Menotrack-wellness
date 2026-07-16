import React, { useCallback, useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { RouteProp, useFocusEffect, useRoute } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { ScreenContainer } from '@/components/ScreenContainer';
import { SectionHeader } from '@/components/SectionHeader';
import { Card } from '@/components/Card';
import { ChartCard } from '@/components/ChartCard';
import { EmptyState } from '@/components/EmptyState';
import { useTheme } from '@/contexts/ThemeContext';
import { fontFamily, typography } from '@/constants/typography';
import { spacing } from '@/constants/spacing';
import { severityScale } from '@/constants/colors';
import { getSymptom, SEVERITY_LABELS, SymptomKey } from '@/constants/symptoms';
import { getAllSymptomLogs } from '@/db/symptomRepo';
import { SymptomLog } from '@/db/types';
import { formatDisplayDateTime } from '@/utils/date';
import { buildDailySeries, getTimeOfDayInsight } from '@/utils/insights';
import { TrendsStackParamList } from '@/navigation/types';

type Route = RouteProp<TrendsStackParamList, 'SymptomTrendDetail'>;

export function SymptomTrendDetailScreen() {
  const { theme } = useTheme();
  const route = useRoute<Route>();
  const symptomKey = route.params.symptomKey as SymptomKey;
  const symptom = getSymptom(symptomKey);
  const [logs, setLogs] = useState<SymptomLog[]>([]);

  const load = useCallback(async () => {
    const all = await getAllSymptomLogs();
    setLogs(all.filter((l) => l.symptom_key === symptomKey));
  }, [symptomKey]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const dailySeries = useMemo(() => buildDailySeries(logs, 30, symptomKey), [logs, symptomKey]);
  const insight = useMemo(() => getTimeOfDayInsight(logs, symptomKey), [logs, symptomKey]);
  const avgSeverity = logs.length > 0 ? (logs.reduce((sum, l) => sum + l.severity, 0) / logs.length).toFixed(1) : '–';

  return (
    <ScreenContainer>
      <View style={styles.header}>
        <Ionicons name={symptom.icon as never} size={28} color={theme.primary} />
        <View style={{ marginLeft: spacing.sm }}>
          <Text style={[typography.title, { color: theme.text }]}>{symptom.label}</Text>
          <Text style={[typography.small, { color: theme.textSecondary }]}>
            Logged {logs.length}x · average severity {avgSeverity}/5
          </Text>
        </View>
      </View>

      <ChartCard
        title="Severity — last 30 days"
        type="line"
        labels={dailySeries.map((p) => p.date.slice(5))}
        data={dailySeries.map((p) => p.avgSeverity ?? 0)}
        color={theme.primary}
        emptyMessage="No logs for this symptom in the last 30 days"
      />

      {insight ? (
        <Card>
          <Text style={[typography.body, { color: theme.text }]}>💡 {insight}</Text>
        </Card>
      ) : null}

      <SectionHeader title="All entries" />
      {logs.length === 0 ? (
        <Card>
          <EmptyState icon={symptom.icon as never} title="No entries yet" />
        </Card>
      ) : (
        <Card style={{ padding: 0 }}>
          {logs.map((log, index) => (
            <View
              key={log.id}
              style={[styles.row, index < logs.length - 1 && { borderBottomWidth: 1, borderBottomColor: theme.border }]}
            >
              <View style={{ flex: 1 }}>
                <Text style={[typography.bodyMedium, { color: theme.text }]}>{formatDisplayDateTime(log.logged_at)}</Text>
                {log.notes ? (
                  <Text style={[typography.small, { color: theme.textSecondary, marginTop: 2 }]}>{log.notes}</Text>
                ) : null}
              </View>
              <View style={[styles.severityBadge, { backgroundColor: severityScale[log.severity] }]}>
                <Text style={[typography.caption, { color: theme.palette.neutral900, fontFamily: fontFamily.sans.bold }]}>
                  {SEVERITY_LABELS[log.severity]}
                </Text>
              </View>
            </View>
          ))}
        </Card>
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
  },
  severityBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: 999,
  },
});
