"use client";

import { useState } from "react";
import { format } from "date-fns";
import { useDemo } from "@/lib/store";
import { USERS } from "@/data/seed";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";

/* Demo PINs only. Each staff member has one; a PIN toggles clock-in and clock-out. */
const PINS: Record<string, string> = { "1111": "u-ravi", "2222": "u-neha", "3333": "u-chef" };
const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "⌫"];

export default function KioskPage() {
  const [entry, setEntry] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const punch = useDemo((s) => s.punch);
  const clock = useDemo((s) => s.clockEvents);

  const submit = (pin: string) => {
    const userId = PINS[pin];
    if (!userId) {
      setMessage("That PIN is not recognised. Try again or ask your manager.");
      setEntry("");
      return;
    }
    const last = clock.find((c) => c.userId === userId);
    const kind = last?.kind === "in" ? "out" : "in";
    punch(userId, kind);
    const name = USERS.find((u) => u.id === userId)?.name ?? "";
    setMessage(
      kind === "in"
        ? `Clocked in at ${format(new Date(), "h:mm a")}. Have a great shift, ${name}.`
        : `Clocked out at ${format(new Date(), "h:mm a")}. Thank you, ${name}. Rest well.`,
    );
    setEntry("");
  };

  return (
    <main id="main" style={{ minHeight: "80vh", display: "grid", placeItems: "center", padding: 24 }}>
      <div style={{ width: "min(420px, 100%)", display: "grid", gap: 20, justifyItems: "center" }}>
        <Heading level={1}>Clock in or out</Heading>
        <Text size="lg" color="secondary">Enter your 4-digit PIN.</Text>
        <div aria-live="polite" aria-label="PIN" style={{ display: "flex", gap: 14 }}>
          {[0, 1, 2, 3].map((i) => (
            <span key={i} aria-hidden="true" style={{ width: 22, height: 22, borderRadius: 11, border: "2px solid var(--ink)", background: i < entry.length ? "var(--ink)" : "transparent" }} />
          ))}
          <span className="sr-only">{entry.length} of 4 digits entered</span>
        </div>
        <div role="group" aria-label="PIN pad" style={{ display: "grid", gridTemplateColumns: "repeat(3, 96px)", gap: 14 }}>
          {KEYS.map((k, i) =>
            k === "" ? (
              <span key={i} />
            ) : (
              <button
                key={i}
                type="button"
                aria-label={k === "⌫" ? "Delete last digit" : k}
                onClick={() => {
                  setMessage(null);
                  if (k === "⌫") return setEntry((e) => e.slice(0, -1));
                  const next = entry + k;
                  setEntry(next);
                  if (next.length === 4) submit(next);
                }}
                style={{ width: 96, height: 96, borderRadius: 48, border: "1px solid var(--line)", background: "var(--surface)", fontSize: 32, fontWeight: 600, cursor: "pointer" }}
              >
                {k}
              </button>
            ),
          )}
        </div>
        {message && (
          <div role="status" style={{ padding: 20, borderRadius: 14, background: "var(--surface)", border: "1px solid var(--teal)", fontSize: 20, textAlign: "center" }}>
            {message}
          </div>
        )}
      </div>
    </main>
  );
}
