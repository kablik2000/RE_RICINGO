# Changelog

All notable project changes. Format based on [Keep a Changelog](https://keepachangelog.com/).

## [Unreleased]

### Fixed

- 2026-12-06 — Profil showed "Verze aplikace 0.1.0" in every release: the version was written in
  `app.config.ts`. It now comes from the release tag (`RICI_VERSION`, passed by the release
  workflow to the web image and by the APK script from the latest tag), and Android's
  `versionCode` follows from it (1.2.3 → 10203). Local builds say 0.0.0.
- 2026-12-06 — Web app on iPhone: the tab bar ran under the home indicator (the bar for swiping
  home covered Domů, Lekce…). Expo Router reports zero safe-area insets on the web; the web app
  now measures the browser's own (`src/core/ui/screen-edges.web.tsx`), so the tab bar, headers
  and footers keep clear of the home indicator, the notch and the rounded corners.
- 2026-11-26 — Studio "Můj účet": the browser's password manager filled in the current
  password by itself, so anyone with the browser open could change it. The field is now typed
  by hand (no autofill).
- 2026-11-26 — CI failed on `main` since 2026-11-23 (`pnpm lint`): on CI `process.env.RICI_API_URL`
  in `apps/mobile/app.config.ts` typed as `any`. It is now read as `unknown` and checked.
- 2026-11-23 — Studio "Smazat" and "Zrušit zveřejnění" could silently do nothing: they asked
  with the browser's `confirm()`, which a browser may suppress ("prevent this page from creating
  additional dialogs"). They now use an in-page Material dialog.
- 2026-11-23 — Root scripts (`verify`, `test`, `typecheck`, `studio:dev`) failed with
  "'pnpm' is not recognized" when pnpm was only available through Corepack; they now call
  `corepack pnpm`. The VS Code task for the Studio is now named
  "Teacher Studio (web administrace): start".
- 2026-11-23 — Teacher Studio opened from another device (`http://<PC IP>:3000`) rendered but
  did not react to clicks: the Next.js dev server blocks its scripts for other hosts than
  localhost. `next.config.ts` now allows this PC's local network addresses (`allowedDevOrigins`).
- 2026-11-23 — Studio lesson check said only "Seznam je prázdný." for a sentence without parts;
  it now says that the sentence has no parts and how to add them (also for an empty dialogue
  or turn).
- 2026-11-23 — Android demo pronunciation was always English: `expo-speech` turns the tag `it-IT`
  into an invalid Java locale and falls back to the device language. Android now passes `it`.
- 2026-11-23 — Jest worker no longer leaks after tests (query cache GC timers disabled in
  `renderWithProviders`).

### Added

- 2026-12-06 — Web app: when a new version is downloaded, Home shows "Je tu nová verze
  aplikace" with **Aktualizovat**, which switches to it at once (lessons, progress and the
  session stay). An app left open is checked again when it comes back to the screen.
- 2026-11-27 — **Student app on the web** (ADR-0019): an installable web app (PWA) at
  `app.rici.esprog.eu` from the same code — lessons, progress and the session kept in the
  browser (IndexedDB, localStorage), a service worker so it starts offline, manifest and icons
  for "Přidat na plochu", a hint on Home how to install it, the API on the same address. New
  `rici-web` image in the release; DNS record and the updated `deploy.sh` needed on the server
  (it pulls only the services a tag defines, so a rollback to a release without the web app
  still works).
