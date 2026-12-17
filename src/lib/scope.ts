"use client";

import { LOCATIONS, USERS } from "@/data/seed";
import { useDemo } from "@/lib/store";
import { visibleBookings } from "@/lib/rules";

/* Everything a screen may show for the current role and location filter. */
export function useScope() {
  const s = useDemo();
  const user = USERS.find((u) => u.id === s.userId);
  const bookings = visibleBookings(s.bookings, user, s.role, s.locationId);
  const ids = new Set(bookings.map((b) => b.id));
  const ledger = s.ledger.filter((r) => ids.has(r.bookingId));
  const approvals = s.approvals.filter(
    (a) => (s.locationId === "all" || a.locationId === s.locationId) && (user?.locations === "all" || user?.locations.includes(a.locationId)),
  );
  return { ...s, user, bookings, ledger, approvals, locations: LOCATIONS };
}

export type Scope = ReturnType<typeof useScope>;
