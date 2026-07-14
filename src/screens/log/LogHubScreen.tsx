import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { ScreenContainer } from '@/components/ScreenContainer';
import { useTheme } from '@/contexts/ThemeContext';
import { typography } from '@/constants/typography';
import { spacing, radius, shadow } from '@/constants/spacing';
import { LogStackParamList } from '@/navigation/types';

type Navigation = NativeStackNavigationProp<LogStackParamList>;

interface HubItem {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  subtitle: string;
  color: 'primary' | 'secondary' | 'accent';
  onPress: (navigation: Navigation) => void;
}

const ITEMS: HubItem[] = [
  {
    icon: 'pulse-outline',
    title: 'Symptom',
    subtitle: 'Log a symptom and its severity',
    color: 'primary',
    onPress: (nav) => nav.navigate('SymptomLog', {}),
  },
  {
    icon: 'water-outline',
    title: 'Cycle',
    subtitle: 'Track your period and see predictions',
    color: 'secondary',
    onPress: (nav) => nav.navigate('CycleLog'),
  },
  {
    icon: 'medkit-outline',
    title: 'Medication & HRT',
    subtitle: 'Log a dose or manage reminders',
    color: 'accent',
    onPress: (nav) => nav.navigate('MedicationList'),
  },
  {
    icon: 'bed-outline',
    title: 'Sleep',
    subtitle: 'Log hours, quality, and night sweats',
    color: 'primary',
    onPress: (nav) => nav.navigate('SleepLog'),
  },
];

export function LogHubScreen() {
  const { theme } = useTheme();
  const navigation = useNavigation<Navigation>();

  const colorFor = (color: HubItem['color']) =>
    color === 'primary' ? theme.primary : color === 'secondary' ? theme.secondary : theme.accent;

  return (
    <ScreenContainer>
      <Text style={[typography.title, { color: theme.text, marginBottom: spacing.sm }]}>What would you like to log?</Text>
      {ITEMS.map((item) => (
        <Pressable
          key={item.title}
          onPress={() => item.onPress(navigation)}
          style={[
            styles.row,
            { backgroundColor: theme.card, borderColor: theme.border },
            theme.mode === 'light' ? shadow.card : null,
          ]}
        >
          <View style={[styles.iconCircle, { backgroundColor: `${colorFor(item.color)}22` }]}>
            <Ionicons name={item.icon} size={24} color={colorFor(item.color)} />
          </View>
          <View style={styles.textWrap}>
            <Text style={[typography.bodyMedium, { color: theme.text }]}>{item.title}</Text>
            <Text style={[typography.small, { color: theme.textSecondary }]}>{item.subtitle}</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={theme.textMuted} />
        </Pressable>
      ))}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    marginBottom: spacing.sm,
  },
  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textWrap: {
    flex: 1,
    marginLeft: spacing.sm,
  },
});
