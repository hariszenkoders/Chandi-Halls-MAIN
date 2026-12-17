"use client";

import Link from "next/link";
import { format } from "date-fns";
import { Badge } from "@astryxdesign/core/Badge";
import { Card } from "@astryxdesign/core/Card";
import { HStack } from "@astryxdesign/core/HStack";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import { useScope } from "@/lib/scope";
import { balanceOwed, bookingTotal, eventDay, money, readiness } from "@/lib/rules";
import { BookingStatus, PageHeader, ReadyChips } from "@/components/ui";

export default function BookingsPage() {
  const s = useScope();
  const now = new Date();
  const list = [...s.bookings].sort((a, b) => eventDay(a).getTime() - eventDay(b).getTime());
  const locName = (id: string) => s.locations.find((l) => l.id === id)?.name ?? id;
  return (
    <VStack gap={5}>
      <PageHeader title="Bookings" subtitle="Every event, in date order. Open one to see its contract, money and checklist." />
      {list.map((b) => (
        <Card key={b.id} padding={4}>
          <HStack gap={4} align="start" justify="between" style={{ flexWrap: "wrap" }}>
            <VStack gap={1} style={{ minWidth: 240, flex: "1 1 280px" }}>
              <Link href={`/owner/bookings/${b.id}`} style={{ color: "var(--ink)", textDecoration: "underline", fontSize: 18, fontWeight: 600, minHeight: 44, display: "inline-flex", alignItems: "center" }}>
                {b.customer}
              </Link>
              <Text size="sm" color="secondary">
                {b.code} · {b.eventType} · {format(eventDay(b), "EEE MMM d, yyyy")} · {b.slot === "morning" ? "Morning" : "Evening"} · {locName(b.locationId)}
              </Text>
              <BookingStatus status={b.status} expiresAt={b.holdExpiresAt ? format(new Date(b.holdExpiresAt), "MMM d, h:mm a") : undefined} />
            </VStack>
            <VStack gap={2} align="end">
              <Text weight="semibold">{money(bookingTotal(b))}</Text>
              <Text size="sm" color="secondary">Still owed {money(balanceOwed(b, s.ledger))}</Text>
              {b.status !== "cancelled" && b.status !== "hold" && <ReadyChips chips={readiness(b, s.ledger, now)} />}
            </VStack>
          </HStack>
        </Card>
      ))}
      <Badge variant="neutral" label={`${list.length} bookings`} />
    </VStack>
  );
}
