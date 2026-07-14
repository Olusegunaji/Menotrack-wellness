import React, { useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { ScreenContainer } from '@/components/ScreenContainer';
import { SectionHeader } from '@/components/SectionHeader';
import { Card } from '@/components/Card';
import { Button } from '@/components/Button';
import { PremiumGate } from '@/components/PremiumGate';
import { useTheme } from '@/contexts/ThemeContext';
import { typography } from '@/constants/typography';
import { spacing } from '@/constants/spacing';
import { exportDataAsCsv, exportDataAsJson } from '@/utils/export';

export function ExportDataScreen() {
  const { theme } = useTheme();
  const rootNavigation = useNavigation<any>();
  const [exportingJson, setExportingJson] = useState(false);
  const [exportingCsv, setExportingCsv] = useState(false);

  const runExport = async (fn: () => Promise<void>, setLoading: (v: boolean) => void) => {
    setLoading(true);
    try {
      await fn();
    } catch (error) {
      Alert.alert('Export failed', error instanceof Error ? error.message : 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenContainer>
      <SectionHeader title="Backup your data" />
      <Card>
        <Text style={[typography.small, { color: theme.textSecondary, marginBottom: spacing.md }]}>
          Export everything you've logged as a file you control. Nothing is uploaded anywhere — you choose where it
          goes when you share or save it.
        </Text>
        <Button
          label="Export as JSON"
          variant="outline"
          onPress={() => runExport(exportDataAsJson, setExportingJson)}
          loading={exportingJson}
          style={{ marginBottom: spacing.sm }}
        />
        <Button label="Export as CSV" variant="outline" onPress={() => runExport(exportDataAsCsv, setExportingCsv)} loading={exportingCsv} />
      </Card>

      <SectionHeader title="Doctor report" />
      <PremiumGate feature="PDF Doctor Report" description="Generate a clean, shareable PDF summary of your symptoms and medication log for an appointment.">
        <Card>
          <Text style={[typography.small, { color: theme.textSecondary, marginBottom: spacing.md }]}>
            Choose a date range and generate a formatted PDF summary you can share by email or save to your device.
          </Text>
          <Button label="Generate report" variant="accent" onPress={() => rootNavigation.navigate('ReportExport')} />
        </Card>
      </PremiumGate>
    </ScreenContainer>
  );
}
