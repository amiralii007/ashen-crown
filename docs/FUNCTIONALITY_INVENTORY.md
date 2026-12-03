# Functionality Inventory — THE ASHEN CROWN

QA checklist. Mechanics must remain identical after the identity transformation.

## Roles (behavior locked)

| Technical ID | seesWord | oathbreakerSide | Special |
|---|---|---|---|
| `SIAHDEL` | yes | yes | Selects classified plan (word) |
| `HOSHYAR` | yes | no | Alone in phase 2 if not found |
| `OATHBREAKER` | no | yes | Questions / guesses |
| `BLADE_LORD` | no | yes | One-shot reveal guess |

### Compositions

| Players | SIAHDEL | HOSHYAR | OATHBREAKER | BLADE_LORD |
|---:|---:|---:|---:|---:|
| 4 | 1 | 1 | 2 | 0 |
| 5 | 1 | 1 | 3 | 0 |
| 6 | 1 | 1 | 3 | 1 |
| 7 | 1 | 1 | 4 | 1 |
| 8 | 1 | 1 | 4 | 2 |

## Phases (IDs locked)

`WAITING_ROOM` → `ROLE_REVEAL` → `WORD_SELECTION` → `QUESTION_PHASE` → (`WORD_RESOLVED` | `RESULT`) → `ACCUSATION_PHASE` → `VOTING` → `RESULT`

Also: `NEXT_ROUND`, `CANCELLED`, `ABORTED`.

## Timers (locked)

| Phase | Duration |
|---|---|
| ROLE_REVEAL | 20s |
| WORD_SELECTION | 45s |
| WORD_RESOLVED | 6s |
| QUESTION_PHASE | settings (default 300s) |
| ACCUSATION_PHASE | settings (default 60s) |
| VOTING | settings (default 60s) |

Offline: Hoshyar peek 15s, eyes-close lead 5s.

## Win conditions (locked)

- `NONE` — plan (word) never found
- `OATHBREAKER` — plan found and Hoshyar identified
- `HOSHYAR` — plan found but Hoshyar not identified

Blade Lord correct reveal → OATHBREAKER; wrong → HOSHYAR. Vote tie → no accused → HOSHYAR wins.

## Players

- Min 4, max 8
- All non-host ready to start
- Server-authoritative roles, word, timers, votes

## Modes

- Online: Socket.IO (`C2S` / `S2C` event strings unchanged)
- Offline: pass-the-phone hot-seat

## Persistence

- Client: `ashen:identity`, `ashen:roomCode` (migrate from legacy once)
- Server: in-memory store (Prisma optional)

## Explicitly unchanged

Socket event names, HTTP paths, env key names, phase enum IDs, timer math, vote tally algorithm, role assignment shuffle shape.
