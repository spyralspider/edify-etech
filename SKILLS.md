# Edify Agent Operating Manual

## 1. Project Map

- `src/app/`: Expo Router screens and layouts. Route groups are `(auth)`, `(learner)`, and `(tutor)`.
- `src/app/(auth)/`: welcome, role selection, login, and registration.
- `src/app/(learner)/`: learner Stack, tab screens in `(tabs)/`, and full-screen tutor detail at `tutor/[id].tsx`.
- `src/app/(tutor)/`: tutor route group; currently a layout without tutor tools/screens.
- `src/components/ui/`: shared kit: `Button`, `Card`, `Input`, `Chip`, `Badge`, `Avatar`, `ProgressBar`, `Skeleton`, `EmptyState`, `TutorCard`, `SubjectCard`, `TopAppBar`, and `BottomNavBar`.
- `src/features/{auth,tutors,subjects,...}/`: domain types, API calls, hooks, and mock data. Keep screens thin and domain logic here.
- `src/hooks/`: shared hooks. `src/theme/tokens.ts`: colors, fonts, radii, and spacing.
- `src/lib/supabase.ts`: Supabase client construction/platform configuration.
- `supabase/migrations/`: Postgres schema, RLS policies, and seed data. Review migrations before applying to any linked project.
- `assets/`: app assets. `app.json`, `package.json`, and `AGENTS.md`: app config, dependencies, and repo-specific instructions.

There is no sprint-plan file in the repo currently. Read any sprint excerpt supplied with a task. If required acceptance criteria are missing, ask instead of inventing scope.

## 2. Design System Rules

- Import from `@/theme/tokens`; do not duplicate shared values in screens. Token groups are `colors`, `fonts`, `radius`, and `spacing`.
- Key colors: `primary` `#1A73E8`, `primaryDark` `#0052CC`, `primaryDeep` `#005BBF`, and `accent` `#9E4300`. Prefer semantic tokens (`textMuted`, `danger`, `success`, `surface`, border tokens) over ad hoc colors.
- Pair Plus Jakarta Sans headings (`headingBold`, `headingXBold`) with Lexend body (`body`, `bodySemi`, `bodyBold`). Use named font tokens, not platform defaults.
- Use `radius` and `spacing` tokens. Use plain React Native `StyleSheet`; do not introduce NativeWind or another styling system.
- Tactile primary buttons: primary fill, 4px bottom edge in `colors.primaryDark`; pressed state collapses the edge to 1px and offsets with `marginTop: 3`. Disabled state stays visibly disabled. Verify web and native behavior.
- Cards use `shadowOffset: { width: 0, height: 4 }`, `shadowRadius: 0`, and `elevation: 4`, with deliberate tokenized border/radius. Add a web shadow where needed. Do not nest decorative cards.
- Current `Button` dims on press but does not collapse its edge; current `Card` has a thick bottom border instead of this shadow. Treat these rules as the target when changing those components; do not combine styles accidentally.
- Reuse the kit before creating one-off controls: `Button` actions, `Input` fields, `Chip` filters, `Badge` status/tier, `Avatar` identity, `ProgressBar`, `Skeleton`, `EmptyState`, `TutorCard`, and `SubjectCard`. Keep `TopAppBar` and `BottomNavBar` shared.
- New components take data/callback props, use tokens, expose accessible labels/states, and handle relevant disabled/loading states. Keep navigation and business queries out of generic UI components.
- Use React Hook Form and Zod (installed dependencies) for new forms and inline field errors. Do not use alerts for ordinary validation feedback.

## 3. Routing Rules (Expo Router)

- Screens are files under `src/app/`. Parenthesized groups do not appear in URLs: `(auth)/login.tsx` maps to `/login`; `(learner)/(tabs)/home.tsx` maps to `/home`.
- `(learner)/_layout.tsx` owns a Stack. Its `(tabs)` child owns Tabs. `tutor/[id].tsx` is full-screen outside the tab bar. Preserve this structure.
- Route groups can collide. Do not add sibling screens resolving to the same public path (often duplicate `index.tsx` routes) without deliberately resolving the conflict.
- Add a screen under the group matching its access/layout; configure it in that group's `_layout.tsx` if required. Navigate with Expo Router, e.g. `router.push('/search')` or `router.push({ pathname: '/search', params: { subject } })`. Use typed paths/params and validate user-derived path data.
- Use `router.replace` for auth redirects and completed onboarding when back-navigation is inappropriate.
- Add a session gate through a `useSession` hook/provider. Root layout consumes that abstraction and must not import Supabase directly. No session entering `(learner)` or `(tutor)` redirects to `/`; a session entering `(auth)` redirects by profile role. Wait for initial session loading before redirecting to prevent loops.
- Tutor screens do not exist yet. Authenticated tutors must land on a deliberate coming-soon screen, not learner tabs.
- Match custom tab-bar props to the installed Expo Router API. Current SDK 58 provides `emitter` and `navigateToTab`; do not assume classic React Navigation's `navigation.emit` exists.

