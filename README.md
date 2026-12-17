# Chandni Halls: clickable mockup

A front-end-only prototype of a banquet hall management platform. All data is fictional sample data kept in `src/data/seed.ts` and saved to the browser's `localStorage`. No backend and no real payments.

## Run it

```powershell
npm install
npm.cmd run dev        # http://localhost:3000
npm run build          # production build
npm run lint
```

On Windows PowerShell, use `npm.cmd` if `npm` is blocked by the execution policy.

## Demo script

1. **Role chooser** (`/`): pick **Sales Manager**. Go to *New booking*, fill the three steps, then **Send contract**. The booking appears on the calendar and becomes the customer's link.
2. **Customer** (switch the role to Customer): on `/customer/contract` sign the contract. Pay the deposit on `/customer/payments`. *Menu* and *Guests* unlock. Choose a menu and submit it.
3. **Owner** (`/owner`): open *Approvals*, approve the Gateway discount, then see the overview numbers change.
4. **Chef** (`/chef`): *Butter Chicken* shows 1,100 portions across four weekend events. Open a sheet and use **Print production sheet**.
5. Switch the plan to **Complete Operations** in the top bar. Open *Inventory*, *Staff*, *Reports*, `/customer/seating`, `/customer/add-ons` and `/kiosk` (demo PINs 1111, 2222, 3333).

**Reset demo data** in the top bar restores the seed.

## Screen map

| Area | Route | Notes |
|---|---|---|
| Role chooser | `/` | |
| Owner | `/owner`, `/owner/approvals`, `/owner/bookings`, `/owner/bookings/[id]`, `/owner/calendar`, `/owner/cash`, `/owner/notifications` | |
| Owner, Complete Operations | `/owner/inventory`, `/owner/staff`, `/owner/reports` | Preview on Core Platform |
| Manager | `/manager`, `/manager/new-booking`, `/manager/calendar`, `/manager/payments` | Sees only assigned locations |
| Chef | `/chef`, `/chef/events/[id]` | Print layout |
| Accountant | `/accountant` | Ledger and HST |
| Customer | `/customer`, `/customer/contract`, `/customer/payments`, `/customer/menu`, `/customer/guests`, `/customer/seating`, `/customer/add-ons` | Mobile-first, bottom tab bar |
| Kiosk | `/kiosk` | PIN pad clock in and out |

## Business rules shown

- Double bookings are blocked, and a full-hall booking conflicts with its divided halls (`src/lib/rules.ts`, `findConflicts`).
- Tentative holds count down and expire.
- Signed contracts are locked. Changes become owner approvals.
- Payments are never deleted. A reversal row is added with a reason.
- Managers record cash. Only the owner reconciles it.
- Discounts, refunds, contract changes and cancellations need owner approval.
- Booked and received money are shown separately.
- Menu and guest steps unlock after the deposit.
- Managers see only their locations.
- Chef totals sum across events and match each sheet.

## Stack

Next.js 15 (App Router), React 19, TypeScript, Astryx (`@astryxdesign/core` 0.7.27, pinned), Zustand with `persist`, Zod, date-fns, lucide-react, @dnd-kit.

Deviations from the brief: Tailwind and shadcn/ui were replaced by Astryx. react-hook-form and Recharts are not used (the bars are CSS, and the form uses Zod on step change). Playwright, axe and Lighthouse runs are not included yet.

Footer on every page: *Prototype with sample data. Prepared by Zenkoders.*
