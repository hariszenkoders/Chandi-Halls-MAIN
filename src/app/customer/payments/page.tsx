"use client";

import { useState } from "react";
import { format } from "date-fns";
import { CheckCircle2, AlertTriangle, Clock3 } from "lucide-react";
import { useMyBooking } from "@/lib/my-booking";
import { LOCATIONS } from "@/data/seed";
import { useDemo } from "@/lib/store";
import { moneyExact } from "@/lib/rules";
import { Empty } from "@/components/ui";

const STATE_ICON = { paid: CheckCircle2, part: Clock3, due: Clock3, overdue: AlertTriangle } as const;
const STATE_TEXT = { paid: "Paid", part: "Part paid", due: "Due", overdue: "Overdue" } as const;
const STATE_COLOR = { paid: "var(--success)", part: "var(--warning)", due: "var(--warning)", overdue: "var(--danger)" } as const;

export default function CustomerPayments() {
  const { booking, schedule, ledger } = useMyBooking();
  const payNext = useDemo((s) => s.payNext);
  const [paying, setPaying] = useState(false);
  const [receipt, setReceipt] = useState<string | null>(null);
  const [card, setCard] = useState({ number: "4242 4242 4242 4242", expiry: "12/30", cvc: "123" });
  const [sending, setSending] = useState(false);

  if (!booking) return <Empty title="No payments yet" description="Your payment schedule will appear here." />;
  const next = schedule.find((x) => x.state !== "paid");
  const nextAmount = next ? Math.round((next.amount - next.paid) * 100) / 100 : 0;
  const mine = ledger.filter((r) => r.bookingId === booking.id);

  if (receipt) {
    return (
      <section role="status" aria-labelledby="ok" style={{ display: "grid", gap: 16, justifyItems: "start", background: "var(--surface)", border: "1px solid var(--success)", borderRadius: "var(--radius-card)", padding: 24 }}>
        <CheckCircle2 size={44} aria-hidden="true" color="var(--success)" />
        <h1 id="ok" style={{ fontSize: 28, margin: 0 }}>Payment received</h1>
        <p style={{ margin: 0, fontSize: 18 }}>Thank you. Your receipt number is <strong>{receipt}</strong>.</p>
        <p style={{ margin: 0, color: "var(--muted)" }}>A receipt was sent by email and text.</p>
        <button type="button" onClick={() => setReceipt(null)} style={{ minHeight: 52, padding: "0 20px", borderRadius: 12, border: "1px solid var(--ink)", background: "var(--surface)", fontSize: 18, cursor: "pointer" }}>
          Back to payments
        </button>
      </section>
    );
  }

  return (
    <div style={{ display: "grid", gap: 20 }}>
      <section aria-labelledby="sched" style={{ display: "grid", gap: 10 }}>
        <h1 id="sched" style={{ fontSize: 28, margin: 0 }}>Payment schedule</h1>
        {schedule.map((x) => {
          const Icon = STATE_ICON[x.state];
          return (
            <div key={x.id} style={{ background: "var(--surface)", border: "1px solid var(--line)", borderRadius: "var(--radius-card)", padding: 14, display: "grid", gap: 4 }}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 8, alignItems: "center" }}>
                <strong style={{ fontSize: 18 }}>{x.label}</strong>
                <span style={{ display: "inline-flex", gap: 6, alignItems: "center", color: STATE_COLOR[x.state], fontWeight: 600 }}>
                  <Icon size={16} aria-hidden="true" />
                  {STATE_TEXT[x.state]}
                </span>
              </div>
              <span style={{ color: "var(--muted)" }}>{moneyExact(x.amount)} · due {format(new Date(x.dueDate), "MMM d, yyyy")}</span>
            </div>
          );
        })}
      </section>

      {next && !paying && (
        <button
          type="button"
          onClick={() => setPaying(true)}
          style={{ minHeight: 60, borderRadius: 14, border: "none", background: "var(--accent)", color: "var(--accent-ink)", fontSize: 20, fontWeight: 700, cursor: "pointer" }}
        >
          Pay {next.label.toLowerCase()} · {moneyExact(nextAmount)}
        </button>
      )}

      {paying && next && (
        <form
          aria-label="Card payment"
          onSubmit={(e) => {
            e.preventDefault();
            setSending(true);
            window.setTimeout(() => {
              const rc = payNext(booking.id, "card");
              setSending(false);
              setPaying(false);
              setReceipt(rc);
            }, 700);
          }}
          style={{ display: "grid", gap: 14, background: "var(--surface)", border: "1px solid var(--line)", borderRadius: "var(--radius-card)", padding: 20 }}
        >
          <p style={{ margin: 0, color: "var(--muted)", fontSize: 14 }}>Demo card form. No real payment is taken.</p>
          <Field label="Card number" value={card.number} onChange={(v) => setCard({ ...card, number: v })} />
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <Field label="Expiry" value={card.expiry} onChange={(v) => setCard({ ...card, expiry: v })} />
            <Field label="Security code" value={card.cvc} onChange={(v) => setCard({ ...card, cvc: v })} />
          </div>
          <p style={{ margin: 0, fontSize: 18 }}>Paying {moneyExact(nextAmount)} for {next.label.toLowerCase()}</p>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <button type="submit" disabled={sending} style={{ minHeight: 56, padding: "0 22px", borderRadius: 12, border: "none", background: "var(--accent)", color: "var(--accent-ink)", fontSize: 18, fontWeight: 700, cursor: "pointer" }}>
              {sending ? "Processing…" : `Pay ${moneyExact(nextAmount)}`}
            </button>
            <button type="button" onClick={() => setPaying(false)} style={{ minHeight: 56, padding: "0 22px", borderRadius: 12, border: "1px solid var(--line)", background: "var(--surface)", fontSize: 18, cursor: "pointer" }}>
              Cancel
            </button>
          </div>
        </form>
      )}

      {!next && <p role="status" style={{ fontSize: 18 }}>Your event is paid in full. Thank you.</p>}

      <section aria-labelledby="rec" style={{ display: "grid", gap: 8 }}>
        <h2 id="rec" style={{ fontSize: 20, margin: 0 }}>Receipts</h2>
        {mine.length === 0 && <p style={{ margin: 0, color: "var(--muted)" }}>No receipts yet.</p>}
        {mine.map((r) => (
          <div key={r.id} style={{ display: "flex", justifyContent: "space-between", gap: 8, borderTop: "1px solid var(--line)", paddingTop: 8 }}>
            <span>{r.receiptNo} · {format(new Date(r.at), "MMM d")}{r.kind === "reversal" ? " · reversed" : ""}</span>
            <span>{moneyExact(r.amount)}</span>
          </div>
        ))}
      </section>
      <p style={{ margin: 0, color: "var(--muted)", fontSize: 14 }}>Paid to date: {moneyExact(mine.reduce((n, r) => n + r.amount, 0))}. Venue: {LOCATIONS.find((l) => l.id === booking.locationId)?.name}.</p>
    </div>
  );
}

function Field({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label style={{ display: "grid", gap: 6, fontSize: 16 }}>
      {label}
      <input value={value} onChange={(e) => onChange(e.target.value)} style={{ minHeight: 52, fontSize: 18, padding: "8px 12px", borderRadius: 10, border: "1px solid var(--line)" }} />
    </label>
  );
}
