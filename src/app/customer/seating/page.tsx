"use client";

import { DndContext, KeyboardSensor, PointerSensor, useDraggable, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { useMyBooking } from "@/lib/my-booking";
import { useDemo } from "@/lib/store";
import { useToast } from "@/components/toaster";
import { Empty, OpsGate } from "@/components/ui";
import type { SeatTable } from "@/data/types";

const CANVAS_W = 920;
const CANVAS_H = 540;
const TABLE_W = 120;

export default function SeatingPage() {
  const { booking } = useMyBooking();
  const plan = useDemo((s) => s.plan);
  if (!booking) return <Empty title="No seating yet" description="Your seating plan appears once your event is set up." />;
  return (
    <OpsGate
      plan={plan}
      title="Seating plan"
      description="Drag tables into place, seat guests, and see the capacity meter as you go. The venue checks the final plan."
      bullets={["Drag tables on the hall plan (keyboard too)", "Seat guests from the guest list", "Capacity meter stops you going over", "Print the seating chart"]}
    >
      <SeatingEditor />
    </OpsGate>
  );
}

function SeatingEditor() {
  const { booking } = useMyBooking();
  const s = useDemo();
  const moveTable = useDemo((st) => st.moveTable);
  const seatGuest = useDemo((st) => st.seatGuest);
  const showToast = useToast((st) => st.show);
  const sensors = useSensors(useSensor(PointerSensor), useSensor(KeyboardSensor));
  if (!booking) return null;

  const guestIds = Array.from({ length: booking.guests }, (_, i) => `g-${i + 1}`);
  const seated = Object.keys(s.seatAssignments).filter((g) => guestIds.includes(g));
  const unassigned = guestIds.filter((g) => !s.seatAssignments[g]);
  const capacity = s.tables.reduce((n, t) => n + t.seats, 0);
  const counts = (tableId: string) => Object.values(s.seatAssignments).filter((t) => t === tableId).length;

  const onDragEnd = (e: DragEndEvent) => {
    const t = s.tables.find((x) => x.id === e.active.id);
    if (!t) return;
    const x = Math.min(Math.max(0, t.x + e.delta.x), CANVAS_W - TABLE_W);
    const y = Math.min(Math.max(0, t.y + e.delta.y), CANVAS_H - TABLE_W);
    moveTable(t.id, Math.round(x), Math.round(y));
  };

  return (
    <div style={{ display: "grid", gap: 16 }}>
      <div className="no-print" style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
        <div aria-live="polite" style={{ fontSize: 18 }}>
          Seated {seated.length} of {booking.guests} · capacity {capacity}
        </div>
        <meter min={0} max={capacity} value={seated.length} aria-label="Seats filled" style={{ width: 200, height: 18 }} />
        <button type="button" onClick={() => showToast("Seating plan sent to the venue for approval")} style={{ minHeight: 48, padding: "0 16px", borderRadius: 12, border: "none", background: "var(--accent)", color: "var(--accent-ink)", fontSize: 16, fontWeight: 700, cursor: "pointer" }}>
          Submit for approval
        </button>
        <button type="button" onClick={() => window.print()} style={{ minHeight: 48, padding: "0 16px", borderRadius: 12, border: "1px solid var(--line)", background: "var(--surface)", fontSize: 16, cursor: "pointer" }}>
          Print seating chart
        </button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) 260px", gap: 16, alignItems: "start" }}>
        <DndContext sensors={sensors} onDragEnd={onDragEnd}>
          <div
            role="region"
            aria-label="Hall plan"
            style={{ position: "relative", width: "100%", maxWidth: CANVAS_W, height: CANVAS_H, overflow: "auto", background: "var(--surface)", border: "1px solid var(--line)", borderRadius: "var(--radius-card)" }}
          >
            {s.tables.map((t) => (
              <TableNode key={t.id} table={t} count={counts(t.id)} onSeat={() => {
                const next = unassigned[0];
                if (!next) return showToast("Every guest is seated");
                if (!seatGuest(next, t.id)) return showToast(`${t.label} is full`);
              }} onUnseat={() => {
                const last = seated.filter((g) => s.seatAssignments[g] === t.id).pop();
                if (last) seatGuest(last, null);
              }} />
            ))}
          </div>
        </DndContext>
        <aside aria-label="Guest list" style={{ background: "var(--surface)", border: "1px solid var(--line)", borderRadius: "var(--radius-card)", padding: 16, display: "grid", gap: 8 }}>
          <strong>Not seated yet: {unassigned.length}</strong>
          <p style={{ margin: 0, color: "var(--muted)", fontSize: 14 }}>
            {unassigned.length > 0 ? `Next guest: Guest ${unassigned[0].slice(2)}. Use "Seat next guest" on a table.` : "All guests have a seat."}
          </p>
        </aside>
      </div>
    </div>
  );
}

function TableNode({ table, count, onSeat, onUnseat }: { table: SeatTable; count: number; onSeat: () => void; onUnseat: () => void }) {
  const { attributes, listeners, setNodeRef, transform } = useDraggable({ id: table.id });
  const full = count >= table.seats;
  return (
    <div
      ref={setNodeRef}
      style={{ position: "absolute", left: table.x, top: table.y, width: TABLE_W, transform: CSS.Translate.toString(transform), display: "grid", gap: 6, justifyItems: "center" }}
    >
      <div
        {...attributes}
        {...listeners}
        aria-label={`${table.label}, ${count} of ${table.seats} seated. Drag or use the arrow keys after pressing space to move.`}
        style={{ width: TABLE_W, height: TABLE_W, borderRadius: table.shape === "round" ? 60 : 12, border: `2px solid ${full ? "var(--success)" : "var(--teal)"}`, display: "grid", placeItems: "center", background: "var(--ivory)", cursor: "grab", touchAction: "none" }}
      >
        <span style={{ fontWeight: 600 }}>{table.label}</span>
        <span style={{ fontSize: 14 }}>{count} of {table.seats}</span>
      </div>
      <div style={{ display: "flex", gap: 4 }} className="no-print">
        <button type="button" onClick={onSeat} aria-label={`Seat next guest at ${table.label}`} style={{ minHeight: 44, padding: "0 8px", borderRadius: 8, border: "1px solid var(--line)", background: "var(--surface)", fontSize: 13, cursor: "pointer" }}>+ Seat</button>
        <button type="button" onClick={onUnseat} aria-label={`Remove last guest at ${table.label}`} style={{ minHeight: 44, padding: "0 8px", borderRadius: 8, border: "1px solid var(--line)", background: "var(--surface)", fontSize: 13, cursor: "pointer" }}>− Remove</button>
      </div>
    </div>
  );
}
