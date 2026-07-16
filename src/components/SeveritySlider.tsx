import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Slider from '@react-native-community/slider';
import { useTheme } from '@/contexts/ThemeContext';
import { severityScale, SeverityLevel } from '@/constants/colors';
import { SEVERITY_LABELS } from '@/constants/symptoms';
import { fontFamily, typography } from '@/constants/typography';
import { spacing } from '@/constants/spacing';

interface SeveritySliderProps {
  value: SeverityLevel;
  onChange: (value: SeverityLevel) => void;
}

export function SeveritySlider({ value, onChange }: SeveritySliderProps) {
  const { theme } = useTheme();
  const color = severityScale[value];

  return (
    <View>
      <View style={styles.header}>
        <Text style={[typography.bodyMedium, { color: theme.text }]}>Severity</Text>
        <View style={[styles.badge, { backgroundColor: color }]}>
          <Text style={[typography.small, { color: theme.palette.neutral900, fontFamily: fontFamily.sans.bold }]}>
            {value} · {SEVERITY_LABELS[value]}
          </Text>
        </View>
      </View>
      <Slider
        style={styles.slider}
        minimumValue={1}
        maximumValue={5}
        step={1}
        value={value}
        onValueChange={(v) => onChange(v as SeverityLevel)}
        minimumTrackTintColor={color}
        maximumTrackTintColor={theme.border}
        thumbTintColor={color}
      />
      <View style={styles.ticks}>
        {[1, 2, 3, 4, 5].map((n) => (
          <Text key={n} style={[typography.caption, { color: theme.textMuted }]}>
            {n}
          </Text>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  badge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: 999,
  },
  slider: {
    width: '100%',
    height: 40,
  },
  ticks: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
    marginTop: -4,
  },
});
