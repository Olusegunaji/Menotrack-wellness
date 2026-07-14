import 'react-native-gesture-handler';
import React from 'react';
import { View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { ThemeProvider, useTheme } from '@/contexts/ThemeContext';
import { AppStateProvider, useAppState } from '@/contexts/AppStateContext';
import { AuthLockProvider, useAuthLock } from '@/contexts/AuthLockContext';
import { SubscriptionProvider } from '@/contexts/SubscriptionContext';
import { RootNavigator } from '@/navigation/RootNavigator';
import '@/utils/notifications';

function AppContent() {
  const { theme } = useTheme();
  const { loading: appStateLoading } = useAppState();
  const { loading: lockLoading } = useAuthLock();

  if (appStateLoading || lockLoading) {
    return <View style={{ flex: 1, backgroundColor: theme.background }} />;
  }

  return (
    <>
      <StatusBar style={theme.mode === 'dark' ? 'light' : 'dark'} />
      <NavigationContainer>
        <RootNavigator />
      </NavigationContainer>
    </>
  );
}

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ThemeProvider>
          <AppStateProvider>
            <AuthLockProvider>
              <SubscriptionProvider>
                <AppContent />
              </SubscriptionProvider>
            </AuthLockProvider>
          </AppStateProvider>
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
