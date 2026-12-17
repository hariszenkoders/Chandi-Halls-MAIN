"use client";

import Link from "next/link";
import { format } from "date-fns";
import { Check, Lock } from "lucide-react";
import { useMyBooking } from "@/lib/my-booking";
import { LOCATIONS } from "@/data/seed";
import { useDemo } from "@/lib/store";
import { moneyExact, bookingTotal } from "@/lib/rules";
import { Empty } from "@/components/ui";

interface Step {
  key: string;
  label: string;
  done: boolean;
  locked: boolean;
  lockedText?: string;
  href: string;
}

export default function CustomerHome() {
  const { booking, depositDone, days, owed, eventDate } = useMyBooking();
  const plan = useDemo((s) => s.plan);
  if (!booking) return <Empty title="No event yet" description="Your event link will appear here once your venue sends the contract." />;
  const loc = LOCATIONS.find((l) => l.id === booking.locationId);

  const steps: Step[] = [
    { key: "contract", label: "Sign contract", done: booking.contractSigned, locked: false, href: "/customer/contract" },
    { key: "deposit", label: "Pay deposit", done: depositDone, locked: false, href: "/customer/payments" },
    { key: "menu", label: "Choose menu", done: booking.menuSubmitted, locked: !depositDone, lockedText: "Unlocks after your deposit is paid", href: "/customer/menu" },
    { key: "guests", label: "Confirm guests", done: booking.guestsConfirmed, locked: !depositDone, lockedText: "Unlocks after your deposit is paid", href: "/customer/guests" },
  ];
  if (plan === "complete") {
    steps.push(
      { key: "seating", label: "Seating plan", done: false, locked: !depositDone, lockedText: "Unlocks after your deposit is paid", href: "/customer/seating" },
      { key: "addons", label: "Add-ons", done: false, locked: !depositDone, lockedText: "Unlocks after your deposit is paid", href: "/customer/add-ons" },
    );
  }
  const next = steps.find((x) => !x.done && !x.locked);

  return (
    <div style={{ display: "grid", gap: 20 }}>
      <section aria-labelledby="countdown" style={{ display: "grid", gap: 6 }}>
        <h1 id="countdown" style={{ fontSize: 32, lineHeight: 1.2, margin: 0 }}>
          {days > 0 ? `${days} days to go` : days === 0 ? "Today is the day" : "Thank you for celebrating with us"}
        </h1>
        <p style={{ margin: 0, fontSize: 18 }}>
          {format(eventDate, "EEEE, MMMM d, yyyy")} · {booking.slot === "morning" ? "Morning" : "Evening"}
        </p>
        <p style={{ margin: 0, color: "var(--muted)" }}>{loc?.name}, {booking.section === "full" ? "full hall" : `Hall ${booking.section.toUpperCase()}`}</p>
      </section>

      {booking.status === "hold" && booking.holdExpiresAt && (
        <div role="status" style={{ border: "1px solid var(--warning)", borderRadius: "var(--radius-card)", padding: 16, background: "var(--surface)" }}>
          Your date is held until {format(new Date(booking.holdExpiresAt), "EEE MMM d, h:mm a")}. Sign the contract to keep it.
        </div>
      )}

      <section style={{ background: "var(--surface)", border: "1px solid var(--line)", borderRadius: "var(--radius-card)", padding: 20, display: "grid", gap: 6 }}>
        <p style={{ margin: 0, color: "var(--muted)" }}>Still to pay</p>
        <p style={{ margin: 0, fontSize: 32, fontWeight: 700 }}>{moneyExact(owed)}</p>
        <p style={{ margin: 0, color: "var(--muted)", fontSize: 14 }}>Total with HST {moneyExact(bookingTotal(booking))}. Hall fee and package.</p>
      </section>

      <section aria-labelledby="checklist" style={{ display: "grid", gap: 10 }}>
        <h2 id="checklist" style={{ fontSize: 24, margin: 0 }}>Your checklist</h2>
        <ol style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: 10 }}>
          {steps.map((st) => (
            <li key={st.key} style={{ display: "flex", gap: 12, alignItems: "center", background: "var(--surface)", border: "1px solid var(--line)", borderRadius: "var(--radius-card)", padding: 14, minHeight: 56 }}>
              {st.done ? <Check size={22} aria-hidden="true" color="var(--success)" /> : st.locked ? <Lock size={20} aria-hidden="true" color="var(--muted)" /> : <span aria-hidden="true" style={{ width: 22, height: 22, borderRadius: 11, border: "2px solid var(--warning)" }} />}
              <span style={{ flex: 1 }}>
                <span style={{ fontSize: 18, fontWeight: 600 }}>{st.label}</span>
                <span style={{ display: "block", fontSize: 14, color: "var(--muted)" }}>
                  {st.done ? "Done" : st.locked ? st.lockedText : "Waiting for you"}
                </span>
              </span>
            </li>
          ))}
        </ol>
      </section>

      {next ? (
        <Link
          href={next.href}
          style={{ minHeight: 60, display: "flex", alignItems: "center", justifyContent: "center", borderRadius: 14, background: "var(--accent)", color: "var(--accent-ink)", fontSize: 20, fontWeight: 700, textDecoration: "none" }}
        >
          Next step: {next.label}
        </Link>
      ) : (
        <p role="status" style={{ fontSize: 18, textAlign: "center" }}>You are all set. We will be in touch as the day gets closer.</p>
      )}
      <p style={{ margin: 0, color: "var(--muted)", fontSize: 14 }}>Questions? Call the venue or reply to your confirmation email.</p>
    </div>
  );
}
