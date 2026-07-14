import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { RootStackParamList } from './types';
import { MainTabNavigator } from './MainTabNavigator';
import { OnboardingScreen } from '@/screens/onboarding/OnboardingScreen';
import { LockScreen } from '@/screens/lock/LockScreen';
import { PaywallScreen } from '@/screens/paywall/PaywallScreen';
import { ReportExportScreen } from '@/screens/report/ReportExportScreen';
import { useAppState } from '@/contexts/AppStateContext';
import { useAuthLock } from '@/contexts/AuthLockContext';
import { useTheme } from '@/contexts/ThemeContext';

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
  const { theme } = useTheme();
  const { onboardingComplete } = useAppState();
  const { lockEnabled, isUnlocked } = useAuthLock();

  const showLock = onboardingComplete && lockEnabled && !isUnlocked;

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {!onboardingComplete ? (
        <Stack.Screen name="Onboarding" component={OnboardingScreen} />
      ) : showLock ? (
        <Stack.Screen name="Lock" component={LockScreen} />
      ) : (
        <>
          <Stack.Screen name="Main" component={MainTabNavigator} />
          <Stack.Screen
            name="Paywall"
            component={PaywallScreen}
            options={{
              presentation: 'modal',
              headerShown: true,
              title: 'MenoTrack Premium',
              headerStyle: { backgroundColor: theme.surface },
              headerTintColor: theme.text,
            }}
          />
          <Stack.Screen
            name="ReportExport"
            component={ReportExportScreen}
            options={{
              presentation: 'modal',
              headerShown: true,
              title: 'Doctor Report',
              headerStyle: { backgroundColor: theme.surface },
              headerTintColor: theme.text,
            }}
          />
        </>
      )}
    </Stack.Navigator>
  );
}
