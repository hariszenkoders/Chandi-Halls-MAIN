# CLAUDE.md: Chandni Halls prototype

## Stack
- Next.js 15 App Router, React 19, TypeScript strict. Path alias `@/` maps to `src/`.
- UI: `@astryxdesign/core` (pinned exactly to 0.7.27, with `@astryxdesign/cli` and `@astryxdesign/theme-neutral` at the same version). Import each component from its subpath, e.g. `@astryxdesign/core/Button`.
- State: Zustand `persist` in `src/lib/store.ts`, key `chandni-halls-demo-v1`.
- Dates: date-fns. Validation: Zod. Drag and drop: @dnd-kit. Icons: lucide-react.

## Folders
- `src/data/`: types and seed (`buildSeed(now)` builds relative dates from today).
- `src/lib/`: `rules.ts` (pure business logic: conflicts, payment schedule FIFO, readiness chips, HST), `store.ts` (actions), `scope.ts` (role and location filtering), `my-booking.ts` (customer's event).
- `src/components/`: shell (`app-frame`, `customer-shell`, `demo-toolbar`), `ui.tsx` (shared primitives), `calendar-view`, `signature-pad`, `toaster`.
- `src/app/(app)/`: owner, manager, chef, accountant (role guard in each layout).
- `src/app/customer/`: mobile portal. `src/app/kiosk/`: PIN pad.

## Conventions
- Money is CAD with HST 13%: `totalWithHst` in seed; use `money` / `moneyExact` from rules.
- Amounts are stored as subtotal before HST. Discounts are dollars off the subtotal.
- Payments are append-only ledger rows. Reversals add a negative row with `reverses` and a reason. Never delete a row.
- Status is never colour alone: pair it with an icon and a word (see `ReadyChips`).
- Colours and radii come from CSS variables in `src/app/globals.css`. Add new brand values there, not inline.
- Keep text at 16px or more and tap targets at 44px or more.
- `"use client"` on any page that reads the store. The `Ready` gate in `providers.tsx` prevents hydration mismatches.

## Commands
- `npm.cmd run dev` (on Windows PowerShell, `npm` may be blocked), `npm.cmd run build`, `npm.cmd run lint`.
- Reset the demo with the **Reset demo data** button, or clear `localStorage` key `chandni-halls-demo-v1`.
