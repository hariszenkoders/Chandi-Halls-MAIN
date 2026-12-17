import { differenceInCalendarDays, parseISO, startOfDay } from "date-fns";
import { totalWithHst } from "@/data/seed";
import type { Booking, LedgerRow, LocationFilter, RoleId, SectionId, User } from "@/data/types";

export const HST_RATE = 0.13;

const cadFormat = new Intl.NumberFormat("en-CA", {
  style: "currency",
  currency: "CAD",
  maximumFractionDigits: 0,
});
const cadExact = new Intl.NumberFormat("en-CA", {
  style: "currency",
  currency: "CAD",
  minimumFractionDigits: 2,
});

export const money = (n: number) => cadFormat.format(n);
export const moneyExact = (n: number) => cadExact.format(n);

export const bookingTotal = (b: Booking) => totalWithHst(b.subtotal, b.discount);

export const eventDay = (b: Booking) => startOfDay(parseISO(b.date));

export const daysUntil = (b: Booking, now: Date) => differenceInCalendarDays(eventDay(b), startOfDay(now));

export function receivedFor(bookingId: string, ledger: LedgerRow[]) {
  return ledger.filter((r) => r.bookingId === bookingId).reduce((sum, r) => sum + r.amount, 0);
}

/* Payments fill the schedule in order, so each installment is paid, part paid, or due. */
export function scheduleStatus(b: Booking, ledger: LedgerRow[], now: Date) {
  let remaining = receivedFor(b.id, ledger);
  return b.installments.map((inst) => {
    const paid = Math.min(Math.max(remaining, 0), inst.amount);
    remaining -= inst.amount;
    const isPaid = paid >= inst.amount - 0.005;
    const overdue = !isPaid && startOfDay(parseISO(inst.dueDate)) < startOfDay(now);
    const state = isPaid ? "paid" : overdue ? "overdue" : paid > 0 ? "part" : "due";
    return { ...inst, paid, state } as const;
  });
}

export const depositPaid = (b: Booking, ledger: LedgerRow[], now: Date) => scheduleStatus(b, ledger, now)[0]?.state === "paid";

export const balanceOwed = (b: Booking, ledger: LedgerRow[]) => Math.max(bookingTotal(b) - receivedFor(b.id, ledger), 0);

export const isActiveHold = (b: Booking, now: Date) =>
  b.status === "hold" && !!b.holdExpiresAt && new Date(b.holdExpiresAt) > now;

export const isExpiredHold = (b: Booking, now: Date) =>
  b.status === "hold" && !!b.holdExpiresAt && new Date(b.holdExpiresAt) <= now;

export const blocksCalendar = (b: Booking, now: Date) =>
  b.status === "confirmed" || b.status === "completed" || isActiveHold(b, now);

/* A full-hall booking takes every section; a divided section only takes itself. */
export function sectionsClash(a: { section: SectionId }, b: { section: SectionId }) {
  return a.section === "full" || b.section === "full" || a.section === b.section;
}

export function findConflicts(
  bookings: Booking[],
  candidate: { id?: string; locationId: Booking["locationId"]; date: string; slot: Booking["slot"]; section: SectionId },
  now: Date,
) {
  return bookings.filter(
    (b) =>
      b.id !== candidate.id &&
      b.locationId === candidate.locationId &&
      b.date === candidate.date &&
      b.slot === candidate.slot &&
      blocksCalendar(b, now) &&
      sectionsClash(b, candidate),
  );
}

export type ReadyState = "done" | "waiting" | "late";
export interface ReadyChip {
  key: "contract" | "payment" | "guests" | "menu";
  label: string;
  state: ReadyState;
}

/* The four readiness chips every event shows. */
export function readiness(b: Booking, ledger: LedgerRow[], now: Date): ReadyChip[] {
  const days = daysUntil(b, now);
  const paidInFull = receivedFor(b.id, ledger) >= bookingTotal(b) - 0.005;
  const anyOverdue = scheduleStatus(b, ledger, now).some((s) => s.state === "overdue");
  const dep = depositPaid(b, ledger, now);
  return [
    {
      key: "contract",
      label: "Contract",
      state: b.contractSigned ? "done" : days < 21 ? "late" : "waiting",
    },
    {
      key: "payment",
      label: "Payment",
      state: paidInFull ? "done" : anyOverdue ? "late" : "waiting",
    },
    {
      key: "guests",
      label: "Guests",
      state: b.guestsConfirmed ? "done" : days < 14 ? "late" : "waiting",
    },
    {
      key: "menu",
      label: "Menu",
      state: b.menuSubmitted ? "done" : dep && days < 21 ? "late" : "waiting",
    },
  ];
}

export const readyOverall = (chips: ReadyChip[], ownerOverride: boolean) =>
  ownerOverride || chips.every((c) => c.state === "done");

export const canSeeLocation = (user: User | undefined, locationId: LocationFilter) => {
  if (!user) return false;
  if (locationId === "all") return user.locations === "all";
  return user.locations === "all" || user.locations.includes(locationId);
};

export const visibleBookings = (bookings: Booking[], user: User | undefined, role: RoleId, locationId: LocationFilter) =>
  bookings.filter(
    (b) =>
      (locationId === "all" || b.locationId === locationId) &&
      (role !== "manager" || (user && canSeeLocation(user, b.locationId))),
  );

export const hstOn = (subtotal: number) => Math.round(subtotal * HST_RATE * 100) / 100;

export const weekendRange = (now: Date) => {
  const day = now.getDay();
  const sat = startOfDay(new Date(now.getTime() + (((6 - day + 7) % 7) || 7) * 86400000));
  const sun = new Date(sat.getTime() + 86400000);
  return { sat, sun };
};
