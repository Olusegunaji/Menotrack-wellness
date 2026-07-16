import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/contexts/ThemeContext';
import { radius, spacing } from '@/constants/spacing';
import { fontFamily, typography } from '@/constants/typography';

interface ChipProps {
  label: string;
  icon?: keyof typeof Ionicons.glyphMap;
  selected?: boolean;
  onPress?: () => void;
}

export function Chip({ label, icon, selected = false, onPress }: ChipProps) {
  const { theme } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.chip,
        {
          backgroundColor: selected ? theme.secondaryLight : theme.surfaceAlt,
          borderColor: selected ? theme.secondary : theme.border,
        },
      ]}
    >
      {icon ? (
        <Ionicons name={icon} size={16} color={selected ? theme.secondaryDark : theme.textSecondary} style={styles.icon} />
      ) : null}
      <Text
        style={[
          typography.small,
          { color: selected ? theme.secondaryDark : theme.textSecondary, fontFamily: fontFamily.sans.semibold },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.xs + 2,
    paddingHorizontal: spacing.sm + 2,
    borderRadius: radius.pill,
    borderWidth: 1,
    marginRight: spacing.sm,
    marginBottom: spacing.sm,
  },
  icon: {
    marginRight: 4,
  },
});
