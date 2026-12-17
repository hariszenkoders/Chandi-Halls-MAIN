"use client";

import Link from "next/link";
import { addDays, format, isWithinInterval, startOfDay } from "date-fns";
import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { HStack } from "@astryxdesign/core/HStack";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import { useScope } from "@/lib/scope";
import { balanceOwed, eventDay, money, readiness } from "@/lib/rules";
import { BookingStatus, Empty, PageHeader, ReadyChips, StatCard } from "@/components/ui";

export default function ManagerToday() {
  const s = useScope();
  const now = new Date();
  const today = startOfDay(now);
  const weekEnd = addDays(today, 6);
  const thisWeek = s.bookings
    .filter((b) => b.status !== "cancelled" && isWithinInterval(eventDay(b), { start: today, end: weekEnd }))
    .sort((a, b) => eventDay(a).getTime() - eventDay(b).getTime());
  const holds = s.bookings.filter((b) => b.status === "hold" && b.holdExpiresAt && new Date(b.holdExpiresAt) > now);
  const toCollect = thisWeek.reduce((n, b) => n + balanceOwed(b, s.ledger), 0);
  const scopeName = s.locationId === "all" ? "your halls" : (s.locations.find((l) => l.id === s.locationId)?.name ?? "");

  return (
    <VStack gap={6}>
      <PageHeader
        title={`Today, ${format(now, "EEEE, MMMM d")}`}
        subtitle={`This week at ${scopeName}`}
        actions={
          <HStack gap={3}>
            <Button label="New booking" variant="primary" size="lg" href="/manager/new-booking" />
            <Button label="Record cash" variant="secondary" size="lg" href="/manager/payments" />
          </HStack>
        }
      />

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16 }}>
        <StatCard label="Events this week" value={String(thisWeek.length)} tone="accent" />
        <StatCard label="Holds to confirm" value={String(holds.length)} hint="Tentative, with a countdown" tone="teal" />
        <StatCard label="Still to collect" value={money(toCollect)} hint="On this week's events" />
      </div>

      <VStack gap={3}>
        <Text weight="semibold" size="lg">Coming up</Text>
        {thisWeek.length === 0 && <Empty title="Nothing this week" description="Start a booking to fill the calendar." action={<Button label="New booking" variant="primary" href="/manager/new-booking" />} />}
        {thisWeek.map((b) => (
          <Card key={b.id} padding={4}>
            <VStack gap={2}>
              <HStack gap={2} justify="between" align="center" style={{ flexWrap: "wrap" }}>
                <Text weight="semibold">{b.customer} · {b.eventType}</Text>
                <BookingStatus status={b.status} expiresAt={b.holdExpiresAt ? format(new Date(b.holdExpiresAt), "MMM d, h:mm a") : undefined} />
              </HStack>
              <Text size="sm" color="secondary">
                {format(eventDay(b), "EEE MMM d")} · {b.slot === "morning" ? "Morning" : "Evening"} · {b.guests} guests · {s.locations.find((l) => l.id === b.locationId)?.name}
              </Text>
              {b.status !== "hold" && <ReadyChips chips={readiness(b, s.ledger, now)} />}
              <Link href="/manager/payments" style={{ color: "var(--teal)", minHeight: 44, display: "inline-flex", alignItems: "center" }}>
                Record a payment
              </Link>
            </VStack>
          </Card>
        ))}
      </VStack>
    </VStack>
  );
}
