import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '@/contexts/ThemeContext';
import { SectionHeader } from './SectionHeader';
import { Chip } from './Chip';
import { TextField } from './TextField';
import { typography } from '@/constants/typography';
import { spacing } from '@/constants/spacing';
import { SYMPTOMS, SymptomKey } from '@/constants/symptoms';
import { HrtStatus, MenopauseStage } from '@/db/types';

const STAGE_OPTIONS: { value: MenopauseStage; label: string }[] = [
  { value: 'perimenopause', label: 'Perimenopause' },
  { value: 'menopause', label: 'Menopause' },
  { value: 'postmenopause', label: 'Postmenopause' },
  { value: 'not_sure', label: "Not sure" },
];

const HRT_OPTIONS: { value: HrtStatus; label: string }[] = [
  { value: 'yes', label: 'Yes' },
  { value: 'no', label: 'No' },
  { value: 'not_sure', label: 'Considering it' },
];

export interface ProfileQuestionsValue {
  name: string;
  age: string;
  stage: MenopauseStage | null;
  hrtStatus: HrtStatus | null;
  topSymptoms: SymptomKey[];
}

interface ProfileQuestionsProps {
  value: ProfileQuestionsValue;
  onChange: (value: ProfileQuestionsValue) => void;
}

const MAX_TOP_SYMPTOMS = 3;

export function ProfileQuestions({ value, onChange }: ProfileQuestionsProps) {
  const { theme } = useTheme();

  const toggleSymptom = (key: SymptomKey) => {
    const selected = value.topSymptoms.includes(key);
    if (selected) {
      onChange({ ...value, topSymptoms: value.topSymptoms.filter((k) => k !== key) });
    } else if (value.topSymptoms.length < MAX_TOP_SYMPTOMS) {
      onChange({ ...value, topSymptoms: [...value.topSymptoms, key] });
    }
  };

  return (
    <View>
      <SectionHeader title="About you" />
      <TextField label="Name (optional)" placeholder="What should we call you?" value={value.name} onChangeText={(name) => onChange({ ...value, name })} />
      <TextField
        label="Age (optional)"
        placeholder="e.g. 47"
        keyboardType="number-pad"
        value={value.age}
        onChangeText={(age) => onChange({ ...value, age })}
      />

      <SectionHeader title="Where are you in the transition?" />
      <View style={styles.chipRow}>
        {STAGE_OPTIONS.map((opt) => (
          <Chip key={opt.value} label={opt.label} selected={value.stage === opt.value} onPress={() => onChange({ ...value, stage: opt.value })} />
        ))}
      </View>

      <SectionHeader title="Using HRT or other menopause medication?" />
      <View style={styles.chipRow}>
        {HRT_OPTIONS.map((opt) => (
          <Chip
            key={opt.value}
            label={opt.label}
            selected={value.hrtStatus === opt.value}
            onPress={() => onChange({ ...value, hrtStatus: opt.value })}
          />
        ))}
      </View>

      <SectionHeader title="Which symptoms bother you most?" />
      <Text style={[typography.small, { color: theme.textSecondary, marginBottom: spacing.sm }]}>
        Pick up to {MAX_TOP_SYMPTOMS} — this just tailors your quick-log shortcuts on Home.
      </Text>
      <View style={styles.chipRow}>
        {SYMPTOMS.map((s) => (
          <Chip key={s.key} label={s.label} icon={s.icon as never} selected={value.topSymptoms.includes(s.key)} onPress={() => toggleSymptom(s.key)} />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
});
