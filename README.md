# MenoTrack Wellness

A private, offline-first perimenopause & menopause symptom tracker for iOS and Android, built
with React Native + Expo.

## Privacy first

MenoTrack stores everything in a local SQLite database on your device (`expo-sqlite`). There is
no account, no login, and no server — nothing you log ever leaves your phone unless you
explicitly export or share it yourself (JSON/CSV backup, or a PDF doctor report). You can enable
Face ID / fingerprint / passcode app lock, and permanently delete all data at any time from
**Settings → Delete all data**.

## Requirements

- Node.js 20+
- The [Expo Go](https://expo.dev/go) app (for quick device testing) and/or Xcode / Android Studio
  for simulators
- This project targets **Expo SDK 57** — see `AGENTS.md` for the versioned docs link if you're
  changing native modules

## Setup

```bash
npm install
```

## Running the app

```bash
npx expo start        # then press i / a / w, or scan the QR code with Expo Go
npm run ios           # opens the iOS simulator directly
npm run android       # opens an Android emulator directly
npm run web           # runs in a browser (limited: no biometrics, notifications, or PDF sharing)
```

Because MenoTrack uses native modules (`expo-sqlite`, `expo-local-authentication`,
`expo-notifications`, `expo-print`, `expo-sharing`, `@react-native-community/datetimepicker`), a
full end-to-end test (biometric lock, PDF export, reminders) requires a simulator/device build
rather than Expo Go's web preview alone — Expo Go supports all of the above except native PDF
printing edge cases, which are best verified on a real build.

## Project structure

```
src/
  components/    Shared UI: Card, Button, Chip, SeveritySlider, ChartCard, DateTimeField, ...
  constants/     Theme (colors/typography/spacing), symptom list, subscription config
  content/       Static, locally-bundled educational articles (no external API)
  contexts/      Theme, onboarding/app state, biometric app-lock, RevenueCat subscription
  db/            SQLite schema + typed repositories (symptoms, cycles, medications, sleep, settings)
  navigation/    React Navigation stacks + the bottom tab bar
  screens/       One folder per tab: home, log, trends, learn, settings, plus onboarding/lock/paywall/report
  utils/         Date helpers, notifications scheduling, trend/correlation math, PDF + JSON/CSV export
```

## Subscription / RevenueCat

RevenueCat is wired up as a scaffold in `src/contexts/SubscriptionContext.tsx` with stub API keys
in `src/constants/subscription.ts`. To go live:

1. Create a RevenueCat project at [app.revenuecat.com](https://app.revenuecat.com) and replace
   `REVENUECAT_API_KEYS.ios` / `.android` in `src/constants/subscription.ts`.
2. In App Store Connect / Google Play Console, create subscription products matching
   `PRODUCT_IDS.monthly` (`menotrack_premium_monthly`) and `PRODUCT_IDS.annual`
   (`menotrack_premium_annual`), or update those constants to match whatever IDs you create.
3. In RevenueCat, create an entitlement called `premium` (matches `ENTITLEMENT_ID`) and an
   offering called `default` (matches `OFFERING_ID`) containing both packages.
4. Until this is configured, the app falls back gracefully: every new install gets a 7-day free
   trial (`FREE_TRIAL_DAYS`) with full Premium access, and the paywall shows static pricing copy
   instead of live packages.

Free tier is capped at `FREE_TIER_TREND_WINDOW_DAYS` (7 days) of trends; Premium unlocks 30/90-day
trends, cycle/HRT correlation insights, and PDF doctor reports.

## Notifications & permissions

Daily check-in reminders and medication reminders both request notification permission on first
use (`src/utils/notifications.ts`). Biometric app lock requests device authentication via
`expo-local-authentication` and fails open (doesn't lock the user out) if no biometrics/passcode
are enrolled on the device — this is a deliberate trade-off to avoid ever locking someone out of
their own health data.
