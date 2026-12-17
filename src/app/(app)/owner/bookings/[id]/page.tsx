"use client";

import { useParams } from "next/navigation";
import { format } from "date-fns";
import { AlertTriangle, CheckCircle2, Clock3 } from "lucide-react";
import { Badge } from "@astryxdesign/core/Badge";
import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { Heading } from "@astryxdesign/core/Heading";
import { HStack } from "@astryxdesign/core/HStack";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import { useScope } from "@/lib/scope";
import { useDemo } from "@/lib/store";
import { useToast } from "@/components/toaster";
import { BookingStatus, Empty, PageHeader, ReadyChips } from "@/components/ui";
import { balanceOwed, bookingTotal, eventDay, hstOn, money, moneyExact, readiness, readyOverall, receivedFor, scheduleStatus } from "@/lib/rules";
import { MENU } from "@/data/seed";

const STATE = {
  paid: { label: "Paid", icon: CheckCircle2, color: "var(--success)" },
  part: { label: "Part paid", icon: Clock3, color: "var(--warning)" },
  due: { label: "Due", icon: Clock3, color: "var(--warning)" },
  overdue: { label: "Overdue", icon: AlertTriangle, color: "var(--danger)" },
} as const;

export default function BookingDetail() {
  const { id } = useParams<{ id: string }>();
  const s = useScope();
  const toggleOverride = useDemo((st) => st.toggleOwnerOverride);
  const logMessage = useDemo((st) => st.logMessage);
  const showToast = useToast((st) => st.show);
  const now = new Date();
  const b = s.bookings.find((x) => x.id === id);
  if (!b) return <Empty title="We could not find that event" description="It may belong to another location." />;

  const chips = readiness(b, s.ledger, now);
  const ready = readyOverall(chips, b.ownerOverride);
  const schedule = scheduleStatus(b, s.ledger, now);
  const overdue = schedule.some((x) => x.state === "overdue");
  const rows = s.ledger.filter((r) => r.bookingId === b.id);
  const msgs = s.messages.filter((m) => m.bookingId === b.id);
  const total = bookingTotal(b);
  const dishNames = b.menu.map((d) => MENU.find((m) => m.id === d)?.name ?? d);
  const allergens = Array.from(new Set(b.menu.flatMap((d) => MENU.find((m) => m.id === d)?.allergens ?? [])));

  return (
    <VStack gap={6}>
      <PageHeader
        title={b.customer}
        subtitle={`${b.code} · ${b.eventType} · ${format(eventDay(b), "EEEE, MMMM d, yyyy")} · ${b.slot === "morning" ? "Morning" : "Evening"}`}
        actions={<BookingStatus status={b.status} expiresAt={b.holdExpiresAt ? format(new Date(b.holdExpiresAt), "MMM d, h:mm a") : undefined} />}
      />

      <Card padding={5}>
        <VStack gap={4}>
          <Heading level={3}>Event readiness</Heading>
          <ReadyChips chips={chips} />
          <HStack gap={3} align="center" style={{ flexWrap: "wrap" }}>
            {ready ? (
              <Badge variant="success" label={b.ownerOverride ? "Ready (owner exception)" : "Ready"} icon={<CheckCircle2 size={14} aria-hidden="true" />} />
            ) : (
              <Badge variant="warning" label="Needs attention" icon={<AlertTriangle size={14} aria-hidden="true" />} />
            )}
            <Button
              label={b.ownerOverride ? "Remove owner exception" : "Mark ready as owner exception"}
              variant="secondary"
              onClick={() => {
                toggleOverride(b.id);
                showToast(b.ownerOverride ? "Exception removed" : "Marked ready as an owner exception");
              }}
            />
          </HStack>
        </VStack>
      </Card>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 16, alignItems: "start" }}>
        <Card padding={5}>
          <VStack gap={3}>
            <Heading level={3}>Money</Heading>
            <Row label="Subtotal" value={money(b.subtotal)} />
            {b.discount > 0 && <Row label="Discount (approved)" value={`−${money(b.discount)}`} />}
            <Row label="HST 13%" value={moneyExact(hstOn(b.subtotal - b.discount))} />
            <Row label="Contract total" value={moneyExact(total)} strong />
            <Row label="Money received" value={moneyExact(receivedFor(b.id, s.ledger))} />
            <Row label="Money still owed" value={moneyExact(balanceOwed(b, s.ledger))} strong />
          </VStack>
        </Card>

        <Card padding={5}>
          <VStack gap={3}>
            <Heading level={3}>Contract</Heading>
            <Text>{b.contractSigned ? `Signed by ${b.signedBy ?? b.customer}${b.signedAt ? `, ${format(new Date(b.signedAt), "MMM d, yyyy")}` : ""}. Locked.` : "Not signed yet."}</Text>
            <Row label="Guests" value={`${b.guests} (guaranteed ${b.guaranteedGuests})`} />
            <Row label="Package" value={b.packageName} />
            <Row label="Hall" value={b.section === "full" ? "Full hall" : `Hall ${b.section.toUpperCase()}`} />
          </VStack>
        </Card>
      </div>

      <Card padding={5}>
        <VStack gap={3}>
          <Heading level={3}>Payment schedule</Heading>
          {schedule.map((x) => {
            const st = STATE[x.state];
            const Icon = st.icon;
            return (
              <HStack key={x.id} gap={3} justify="between" align="center" style={{ flexWrap: "wrap", borderBottom: "1px solid var(--line)", paddingBottom: 8 }}>
                <Text>{x.label} · due {format(new Date(x.dueDate), "MMM d, yyyy")}</Text>
                <span style={{ display: "inline-flex", gap: 6, alignItems: "center", color: st.color, fontWeight: 600 }}>
                  <Icon size={16} aria-hidden="true" />
                  {st.label} · {money(x.paid)} of {money(x.amount)}
                </span>
              </HStack>
            );
          })}
          {overdue && (
            <HStack gap={3}>
              <Button
                label="Send payment reminder"
                variant="primary"
                onClick={() => {
                  logMessage({ channel: "email", to: b.email, subject: `Payment reminder (${b.code})`, status: "sent", bookingId: b.id });
                  showToast("Reminder sent to the client");
                }}
              />
            </HStack>
          )}
        </VStack>
      </Card>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 16, alignItems: "start" }}>
        <Card padding={5}>
          <VStack gap={3}>
            <Heading level={3}>Menu and kitchen notes</Heading>
            <Text>{dishNames.length ? dishNames.join(", ") : "No menu yet."}</Text>
            {allergens.length > 0 && <Text color="secondary" size="sm">Allergens on the menu: {allergens.join(", ")}</Text>}
            {b.allergies.length > 0 && <Text>Guest allergies: {b.allergies.join("; ")}</Text>}
            {b.chefNotes && <Text color="secondary">{b.chefNotes}</Text>}
          </VStack>
        </Card>
        <Card padding={5}>
          <VStack gap={3}>
            <Heading level={3}>Ledger for this event</Heading>
            {rows.length === 0 && <Text color="secondary">No payments yet.</Text>}
            {rows.map((r) => (
              <HStack key={r.id} gap={2} justify="between" style={{ flexWrap: "wrap" }}>
                <Text size="sm">{r.receiptNo} · {r.method === "cash" ? "Cash" : "Card"}{r.kind === "reversal" ? " (reversal)" : ""}</Text>
                <Text size="sm" weight="semibold">{moneyExact(r.amount)}</Text>
              </HStack>
            ))}
          </VStack>
        </Card>
      </div>

      <Card padding={5}>
        <VStack gap={2}>
          <Heading level={3}>Messages sent for this event</Heading>
          {msgs.length === 0 && <Text color="secondary">Nothing sent yet.</Text>}
          {msgs.map((m) => (
            <Text key={m.id} size="sm">
              {format(new Date(m.sentAt), "MMM d, h:mm a")} · {m.channel.toUpperCase()} · {m.subject} · {m.status}
            </Text>
          ))}
        </VStack>
      </Card>
    </VStack>
  );
}

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <HStack gap={2} justify="between" align="center">
      <Text color="secondary">{label}</Text>
      <Text weight={strong ? "semibold" : "normal"}>{value}</Text>
    </HStack>
  );
}
