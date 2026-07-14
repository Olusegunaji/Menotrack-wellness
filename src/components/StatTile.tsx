import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/contexts/ThemeContext';
import { Card } from './Card';
import { typography } from '@/constants/typography';
import { spacing } from '@/constants/spacing';

interface StatTileProps {
  icon?: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
  accentColor?: string;
}

export function StatTile({ icon, label, value, accentColor }: StatTileProps) {
  const { theme } = useTheme();
  const color = accentColor ?? theme.primary;
  return (
    <Card style={styles.card}>
      {icon ? <Ionicons name={icon} size={20} color={color} style={styles.icon} /> : null}
      <Text style={[typography.headline, { color: theme.text }]}>{value}</Text>
      <Text style={[typography.caption, { color: theme.textSecondary }]}>{label}</Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    alignItems: 'flex-start',
  },
  icon: {
    marginBottom: spacing.xs,
  },
});
