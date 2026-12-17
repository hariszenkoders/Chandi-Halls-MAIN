"use client";

import { useDemo } from "@/lib/store";
import { depositPaid, scheduleStatus, balanceOwed, daysUntil, eventDay } from "@/lib/rules";

/* The one event the customer can see: the link they were sent, or their seeded wedding. */
export function useMyBooking() {
  const s = useDemo();
  const now = new Date();
  const booking = s.bookings.find((b) => b.id === s.customerBookingId);
  if (!booking) return { booking: undefined, now, depositDone: false, schedule: [], owed: 0, days: 0, eventDate: now, ledger: s.ledger, state: s };
  return {
    booking,
    now,
    depositDone: depositPaid(booking, s.ledger, now),
    schedule: scheduleStatus(booking, s.ledger, now),
    owed: balanceOwed(booking, s.ledger),
    days: daysUntil(booking, now),
    eventDate: eventDay(booking),
    ledger: s.ledger,
    state: s,
  };
}
