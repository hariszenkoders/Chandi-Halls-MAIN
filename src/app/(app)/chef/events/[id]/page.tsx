"use client";

import { useParams } from "next/navigation";
import { format } from "date-fns";
import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import { MENU, LOCATIONS } from "@/data/seed";
import { useScope } from "@/lib/scope";
import { Empty, PageHeader } from "@/components/ui";
import { eventDay } from "@/lib/rules";

export default function ProductionSheet() {
  const { id } = useParams<{ id: string }>();
  const s = useScope();
  const b = s.bookings.find((x) => x.id === id);
  if (!b) return <Empty title="We could not find that event" description="It may be outside your location filter." />;
  const loc = LOCATIONS.find((l) => l.id === b.locationId);
  const dishes = b.menu.map((d) => MENU.find((m) => m.id === d)).filter((m): m is NonNullable<typeof m> => !!m);
  const allergens = Array.from(new Set(dishes.flatMap((d) => d.allergens)));

  return (
    <VStack gap={6}>
      <div className="no-print">
        <PageHeader
          title="Production sheet"
          subtitle={`${b.customer} · ${loc?.name ?? ""}`}
          actions={<Button label="Print production sheet" variant="primary" size="lg" onClick={() => window.print()} />}
        />
      </div>
      <Card padding={6}>
        <div className="print-sheet" style={{ display: "grid", gap: 16 }}>
          <Heading level={1}>{format(eventDay(b), "EEEE, MMMM d")} · {b.slot === "morning" ? "Morning" : "Evening"}</Heading>
          <Text size="xl">{loc?.name} · {b.customer}</Text>
          <Text size="xl" weight="semibold">Guests: {b.guests} (guaranteed {b.guaranteedGuests})</Text>
          {b.allergies.length > 0 && (
            <div role="note" style={{ border: "2px solid var(--danger)", padding: 12, borderRadius: 10, fontSize: 18 }}>
              <strong>Allergies:</strong> {b.allergies.join("; ")}
            </div>
          )}
          {allergens.length > 0 && <Text size="lg">Allergens on this menu: {allergens.join(", ")}</Text>}
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 20 }}>
            <caption style={{ textAlign: "left", fontWeight: 600, padding: "8px 0" }}>Dishes</caption>
            <thead>
              <tr>
                <th scope="col" style={{ textAlign: "left", padding: 10, borderBottom: "2px solid var(--ink)" }}>Dish</th>
                <th scope="col" style={{ textAlign: "left", padding: 10, borderBottom: "2px solid var(--ink)" }}>Type</th>
                <th scope="col" style={{ textAlign: "right", padding: 10, borderBottom: "2px solid var(--ink)" }}>Portions</th>
              </tr>
            </thead>
            <tbody>
              {dishes.map((d) => (
                <tr key={d.id}>
                  <td style={{ padding: 10, borderBottom: "1px solid var(--line)" }}>{d.name}</td>
                  <td style={{ padding: 10, borderBottom: "1px solid var(--line)" }}>{d.veg ? "Vegetarian" : "Non-vegetarian"}</td>
                  <td style={{ padding: 10, borderBottom: "1px solid var(--line)", textAlign: "right" }}>{b.guests}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {b.chefNotes && <Text size="lg">Notes: {b.chefNotes}</Text>}
        </div>
      </Card>
    </VStack>
  );
}
