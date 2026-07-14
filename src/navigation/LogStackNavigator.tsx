import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { LogStackParamList } from './types';
import { LogHubScreen } from '@/screens/log/LogHubScreen';
import { SymptomLogScreen } from '@/screens/log/SymptomLogScreen';
import { CycleLogScreen } from '@/screens/log/CycleLogScreen';
import { MedicationListScreen } from '@/screens/log/MedicationListScreen';
import { MedicationFormScreen } from '@/screens/log/MedicationFormScreen';
import { SleepLogScreen } from '@/screens/log/SleepLogScreen';
import { useTheme } from '@/contexts/ThemeContext';

const Stack = createNativeStackNavigator<LogStackParamList>();

export function LogStackNavigator() {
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
      <Stack.Screen name="LogHub" component={LogHubScreen} options={{ title: 'Log' }} />
      <Stack.Screen name="SymptomLog" component={SymptomLogScreen} options={{ title: 'Log Symptom' }} />
      <Stack.Screen name="CycleLog" component={CycleLogScreen} options={{ title: 'Cycle Tracking' }} />
      <Stack.Screen name="MedicationList" component={MedicationListScreen} options={{ title: 'Medications & HRT' }} />
      <Stack.Screen name="MedicationForm" component={MedicationFormScreen} options={{ title: 'Medication' }} />
      <Stack.Screen name="SleepLog" component={SleepLogScreen} options={{ title: 'Sleep' }} />
    </Stack.Navigator>
  );
}
