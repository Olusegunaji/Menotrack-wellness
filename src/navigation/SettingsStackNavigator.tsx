import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SettingsStackParamList } from './types';
import { SettingsScreen } from '@/screens/settings/SettingsScreen';
import { ProfileScreen } from '@/screens/settings/ProfileScreen';
import { ExportDataScreen } from '@/screens/settings/ExportDataScreen';
import { ReminderSettingsScreen } from '@/screens/settings/ReminderSettingsScreen';
import { AppLockSettingsScreen } from '@/screens/settings/AppLockSettingsScreen';
import { AboutPrivacyScreen } from '@/screens/settings/AboutPrivacyScreen';
import { useTheme } from '@/contexts/ThemeContext';

const Stack = createNativeStackNavigator<SettingsStackParamList>();

export function SettingsStackNavigator() {
  const { theme } = useTheme();
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: theme.surface },
        headerTintColor: theme.text,
        headerShadowVisible: false,
        contentStyle: { backgroundColor: theme.background },
      }}
    >
      <Stack.Screen name="SettingsScreen" component={SettingsScreen} options={{ title: 'Settings' }} />
      <Stack.Screen name="Profile" component={ProfileScreen} options={{ title: 'My Profile' }} />
      <Stack.Screen name="ExportData" component={ExportDataScreen} options={{ title: 'Export & Reports' }} />
      <Stack.Screen name="ReminderSettings" component={ReminderSettingsScreen} options={{ title: 'Reminders' }} />
      <Stack.Screen name="AppLockSettings" component={AppLockSettingsScreen} options={{ title: 'App Lock' }} />
      <Stack.Screen name="AboutPrivacy" component={AboutPrivacyScreen} options={{ title: 'About & Privacy' }} />
    </Stack.Navigator>
  );
}
