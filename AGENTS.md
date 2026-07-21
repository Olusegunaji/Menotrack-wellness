# Expo HAS CHANGED

Read the exact versioned docs at https://docs.expo.dev/versions/v57.0.0/ before writing any code.

# MenoTrack reference

## Tech stack

- Expo SDK 57 (managed workflow + `expo-dev-client` for custom native builds via EAS), React Native 0.86, React 19.2, TypeScript (strict).
- Navigation: `@react-navigation` v7 — native-stack per feature area, one bottom-tab navigator wrapping them all.
- Persistence: `expo-sqlite` only. **There is no backend and no REST/GraphQL API** — all data lives on-device. "API calls" in this app means calling a `db/*Repo.ts` function, not fetching a network endpoint.
- Monetization: `react-native-purchases` (RevenueCat). API keys in `src/constants/subscription.ts` are stubs — replace before shipping.
- Auth/security: `expo-local-authentication` + `expo-secure-store` for the optional app-lock.
- Charts/export: `react-native-chart-kit`, `react-native-svg`, `expo-print`/`expo-sharing` for the doctor-report PDF.
- Path alias: `@/*` → `src/*` (declared in `tsconfig.json`, wired via `babel-plugin-module-resolver`).

## Folder conventions

```
src/
  components/   Reusable, presentational UI. No data fetching, no navigation logic besides an
                occasional useNavigation() for a single button (e.g. PremiumGate → Paywall).
  constants/    Design tokens (colors, spacing, typography) and static config (symptoms, subscription).
  content/      Static copy (learn articles) — data, not components.
  contexts/     App-wide state via React Context (see State management below).
  db/           SQLite layer. One `<domain>Repo.ts` file per table, plus client.ts (db singleton,
                id/timestamp helpers) and schema.ts (single SCHEMA_SQL string, CREATE TABLE IF NOT EXISTS).
  navigation/   One `<Area>StackNavigator.tsx` per tab, `MainTabNavigator` composing them,
                `RootNavigator` on top for onboarding/lock/paywall/report gating. Shared param
                lists live in navigation/types.ts.
  screens/      One folder per feature area, matching the stack navigators (home, log, trends,
                learn, settings, onboarding, lock, paywall, report).
  utils/        Pure functions: date formatting, insight/trend calculations, pdf/export builders,
                notification scheduling. No React, no navigation.
```

When adding a feature, a screen's folder should match the stack navigator it belongs to — don't add a new top-level screens/ folder without also adding a navigator for it.

## Naming conventions

- Components/screens/contexts: PascalCase filenames matching the exported symbol (`WellnessRing.tsx` exports `WellnessRing`, `ThemeContext.tsx` exports `ThemeProvider`/`useTheme`).
- Screens are suffixed `Screen` (`SymptomLogScreen`), navigators suffixed `Navigator`.
- Repo/util files: camelCase, suffixed by role (`symptomRepo.ts`, `dataManagement.ts`, `insights.ts`).
- DB layer: SQL columns and the TS row types mirroring them use `snake_case` (`logged_at`, `symptom_key`) because they're 1:1 with the schema. Everything above the repo boundary (function params, component props, context values) uses `camelCase` — repos translate at the boundary (see `CreateSymptomLogInput` in `symptomRepo.ts`).
- Hooks are `use<Thing>` and always throw if called outside their provider (`if (!ctx) throw new Error(...)`) — follow this exact pattern for any new context.

## State management

- **Local UI state**: `useState`/`useCallback` in the screen, nothing fancier.
- **Cross-cutting app state**: React Context, one per concern, each following the same shape:
  1. A `const KEY = '...'` for the settings/storage key (if persisted).
  2. Provider loads its initial value from SQLite in a `useEffect`, exposes a `loading` flag.
  3. A paired `use<X>()` hook throws outside its provider.
  4. Providers are composed in `App.tsx` (`Theme → AppState → AuthLock → Subscription → AppContent`) — order matters where one context's `loading` gates rendering of children.
- No Redux/Zustand/MobX — don't introduce one. Generic key/value persistence goes through `db/settingsRepo.ts` (`getSetting`/`setSetting`/`getSettingBool`/`setSettingBool`), which `ThemeContext`, `AppStateContext`, and `SubscriptionContext` all build on. Reach for that before inventing a new storage mechanism.
- Structured, queryable data (symptoms, cycles, meds, sleep) gets a real table + repo instead of a settings blob. Unstructured/rarely-queried data (user profile) is stored as a single JSON blob under `settings` via a dedicated repo (see `profileRepo.ts`) — that's a deliberate exception, not the default.

## "API calls" (the repo pattern)

Every table in `schema.ts` has a matching `db/<domain>Repo.ts` with this shape:

```ts
export async function create<Thing>(input: Create<Thing>Input): Promise<Thing> { ... }
export async function update<Thing>(id: string, updates: Partial<Pick<Thing, ...>>): Promise<void> { ... }
export async function delete<Thing>(id: string): Promise<void> { ... }
export async function get<Thing>sBetween(startIso: string, endIso: string): Promise<Thing[]> { ... }
export async function getAll<Thing>s(): Promise<Thing[]> { ... }
```

- Every repo function opens the db via `getDb()` from `client.ts` (lazy singleton, runs `SCHEMA_SQL` on first open) — never open a connection yourself.
- IDs via `newId()`, timestamps via `nowIso()` from `client.ts` — don't hand-roll either.
- Screens call repo functions directly (no service/hook layer in between); load data in a `useFocusEffect` or `useEffect` and hold it in local state.
- Adding a new data type = add a `CREATE TABLE IF NOT EXISTS` to `schema.ts` + a new `<domain>Repo.ts` following the shape above + a matching interface in `db/types.ts`.

## Patterns to follow when adding a feature

- **New screen**: add the component under `screens/<area>/`, add its route to the relevant `ParamList` in `navigation/types.ts`, register it in that area's stack navigator only (see the SymptomLog fix — a screen should be registered in exactly one navigator; reach it from other tabs via `rootNavigation.navigate('<Tab>', { screen: '<Screen>', params })`, not by re-registering it).
- **Gating a premium feature**: wrap the feature's content in `<PremiumGate feature="..." description="...">`, don't hand-roll `isPremium` checks in the screen.
- **New design tokens**: add to `constants/colors.ts` / `spacing.ts` / `typography.ts`, don't inline hex values or magic numbers in components. Terracotta is CTA-only, never used for error/danger states — this is a health app and should read as calming.
- Keep comments rare — only for non-obvious constraints (see existing comments in `schema.ts`, `SubscriptionContext.tsx`), not for restating what the code does.
- Run `npm run typecheck` and `npm run lint` before considering a change done; both are expected to pass clean.
