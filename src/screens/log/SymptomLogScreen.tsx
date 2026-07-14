import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { ScreenContainer } from '@/components/ScreenContainer';
import { SectionHeader } from '@/components/SectionHeader';
import { Chip } from '@/components/Chip';
import { SeveritySlider } from '@/components/SeveritySlider';
import { TextField } from '@/components/TextField';
import { DateField, TimeField } from '@/components/DateTimeField';
import { Button } from '@/components/Button';
import { SeverityLevel } from '@/constants/colors';
import { SYMPTOMS, SymptomKey } from '@/constants/symptoms';
import { createSymptomLog } from '@/db/symptomRepo';
import { spacing } from '@/constants/spacing';

type ParamList = { SymptomLog: { symptomKey?: string } | undefined };

function mergeDateAndTime(date: Date, time: Date): Date {
  const merged = new Date(date);
  merged.setHours(time.getHours(), time.getMinutes(), 0, 0);
  return merged;
}

export function SymptomLogScreen() {
  const navigation = useNavigation();
  const route = useRoute<RouteProp<ParamList, 'SymptomLog'>>();
  const initialKey = (route.params?.symptomKey as SymptomKey | undefined) ?? SYMPTOMS[0].key;

  const [symptomKey, setSymptomKey] = useState<SymptomKey>(initialKey);
  const [severity, setSeverity] = useState<SeverityLevel>(3);
  const [loggedAt, setLoggedAt] = useState(new Date());
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setSaving(true);
    await createSymptomLog({
      symptomKey,
      severity,
      loggedAt: loggedAt.toISOString(),
      notes: notes.trim() ? notes.trim() : null,
    });
    setSaving(false);
    navigation.goBack();
  };

  return (
    <ScreenContainer>
      <SectionHeader title="Symptom" />
      <View style={styles.chipRow}>
        {SYMPTOMS.map((s) => (
          <Chip key={s.key} label={s.label} icon={s.icon as never} selected={s.key === symptomKey} onPress={() => setSymptomKey(s.key)} />
        ))}
      </View>

      <SectionHeader title="How severe?" />
      <SeveritySlider value={severity} onChange={setSeverity} />

      <SectionHeader title="When" />
      <DateField label="Date" value={loggedAt} onChange={(d) => setLoggedAt((prev) => mergeDateAndTime(d, prev))} />
      <TimeField label="Time" value={loggedAt} onChange={(t) => setLoggedAt((prev) => mergeDateAndTime(prev, t))} />

      <SectionHeader title="Notes (optional)" />
      <TextField placeholder="Anything you'd like to remember about this…" multiline value={notes} onChangeText={setNotes} />

      <View style={{ marginTop: spacing.md }}>
        <Button label="Save entry" onPress={save} loading={saving} />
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
