# Art Direction Bible — THE ASHEN CROWN / تاج خاکستر

Canonical visual reference. All screens, assets, and components must follow this document. Tokens in `apps/web/src/theme/` implement these decisions.

## 6.1 Brand Identity

| | |
|---|---|
| Product | The Ashen Crown |
| Persian | تاج خاکستر |
| English | THE ASHEN CROWN |
| Personality | Imperial, mysterious, sophisticated, historical, political, monumental, dramatic, premium |
| Promise | A secret gathering of powerful traitors. One hidden loyal agent. One conspiracy that could destroy an empire. |

## 6.2 Art Style

Ancient Persian imperial aesthetics + cinematic historical realism + dark political drama + premium dossier/card presentation. Monumental architecture, sophisticated portraits. Original identity — not a copy of any existing game UI.

## 6.3 Color System

| Token | Hex | Purpose |
|---|---|---|
| Obsidian | `#171514` | Main backgrounds |
| Imperial Gold | `#C5A15B` | Royal authority / primary actions |
| Ash Gray | `#77736D` | Neutral / muted text |
| Blood Crimson | `#782B32` | Betrayal, suspicion, danger |
| Ancient Stone | `#B4A58D` | Documents and surfaces |
| Deep Bronze | `#66503A` | Secondary accents |
| Parchment | `#D7C8A9` | Light document surfaces |
| Ivory | `#EFE7D8` | Main readable text |

Semantic: primary = Imperial Gold; selected/error = Blood Crimson; success = muted green; focus = Imperial Gold; disabled = darkened ash.

## 6.4 Typography

- Body / UI: Vazirmatn (RTL, high readability)
- Display / titles: Lalezar
- Hierarchy: display → page title → section → character name → body → label → button → timer numerals

## 6.5 Logo and Symbol System

Emblem: royal crown + concealed eye + imperial seal. Variants: Persian wordmark (editable text), English wordmark, bilingual lockup, compact emblem, app icon, monochrome, small UI mark. Product name only — no legacy branding.

## 6.6 Character Art Direction

Roles: هشیار, سیه‌دل, پیمان‌شکن, تیغ‌سالار. Consistent proportions, lighting, grading, portrait framing. Historically inspired Persian imperial costumes. هشیار must blend with conspirators — mysterious, not a glowing hero.

## 6.7 Environment Art Direction

Primary: Secret Imperial Assembly Hall (تالار مخفی مجمع) — stone columns, council table, reliefs, dark marble, gold engraving, banners, torches. Supporting: palace entrance, archives, throne/verdict hall (screen backdrops only).

## 6.8 Lighting and Composition

Dramatic directional light, cinematic shadows, controlled gold highlights, atmospheric depth. Avoid neon, cartoon outlines, excessive glow/particles.

## 6.9 UI Design Language

Imperial archive: engraved panels, classified documents, royal seals, parchment, dark stone, elegant character cards. Gameplay info always readable over atmosphere.

## 6.10 Motion

Slow cinematic transitions, elegant card reveals, subtle hover, seal accents. Respect existing game timers and interaction timing. Honor `prefers-reduced-motion`.

## 6.11 Sound Direction

If audio is added later: deep ambient orchestration, subtle percussion, fire ambience, parchment, metallic seals. Preserve any existing audio controls. (Current build has no dedicated SFX system.)

## 6.12 Asset Generation Standards

Shared prompt template: *cinematic historical Persian imperial, dark stone and gold, parchment, torchlight, no modern objects, no readable UI text in image, consistent color grade (obsidian / gold / crimson).*

Manifest: `apps/web/src/assets/asset-manifest.ts`
