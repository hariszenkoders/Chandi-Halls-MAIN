"use client";

import { Card } from "@astryxdesign/core/Card";
import { Heading } from "@astryxdesign/core/Heading";
import { HStack } from "@astryxdesign/core/HStack";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import { useScope } from "@/lib/scope";
import { useDemo } from "@/lib/store";
import { useToast } from "@/components/toaster";
import { OpsGate, PageHeader } from "@/components/ui";
import { balanceOwed, bookingTotal, hstOn, money } from "@/lib/rules";

const EXPORTS = ["Excel", "CSV", "PDF"];

export default function ReportsPage() {
  const s = useScope();
  const plan = useDemo((st) => st.plan);
  const showToast = useToast((st) => st.show);
  const live = s.bookings.filter((b) => b.status === "confirmed" || b.status === "completed");
  const booked = live.reduce((n, b) => n + bookingTotal(b), 0);
  const collected = s.ledger.reduce((n, r) => n + r.amount, 0);
  const owed = live.reduce((n, b) => n + balanceOwed(b, s.ledger), 0);
  const hst = live.reduce((n, b) => n + hstOn(b.subtotal - b.discount), 0);

  return (
    <OpsGate
      plan={plan}
      title="Reports"
      description="Sales, money collected, money owed, HST and event profitability, with export buttons."
      bullets={["Sales and collections by location", "Money owed and receivables", "HST summary for filing", "Event profitability"]}
    >
      <VStack gap={6}>
        <PageHeader
          title="Reports"
          subtitle="Figures follow the location filter at the top."
          actions={
            <HStack gap={2}>
              {EXPORTS.map((e) => (
                <button
                  key={e}
                  type="button"
                  onClick={() => showToast(`${e} export is styled only in this prototype`)}
                  style={{ minHeight: 44, padding: "0 14px", borderRadius: 10, border: "1px solid var(--line)", background: "var(--surface)", fontSize: 15, cursor: "pointer" }}
                >
                  Export {e}
                </button>
              ))}
            </HStack>
          }
        />
        <Card padding={5}>
          <VStack gap={3}>
            <Heading level={3}>Sales, collections and money owed</Heading>
            <Row label="Booked (contract value with HST)" value={money(booked)} />
            <Row label="Money collected" value={money(collected)} />
            <Row label="Money owed (receivables)" value={money(owed)} />
          </VStack>
        </Card>
        <Card padding={5}>
          <VStack gap={3}>
            <Heading level={3}>HST (13%)</Heading>
            <Row label="HST on confirmed and completed events" value={money(hst)} />
            <Text color="secondary" size="sm">Sample figures for the prototype. Not tax advice.</Text>
          </VStack>
        </Card>
        <Card padding={5}>
          <VStack gap={2}>
            <Heading level={3}>Event profitability (sample)</Heading>
            <Row label="Gateway wedding, 400 guests" value="Margin 31%" />
            <Row label="Victoria wedding, 300 guests" value="Margin 28%" />
            <Row label="Banquet corporate dinner, 250 guests" value="Margin 34%" />
          </VStack>
        </Card>
      </VStack>
    </OpsGate>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <HStack gap={2} justify="between">
      <Text>{label}</Text>
      <Text weight="semibold">{value}</Text>
    </HStack>
  );
}
