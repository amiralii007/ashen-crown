# THE ASHEN CROWN — Implementation Report

## 1. Screens

- Landing (`/`) — palace entrance, emblem, identity from `PRODUCT` / `UI_TERMS`
- Login, Menu, Profile, CreateRoom, JoinRoom, Lobby
- Game — all phases with imperial panels; results use `WINNER_LABELS`
- Rules — Ashen Crown briefing
- Offline — `leaderWord` / `eyePeek` / `handToLeader` / `sealChance` flow
- Shared: BrandLogo, ui, RoleCard, Timer, AvatarArt, MenuIcons, Particles shell

## 2. Identity

Roles and display names live in `packages/shared/src/identity.ts`:

- `SIAHDEL` (سیه‌دل) · `HOSHYAR` (هشیار) · `OATHBREAKER` (پیمان‌شکن) · `BLADE_LORD` (تیغ‌سالار)
- Product: **THE ASHEN CROWN** / تاج خاکستر
- localStorage prefix: `ashen:*`

## 3. Visual assets

- `/brand/emblem.svg`
- `/environments/palace-entrance.jpg`, `assembly-hall.jpg`
- `/characters/hoshyar.jpg`, `siahdel.jpg`, `oathbreaker.jpg`, `bladelord.jpg`
- Manifest: `apps/web/src/assets/asset-manifest.ts`

## 4. Art Direction Bible

`docs/ART_DIRECTION_BIBLE.md`

## 5. Design-system files

- `apps/web/src/theme/ashen-crown-tokens.ts`
- `apps/web/src/theme/typography.ts`
- `apps/web/src/theme/design-system.ts`
- `apps/web/tailwind.config.js`, `apps/web/src/index.css`
- Narrative helpers: `apps/web/src/narrative/*`

## 6. Remaining limitations

- Socket event string `mardad:reveal` intentionally preserved (wire contract); code uses `C2S.SEAL_BREAK` / `sealBreak()`.
- Blade Lord portrait may reuse Siahdel art as stand-in until a dedicated asset is available.
- Rooms are in-memory in the MVP deploy path.
