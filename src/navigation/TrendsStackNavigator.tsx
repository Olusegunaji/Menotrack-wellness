import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { TrendsStackParamList } from './types';
import { TrendsScreen } from '@/screens/trends/TrendsScreen';
import { SymptomTrendDetailScreen } from '@/screens/trends/SymptomTrendDetailScreen';
import { useTheme } from '@/contexts/ThemeContext';

const Stack = createNativeStackNavigator<TrendsStackParamList>();

export function TrendsStackNavigator() {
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
      <Stack.Screen name="TrendsScreen" component={TrendsScreen} options={{ title: 'Trends & Insights' }} />
      <Stack.Screen name="SymptomTrendDetail" component={SymptomTrendDetailScreen} options={{ title: 'Symptom Detail' }} />
    </Stack.Navigator>
  );
}
