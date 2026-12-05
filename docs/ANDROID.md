# Android (Capacitor) — تاج خاکستر

Repo-root folder: **`android/`** (standard Capacitor layout).  
Production API / invites: **`https://ashgames.ir`**.

| | |
|---|---|
| applicationId | `ir.ashgames.ashencrown` |
| App name | تاج خاکستر |
| webDir | `apps/web/dist` |
| minSdk / targetSdk | 24 / 36 |

Do **not** use `THE_ASHEN_CROWN_FRONTEND_HANDOFF` — it is obsolete / gitignored.

## Coworker: produce APK / AAB

Capacitor packages are `optionalDependencies` (skipped in Docker). Local Android builds install them with a normal `npm install`.

```bash
git pull
npm install               # includes @capacitor/* optional deps
npm run cap:sync          # build web → sync into android/
npm run cap:open          # Android Studio
```

Or from CLI:

```bash
cd android
./gradlew assembleDebug    # debug APK
./gradlew bundleRelease    # release AAB (needs keystore.properties)
```

Release signing (optional until store upload):

```bash
cp android/keystore.properties.example android/keystore.properties
# fill passwords + place *.jks next to it (gitignored)
```

Bump `versionCode` / `versionName` in `android/app/build.gradle` before each store upload.

## What is wired for production

- Capacitor WebView does **not** call `https://localhost` for API — uses `https://ashgames.ir`
- Invite copy uses `https://ashgames.ir/join?...`
- Deep links for `/join` on `ashgames.ir` / `www.ashgames.ir`
- Release: R8 minify, no cleartext, backup off
- Website (browser) behavior unchanged — Android helpers are no-ops without Capacitor

## Store listing URLs

- Privacy: https://ashgames.ir/privacy
- Content reserve: https://ashgames.ir/content-reserve
- Site: https://ashgames.ir

## Minimal npm packages (for Capacitor only)

- `@capacitor/android` + `@capacitor/core`
- `@capacitor/cli` (dev) for `cap:sync` / `cap:open`
