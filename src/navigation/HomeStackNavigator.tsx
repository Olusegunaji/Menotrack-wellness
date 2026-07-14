import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { HomeStackParamList } from './types';
import { HomeScreen } from '@/screens/home/HomeScreen';
import { SymptomLogScreen } from '@/screens/log/SymptomLogScreen';
import { useTheme } from '@/contexts/ThemeContext';

const Stack = createNativeStackNavigator<HomeStackParamList>();

export function HomeStackNavigator() {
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
      <Stack.Screen name="HomeScreen" component={HomeScreen} options={{ title: 'MenoTrack' }} />
      <Stack.Screen name="SymptomLog" component={SymptomLogScreen} options={{ title: 'Log Symptom' }} />
    </Stack.Navigator>
  );
}
