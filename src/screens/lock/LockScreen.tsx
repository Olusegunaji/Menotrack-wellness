import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/contexts/ThemeContext';
import { useAuthLock } from '@/contexts/AuthLockContext';
import { Button } from '@/components/Button';
import { typography } from '@/constants/typography';
import { spacing, radius } from '@/constants/spacing';

export function LockScreen() {
  const { theme } = useTheme();
  const { authenticate } = useAuthLock();
  const [failed, setFailed] = useState(false);

  const tryUnlock = async () => {
    const success = await authenticate();
    setFailed(!success);
  };

  useEffect(() => {
    // Kicks off the biometric prompt against the device's auth hardware on mount —
    // a genuine external-system side effect, not derived state.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    tryUnlock();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.background }]}>
      <View style={styles.content}>
        <View style={[styles.iconCircle, { backgroundColor: `${theme.primary}22` }]}>
          <Ionicons name="lock-closed-outline" size={40} color={theme.primary} />
        </View>
        <Text style={[typography.headline, { color: theme.text, textAlign: 'center', marginTop: spacing.lg }]}>
          MenoTrack is locked
        </Text>
        <Text style={[typography.body, { color: theme.textSecondary, textAlign: 'center', marginTop: spacing.sm }]}>
          {failed ? "That didn't work — try again." : 'Unlock to view your health data.'}
        </Text>
        <View style={styles.button}>
          <Button label="Unlock" onPress={tryUnlock} />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
  },
  iconCircle: {
    width: 88,
    height: 88,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  button: {
    marginTop: spacing.xl,
    width: '100%',
  },
});
