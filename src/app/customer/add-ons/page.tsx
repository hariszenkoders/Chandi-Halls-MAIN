"use client";

import { ADD_ONS, useDemo } from "@/lib/store";
import { useMyBooking } from "@/lib/my-booking";
import { useToast } from "@/components/toaster";
import { Empty, OpsGate } from "@/components/ui";
import { moneyExact } from "@/lib/rules";

export default function AddOnsPage() {
  const plan = useDemo((s) => s.plan);
  const { booking, days, depositDone } = useMyBooking();
  if (!booking) return <Empty title="No add-ons yet" description="Add-ons appear once your event is set up." />;
  return (
    <OpsGate
      plan={plan}
      title="Add-ons"
      description="Upgrade your event up to 30 days before. Prices and tax are shown before you add anything."
      bullets={["Extra guests, tables, live stations and decor", "Price and HST before you add", "Items that affect kitchen or staffing need approval"]}
    >
      <AddOnsEditor windowOpen={days <= 30 && depositDone} days={days} />
    </OpsGate>
  );
}

function AddOnsEditor({ windowOpen, days }: { windowOpen: boolean; days: number }) {
  const addOns = useDemo((s) => s.addOns);
  const toggle = useDemo((s) => s.toggleAddOn);
  const showToast = useToast((s) => s.show);
  const subtotal = ADD_ONS.filter((a) => addOns.includes(a.id)).reduce((n, a) => n + a.price, 0);
  const hst = Math.round(subtotal * 0.13 * 100) / 100;
  const needsApproval = ADD_ONS.some((a) => addOns.includes(a.id) && a.approval);

  if (!windowOpen) {
    return (
      <section role="status" style={{ background: "var(--surface)", border: "1px solid var(--line)", borderRadius: "var(--radius-card)", padding: 24 }}>
        <h1 style={{ fontSize: 26, margin: 0 }}>Add-ons open 30 days before your event</h1>
        <p style={{ color: "var(--muted)", fontSize: 18 }}>
          {days > 30 ? `About ${days - 30} days to go.` : "Pay your deposit first to add items."}
        </p>
      </section>
    );
  }

  return (
    <div style={{ display: "grid", gap: 20 }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 14 }}>
        {ADD_ONS.map((a) => {
          const on = addOns.includes(a.id);
          return (
            <div key={a.id} style={{ background: "var(--surface)", border: `1px solid ${on ? "var(--teal)" : "var(--line)"}`, borderRadius: "var(--radius-card)", padding: 18, display: "grid", gap: 10 }}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 8, alignItems: "start" }}>
                <strong style={{ fontSize: 18 }}>{a.name}</strong>
                {a.approval && <span style={{ fontSize: 13, padding: "2px 8px", borderRadius: 999, border: "1px solid var(--warning)", color: "var(--warning)", whiteSpace: "nowrap" }}>Needs approval</span>}
              </div>
              <span style={{ color: "var(--muted)" }}>{moneyExact(a.price)} + HST {moneyExact(Math.round(a.price * 0.13 * 100) / 100)}</span>
              <button
                type="button"
                aria-pressed={on}
                onClick={() => {
                  toggle(a.id);
                  showToast(on ? `${a.name} removed` : `${a.name} added`);
                }}
                style={{ minHeight: 48, borderRadius: 10, border: "1px solid var(--ink)", background: on ? "var(--ink)" : "var(--surface)", color: on ? "#fff" : "var(--ink)", fontSize: 16, cursor: "pointer" }}
              >
                {on ? "Added" : "Add to my event"}
              </button>
            </div>
          );
        })}
      </div>
      <section aria-live="polite" style={{ background: "var(--surface)", border: "1px solid var(--line)", borderRadius: "var(--radius-card)", padding: 18, display: "grid", gap: 4 }}>
        <span>Running total: <strong>{moneyExact(subtotal + hst)}</strong> ({moneyExact(subtotal)} + HST {moneyExact(hst)})</span>
        {needsApproval && <span style={{ color: "var(--warning)" }}>Some items affect the kitchen or staffing. The venue will approve them first.</span>}
      </section>
    </div>
  );
}
