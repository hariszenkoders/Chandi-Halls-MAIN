"use client";

import Link from "next/link";
import { useState } from "react";
import { addDays, format, isSameDay, startOfDay } from "date-fns";
import { Badge } from "@astryxdesign/core/Badge";
import { Card } from "@astryxdesign/core/Card";
import { Heading } from "@astryxdesign/core/Heading";
import { HStack } from "@astryxdesign/core/HStack";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import { MENU } from "@/data/seed";
import type { Booking } from "@/data/types";
import { useScope } from "@/lib/scope";
import { eventDay, weekendRange } from "@/lib/rules";
import { PageHeader } from "@/components/ui";

type Range = "today" | "weekend" | "next";
const RANGES: { id: Range; label: string }[] = [
  { id: "today", label: "Today" },
  { id: "weekend", label: "This weekend" },
  { id: "next", label: "Next week" },
];

export default function ChefPage() {
  const s = useScope();
  const [range, setRange] = useState<Range>("weekend");
  const now = new Date();
  const today = startOfDay(now);
  const { sat, sun } = weekendRange(now);

  const inRange = (b: Booking) => {
    const d = eventDay(b);
    if (range === "today") return isSameDay(d, today);
    if (range === "weekend") return isSameDay(d, sat) || isSameDay(d, sun);
    return d >= addDays(today, 7) && d <= addDays(today, 13);
  };

  // Only finalised menus count: confirmed and completed events.
  const events = s.bookings.filter((b) => inRange(b) && (b.status === "confirmed" || b.status === "completed")).sort((a, b) => eventDay(a).getTime() - eventDay(b).getTime());
  const totals = new Map<string, number>();
  events.forEach((b) => b.menu.forEach((d) => totals.set(d, (totals.get(d) ?? 0) + b.guests)));
  const dishes = Array.from(totals.entries()).sort((a, b) => b[1] - a[1]);
  const dishName = (id: string) => MENU.find((m) => m.id === id)?.name ?? id;
  const butter = events.filter((b) => b.menu.includes("butter-chicken"));
  const butterTotal = butter.reduce((n, b) => n + b.guests, 0);
  const locName = (id: Booking["locationId"]) => s.locations.find((l) => l.id === id)?.name.replace("Chandni ", "") ?? id;

  return (
    <VStack gap={6}>
      <PageHeader title="Kitchen production" subtitle="Dish totals across every event in this range, with allergies and prep deadlines." />
      <div role="group" aria-label="Date range" style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        {RANGES.map((r) => (
          <button
            key={r.id}
            type="button"
            aria-pressed={range === r.id}
            onClick={() => setRange(r.id)}
            style={{ minHeight: 48, padding: "0 20px", borderRadius: 999, border: "1px solid var(--line)", background: range === r.id ? "var(--ink)" : "var(--surface)", color: range === r.id ? "#fff" : "var(--ink)", fontSize: 18, cursor: "pointer" }}
          >
            {r.label}
          </button>
        ))}
      </div>

      <Card padding={6}>
        <VStack gap={3}>
          <Heading level={2}>Butter Chicken · {butterTotal.toLocaleString("en-CA")} portions</Heading>
          {butter.length === 0 && <Text size="lg">No finalised events with Butter Chicken in this range.</Text>}
          {butter.map((b) => (
            <HStack key={b.id} gap={3} justify="between" style={{ borderBottom: "1px solid var(--line)", paddingBottom: 8 }}>
              <Text size="lg">{locName(b.locationId)}</Text>
              <Text size="lg" weight="semibold">{b.guests.toLocaleString("en-CA")}</Text>
            </HStack>
          ))}
          <Text size="sm" color="secondary">Each line matches the production sheet for that event.</Text>
          <Heading level={3}>All dishes in this range</Heading>
          {dishes.map(([id, n]) => (
            <HStack key={id} gap={3} justify="between">
              <Text>{dishName(id)}</Text>
              <Text weight="semibold">{n.toLocaleString("en-CA")}</Text>
            </HStack>
          ))}
        </VStack>
      </Card>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: 16 }}>
        {events.map((b) => {
          const allergens = Array.from(new Set(b.menu.flatMap((d) => MENU.find((m) => m.id === d)?.allergens ?? [])));
          const prep = new Date(eventDay(b).getTime() - 86400000);
          prep.setHours(14, 0, 0, 0);
          return (
            <Card key={b.id} padding={5}>
              <VStack gap={3}>
                <HStack gap={2} justify="between" align="center" style={{ flexWrap: "wrap" }}>
                  <Heading level={3}>{s.locations.find((l) => l.id === b.locationId)?.name}</Heading>
                  <Badge variant="neutral" label={`${b.guests} guests`} />
                </HStack>
                <Text size="lg">{b.customer} · {b.eventType}</Text>
                <Text size="lg">{format(eventDay(b), "EEEE, MMM d")} · {b.slot === "morning" ? "Morning" : "Evening"}</Text>
                <Text>Prep by {format(prep, "EEE MMM d, h:mm a")}</Text>
                {b.allergies.length > 0 && (
                  <div role="note" style={{ background: "#FBEAE8", color: "var(--danger)", padding: 12, borderRadius: 10, fontSize: 16 }}>
                    <strong>Allergy alert:</strong> {b.allergies.join("; ")}
                  </div>
                )}
                {allergens.length > 0 && <Text color="secondary">On the menu: {allergens.join(", ")}</Text>}
                <Text>{b.menu.map(dishName).join(", ") || "Menu not chosen yet"}</Text>
                {b.chefNotes && <Text>Note: {b.chefNotes}</Text>}
                <Link
                  href={`/chef/events/${b.id}`}
                  style={{ minHeight: 48, display: "inline-flex", alignItems: "center", color: "var(--teal)", fontSize: 18, fontWeight: 600 }}
                >
                  Open production sheet
                </Link>
              </VStack>
            </Card>
          );
        })}
      </div>
    </VStack>
  );
}
