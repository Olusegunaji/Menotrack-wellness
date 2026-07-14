import React, { useEffect, useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { ScreenContainer } from '@/components/ScreenContainer';
import { SectionHeader } from '@/components/SectionHeader';
import { Card } from '@/components/Card';
import { TextField } from '@/components/TextField';
import { TimeField } from '@/components/DateTimeField';
import { Button } from '@/components/Button';
import { useTheme } from '@/contexts/ThemeContext';
import { typography } from '@/constants/typography';
import { spacing } from '@/constants/spacing';
import {
  createMedication,
  deleteMedication,
  getMedication,
  setMedicationActive,
  updateMedication,
  updateMedicationNotificationIds,
} from '@/db/medicationRepo';
import { cancelMedicationReminders, scheduleMedicationReminders } from '@/utils/notifications';
import { LogStackParamList } from '@/navigation/types';

type ParamList = { MedicationForm: { medicationId?: string } | undefined };

function timeToLabel(time: string): string {
  const [hour, minute] = time.split(':').map(Number);
  const d = new Date();
  d.setHours(hour, minute);
  return d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

export function MedicationFormScreen() {
  const { theme } = useTheme();
  const navigation = useNavigation();
  const route = useRoute<RouteProp<ParamList, 'MedicationForm'>>();
  const medicationId = route.params?.medicationId;

  const [name, setName] = useState('');
  const [dose, setDose] = useState('');
  const [scheduleTimes, setScheduleTimes] = useState<string[]>([]);
  const [newTime, setNewTime] = useState(new Date());
  const [active, setActive] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!medicationId) return;
    getMedication(medicationId).then((med) => {
      if (!med) return;
      setName(med.name);
      setDose(med.dose ?? '');
      setScheduleTimes(med.schedule_times);
      setActive(med.active);
    });
  }, [medicationId]);

  const addTime = () => {
    const label = `${String(newTime.getHours()).padStart(2, '0')}:${String(newTime.getMinutes()).padStart(2, '0')}`;
    if (!scheduleTimes.includes(label)) {
      setScheduleTimes([...scheduleTimes, label].sort());
    }
  };

  const removeTime = (time: string) => {
    setScheduleTimes(scheduleTimes.filter((t) => t !== time));
  };

  const save = async () => {
    if (!name.trim()) {
      Alert.alert('Name required', 'Please enter a medication name.');
      return;
    }
    setSaving(true);

    let id = medicationId;
    let previousNotificationIds: string[] = [];

    if (id) {
      const existing = await getMedication(id);
      previousNotificationIds = existing?.notification_ids ?? [];
      await updateMedication(id, { name: name.trim(), dose: dose.trim() || null, schedule_times: scheduleTimes });
    } else {
      const created = await createMedication({ name: name.trim(), dose: dose.trim() || null, scheduleTimes });
      id = created.id;
    }

    if (previousNotificationIds.length > 0) {
      await cancelMedicationReminders(previousNotificationIds);
    }
    const newIds = scheduleTimes.length > 0 ? await scheduleMedicationReminders(name.trim(), scheduleTimes) : [];
    await updateMedicationNotificationIds(id, newIds);

    setSaving(false);
    navigation.goBack();
  };

  const toggleActive = async () => {
    if (!medicationId) return;
    await setMedicationActive(medicationId, !active);
    setActive(!active);
  };

  const remove = async () => {
    if (!medicationId) return;
    Alert.alert('Delete medication?', 'This will remove the medication and its reminders. Past dose logs stay in your history.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          const existing = await getMedication(medicationId);
          if (existing?.notification_ids.length) {
            await cancelMedicationReminders(existing.notification_ids);
          }
          await deleteMedication(medicationId);
          navigation.goBack();
        },
      },
    ]);
  };

  return (
    <ScreenContainer>
      <SectionHeader title="Details" />
      <TextField label="Name" placeholder="e.g. Estradiol patch" value={name} onChangeText={setName} />
      <TextField label="Dose (optional)" placeholder="e.g. 0.05mg" value={dose} onChangeText={setDose} />

      <SectionHeader title="Reminder times" />
      <Card>
        {scheduleTimes.length === 0 ? (
          <Text style={[typography.small, { color: theme.textSecondary }]}>No reminder times set.</Text>
        ) : (
          scheduleTimes.map((time) => (
            <View key={time} style={styles.timeRow}>
              <Text style={[typography.body, { color: theme.text }]}>{timeToLabel(time)}</Text>
              <Ionicons name="close-circle" size={20} color={theme.textMuted} onPress={() => removeTime(time)} />
            </View>
          ))
        )}
        <View style={{ marginTop: spacing.sm }}>
          <TimeField label="Add a time" value={newTime} onChange={setNewTime} />
          <Button label="Add reminder time" variant="outline" onPress={addTime} />
        </View>
      </Card>

      <View style={{ marginTop: spacing.lg }}>
        <Button label="Save" onPress={save} loading={saving} />
      </View>

      {medicationId ? (
        <View style={{ marginTop: spacing.md }}>
          <Button label={active ? 'Mark inactive' : 'Mark active'} variant="secondary" onPress={toggleActive} />
          <Button label="Delete medication" variant="ghost" onPress={remove} style={styles.deleteButton} />
        </View>
      ) : null}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.xs,
  },
  deleteButton: {
    marginTop: spacing.sm,
  },
});
