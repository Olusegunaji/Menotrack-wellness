import React, { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { ScreenContainer } from '@/components/ScreenContainer';
import { SectionHeader } from '@/components/SectionHeader';
import { Card } from '@/components/Card';
import { Chip } from '@/components/Chip';
import { Button } from '@/components/Button';
import { useTheme, ThemePreference } from '@/contexts/ThemeContext';
import { useSubscription } from '@/contexts/SubscriptionContext';
import { typography } from '@/constants/typography';
import { spacing } from '@/constants/spacing';
import { deleteAllData } from '@/db/dataManagement';
import { SettingsStackParamList } from '@/navigation/types';

type Navigation = NativeStackNavigationProp<SettingsStackParamList>;

const THEME_OPTIONS: { label: string; value: ThemePreference }[] = [
  { label: 'System', value: 'system' },
  { label: 'Light', value: 'light' },
  { label: 'Dark', value: 'dark' },
];

interface MenuItem {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  onPress: () => void;
}

export function SettingsScreen() {
  const { theme, preference, setPreference } = useTheme();
  const navigation = useNavigation<Navigation>();
  const rootNavigation = useNavigation<any>();
  const { isPremium, isTrialActive, trialDaysRemaining } = useSubscription();
  const [deleting, setDeleting] = useState(false);

  const menuItems: MenuItem[] = [
    { icon: 'person-outline', title: 'My Profile', onPress: () => navigation.navigate('Profile') },
    { icon: 'notifications-outline', title: 'Reminders', onPress: () => navigation.navigate('ReminderSettings') },
    { icon: 'lock-closed-outline', title: 'App Lock', onPress: () => navigation.navigate('AppLockSettings') },
    { icon: 'download-outline', title: 'Export & Reports', onPress: () => navigation.navigate('ExportData') },
    { icon: 'shield-checkmark-outline', title: 'About & Privacy', onPress: () => navigation.navigate('AboutPrivacy') },
  ];

  const confirmDeleteAll = () => {
    Alert.alert(
      'Delete all data?',
      'This permanently erases every symptom, cycle, medication, and sleep log on this device. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete everything',
          style: 'destructive',
          onPress: async () => {
            setDeleting(true);
            await deleteAllData();
            setDeleting(false);
            Alert.alert('Done', 'All MenoTrack data has been deleted from this device.');
          },
        },
      ]
    );
  };

  return (
    <ScreenContainer>
      <SectionHeader title="Subscription" />
      <Card>
        <Text style={[typography.bodyMedium, { color: theme.text }]}>
          {isPremium && !isTrialActive ? 'Premium active' : isTrialActive ? `Free trial · ${trialDaysRemaining} days left` : 'Free plan'}
        </Text>
        <Text style={[typography.small, { color: theme.textSecondary, marginTop: spacing.xs }]}>
          {isPremium
            ? 'You have full access to trend history, PDF reports, and correlation insights.'
            : 'Upgrade for full trend history, PDF doctor reports, and HRT correlation insights.'}
        </Text>
        <View style={{ marginTop: spacing.md }}>
          <Button
            label={isPremium ? 'Manage subscription' : 'See Premium'}
            variant="accent"
            onPress={() => rootNavigation.navigate('Paywall', {})}
          />
        </View>
      </Card>

      <SectionHeader title="Appearance" />
      <View style={styles.chipRow}>
        {THEME_OPTIONS.map((opt) => (
          <Chip key={opt.value} label={opt.label} selected={preference === opt.value} onPress={() => setPreference(opt.value)} />
        ))}
      </View>

      <SectionHeader title="General" />
      <Card style={{ padding: 0 }}>
        {menuItems.map((item, index) => (
          <Pressable
            key={item.title}
            onPress={item.onPress}
            style={[styles.row, index < menuItems.length - 1 && { borderBottomWidth: 1, borderBottomColor: theme.border }]}
          >
            <Ionicons name={item.icon} size={20} color={theme.textSecondary} />
            <Text style={[typography.bodyMedium, { color: theme.text, flex: 1, marginLeft: spacing.sm }]}>{item.title}</Text>
            <Ionicons name="chevron-forward" size={18} color={theme.textMuted} />
          </Pressable>
        ))}
      </Card>

      <SectionHeader title="Danger zone" />
      <Card>
        <Text style={[typography.small, { color: theme.textSecondary, marginBottom: spacing.sm }]}>
          Permanently erase all data stored on this device.
        </Text>
        <Button label="Delete all data" variant="outline" onPress={confirmDeleteAll} loading={deleting} />
      </Card>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  chipRow: {
    flexDirection: 'row',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
  },
});
