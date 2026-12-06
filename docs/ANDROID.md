# Android (Capacitor) — تاج خاکستر

Repo-root folder: **`android/`** (standard Capacitor layout).  
Production API / invites: **`https://ashgames.ir`**.

| | |
|---|---|
| applicationId | `ir.ashgames.ashencrown` (dev: `.debug`) |
| App name | تاج خاکستر |
| versionName / versionCode | `0.0.0` / `1` (tag `v0`) |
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

Or from CLI (both APKs):

```bash
npm run android:apk
# Dev:  android/app/build/outputs/apk/debug/app-debug.apk
# Prod: android/app/build/outputs/apk/release/app-release.apk
# Copied names (local): releases/android/ashen-crown-0.0.0-dev.apk
#                       releases/android/ashen-crown-0.0.0-prod.apk

# one at a time:
npm run android:apk:dev
npm run android:apk:prod
```

Git tag for this baseline: **`v0`** (`versionName 0.0.0`).

### Release signing (required for Bazaar / Myket)

Bazaar rejects APKs signed with the **debug** key. Prod builds need a real release keystore:

```bash
# once — keep the .jks + passwords safe (NEVER commit)
keytool -genkeypair -v -keystore android/ashen-crown-release.jks -storetype JKS \
  -keyalg RSA -keysize 2048 -validity 10000 -alias ashen-crown

cp android/keystore.properties.example android/keystore.properties
# set storeFile / passwords / alias
```

Then:

```bash
npm run android:apk:prod
# → android/app/build/outputs/apk/release/app-release.apk
```

Verify not debug-signed:

```bash
# Windows (JDK keytool):
keytool -printcert -jarfile android/app/build/outputs/apk/release/app-release.apk
# CN should NOT be "Android Debug"
```

Bump `versionCode` / `versionName` in `android/app/build.gradle` before each store upload.

## What is wired for production

- Capacitor WebView does **not** call `https://localhost` for API — uses `https://ashgames.ir`
- Server CORS always allows Capacitor origins (`https://localhost`, `capacitor://localhost`, …) in addition to `WEB_ORIGIN`
- Invite copy uses `https://ashgames.ir/join?...`
- Deep links for `/join` on `ashgames.ir` / `www.ashgames.ir`
- Launcher icon: `apps/web/public/brand/emblem.svg` → regenerate with `node scripts/gen-android-icons.mjs`
- Release: R8 minify, no cleartext, backup off
- Website (browser) behavior unchanged — Android helpers are no-ops without Capacitor

## Store listing URLs

- Privacy: https://ashgames.ir/privacy
- Content reserve: https://ashgames.ir/content-reserve
- Site: https://ashgames.ir

## Minimal npm packages (for Capacitor only)

- `@capacitor/android` + `@capacitor/core`
- `@capacitor/cli` (dev) for `cap:sync` / `cap:open`
