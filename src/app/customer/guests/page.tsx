"use client";

import { addDays, format } from "date-fns";
import { Lock, Minus, Plus } from "lucide-react";
import { useMyBooking } from "@/lib/my-booking";
import { useDemo } from "@/lib/store";
import { useToast } from "@/components/toaster";
import { Empty } from "@/components/ui";
import { useState } from "react";

export default function CustomerGuests() {
  const { booking, depositDone, eventDate } = useMyBooking();
  const confirm = useDemo((s) => s.confirmGuests);
  const showToast = useToast((s) => s.show);
  const [guests, setGuests] = useState<number | null>(null);

  if (!booking) return <Empty title="No guest count yet" description="Your guest count appears once your event is set up." />;
  if (!depositDone) {
    return (
      <section role="status" style={{ display: "grid", gap: 12, background: "var(--surface)", border: "1px solid var(--line)", borderRadius: "var(--radius-card)", padding: 24, textAlign: "center", justifyItems: "center" }}>
        <Lock size={36} aria-hidden="true" color="var(--muted)" />
        <h1 style={{ fontSize: 26, margin: 0 }}>Guest count unlocks after the deposit</h1>
        <p style={{ margin: 0, color: "var(--muted)", fontSize: 18 }}>Once your deposit is paid, you can confirm your guest count here.</p>
      </section>
    );
  }

  const value = guests ?? booking.guests;
  const min = booking.guaranteedGuests;
  const max = 600;
  const deadline = addDays(eventDate, -14);
  const setValue = (n: number) => setGuests(Math.min(max, Math.max(min, n)));
  const done = booking.guestsConfirmed && value === booking.guests;

  return (
    <div style={{ display: "grid", gap: 20 }}>
      <header style={{ display: "grid", gap: 6 }}>
        <h1 style={{ fontSize: 28, margin: 0 }}>How many guests?</h1>
        <p style={{ margin: 0, color: "var(--muted)" }}>
          We guarantee at least {min} guests. Confirm by {format(deadline, "EEEE, MMMM d")}.
        </p>
      </header>

      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 20 }}>
        <button
          type="button"
          aria-label="Remove one guest"
          onClick={() => setValue(value - 1)}
          disabled={value <= min}
          style={{ width: 64, height: 64, borderRadius: 32, border: "1px solid var(--ink)", background: "var(--surface)", cursor: "pointer" }}
        >
          <Minus aria-hidden="true" size={24} />
        </button>
        <output aria-live="polite" style={{ fontSize: 56, fontWeight: 700, minWidth: 120, textAlign: "center" }}>
          {value}
        </output>
        <button
          type="button"
          aria-label="Add one guest"
          onClick={() => setValue(value + 1)}
          style={{ width: 64, height: 64, borderRadius: 32, border: "1px solid var(--ink)", background: "var(--surface)", cursor: "pointer" }}
        >
          <Plus aria-hidden="true" size={24} />
        </button>
      </div>
      <p style={{ textAlign: "center", margin: 0, color: "var(--muted)" }}>Minimum {min}. Hall maximum {max}.</p>

      <button
        type="button"
        onClick={() => {
          confirm(booking.id, value);
          setGuests(null);
          showToast(`Guest count confirmed: ${value}`);
        }}
        disabled={done}
        style={{ minHeight: 60, borderRadius: 14, border: "none", background: done ? "var(--line)" : "var(--accent)", color: "var(--accent-ink)", fontSize: 20, fontWeight: 700, cursor: done ? "default" : "pointer" }}
      >
        {done ? "Guest count confirmed" : "Confirm guest count"}
      </button>
    </div>
  );
}
