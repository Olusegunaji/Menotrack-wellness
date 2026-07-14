import React, { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { PurchasesPackage } from 'react-native-purchases';
import { Ionicons } from '@expo/vector-icons';
import { ScreenContainer } from '@/components/ScreenContainer';
import { Card } from '@/components/Card';
import { Button } from '@/components/Button';
import { useTheme } from '@/contexts/ThemeContext';
import { useSubscription } from '@/contexts/SubscriptionContext';
import { typography } from '@/constants/typography';
import { spacing, radius } from '@/constants/spacing';
import { RootStackParamList } from '@/navigation/types';

type Route = RouteProp<RootStackParamList, 'Paywall'>;

const FEATURES = [
  { icon: 'stats-chart-outline' as const, text: 'Full 30- and 90-day trend history' },
  { icon: 'document-text-outline' as const, text: 'Doctor-ready PDF symptom reports' },
  { icon: 'git-compare-outline' as const, text: 'Cycle & HRT correlation insights' },
  { icon: 'infinite-outline' as const, text: 'Unlimited symptom history' },
];

export function PaywallScreen() {
  const { theme } = useTheme();
  const navigation = useNavigation<any>();
  const route = useRoute<Route>();
  const { isPremium, offering, purchasePackage, restorePurchases } = useSubscription();
  const [busy, setBusy] = useState<string | null>(null);

  const buy = async (pkg: PurchasesPackage) => {
    setBusy(pkg.identifier);
    const success = await purchasePackage(pkg);
    setBusy(null);
    if (success) {
      navigation.goBack();
    }
  };

  const restore = async () => {
    setBusy('restore');
    const success = await restorePurchases();
    setBusy(null);
    if (success) {
      Alert.alert('Restored', 'Your premium access has been restored.');
      navigation.goBack();
    } else {
      Alert.alert('Nothing to restore', "We couldn't find a previous purchase for this account.");
    }
  };

  const packages = offering?.availablePackages ?? [];

  return (
    <ScreenContainer>
      <View style={styles.header}>
        <Ionicons name="sparkles-outline" size={32} color={theme.accentDark} />
        <Text style={[typography.headline, { color: theme.text, marginTop: spacing.sm, textAlign: 'center' }]}>
          {route.params?.feature ? `Unlock ${route.params.feature}` : 'MenoTrack Premium'}
        </Text>
        <Text style={[typography.body, { color: theme.textSecondary, textAlign: 'center', marginTop: spacing.xs }]}>
          Deeper insight into your patterns, whenever you need it.
        </Text>
      </View>

      <Card style={{ marginBottom: spacing.md }}>
        {FEATURES.map((f) => (
          <View key={f.text} style={styles.featureRow}>
            <Ionicons name={f.icon} size={20} color={theme.primary} />
            <Text style={[typography.body, { color: theme.text, marginLeft: spacing.sm }]}>{f.text}</Text>
          </View>
        ))}
      </Card>

      {isPremium ? (
        <Card>
          <Text style={[typography.bodyMedium, { color: theme.text, textAlign: 'center' }]}>You're all set — Premium is active.</Text>
        </Card>
      ) : packages.length > 0 ? (
        packages.map((pkg) => (
          <Card key={pkg.identifier} style={styles.packageCard}>
            <View style={{ flex: 1 }}>
              <Text style={[typography.bodyMedium, { color: theme.text }]}>{pkg.product.title}</Text>
              <Text style={[typography.small, { color: theme.textSecondary }]}>{pkg.product.priceString}</Text>
            </View>
            <Button
              label="Subscribe"
              variant="accent"
              fullWidth={false}
              loading={busy === pkg.identifier}
              onPress={() => buy(pkg)}
            />
          </Card>
        ))
      ) : (
        <Card>
          <Text style={[typography.small, { color: theme.textSecondary, textAlign: 'center' }]}>
            Premium pricing (roughly $7.99/month or $59.99/year) will appear here once App Store / Play Store
            products are configured. You still get full Premium access during your free trial.
          </Text>
        </Card>
      )}

      <View style={{ marginTop: spacing.lg }}>
        <Button label="Restore purchases" variant="ghost" onPress={restore} loading={busy === 'restore'} />
        <Button label="Not now" variant="ghost" onPress={() => navigation.goBack()} />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  packageCard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
});
