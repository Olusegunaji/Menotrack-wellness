import React, { useCallback, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { ScreenContainer } from '@/components/ScreenContainer';
import { SectionHeader } from '@/components/SectionHeader';
import { Card } from '@/components/Card';
import { Button } from '@/components/Button';
import { EmptyState } from '@/components/EmptyState';
import { useTheme } from '@/contexts/ThemeContext';
import { typography } from '@/constants/typography';
import { spacing } from '@/constants/spacing';
import { getAllMedications, logMedicationTaken } from '@/db/medicationRepo';
import { Medication } from '@/db/types';
import { LogStackParamList } from '@/navigation/types';

type Navigation = NativeStackNavigationProp<LogStackParamList>;

export function MedicationListScreen() {
  const { theme } = useTheme();
  const navigation = useNavigation<Navigation>();
  const [medications, setMedications] = useState<Medication[]>([]);
  const [loggingId, setLoggingId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setMedications(await getAllMedications());
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const logDose = async (medicationId: string) => {
    setLoggingId(medicationId);
    await logMedicationTaken(medicationId);
    setLoggingId(null);
  };

  const active = medications.filter((m) => m.active);
  const inactive = medications.filter((m) => !m.active);

  return (
    <ScreenContainer>
      <Button label="Add medication" onPress={() => navigation.navigate('MedicationForm', {})} />

      <SectionHeader title="Active" />
      {active.length === 0 ? (
        <Card>
          <EmptyState icon="medkit-outline" title="No active medications" subtitle="Add one to get dose reminders and correlations." />
        </Card>
      ) : (
        active.map((med) => (
          <Card key={med.id} style={styles.card}>
            <View style={styles.row}>
              <View style={{ flex: 1 }}>
                <Text style={[typography.bodyMedium, { color: theme.text }]}>{med.name}</Text>
                <Text style={[typography.small, { color: theme.textSecondary }]}>
                  {med.dose ? `${med.dose} · ` : ''}
                  {med.schedule_times.length > 0 ? med.schedule_times.join(', ') : 'No schedule set'}
                </Text>
              </View>
              <Button
                label="Log dose"
                variant="accent"
                fullWidth={false}
                loading={loggingId === med.id}
                onPress={() => logDose(med.id)}
                style={styles.logButton}
              />
            </View>
            <Button
              label="Edit"
              variant="ghost"
              onPress={() => navigation.navigate('MedicationForm', { medicationId: med.id })}
              style={styles.editButton}
            />
          </Card>
        ))
      )}

      {inactive.length > 0 ? (
        <>
          <SectionHeader title="Inactive" />
          {inactive.map((med) => (
            <Card key={med.id} style={styles.card}>
              <View style={styles.row}>
                <View style={{ flex: 1 }}>
                  <Text style={[typography.bodyMedium, { color: theme.textSecondary }]}>{med.name}</Text>
                </View>
                <Ionicons name="pause-circle-outline" size={20} color={theme.textMuted} />
              </View>
              <Button
                label="Edit"
                variant="ghost"
                onPress={() => navigation.navigate('MedicationForm', { medicationId: med.id })}
                style={styles.editButton}
              />
            </Card>
          ))}
        </>
      ) : null}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logButton: {
    paddingHorizontal: spacing.md,
  },
  editButton: {
    marginTop: spacing.xs,
    alignSelf: 'flex-start',
  },
});
