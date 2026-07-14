import React from 'react';
import { Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ScreenContainer } from '@/components/ScreenContainer';
import { SectionHeader } from '@/components/SectionHeader';
import { Card } from '@/components/Card';
import { useTheme } from '@/contexts/ThemeContext';
import { typography } from '@/constants/typography';
import { spacing } from '@/constants/spacing';

const POINTS = [
  {
    icon: 'phone-portrait-outline' as const,
    title: 'Everything stays on your device',
    body: 'All your logs are stored in a local database on this phone. MenoTrack has no servers and no account system.',
  },
  {
    icon: 'cloud-offline-outline' as const,
    title: 'Nothing is transmitted',
    body: "MenoTrack never sends your health data anywhere. The only way data leaves your device is if you export or share it yourself.",
  },
  {
    icon: 'lock-closed-outline' as const,
    title: 'Optional biometric lock',
    body: 'You can require Face ID, fingerprint, or your device passcode to open the app, in Settings → App Lock.',
  },
  {
    icon: 'trash-outline' as const,
    title: 'You control deletion',
    body: 'You can permanently erase all data at any time from Settings — there is no way for anyone else to recover it afterward.',
  },
];

export function AboutPrivacyScreen() {
  const { theme } = useTheme();

  return (
    <ScreenContainer>
      <SectionHeader title="Privacy" />
      {POINTS.map((point) => (
        <Card key={point.title} style={{ marginBottom: spacing.sm }}>
          <View style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
            <Ionicons name={point.icon} size={22} color={theme.primary} style={{ marginTop: 2 }} />
            <View style={{ flex: 1, marginLeft: spacing.sm }}>
              <Text style={[typography.bodyMedium, { color: theme.text }]}>{point.title}</Text>
              <Text style={[typography.small, { color: theme.textSecondary, marginTop: 2 }]}>{point.body}</Text>
            </View>
          </View>
        </Card>
      ))}

      <SectionHeader title="About" />
      <Card>
        <Text style={[typography.bodyMedium, { color: theme.text }]}>MenoTrack Wellness</Text>
        <Text style={[typography.small, { color: theme.textSecondary, marginTop: spacing.xs }]}>Version 1.0.0</Text>
        <Text style={[typography.small, { color: theme.textMuted, marginTop: spacing.sm }]}>
          MenoTrack is an educational and self-tracking tool. It is not a medical device and does not provide medical
          advice or diagnosis. Always consult a healthcare professional about your symptoms and treatment.
        </Text>
      </Card>
    </ScreenContainer>
  );
}
