"use client";

import { useState } from "react";
import { Lock } from "lucide-react";
import { MENU } from "@/data/seed";
import { useMyBooking } from "@/lib/my-booking";
import { useDemo } from "@/lib/store";
import { useToast } from "@/components/toaster";
import { Empty } from "@/components/ui";
import type { MenuItem } from "@/data/types";

/* Package limits for the Classic package. */
const LIMITS: { category: MenuItem["category"]; pick: number; size: number }[] = [
  { category: "Starter", pick: 4, size: 8 },
  { category: "Main", pick: 3, size: 8 },
  { category: "Bread & Rice", pick: 2, size: 6 },
  { category: "Dessert", pick: 1, size: 5 },
];

export default function CustomerMenu() {
  const { booking, depositDone } = useMyBooking();
  const saveDraft = useDemo((s) => s.saveMenuDraft);
  const submit = useDemo((s) => s.submitMenu);
  const showToast = useToast((s) => s.show);
  const [saved, setSaved] = useState(false);
  const [local, setLocal] = useState<string[] | null>(null);

  if (!booking) return <Empty title="No menu yet" description="Your menu options appear once your event is set up." />;
  if (!depositDone) {
    return (
      <section role="status" style={{ display: "grid", gap: 12, background: "var(--surface)", border: "1px solid var(--line)", borderRadius: "var(--radius-card)", padding: 24, textAlign: "center", justifyItems: "center" }}>
        <Lock size={36} aria-hidden="true" color="var(--muted)" />
        <h1 style={{ fontSize: 26, margin: 0 }}>Your menu unlocks after the deposit</h1>
        <p style={{ margin: 0, color: "var(--muted)", fontSize: 18 }}>Once your deposit is paid, you can choose your menu here.</p>
      </section>
    );
  }

  const selected = local ?? booking.menu;
  const toggle = (id: string, category: MenuItem["category"]) => {
    const limit = LIMITS.find((l) => l.category === category);
    const inCat = selected.filter((d) => MENU.find((m) => m.id === d)?.category === category);
    let next: string[];
    if (selected.includes(id)) next = selected.filter((d) => d !== id);
    else if (limit && inCat.length >= limit.pick) {
      showToast(`You can choose ${limit.pick} ${category.toLowerCase()}${limit.pick > 1 ? "s" : ""}. Unselect one first.`);
      return;
    } else next = [...selected, id];
    setLocal(next);
    saveDraft(booking.id, next);
    setSaved(true);
  };

  return (
    <div style={{ display: "grid", gap: 24 }}>
      <header style={{ display: "grid", gap: 6 }}>
        <h1 style={{ fontSize: 28, margin: 0 }}>Choose your menu</h1>
        <p style={{ margin: 0, color: "var(--muted)" }}>Pick from each list. Tags show vegetarian and allergen information.</p>
        <p role="status" style={{ margin: 0, fontSize: 14, color: "var(--success)" }}>{saved ? "Saved on this device" : booking.menuSubmitted ? "Submitted to the venue" : "Not saved yet"}</p>
      </header>

      {LIMITS.map((lim) => {
        const items = MENU.filter((m) => m.category === lim.category).slice(0, lim.size);
        const count = selected.filter((d) => items.some((i) => i.id === d)).length;
        return (
          <fieldset key={lim.category} style={{ border: "1px solid var(--line)", borderRadius: "var(--radius-card)", padding: 16, display: "grid", gap: 10, background: "var(--surface)" }}>
            <legend style={{ fontSize: 20, fontWeight: 700, padding: "0 6px" }}>{lim.category}s</legend>
            <p style={{ margin: 0, color: "var(--muted)" }}>Choose {lim.pick} of {lim.size} · {count} chosen</p>
            {items.map((m) => {
              const checked = selected.includes(m.id);
              return (
                <label key={m.id} style={{ display: "flex", gap: 12, alignItems: "center", minHeight: 52, fontSize: 18, cursor: "pointer" }}>
                  <input type="checkbox" checked={checked} onChange={() => toggle(m.id, m.category)} style={{ width: 22, height: 22 }} />
                  <span style={{ flex: 1 }}>{m.name}</span>
                  <span style={{ fontSize: 13, color: "var(--muted)" }}>{m.veg ? "Vegetarian" : "Non-vegetarian"}{m.allergens.length ? ` · contains ${m.allergens.join(", ")}` : ""}</span>
                </label>
              );
            })}
          </fieldset>
        );
      })}

      <button
        type="button"
        disabled={booking.menuSubmitted && selected.length === booking.menu.length && selected.every((d, i) => booking.menu[i] === d)}
        onClick={() => {
          submit(booking.id, selected);
          showToast("Menu sent to the venue for approval");
        }}
        style={{ minHeight: 60, borderRadius: 14, border: "none", background: "var(--accent)", color: "var(--accent-ink)", fontSize: 20, fontWeight: 700, cursor: "pointer" }}
      >
        Submit for approval
      </button>
    </div>
  );
}