## 4. Data Layer Rules

- Supabase lives in `src/lib/supabase.ts`. Guard client creation with `typeof window !== 'undefined'` for Expo Router web SSR. Prefer a typed accessor/provider that clearly represents an unavailable server-side client. Never import Supabase directly in `src/app/_layout.tsx`; use an auth/session abstraction.
- Check `package.json` before Expo API work. This repo currently declares Expo `~58.1.4`, despite older notes mentioning SDK 54. Consult versioned docs for the installed SDK; do not rely on memory.
- Every domain should have `types.ts` (domain types), `api.ts` (raw Supabase calls and row mapping), and `hooks.ts` (TanStack Query wrappers). Existing subject types are colocated with tutor types; split them when the domain grows rather than duplicating types.
- API functions throw Supabase errors. Hooks own query keys, loading/error state, fallback policy, and mutation cache invalidation.
- Define `isSupabaseConfigured`. Mock fallback from `features/*/mock.ts` is allowed only when `!isSupabaseConfigured`, not for arbitrary query errors. Real connectivity, schema, and RLS failures must surface. Empty successful results are not automatically equivalent to an unconfigured backend.
- Mock data is a development fallback/seed, never source of truth. Do not present it as persisted account/transaction data without labeling it as demo content.
- Use TanStack Query for server state and Zustand only for light client state. Auth session is derived from Supabase; never create a parallel password/session system in Zustand.
- Validate user-controlled values. Never put a Supabase service-role key in the app bundle, `EXPO_PUBLIC_*`, client code, or committed files. Privileged operations belong in trusted server-side code such as Edge Functions.

## 5. Auth Rules (Critical)

- Supabase Auth is the only auth system. Never store, compare, or validate passwords in app code or a custom table.
- Registration uses `supabase.auth.signUp`, then creates `public.profiles` with `role`, name, birthdate, gender, university, degree, year_level, and interests. Handle partial completion if Auth succeeds but profile creation fails; make the state recoverable.
- Login uses `supabase.auth.signInWithPassword`. Show errors inline, not as alerts.
- Subscribe to `supabase.auth.onAuthStateChange` in a session provider/hook and unsubscribe on cleanup. Root route gating waits for initial session resolution.
- No session plus protected `(learner)` or `(tutor)` route redirects to `/`. A session on `(auth)` redirects to the correct role destination. Tutor role currently has no screens; route to the explicit coming-soon screen.
- Logout awaits `supabase.auth.signOut()` and handles errors before navigating to `/login`. Clear user-scoped query/cache state after sign-out.
- Store role in `public.profiles.role`. The client may set it only during initial profile creation; enforce immutability after signup through RLS/database logic or a controlled RPC. Never authorize from a route param or client-only role state.
- Enforce profile ownership with `auth.uid()` in RLS. If policy behavior is uncertain, stop and verify with the user/backend owner; do not broaden policies to make a screen work.

## 6. Database Rules

- Enable RLS on every user-facing table. Every new table needs least-privilege policies before use. Test allowed and denied access using `auth.uid()` ownership rules.
- Migrations live in `supabase/migrations/` with ordered prefixes (`001_`, `002_`, ...). Make them repeatable where practical: `create table if not exists`, drop named policies if they exist before recreating, and `on conflict do nothing` for seeds. The repo contains a timestamped, empty bookings stub; inspect it and do not assume it is a schema or overwrite it blindly.
- Keep schema and policies in migrations, not undocumented dashboard-only edits. Review the target/link before `supabase db push`; never apply to an unknown environment.
- Enforce booking transitions server-side in an Edge Function or DB function: `pending` → `awaiting_payment` → `confirmed` → `completed`, with terminal alternatives `cancelled` and `no_show`. Client requests transitions but cannot decide/bypass them.
- Prevent overlapping tutor bookings in Postgres using `btree_gist` and an exclusion constraint on `tutor_id` equality and `tstzrange` overlap. Client-side checks alone do not prevent races.
- Store XP as append-only `xp_events`; compute totals rather than storing a client-writable total.
- Store timestamps as UTC `timestamptz`; format for `Asia/Manila` at display time. Do not store timezone-less local wall-clock timestamps.
- For Storage, define bucket visibility and object policies explicitly; bind private paths to authenticated user IDs. For Realtime, authorize channel/table access with RLS and do not treat client events as authoritative state. Keep privileged rules in Edge Functions/database code.

## 7. Sprint Definition of Done

