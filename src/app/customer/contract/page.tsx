"use client";

import { useState } from "react";
import { format } from "date-fns";
import { Lock } from "lucide-react";
import { useMyBooking } from "@/lib/my-booking";
import { LOCATIONS } from "@/data/seed";
import { useDemo } from "@/lib/store";
import { useToast } from "@/components/toaster";
import { SignaturePad } from "@/components/signature-pad";
import { ConfirmDialog, Empty } from "@/components/ui";
import { moneyExact, bookingTotal } from "@/lib/rules";

export default function ContractPage() {
  const { booking } = useMyBooking();
  const sign = useDemo((s) => s.signContract);
  const requestChange = useDemo((s) => s.requestContractChange);
  const showToast = useToast((s) => s.show);
  const [drawn, setDrawn] = useState(false);
  const [typed, setTyped] = useState("");
  const [mode, setMode] = useState<"draw" | "type">("draw");
  const [confirming, setConfirming] = useState(false);
  const [changing, setChanging] = useState(false);
  const [change, setChange] = useState("");

  if (!booking) return <Empty title="No contract yet" description="Your contract will appear here when the venue sends it." />;
  const loc = LOCATIONS.find((l) => l.id === booking.locationId);
  const total = bookingTotal(booking);
  const signable = mode === "draw" ? drawn : typed.trim().length >= 3;
  const deposit = Math.round(total * 0.3 * 100) / 100;
  const second = Math.round(total * 0.4 * 100) / 100;

  return (
    <div style={{ display: "grid", gap: 20 }}>
      {booking.contractSigned ? (
        <div role="status" style={{ display: "flex", gap: 12, alignItems: "center", background: "var(--teal)", color: "#fff", borderRadius: "var(--radius-card)", padding: 16 }}>
          <Lock size={22} aria-hidden="true" />
          <div>
            <strong style={{ display: "block", fontSize: 18 }}>Signed and locked</strong>
            <span>
              Signed {booking.signedAt ? format(new Date(booking.signedAt), "MMM d, yyyy 'at' h:mm a") : ""} by {booking.signedBy}. Changes need venue approval.
            </span>
          </div>
        </div>
      ) : (
        <div role="status" style={{ border: "1px solid var(--warning)", borderRadius: "var(--radius-card)", padding: 16 }}>
          Please read the contract, then sign at the bottom.
        </div>
      )}

      <article aria-label="Contract" style={{ background: "var(--surface)", border: "1px solid var(--line)", borderRadius: "var(--radius-card)", padding: 20, display: "grid", gap: 14, lineHeight: 1.6 }}>
        <h1 style={{ fontSize: 24, margin: 0 }}>Event contract {booking.code}</h1>
        <dl style={{ display: "grid", gridTemplateColumns: "max-content 1fr", gap: "8px 16px", margin: 0 }}>
          <dt>Venue</dt><dd style={{ margin: 0 }}>{loc?.name}</dd>
          <dt>Hall</dt><dd style={{ margin: 0 }}>{booking.section === "full" ? "Full hall" : `Hall ${booking.section.toUpperCase()}`}</dd>
          <dt>Date</dt><dd style={{ margin: 0 }}>{format(new Date(booking.date), "EEEE, MMMM d, yyyy")}</dd>
          <dt>Time</dt><dd style={{ margin: 0 }}>{booking.slot === "morning" ? "Morning" : "Evening"}</dd>
          <dt>Package</dt><dd style={{ margin: 0 }}>{booking.packageName}</dd>
          <dt>Guests</dt><dd style={{ margin: 0 }}>{booking.guests} (guaranteed {booking.guaranteedGuests})</dd>
          <dt>Price</dt><dd style={{ margin: 0 }}>{moneyExact(booking.subtotal)} before HST</dd>
          <dt>HST 13%</dt><dd style={{ margin: 0 }}>{moneyExact(Math.round(booking.subtotal * 0.13 * 100) / 100)}</dd>
          <dt>Total</dt><dd style={{ margin: 0, fontWeight: 700 }}>{moneyExact(total)}</dd>
        </dl>
        <h2 style={{ fontSize: 20, margin: "8px 0 0" }}>Payment schedule</h2>
        <ul style={{ margin: 0, paddingLeft: 20 }}>
          <li>Deposit, 30%: {moneyExact(deposit)} at signing</li>
          <li>Second payment, 40%: {moneyExact(second)}, 60 days before the event</li>
          <li>Final balance, 30%: due 14 days before the event</li>
        </ul>
        <h2 style={{ fontSize: 20, margin: "8px 0 0" }}>Menu and terms</h2>
        <p style={{ margin: 0 }}>
          The menu is chosen from the package list and confirmed 21 days before the event. Final guest count is due 14 days before. Cancellations and refunds follow the venue policy and require venue approval.
        </p>
      </article>

      {booking.contractSigned ? (
        <button
          type="button"
          onClick={() => setChanging(true)}
          style={{ minHeight: 56, borderRadius: 14, border: "1px solid var(--ink)", background: "var(--surface)", fontSize: 18, fontWeight: 600, cursor: "pointer" }}
        >
          Request a change
        </button>
      ) : (
        <section aria-labelledby="sign-h" style={{ display: "grid", gap: 14 }}>
          <h2 id="sign-h" style={{ fontSize: 22, margin: 0 }}>Sign here</h2>
          <div role="group" aria-label="How to sign" style={{ display: "flex", gap: 8 }}>
            {(["draw", "type"] as const).map((m) => (
              <button
                key={m}
                type="button"
                aria-pressed={mode === m}
                onClick={() => setMode(m)}
                style={{ minHeight: 44, padding: "0 16px", borderRadius: 10, border: "1px solid var(--line)", background: mode === m ? "var(--ink)" : "var(--surface)", color: mode === m ? "#fff" : "var(--ink)", fontSize: 16, cursor: "pointer" }}
              >
                {m === "draw" ? "Draw" : "Type my name"}
              </button>
            ))}
          </div>
          {mode === "draw" ? (
            <SignaturePad onChange={setDrawn} />
          ) : (
            <label style={{ display: "grid", gap: 6, fontSize: 16 }}>
              Full name, as your signature
              <input value={typed} onChange={(e) => setTyped(e.target.value)} style={{ minHeight: 56, fontSize: 22, padding: "8px 12px", borderRadius: 10, border: "1px solid var(--line)", fontFamily: "cursive" }} />
            </label>
          )}
          <button
            type="button"
            disabled={!signable}
            onClick={() => setConfirming(true)}
            style={{ minHeight: 60, borderRadius: 14, border: "none", background: signable ? "var(--accent)" : "var(--line)", color: "var(--accent-ink)", fontSize: 20, fontWeight: 700, cursor: signable ? "pointer" : "not-allowed" }}
          >
            Sign and lock contract
          </button>
        </section>
      )}

      <ConfirmDialog
        isOpen={confirming}
        title="Sign and lock this contract?"
        body={`Once signed, the contract is locked. The deposit of ${moneyExact(deposit)} comes next.`}
        confirmLabel="Yes, sign"
        onConfirm={() => {
          sign(booking.id, mode === "draw" ? booking.customer : typed.trim());
          showToast("Contract signed and locked");
        }}
        onClose={() => setConfirming(false)}
      />

      <ConfirmDialog
        isOpen={changing}
        title="Request a change"
        body="The venue reviews every change. Tell us what you would like to change."
        confirmLabel="Send request"
        confirmDisabled={change.trim().length < 5}
        onConfirm={() => {
          requestChange(booking.id, change.trim(), "Changed terms, waiting for approval");
          setChange("");
          showToast("Change request sent to the venue");
        }}
        onClose={() => setChanging(false)}
      >
        <label style={{ display: "grid", gap: 6, fontSize: 16 }}>
          What would you like to change?
          <textarea value={change} onChange={(e) => setChange(e.target.value)} rows={4} style={{ fontSize: 16, padding: 10, borderRadius: 10, border: "1px solid var(--line)" }} />
        </label>
      </ConfirmDialog>
    </div>
  );
}
