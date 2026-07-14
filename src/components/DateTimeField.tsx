import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/contexts/ThemeContext';
import { radius, spacing } from '@/constants/spacing';
import { typography } from '@/constants/typography';
import { formatDisplayDate, formatDisplayTime } from '@/utils/date';

interface FieldProps {
  label: string;
  value: Date;
  onChange: (date: Date) => void;
}

function BaseField({ label, value, onChange, mode, display }: FieldProps & { mode: 'date' | 'time'; display: string }) {
  const { theme } = useTheme();
  const [show, setShow] = useState(false);

  return (
    <View style={styles.wrapper}>
      <Text style={[typography.bodyMedium, { color: theme.text, marginBottom: spacing.xs }]}>{label}</Text>
      <Pressable
        onPress={() => setShow(true)}
        style={[styles.input, { backgroundColor: theme.surface, borderColor: theme.border }]}
      >
        <Text style={[typography.body, { color: theme.text }]}>
          {mode === 'date' ? formatDisplayDate(value.toISOString()) : formatDisplayTime(value.toISOString())}
        </Text>
        <Ionicons name={mode === 'date' ? 'calendar-outline' : 'time-outline'} size={20} color={theme.textSecondary} />
      </Pressable>
      {show ? (
        <DateTimePicker
          value={value}
          mode={mode}
          display={display as never}
          onChange={(event, selected) => {
            setShow(false);
            if (event.type === 'set' && selected) onChange(selected);
          }}
        />
      ) : null}
    </View>
  );
}

// "default" display fires a single 'set' event on selection on both platforms (unlike iOS
// spinner/inline, which fire continuously while scrolling and would close mid-interaction).
export function DateField(props: FieldProps) {
  return <BaseField {...props} mode="date" display="default" />;
}

export function TimeField(props: FieldProps) {
  return <BaseField {...props} mode="time" display="default" />;
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: spacing.md,
  },
  input: {
    borderWidth: 1,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.sm + 4,
    paddingVertical: spacing.sm + 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
});
