export type RootStackParamList = {
  Onboarding: undefined;
  Lock: undefined;
  Main: undefined;
  Paywall: { feature?: string } | undefined;
  ReportExport: undefined;
};

export type HomeStackParamList = {
  HomeScreen: undefined;
  SymptomLog: { symptomKey?: string } | undefined;
};

export type LogStackParamList = {
  LogHub: undefined;
  SymptomLog: { symptomKey?: string } | undefined;
  CycleLog: undefined;
  MedicationList: undefined;
  MedicationForm: { medicationId?: string } | undefined;
  SleepLog: undefined;
};

export type TrendsStackParamList = {
  TrendsScreen: undefined;
  SymptomTrendDetail: { symptomKey: string };
};

export type LearnStackParamList = {
  LearnList: undefined;
  ArticleDetail: { articleId: string };
};

export type SettingsStackParamList = {
  SettingsScreen: undefined;
  Profile: undefined;
  ExportData: undefined;
  ReminderSettings: undefined;
  AppLockSettings: undefined;
  AboutPrivacy: undefined;
};

export type MainTabParamList = {
  HomeTab: undefined;
  TrendsTab: undefined;
  LogTab: undefined;
  LearnTab: undefined;
  SettingsTab: undefined;
};
