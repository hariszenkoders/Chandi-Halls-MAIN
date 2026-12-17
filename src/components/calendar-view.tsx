"use client";

import { useState } from "react";
import Link from "next/link";
import { addDays, addMonths, endOfMonth, endOfWeek, format, isSameDay, isSameMonth, startOfMonth, startOfWeek } from "date-fns";
import { CheckCircle2, Clock3, Ban, Info, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@astryxdesign/core/Button";
import { useScope } from "@/lib/scope";
import { daysUntil, eventDay, findConflicts } from "@/lib/rules";
import type { Booking, LocationId, SectionId, Slot } from "@/data/types";

const SECTION_LABEL: Record<SectionId, string> = { full: "Full hall", a: "Hall A", b: "Hall B" };

function chipFor(b: Booking, now: Date) {
  if (b.status === "hold") {
    const left = b.holdExpiresAt ? Math.max(0, Math.round((new Date(b.holdExpiresAt).getTime() - now.getTime()) / 3600000)) : 0;
    return { icon: Clock3, color: "var(--warning)", text: `Tentative hold · expires in ${left}h` };
  }
  if (b.status === "confirmed") return { icon: CheckCircle2, color: "var(--success)", text: "Confirmed" };
  if (b.status === "completed") return { icon: Info, color: "var(--info)", text: "Completed" };
  return { icon: Ban, color: "var(--danger)", text: "Cancelled" };
}

/* Month and week calendar. Managers can click a free hall to start a booking. */
export function CalendarView({ mode }: { mode: "owner" | "manager" }) {
  const s = useScope();
  const now = new Date();
  const [view, setView] = useState<"month" | "week">("week");
  const [cursor, setCursor] = useState(() => now);

  const location = s.locationId;
  const locationName = (id: LocationId) => s.locations.find((l) => l.id === id)?.name ?? id;

  const bookingsOn = (d: Date, slot?: Slot) =>
    s.bookings.filter((b) => isSameDay(eventDay(b), d) && (!slot || b.slot === slot));

  const weekStart = startOfWeek(cursor, { weekStartsOn: 0 });
  const monthStart = startOfMonth(cursor);
  const monthDays: Date[] = [];
  for (let d = startOfWeek(monthStart); d <= endOfWeek(endOfMonth(cursor)); d = addDays(d, 1)) monthDays.push(d);
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  const freeSectionsFor = (d: Date, slot: Slot, loc: LocationId) => {
    const loc0 = s.locations.find((l) => l.id === loc);
    if (!loc0) return [];
    return loc0.sections.filter((sec) => {
      const probe = { locationId: loc, date: format(d, "yyyy-MM-dd"), slot, section: sec.id };
      return findConflicts(s.bookings, probe, now).length === 0;
    });
  };

  const step = (n: number) => setCursor((c) => (view === "month" ? addMonths(c, n) : addDays(c, 7 * n)));

  return (
    <div style={{ display: "grid", gap: 16 }}>
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <Button label="Previous" variant="secondary" icon={<ChevronLeft size={18} aria-hidden="true" />} isIconOnly onClick={() => step(-1)} />
          <Button label="Next" variant="secondary" icon={<ChevronRight size={18} aria-hidden="true" />} isIconOnly onClick={() => step(1)} />
          <Button label="Today" variant="secondary" onClick={() => setCursor(now)} />
          <strong aria-live="polite" style={{ fontSize: 20, marginLeft: 8 }}>
            {view === "month" ? format(cursor, "MMMM yyyy") : `${format(weekStart, "MMM d")} to ${format(addDays(weekStart, 6), "MMM d, yyyy")}`}
          </strong>
        </div>
        <div role="group" aria-label="Calendar view" style={{ display: "flex", gap: 4 }}>
          {(["week", "month"] as const).map((v) => (
            <button
              key={v}
              type="button"
              aria-pressed={view === v}
              onClick={() => setView(v)}
              style={{ minHeight: 44, padding: "0 16px", borderRadius: 10, border: "1px solid var(--line)", background: view === v ? "var(--ink)" : "var(--surface)", color: view === v ? "#fff" : "var(--ink)", fontSize: 16, cursor: "pointer" }}
            >
              {v === "week" ? "Week" : "Month"}
            </button>
          ))}
        </div>
      </div>

      <Legend />

      {location === "all" && mode === "manager" && (
        <p role="note" style={{ margin: 0, color: "var(--muted)" }}>Choose one location at the top to see free halls and start a booking.</p>
      )}

      {view === "month" ? (
        <div role="grid" aria-label="Month" style={{ display: "grid", gridTemplateColumns: "repeat(7, minmax(0, 1fr))", gap: 6 }}>
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
            <div key={d} role="columnheader" style={{ fontSize: 14, color: "var(--muted)", padding: "4px 6px" }}>{d}</div>
          ))}
          {monthDays.map((d) => {
            const list = bookingsOn(d);
            return (
              <button
                key={d.toISOString()}
                type="button"
                onClick={() => {
                  setCursor(d);
                  setView("week");
                }}
                aria-label={`${format(d, "MMMM d")}, ${list.length} events. Open this week.`}
                style={{
                  minHeight: 96,
                  textAlign: "left",
                  padding: 8,
                  borderRadius: 10,
                  border: "1px solid var(--line)",
                  background: isSameMonth(d, cursor) ? "var(--surface)" : "var(--ivory)",
                  color: isSameMonth(d, cursor) ? "var(--ink)" : "var(--muted)",
                  cursor: "pointer",
                  fontSize: 15,
                }}
              >
                <span style={{ fontWeight: isSameDay(d, now) ? 700 : 400 }}>{format(d, "d")}</span>
                {list.length > 0 && <span style={{ display: "block", fontSize: 14, marginTop: 4 }}>{list.length} event{list.length > 1 ? "s" : ""}</span>}
              </button>
            );
          })}
        </div>
      ) : (
        <div style={{ overflowX: "auto" }}>
          <div style={{ display: "grid", gridTemplateColumns: "100px repeat(7, minmax(150px, 1fr))", gap: 6, minWidth: 1180 }}>
            <div />
            {weekDays.map((d) => (
              <div key={d.toISOString()} style={{ fontSize: 16, fontWeight: isSameDay(d, now) ? 700 : 500, padding: "4px 6px" }}>
                {format(d, "EEE d")}
              </div>
            ))}
            {(["morning", "evening"] as Slot[]).map((slot) => (
              <Row key={slot} slot={slot}>
                {weekDays.map((d) => {
                  const list = bookingsOn(d, slot).filter((b) => location === "all" || b.locationId === location);
                  const freeSecs = location !== "all" && mode === "manager" ? freeSectionsFor(d, slot, location) : [];
                  const taken = list.length > 0 && freeSecs.length === 0;
                  return (
                    <div key={d.toISOString()} style={{ minHeight: 120, border: "1px solid var(--line)", borderRadius: 10, padding: 6, display: "grid", gap: 6, alignContent: "start", background: "var(--surface)" }}>
                      {list.map((b) => {
                        const c = chipFor(b, now);
                        const Icon = c.icon;
                        const left = daysUntil(b, now);
                        const inner = (
                          <>
                            <span style={{ display: "flex", gap: 4, alignItems: "center", color: c.color, fontWeight: 600 }}>
                              <Icon size={14} aria-hidden="true" />
                              {c.text}
                            </span>
                            <span>{b.customer} · {SECTION_LABEL[b.section]}</span>
                            {location === "all" && <span style={{ display: "block", color: "var(--muted)" }}>{locationName(b.locationId)}</span>}
                            {b.status === "hold" && <span style={{ display: "block", color: "var(--muted)" }}>{left === 0 ? "Due today" : `${left} days to event`}</span>}
                          </>
                        );
                        const boxStyle = { display: "block", border: `1px solid ${c.color}`, borderRadius: 8, padding: "6px 8px", color: "var(--ink)", textDecoration: "none", fontSize: 14, minHeight: 44 };
                        return mode === "owner" ? (
                          <Link key={b.id} href={`/owner/bookings/${b.id}`} style={boxStyle}>
                            {inner}
                          </Link>
                        ) : (
                          <div key={b.id} style={boxStyle}>
                            {inner}
                          </div>
                        );
                      })}
                      {taken && <span role="status" style={{ fontSize: 13, color: "var(--danger)" }}>Taken: hall conflict</span>}
                      {mode === "manager" && freeSecs.map((sec) => (
                        <Link
                          key={sec.id}
                          href={`/manager/new-booking?date=${format(d, "yyyy-MM-dd")}&slot=${slot}&loc=${location}&section=${sec.id}`}
                          style={{ display: "block", minHeight: 44, lineHeight: "44px", textAlign: "center", borderRadius: 8, border: "1px dashed var(--teal)", color: "var(--teal)", fontSize: 14, textDecoration: "none" }}
                        >
                          Book {SECTION_LABEL[sec.id]}
                        </Link>
                      ))}
                      {list.length === 0 && freeSecs.length === 0 && mode !== "manager" && <span style={{ color: "var(--muted)", fontSize: 14 }}>Free</span>}
                    </div>
                  );
                })}
              </Row>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function Row({ slot, children }: { slot: Slot; children: React.ReactNode }) {
  return (
    <>
      <div style={{ fontSize: 16, fontWeight: 600, paddingTop: 8 }}>{slot === "morning" ? "Morning" : "Evening"}</div>
      {children}
    </>
  );
}

function Legend() {
  const items = [
    { icon: Clock3, color: "var(--warning)", text: "Tentative hold (expires)" },
    { icon: CheckCircle2, color: "var(--success)", text: "Confirmed" },
    { icon: Info, color: "var(--info)", text: "Completed" },
    { icon: Ban, color: "var(--danger)", text: "Cancelled" },
  ];
  return (
    <ul style={{ display: "flex", gap: 16, flexWrap: "wrap", listStyle: "none", padding: 0, margin: 0, fontSize: 14 }}>
      {items.map((i) => (
        <li key={i.text} style={{ display: "flex", gap: 6, alignItems: "center", color: i.color }}>
          <i.icon size={14} aria-hidden="true" />
          <span style={{ color: "var(--ink)" }}>{i.text}</span>
        </li>
      ))}
    </ul>
  );
}
