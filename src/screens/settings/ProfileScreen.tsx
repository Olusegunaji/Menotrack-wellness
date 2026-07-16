import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import { ScreenContainer } from '@/components/ScreenContainer';
import { ProfileQuestions, ProfileQuestionsValue } from '@/components/ProfileQuestions';
import { Button } from '@/components/Button';
import { spacing } from '@/constants/spacing';
import { getUserProfile, saveUserProfile } from '@/db/profileRepo';

const EMPTY_VALUE: ProfileQuestionsValue = { name: '', age: '', stage: null, hrtStatus: null, topSymptoms: [] };

export function ProfileScreen() {
  const [value, setValue] = useState<ProfileQuestionsValue>(EMPTY_VALUE);
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getUserProfile().then((profile) => {
      setValue({
        name: profile.name ?? '',
        age: profile.age !== null ? String(profile.age) : '',
        stage: profile.stage,
        hrtStatus: profile.hrtStatus,
        topSymptoms: profile.topSymptoms,
      });
      setLoaded(true);
    });
  }, []);

  const save = async () => {
    setSaving(true);
    const parsedAge = Number.parseInt(value.age, 10);
    await saveUserProfile({
      name: value.name.trim() ? value.name.trim() : null,
      age: Number.isFinite(parsedAge) && parsedAge > 0 ? parsedAge : null,
      stage: value.stage,
      hrtStatus: value.hrtStatus,
      topSymptoms: value.topSymptoms,
    });
    setSaving(false);
  };

  if (!loaded) return <ScreenContainer>{null}</ScreenContainer>;

  return (
    <ScreenContainer>
      <ProfileQuestions value={value} onChange={setValue} />
      <View style={{ marginTop: spacing.lg }}>
        <Button label="Save" onPress={save} loading={saving} />
      </View>
    </ScreenContainer>
  );
}
