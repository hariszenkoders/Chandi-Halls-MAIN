"use client";

import Link from "next/link";
import { format, isSameMonth } from "date-fns";
import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Badge } from "@astryxdesign/core/Badge";
import { useScope } from "@/lib/scope";
import { balanceOwed, bookingTotal, money, readiness, scheduleStatus, weekendRange, eventDay } from "@/lib/rules";
import { OpsGate, PageHeader, ReadyChips, StatCard } from "@/components/ui";
import { LeadsPanel } from "@/components/leads-panel";

export default function OwnerOverview() {
  const s = useScope();
  const now = new Date();
  const { sat, sun } = weekendRange(now);
  const live = s.bookings.filter((b) => b.status === "confirmed" || b.status === "completed");
  const booked = live.filter((b) => isSameMonth(eventDay(b), now)).reduce((sum, b) => sum + bookingTotal(b), 0);
  const received = s.ledger.reduce((sum, r) => sum + r.amount, 0);
  const owed = live.reduce((sum, b) => sum + balanceOwed(b, s.ledger), 0);
  const weekend = s.bookings.filter((b) => {
    const d = eventDay(b);
    return b.status !== "cancelled" && (d.getTime() === sat.getTime() || d.getTime() === sun.getTime());
  });
  const pendingApprovals = s.approvals.filter((a) => a.status === "pending");
  const overdue = live.filter((b) => scheduleStatus(b, s.ledger, now).some((x) => x.state === "overdue"));
  const cashToCheck = s.ledger.filter((r) => r.method === "cash" && !r.reconciled && r.amount > 0);
  const maxBar = Math.max(booked, received, 1);

  return (
    <VStack gap={6}>
      <PageHeader
        title={`Good ${now.getHours() < 12 ? "morning" : "afternoon"}, Jimmy`}
        subtitle={format(now, "EEEE, MMMM d, yyyy")}
      />

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16 }}>
        <StatCard label="Booked this month" value={money(booked)} hint="Contract value, HST included" tone="accent" />
        <StatCard label="Money received" value={money(received)} hint="Cash and cards, after reversals" tone="teal" />
        <StatCard label="Money still owed" value={money(owed)} hint="On confirmed events" />
        <StatCard label="Events this weekend" value={String(weekend.length)} hint={`${format(sat, "MMM d")} and ${format(sun, "MMM d")}`} />
      </div>

      <Card padding={5}>
        <VStack gap={3}>
          <Heading level={3}>Booked versus received</Heading>
          <Text color="secondary" size="sm">Booked is what clients have signed up for. Received is money actually in the bank.</Text>
          <BarRow label="Booked (contract value)" amount={booked} max={maxBar} color="var(--accent)" />
          <BarRow label="Money received" amount={received} max={maxBar} color="var(--teal)" />
        </VStack>
      </Card>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: 16, alignItems: "start" }}>
        <Card padding={5}>
          <VStack gap={3}>
            <Heading level={3}>Needs your attention</Heading>
            {pendingApprovals.length === 0 && overdue.length === 0 && cashToCheck.length === 0 && (
              <Text color="secondary">Nothing waiting. Good work.</Text>
            )}
            {pendingApprovals.length > 0 && (
              <AttentionRow text={`${pendingApprovals.length} approval${pendingApprovals.length > 1 ? "s" : ""} waiting`} href="/owner/approvals" action="Review" />
            )}
            {overdue.map((b) => (
              <AttentionRow key={b.id} text={`Overdue payment: ${b.customer} (${b.code})`} href={`/owner/bookings/${b.id}`} action="Open" />
            ))}
            {cashToCheck.length > 0 && (
              <AttentionRow text={`Cash to check: ${money(cashToCheck.reduce((n, r) => n + r.amount, 0))} not yet reconciled`} href="/owner/cash" action="Check" />
            )}
          </VStack>
        </Card>

        <VStack gap={3}>
          <Heading level={3}>Weekend board</Heading>
          {weekend.length === 0 && <Text color="secondary">No events this weekend.</Text>}
          {weekend.map((b) => {
            const chips = readiness(b, s.ledger, now);
            return (
              <Card key={b.id} padding={4}>
                <VStack gap={2}>
                  <HStack gap={2} align="center" justify="between">
                    <Text weight="semibold">{b.customer}</Text>
                    <Badge variant="neutral" label={locName(b.locationId, s.locations)} />
                  </HStack>
                  <Text size="sm" color="secondary">
                    {b.eventType} · {b.slot === "morning" ? "Morning" : "Evening"} · {b.guests} guests · {b.section === "full" ? "Full hall" : `Hall ${b.section.toUpperCase()}`}
                  </Text>
                  <Text size="sm">Still owed: <strong>{money(balanceOwed(b, s.ledger))}</strong></Text>
                  <ReadyChips chips={chips} />
                  <Link href={`/owner/bookings/${b.id}`} style={{ fontSize: 15, color: "var(--teal)", minHeight: 44, display: "inline-flex", alignItems: "center" }}>
                    Open event
                  </Link>
                </VStack>
              </Card>
            );
          })}
        </VStack>
      </div>

      <OpsGate
        plan={s.plan}
        title="New leads"
        description="Leads from your website and ads arrive here, tagged by where they came from."
        bullets={["Sync with GoHighLevel", "Source tags such as Google, Instagram and referrals", "One click to assign to a sales manager"]}
      >
        <LeadsPanel />
      </OpsGate>
    </VStack>
  );
}

function locName(id: string, locs: { id: string; name: string }[]) {
  return locs.find((l) => l.id === id)?.name ?? id;
}

function BarRow({ label, amount, max, color }: { label: string; amount: number; max: number; color: string }) {
  return (
    <div>
      <HStack gap={2} justify="between">
        <Text size="sm">{label}</Text>
        <Text size="sm" weight="semibold">{money(amount)}</Text>
      </HStack>
      <div role="img" aria-label={`${label}: ${money(amount)}`} style={{ height: 14, borderRadius: 7, background: "var(--line)", marginTop: 6 }}>
        <div style={{ height: "100%", width: `${Math.round((amount / max) * 100)}%`, borderRadius: 7, background: color }} />
      </div>
    </div>
  );
}

function AttentionRow({ text, href, action }: { text: string; href: string; action: string }) {
  return (
    <HStack gap={3} align="center" justify="between" style={{ flexWrap: "wrap" }}>
      <Text>{text}</Text>
      <Button label={action} variant="secondary" href={href} />
    </HStack>
  );
}
