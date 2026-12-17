"use client";

import { format } from "date-fns";
import { Card } from "@astryxdesign/core/Card";
import { Heading } from "@astryxdesign/core/Heading";
import { HStack } from "@astryxdesign/core/HStack";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import { useScope } from "@/lib/scope";
import { hstOn, money, moneyExact } from "@/lib/rules";
import { PageHeader } from "@/components/ui";
import { useToast } from "@/components/toaster";

export default function AccountantPage() {
  const s = useScope();
  const showToast = useToast((st) => st.show);
  const live = s.bookings.filter((b) => b.status === "confirmed" || b.status === "completed");
  const subtotal = live.reduce((n, b) => n + (b.subtotal - b.discount), 0);
  const hst = hstOn(subtotal);
  const payments = s.ledger.filter((r) => r.kind === "payment").reduce((n, r) => n + r.amount, 0);
  const reversals = s.ledger.filter((r) => r.kind === "reversal").reduce((n, r) => n + r.amount, 0);

  return (
    <VStack gap={6}>
      <PageHeader
        title="Ledger and HST"
        subtitle="Every payment has a receipt number. Reversals appear as new rows; nothing is deleted."
        actions={
          <button type="button" onClick={() => showToast("CSV export is styled only in this prototype")} style={{ minHeight: 44, padding: "0 16px", borderRadius: 10, border: "1px solid var(--line)", background: "var(--surface)", fontSize: 16, cursor: "pointer" }}>
            Export CSV
          </button>
        }
      />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 16 }}>
        <Card padding={5}>
          <VStack gap={2}>
            <Heading level={3}>HST summary</Heading>
            <Text>Taxable value: {money(subtotal)}</Text>
            <Text>HST at 13%: <strong>{moneyExact(hst)}</strong></Text>
          </VStack>
        </Card>
        <Card padding={5}>
          <VStack gap={2}>
            <Heading level={3}>Money in the ledger</Heading>
            <Text>Payments: {moneyExact(payments)}</Text>
            <Text>Reversals: {moneyExact(reversals)}</Text>
            <Text weight="semibold">Net received: {moneyExact(payments + reversals)}</Text>
          </VStack>
        </Card>
      </div>
      <Card padding={5}>
        <VStack gap={3}>
          <Heading level={3}>Ledger</Heading>
          {[...s.ledger].map((r) => {
            const b = s.bookings.find((x) => x.id === r.bookingId);
            return (
              <HStack key={r.id} gap={3} justify="between" align="center" style={{ flexWrap: "wrap", borderTop: "1px solid var(--line)", paddingTop: 8 }}>
                <Text size="sm">
                  {r.receiptNo} · {format(new Date(r.at), "MMM d, yyyy")} · {b?.code} {b?.customer} · {r.method === "cash" ? "Cash" : "Card"}{r.kind === "reversal" ? ` · reversal (${r.reason ?? "no reason"})` : ""}
                </Text>
                <Text size="sm" weight="semibold">{moneyExact(r.amount)}</Text>
              </HStack>
            );
          })}
        </VStack>
      </Card>
    </VStack>
  );
}
