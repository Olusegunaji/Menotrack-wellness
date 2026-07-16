import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/contexts/ThemeContext';
import { useAppState } from '@/contexts/AppStateContext';
import { useAuthLock } from '@/contexts/AuthLockContext';
import { Button } from '@/components/Button';
import { ProfileQuestions, ProfileQuestionsValue } from '@/components/ProfileQuestions';
import { typography } from '@/constants/typography';
import { spacing, radius } from '@/constants/spacing';
import { saveUserProfile } from '@/db/profileRepo';

interface Step {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  body: string;
  accent: 'primary' | 'secondary' | 'accent';
}

const STEPS: Step[] = [
  {
    icon: 'leaf-outline',
    title: 'Welcome to MenoTrack',
    body: 'A calm, private space to track perimenopause and menopause symptoms — at your own pace, in your own words.',
    accent: 'primary',
  },
  {
    icon: 'lock-closed-outline',
    title: 'Your data stays on your device',
    body: "MenoTrack is fully offline. There's no account, no sign-up, and nothing is ever sent off your phone unless you choose to export or share it yourself.",
    accent: 'secondary',
  },
  {
    icon: 'pulse-outline',
    title: 'Log symptoms in seconds',
    body: 'Quick-log a hot flash with one tap, track your cycle and medications, and see gentle trends and patterns build up over time.',
    accent: 'accent',
  },
];

export function OnboardingScreen() {
  const { theme } = useTheme();
  const { completeOnboarding } = useAppState();
  const { setLockEnabled } = useAuthLock();
  const [step, setStep] = useState(0);
  const [lockChoice, setLockChoice] = useState<boolean | null>(null);
  const [profileValue, setProfileValue] = useState<ProfileQuestionsValue>({
    name: '',
    age: '',
    stage: null,
    hrtStatus: null,
    topSymptoms: [],
  });
  const isProfileStep = step === STEPS.length;
  const isLockStep = step === STEPS.length + 1;
  const isLastStep = isLockStep; // lock step is the final step

  const accentColorFor = (accent: Step['accent']) =>
    accent === 'primary' ? theme.primary : accent === 'secondary' ? theme.secondary : theme.accent;

  const finish = async () => {
    if (lockChoice) {
      await setLockEnabled(true);
    }
    const parsedAge = Number.parseInt(profileValue.age, 10);
    await saveUserProfile({
      name: profileValue.name.trim() ? profileValue.name.trim() : null,
      age: Number.isFinite(parsedAge) && parsedAge > 0 ? parsedAge : null,
      stage: profileValue.stage,
      hrtStatus: profileValue.hrtStatus,
      topSymptoms: profileValue.topSymptoms,
    });
    await completeOnboarding();
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.background }]}>
      <View style={styles.content}>
        {isProfileStep ? (
          <ScrollView style={styles.profileScroll} showsVerticalScrollIndicator={false}>
            <Text style={[typography.headline, { color: theme.text, marginTop: spacing.sm }]}>Tell us a bit about you</Text>
            <Text style={[typography.body, { color: theme.textSecondary, marginTop: spacing.xs, marginBottom: spacing.sm }]}>
              Every question here is optional and just helps personalize the app — skip anything you&apos;d rather not answer.
            </Text>
            <ProfileQuestions value={profileValue} onChange={setProfileValue} />
          </ScrollView>
        ) : !isLockStep ? (
          <View style={styles.stepBody}>
            <View style={[styles.iconCircle, { backgroundColor: `${accentColorFor(STEPS[step].accent)}22` }]}>
              <Ionicons name={STEPS[step].icon} size={40} color={accentColorFor(STEPS[step].accent)} />
            </View>
            <Text style={[typography.headline, { color: theme.text, textAlign: 'center', marginTop: spacing.lg }]}>
              {STEPS[step].title}
            </Text>
            <Text
              style={[
                typography.bodyLarge,
                { color: theme.textSecondary, textAlign: 'center', marginTop: spacing.sm },
              ]}
            >
              {STEPS[step].body}
            </Text>
          </View>
        ) : (
          <View style={styles.stepBody}>
            <View style={[styles.iconCircle, { backgroundColor: `${theme.primary}22` }]}>
              <Ionicons name="finger-print-outline" size={40} color={theme.primary} />
            </View>
            <Text style={[typography.headline, { color: theme.text, textAlign: 'center', marginTop: spacing.lg }]}>
              Keep it locked
            </Text>
            <Text
              style={[typography.bodyLarge, { color: theme.textSecondary, textAlign: 'center', marginTop: spacing.sm }]}
            >
              Since this is sensitive health data, you can require Face ID, fingerprint, or your device passcode to
              open MenoTrack. You can change this anytime in Settings.
            </Text>
            <View style={styles.lockChoices}>
              <Button
                label="Enable app lock"
                variant={lockChoice === true ? 'primary' : 'outline'}
                onPress={() => setLockChoice(true)}
                style={styles.lockButton}
              />
              <Button
                label="Not now"
                variant={lockChoice === false ? 'secondary' : 'ghost'}
                onPress={() => setLockChoice(false)}
                style={styles.lockButton}
              />
            </View>
          </View>
        )}

        <View style={styles.dots}>
          {[...STEPS, {}, {}].map((_, i) => (
            <View
              key={i}
              style={[
                styles.dot,
                { backgroundColor: i === step ? theme.primary : theme.border },
              ]}
            />
          ))}
        </View>

        <View style={styles.footer}>
          {!isLastStep ? (
            <Button label="Next" onPress={() => setStep((s) => s + 1)} />
          ) : (
            <Button label="Get Started" onPress={finish} disabled={lockChoice === null} />
          )}
          {step > 0 ? (
            <Button label="Back" variant="ghost" onPress={() => setStep((s) => Math.max(0, s - 1))} style={styles.backButton} />
          ) : null}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'space-between',
    padding: spacing.lg,
    paddingBottom: spacing.xl,
  },
  stepBody: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
  },
  profileScroll: {
    flex: 1,
  },
  iconCircle: {
    width: 88,
    height: 88,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lockChoices: {
    marginTop: spacing.xl,
    width: '100%',
  },
  lockButton: {
    marginBottom: spacing.sm,
  },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginHorizontal: 4,
  },
  footer: {
    width: '100%',
  },
  backButton: {
    marginTop: spacing.xs,
  },
});
