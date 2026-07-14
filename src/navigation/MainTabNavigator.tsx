import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { MainTabParamList } from './types';
import { HomeStackNavigator } from './HomeStackNavigator';
import { TrendsStackNavigator } from './TrendsStackNavigator';
import { LogStackNavigator } from './LogStackNavigator';
import { LearnStackNavigator } from './LearnStackNavigator';
import { SettingsStackNavigator } from './SettingsStackNavigator';
import { useTheme } from '@/contexts/ThemeContext';

const Tab = createBottomTabNavigator<MainTabParamList>();

const ICONS: Record<keyof MainTabParamList, { active: keyof typeof Ionicons.glyphMap; inactive: keyof typeof Ionicons.glyphMap }> = {
  HomeTab: { active: 'home', inactive: 'home-outline' },
  TrendsTab: { active: 'stats-chart', inactive: 'stats-chart-outline' },
  LogTab: { active: 'add-circle', inactive: 'add-circle-outline' },
  LearnTab: { active: 'book', inactive: 'book-outline' },
  SettingsTab: { active: 'settings', inactive: 'settings-outline' },
};

export function MainTabNavigator() {
  const { theme } = useTheme();
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: theme.primary,
        tabBarInactiveTintColor: theme.tabBarInactive,
        tabBarStyle: { backgroundColor: theme.tabBarBackground, borderTopColor: theme.border },
        tabBarIcon: ({ color, focused, size }) => {
          const icons = ICONS[route.name as keyof MainTabParamList];
          return <Ionicons name={focused ? icons.active : icons.inactive} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="HomeTab" component={HomeStackNavigator} options={{ title: 'Home' }} />
      <Tab.Screen name="TrendsTab" component={TrendsStackNavigator} options={{ title: 'Trends' }} />
      <Tab.Screen name="LogTab" component={LogStackNavigator} options={{ title: 'Log' }} />
      <Tab.Screen name="LearnTab" component={LearnStackNavigator} options={{ title: 'Learn' }} />
      <Tab.Screen name="SettingsTab" component={SettingsStackNavigator} options={{ title: 'Settings' }} />
    </Tab.Navigator>
  );
}
