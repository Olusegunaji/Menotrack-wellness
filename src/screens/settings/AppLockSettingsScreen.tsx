import React, { useState } from 'react';
import { Switch, Text, View } from 'react-native';
import { ScreenContainer } from '@/components/ScreenContainer';
import { SectionHeader } from '@/components/SectionHeader';
import { Card } from '@/components/Card';
import { useTheme } from '@/contexts/ThemeContext';
import { useAuthLock } from '@/contexts/AuthLockContext';
import { typography } from '@/constants/typography';
import { spacing } from '@/constants/spacing';

export function AppLockSettingsScreen() {
  const { theme } = useTheme();
  const { lockEnabled, setLockEnabled, authenticate } = useAuthLock();
  const [busy, setBusy] = useState(false);

  const toggle = async (value: boolean) => {
    setBusy(true);
    if (!value) {
      const confirmed = await authenticate();
      if (!confirmed) {
        setBusy(false);
        return;
      }
    }
    await setLockEnabled(value);
    setBusy(false);
  };

  return (
    <ScreenContainer>
      <SectionHeader title="App lock" />
      <Card>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text style={[typography.bodyMedium, { color: theme.text, flex: 1, marginRight: spacing.sm }]}>
            Require Face ID, fingerprint, or passcode to open MenoTrack
          </Text>
          <Switch value={lockEnabled} onValueChange={toggle} disabled={busy} trackColor={{ true: theme.primary }} />
        </View>
        <Text style={[typography.small, { color: theme.textSecondary, marginTop: spacing.sm }]}>
          If your device has no biometrics or passcode set up, MenoTrack will not be able to lock — set one up in
          your device settings first.
        </Text>
      </Card>
    </ScreenContainer>
  );
}
