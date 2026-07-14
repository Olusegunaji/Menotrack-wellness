import React, { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { ScreenContainer } from '@/components/ScreenContainer';
import { SectionHeader } from '@/components/SectionHeader';
import { Card } from '@/components/Card';
import { Chip } from '@/components/Chip';
import { Button } from '@/components/Button';
import { DateField } from '@/components/DateTimeField';
import { useTheme } from '@/contexts/ThemeContext';
import { typography } from '@/constants/typography';
import { spacing } from '@/constants/spacing';
import { generateAndShareDoctorReport } from '@/utils/pdf';
import { toDateOnly } from '@/utils/date';

const PRESETS = [
  { label: 'Last 30 days', days: 30 },
  { label: 'Last 90 days', days: 90 },
  { label: 'Last 6 months', days: 182 },
];

function daysAgo(days: number): Date {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d;
}

export function ReportExportScreen() {
  const { theme } = useTheme();
  const [startDate, setStartDate] = useState(daysAgo(30));
  const [endDate, setEndDate] = useState(new Date());
  const [generating, setGenerating] = useState(false);

  const applyPreset = (days: number) => {
    setStartDate(daysAgo(days));
    setEndDate(new Date());
  };

  const generate = async () => {
    setGenerating(true);
    try {
      const start = new Date(startDate);
      start.setHours(0, 0, 0, 0);
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      await generateAndShareDoctorReport({
        startIso: start.toISOString(),
        endIso: end.toISOString(),
        startDateOnly: toDateOnly(start),
        endDateOnly: toDateOnly(end),
      });
    } catch (error) {
      Alert.alert('Could not generate report', error instanceof Error ? error.message : 'Something went wrong.');
    } finally {
      setGenerating(false);
    }
  };

  return (
    <ScreenContainer>
      <Text style={[typography.body, { color: theme.textSecondary, marginBottom: spacing.md }]}>
        Choose a date range and generate a clean PDF summary of your symptoms, sleep, medications, and cycle history
        to bring to an appointment.
      </Text>

      <SectionHeader title="Quick ranges" />
      <View style={styles.chipRow}>
        {PRESETS.map((p) => (
          <Chip key={p.label} label={p.label} onPress={() => applyPreset(p.days)} />
        ))}
      </View>

      <SectionHeader title="Custom range" />
      <Card>
        <DateField label="From" value={startDate} onChange={setStartDate} />
        <DateField label="To" value={endDate} onChange={setEndDate} />
      </Card>

      <View style={{ marginTop: spacing.lg }}>
        <Button label="Generate & Share PDF" variant="accent" onPress={generate} loading={generating} />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
});
