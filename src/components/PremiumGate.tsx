import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTheme } from '@/contexts/ThemeContext';
import { useSubscription } from '@/contexts/SubscriptionContext';
import { Button } from './Button';
import { Card } from './Card';
import { typography } from '@/constants/typography';
import { spacing } from '@/constants/spacing';
import { RootStackParamList } from '@/navigation/types';

interface PremiumGateProps {
  feature: string;
  description: string;
  children: React.ReactNode;
}

export function PremiumGate({ feature, description, children }: PremiumGateProps) {
  const { theme } = useTheme();
  const { isPremium } = useSubscription();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  if (isPremium) return <>{children}</>;

  return (
    <Card style={styles.card}>
      <Ionicons name="lock-closed-outline" size={28} color={theme.accentDark} />
      <Text style={[typography.bodyMedium, { color: theme.text, marginTop: spacing.sm, textAlign: 'center' }]}>
        {feature} is a Premium feature
      </Text>
      <Text style={[typography.small, { color: theme.textSecondary, marginTop: spacing.xs, textAlign: 'center' }]}>
        {description}
      </Text>
      <View style={{ marginTop: spacing.md, width: '100%' }}>
        <Button label="See Premium" variant="accent" onPress={() => navigation.navigate('Paywall', { feature })} />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    alignItems: 'center',
    paddingVertical: spacing.lg,
  },
});