- 2026-11-27 — **Home page** (ADR-0018, owner's sketch): greeting over a Roman illustration,
  "Procházet sbírku lekcí", Tematické okruhy / Úrovně / Všechny lekce, "Doporučujeme začít";
  for signed-in students **"Od vaší lektorky"** — the lecturer's recommendations, also offline:
  a lesson opens it, practice opens the topic or the whole lesson, words open practice of exactly
  those words. **Lesson themes**: chosen in the Studio (Informace o lekci → Téma), the app lists
  lessons by theme and by level.
- 2026-11-27 — **Practice** (ADR-0017): the app's Procvičování tab generates exercises from the
  lessons — vocabulary review, dialogues, listening, grammar (fill in the form) and translations
  (build the sentence from tiles); _Doporučené_ shows what is due across lessons, _Podle lekcí_
  per lesson and grammar topic. Sessions of 10 with green/red feedback, the solution and a
  summary; progress per item is kept on the device and schedules reviews (1–60 days). Studio:
  new lesson editor tab _Procvičování_ with a preview of every exercise and checkboxes to leave
  sentences and words out (optional `practice` field in the lesson bundle).
- 2026-11-26 — **Android app to download** (ADR-0016): signed release APK at
  `https://rici.esprog.eu/app` with an install guide; new app icon in the italstinarici.cz
  brand; application ID `eu.esprog.rici`; release signing through a config plugin with the key
  outside the repository; build script `apps/mobile/scripts/build-release-apk.ps1`.
- 2026-11-26 — `import-lesson --draft`: imports a lesson file as an unpublished draft to check
  and publish in the Studio (also incomplete ones; their problems are listed). Without the
  flag the lesson is published as before.
- 2026-11-26 — **Statistics in the Teacher Studio** ("Statistiky"): main numbers (lessons,
  sentences, words, grammar topics, students and how many used the app in the last 7 and 30
  days, recommendations), lessons by level and status, invitations by state, and new students
  and published lesson versions per month for the last 12 months. API:
  `GET /api/v1/studio/statistics`. Learning results need progress sync from the app first.
- 2026-11-26 — **Change your own password in the Teacher Studio:** the avatar in the top bar
  opens "Můj účet" with the account details and a password form (current password, new one
  twice). New API endpoint `POST /api/v1/auth/password`: the current password is checked and
  throttled like a sign-in, other sessions of the account end, this one stays signed in.
- 2026-11-26 — **Teacher Studio on phones:** below 840 px the navigation hides behind a menu
  button (modal drawer, closes on navigation, Escape or a tap outside), pages use tighter
  margins and the lesson editor stacks into one column.
- 2026-11-26 — **Hosting on our VPS** (ADR-0015, supersedes ADR-0014 before Render was ever
  deployed): the Studio has a Docker image (`apps/studio/Dockerfile`, Next.js standalone); a tag
  `vX.Y.Z` runs CI, builds the API and Studio images in GitHub Actions, pushes them to GHCR and
  deploys them to `esprog-vps` over SSH (`.github/workflows/release.yml`, `deploy/deploy.sh`:
  migrations, health checks, automatic return to the previous version; a manual run redeploys an
  older version). Production stack in `deploy/compose.yaml` behind a shared Caddy with HTTPS
  (`rici.esprog.eu`, `api.rici.esprog.eu`). `render.yaml` and the Render guide are removed; guide
  `docs/setup/NASAZENI_VPS.md`.
- 2026-11-25 — **Hosting on Render** (ADR-0014): `render.yaml` Blueprint creates PostgreSQL, the
  API and the Teacher Studio in Frankfurt in one step (New → Blueprint); migrations run before
  each deploy, deploys follow CI. The API accepts `postgres://` database URLs (switched to
  psycopg 3) and, with `TRUSTED_PROXY_HOPS`, takes the client address from the load balancer.
  The Studio reaches the API on the private network (`RICI_API_HOSTPORT`). Guide:
  `docs/setup/NASAZENI_RENDER.md`.
- 2026-11-25 — **Recommendations per student** (ADR-0013, step 4): in the Studio, a student's
  page (Studenti → name) recommends a lesson, practice (a whole lesson or one grammar topic) or
  chosen words of a lesson, with an optional note, and lists and removes recommendations. Lessons
  for students only that are recommended to a student download into that student's app after
  sign-in and leave it after sign-out. API: `GET /api/v1/studio/students/<id>`,
  `/recommendation-options`, `POST|DELETE /students/<id>/recommendations`,
  `GET /api/v1/student/recommendations`; the content catalog accepts the student's token.
- 2026-11-25 — **Student sign-in in the app** (ADR-0013, step 3): Profile → "Účet studenta" with
  "Mám pozvánku" (invitation code + new password creates the account) and "Přihlásit se" (e-mail
  and password on any device); "Moje zařízení" lists the devices (at most 3; a 4th sign-in asks
  which device to sign out) and signs them out; the session token is kept in `expo-secure-store`
  (Keychain / Keystore, not in backups; needs a new development build). Studio: devices per
  student and "Odhlásit všude". API: `/api/v1/student/invitations/accept`, `/login`, `/logout`,
  `/me`, `/devices/<id>`, `DELETE /api/v1/studio/students/<id>/sessions`; an existing student
  joins another teacher only with their current password; wrong codes are throttled per address.
  Design system: `TextField`.
- 2026-11-24 — **Students and invitations in the Teacher Studio** (ADR-0013, step 2): page
  "Studenti" (enabled in the navigation) with the teacher's students and open invitations;
  "Pozvat studenta" sends an e-mail with a one-time code (12 characters, 14 days, only its hash
  is stored); students under 15 need the teacher's confirmation of the parents' consent; resend
  (new code), revoke, remove a student. The overview counts the teacher's students. API:
  `/api/v1/studio/students`, `/invitations`, SMTP settings (`SMTP_*`, `MAIL_FROM`), migration
  `0005_students_and_invitations`. Accepting an invitation in the app is step 3.
- 2026-11-24 — **Lesson visibility** (ADR-0013, step 1): the Studio editor has "Pro všechny /
  Jen studenti" next to the tabs (with a confirmation) and the lesson list a "Pro koho" column.
  The content API serves only public lessons, in every environment and without an account; a
  lesson switched to students only leaves the catalog at once (and the app removes it). New
  lessons are for students only; lessons already published stay public. API:
  `PUT /api/v1/studio/lessons/<id>/visibility`, migration `0004_lesson_visibility`. Student-app
  texts no longer assume a lecturer.
- 2026-11-24 — Product decision recorded (ADR-0013): the app is for everyone without an account;
  students sign in only by invitation and see their lecturer's recommendations; the lecturer
  chooses per lesson whether it is public. Plan section "Public app & lecturer recommendations".
- 2026-11-23 — **Sign-in to the Teacher Studio** (ADR-0012): operator-created teacher accounts in
  organizations (`flask create-teacher`, VS Code task "Teacher Studio: create a teacher account"),
  Argon2id passwords of at least 15 characters, sign-in throttling, server-side sessions (2 h idle,
  12 h maximum) in an `httpOnly`, `SameSite=Strict` cookie, sign-out, lessons scoped to the
  teacher's organization, Content Security Policy with nonces and security headers. The Studio
  endpoints now need a session in every environment. API: `/api/v1/auth/login|logout|me`,
  migration `0003_accounts`. `backend:seed` imports the demo lesson into organization "RICI".
- 2026-11-23 — **Deleting lessons in the Studio** ("Smazat" in the editor, with a confirmation):
  a draft that was never published is deleted; a published lesson must be unpublished first and
  is then archived, its versions kept. API: `DELETE /api/v1/studio/lessons/<id>`.
- 2026-11-23 — **Student app shows what an update changed**: after lessons were downloaded or
  removed without asking (Wi-Fi), Home, Lessons and Profile show "Lekce jsou aktualizované" with
  the new, changed and removed lessons until the student taps OK. The app now checks for updates
  on every return to the foreground (previously only after 15 minutes).
- 2026-11-23 — **Unpublishing lessons**: the Studio editor has "Zrušit zveřejnění" (with a
  confirmation); the lesson is hidden from students ("Skryto studentům · vN", filter "Skryté"),
  its draft and published versions stay, and "Znovu zveřejnit" restores it (the same version if
  the draft did not change). API: `POST /api/v1/studio/lessons/<id>/unpublish`, migration
  `0002_lesson_unpublished_at`. The student app removes lessons that are no longer in the
  catalog at the next update check (an open lesson after the student leaves it).
- 2026-11-23 — **Student app downloads published lessons and works offline** (M7 start, Q-18):
  lessons live in an on-device SQLite store (seeded with the bundled demo lesson); the app
  checks the API's new content catalog (`/api/v1/content`) at start, on return and when the
  connection changes, downloads updates on Wi-Fi automatically and offers them on mobile data
  (banner on Home and Lessons). Profile → **Aktualizace lekcí** lets the student choose
  _Automaticky přes Wi-Fi_ / _Vždy automaticky_ / _Vždy se zeptat_ and check manually. An open
  lesson is never swapped mid-lesson. New native modules `expo-sqlite`, `expo-network` → a new
  development build is required.
- 2026-11-23 — **Teacher Studio built to the approved design** (ADR-0011): overview dashboard
  with real counts, lessons list with filters and search, new-lesson form, and the lesson
  editor (dialogue tree, sentence and segment editing with layered explanations, vocabulary and
  grammar tabs, lesson info, live phone preview, autosave, check, publish).
  Backend: `lessons` + immutable `lesson_versions` (Alembic migration, trigger), semantic lesson
  checks in Python, Studio endpoints (development only until auth), demo lesson import
  (`pnpm backend:seed`), tests against PostgreSQL (also in CI).
- 2026-11-23 — **Teacher Studio shell** (`apps/studio`, Next.js 16): overview page with the
  backend status, shared design tokens as CSS variables (`@ricingo/design-system/web`), same
  typefaces as the app, Vitest, own ESLint config, CI build.
- 2026-11-23 — **One lesson schema for TypeScript and Python:** JSON Schema generated from the
  zod schema, committed for the API; the Flask API validates lesson structure with it.
- 2026-11-23 — **Backend skeleton (ADR-0010).** `services/api` (Flask, SQLAlchemy, psycopg,
  gunicorn; uv, Ruff, mypy, pytest) with `/api/v1/health`; `compose.yaml` (PostgreSQL 17, Mailpit,
  API), `.env.example`, VS Code backend tasks, CI job with Docker image build; Docker install guide
  `docs/setup/INSTALACE_DOCKERU.md`. Verified in Docker on the dev PC (health check reports the database `ok`).
- 2026-11-23 — **Visual design v1 (ADR-0009).**
  - Roboto + Noto Serif typefaces, Material Symbols / SF Symbols icons, vector lesson artwork.
  - Design system: `Icon`, `IconButton`, `ListItem`, `SearchField`, `FilterChip`, Button icons
    and sizes, Card variants and tones, Screen hero / top bar / footer, new type roles,
    illustration colours.
  - Lessons: greeting, highlighted first lesson, list with artwork. Lesson intro: hero
    illustration, stats, grammar list. Sentence study: tappable words with one analysis panel,
    progress header, fixed previous / next. Full dialogue and vocabulary restyled; vocabulary
    gained search and filters.
  - Czech plural forms in i18n (`tPlural`).
  - Navigation: new **Domů** tab (content to be designed; shows a "being prepared" note), tab
    labels always visible.
- 2026-11-23 — **Italian voice check for demo pronunciation.**
  - When the device has no Italian text-to-speech voice, pronunciation controls are replaced by a
    notice ("Chybí italský hlas") instead of playing English-accented Italian.
  - Android: one tap opens the speech engine's voice download; the status is re-checked when the
    app returns to the foreground or on "Zkontrolovat znovu". iOS/web: where to get the voice.
  - First local native module `apps/mobile/modules/tts-voice-data` (ADR-0008).
- 2026-11-22 — **Demo: "Al bar" lesson slice.**
  - `packages/domain`: lesson-bundle schema (zod) with layered explanations, grammar topics and
    lexemes; semantic content validator; reading-order and vocabulary queries.
  - Demo lesson "Al bar" bundled with the app (12 sentences, developer-drafted explanations
    pending lecturer review).
  - Data layer: `LessonRepository` with a bundled demo implementation, TanStack Query hooks.
  - Screens: lesson list and intro, sentence-by-sentence analysis, full dialogue, vocabulary.
  - Pronunciation through device text-to-speech (demo, normal + slow speed).
  - Design system: Card, Chip, Disclosure, ProgressBar.
  - VS Code `tasks.json` for verifying, running (Metro, web, emulator) and building (local
    Android, EAS cloud).
  - Provisional application ID `com.ricingo.mobile` for local builds.
- 2026-11-22 — **M1 Foundation.**
  - pnpm workspace (`apps/*`, `packages/*`), Node 22, strict shared TypeScript config.
  - `apps/mobile`: Expo SDK 58 / React Native 0.88 app with Expo Router, development-client
    workflow, `app.config.ts` with `APP_ENV` (development / preview / production), EAS build
    profiles and channels.
  - `packages/design-system`: palette, light/dark colour roles (WCAG AA verified by tests),
    typography with learning-content roles, spacing, radius, sizes, elevation, motion; theme
    provider; Text, Button, Surface, Screen, Loading/Empty/Error state components.
  - App core: validated runtime config, `AppError` + error presentation, route error boundaries,
    telemetry port (console adapter), typed Czech i18n catalog.
  - Navigation shell: student tab group (Lekce, Slovník, Procvičování, Profil) with empty states,
    profile with build info, not-found route.
  - Quality: ESLint (type-checked, import boundaries), Prettier, Jest + React Native Testing
    Library (65 tests), GitHub Actions CI workflow.
- 2026-11-22 — Phase 1 analysis documentation: `docs/ARCHITECTURE.md`, `docs/DEVELOPMENT_PLAN.md`,
  ADRs 0001–0007 in `docs/DECISIONS/`, `README.md`.

### Changed

- 2026-11-23 — **Backend decision changed (ADR-0010):** Flask + PostgreSQL replaces Supabase
  (ADR-0002 superseded); Teacher Studio in Next.js in this monorepo (ADR-0006 decided). Plan M2
  rewritten; content updates: automatic on Wi-Fi, offered on mobile data (Q-18), as a setting.
- 2026-11-23 — App display name is now **Italština RICI** (`Dev` / `Preview` suffixes); code name
  and identifiers stay `ricingo`.
- 2026-11-23 — Q-3 direction approved: hybrid audio (cloud neural TTS generated at publish time,
  lecturer review, optional lecturer recordings). Provider still open.

- 2026-11-22 — Repository moved to `C:\dev\ricingo`; pnpm uses a hoisted `node_modules`; config plugin selects a long-path-capable CMake for local Android builds on Windows; lesson routes no longer depend on generated typed-route definitions.

- 2026-11-22 — ADRs 0001–0005 and 0007 accepted by the product owner. ADR-0006 (Teacher Studio
  platform) remains open.
