import { getSetting, setSetting } from './settingsRepo';
import { UserProfile } from './types';

const KEY = 'user_profile';

const EMPTY_PROFILE: UserProfile = {
  name: null,
  age: null,
  stage: null,
  hrtStatus: null,
  topSymptoms: [],
};

export async function getUserProfile(): Promise<UserProfile> {
  const raw = await getSetting(KEY);
  if (!raw) return EMPTY_PROFILE;
  try {
    return { ...EMPTY_PROFILE, ...JSON.parse(raw) };
  } catch {
    return EMPTY_PROFILE;
  }
}

export async function saveUserProfile(profile: UserProfile): Promise<void> {
  await setSetting(KEY, JSON.stringify(profile));
}
