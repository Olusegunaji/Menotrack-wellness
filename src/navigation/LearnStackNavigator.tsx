import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { LearnStackParamList } from './types';
import { LearnListScreen } from '@/screens/learn/LearnListScreen';
import { ArticleDetailScreen } from '@/screens/learn/ArticleDetailScreen';
import { useTheme } from '@/contexts/ThemeContext';

const Stack = createNativeStackNavigator<LearnStackParamList>();

export function LearnStackNavigator() {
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
      <Stack.Screen name="LearnList" component={LearnListScreen} options={{ title: 'Learn' }} />
      <Stack.Screen name="ArticleDetail" component={ArticleDetailScreen} options={{ title: '' }} />
    </Stack.Navigator>
  );
}