Use this as the release checklist; scale checks to the change and record pre-existing failures separately.

- Works on a real device through Expo Go where supported, and in the browser.
- No new Metro or browser DevTools console errors; exercise the relevant user flow, not only initial render.
- TypeScript check passes; ESLint is clean when configured; touched files are Prettier-formatted.
- New screens include loading, empty, and error states for async data, plus validation/disabled states where relevant.
- Backend changes include reviewed migration and RLS policies, verified against the intended Supabase environment. Never claim a migration was applied unless it was actually applied and checked.
- Demo-able: provide a concise 30-second walkthrough and expected result.
- Team release process is a PR to `main`, even solo. The agent must not commit, push, merge, or open a PR unless the user explicitly requests those Git actions; report remaining release steps.
- Report progress in a table: `item` / `status` / `evidence` (file path, test, or command output). Do not silently expand scope. If work likely exceeds 4–6 hours, propose a split or defer a piece first.

## 8. Common Failure Modes

- Missing direct `@expo/vector-icons` dependency can cause “Unable to resolve module.” Install the SDK-compatible version with `npx expo install @expo/vector-icons`, then restart with `npx expo start -c`.
- An unguarded Supabase client during web SSR can fail with `window is not defined`. Guard construction and keep it out of root layout.
- Catch-all query fallbacks hide broken credentials, schema, RLS, and connectivity. Fall back only when `!isSupabaseConfigured`; expose actual errors.
- Putting `home.tsx` directly under `(learner)` conflicts with the intended tab structure. Keep `(learner)/_layout.tsx` as Stack, `(learner)/(tabs)/_layout.tsx` as Tabs, and `tutor/[id].tsx` outside tabs.
- Expo Router tab-bar APIs change by SDK. Read installed package types/source before using `navigation.emit`; current SDK 58 supplies `emitter` and `navigateToTab`.
- Current `.gitignore` ignores `.env*.local` but not bare `.env`. Before adding secrets, ensure `.env` and local variants are ignored while a non-secret `.env.example` can be committed. Verify with `git check-ignore -v .env`; never commit a service-role key.
- After environment changes, restart with `npx expo start -c`. `EXPO_PUBLIC_*` values are public client configuration, never secrets.
- Windows may report “detected dubious ownership.” Only for a trusted path, use `git config --global --add safe.directory <path>`; do not disable Git safety globally.
- `npx expo lint` may prompt to configure ESLint if no config exists. Do not alter dependencies/config without approval; report lint unavailable until configured.
- Seeded tutors and static profile/XP values are demo data, not evidence that account, booking, or messaging backends are complete.

## 9. Session Workflow

1. Read this file, relevant sprint excerpt (if supplied), `AGENTS.md`, current worktree state when relevant, and target files before proposing/editing.
2. Verify Expo/React Native versions in `package.json`; consult matching official Expo docs. Check local types and neighboring implementations before choosing APIs.
3. State a narrow hypothesis about the controlling code path and one focused disconfirming check. Make the smallest testable change.
4. Immediately after the first substantive edit, run the cheapest focused validation. Then run applicable typecheck/lint/tests and distinguish baseline failures from regressions.
5. Use deterministic scripts for repetitive multi-file transforms only when safer than repeated edits; inspect every affected diff and validate. Use repo editing conventions for hand edits; never use bulk rewrites to conceal unrelated changes.
6. For backend/RLS/Edge Function behavior that cannot be verified locally, state what evidence is missing and ask rather than guessing.
7. Assess the DoD proportionately. Report progress as `item / status / evidence`; finish with changed files, validation, limitations, and a 30-second demo path.
8. Keep scope aligned to the requested sprint. If likely to exceed 4–6 hours, propose splitting/deferment before expanding work.

## 10. Commands Cheat Sheet

Run from the `edify-etech` repo root. This repo has `package-lock.json` and no Bun lockfile; check current package files before choosing commands.

- Start: `npx expo start`; clear Metro cache: `npx expo start -c`; diagnose: `npx expo-doctor`.
- Add Expo/native package: `npx expo install <package>`; pure JS package: `npm install <package>`.
- Typecheck: `npx tsc --noEmit`.
- Lint when configured: `npx eslint . --fix`; format: `npx prettier --write <file-or-glob>`. Do not accept interactive ESLint setup without approval.
- Create/apply migrations: `supabase migration new <name>`; `supabase db push` only after reviewing the target/link and migration.
- Windows clipboard: `Get-Content <file> -Raw | Set-Clipboard`.
- Verify secret ignore: `git check-ignore -v .env`.

Git actions are user-authorized only. Inspect `git status`; stage explicit paths rather than `git add .`; commit/push only when requested. After explicit authorization, use `git add <specific-paths>`, `git commit -m "<message>"`, and `git push`.