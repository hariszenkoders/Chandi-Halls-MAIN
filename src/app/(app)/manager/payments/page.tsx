"use client";

import { useState } from "react";
import { format } from "date-fns";
import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { Heading } from "@astryxdesign/core/Heading";
import { HStack } from "@astryxdesign/core/HStack";
import { Text } from "@astryxdesign/core/Text";
import { TextInput } from "@astryxdesign/core/TextInput";
import { VStack } from "@astryxdesign/core/VStack";
import { useScope } from "@/lib/scope";
import { useDemo } from "@/lib/store";
import { useToast } from "@/components/toaster";
import { ConfirmDialog, PageHeader } from "@/components/ui";
import { money, moneyExact } from "@/lib/rules";
import type { LedgerRow } from "@/data/types";

export default function ManagerPayments() {
  const s = useScope();
  const recordCash = useDemo((st) => st.recordCash);
  const handOver = useDemo((st) => st.handOverCash);
  const reverse = useDemo((st) => st.reverseRow);
  const showToast = useToast((st) => st.show);
  const [bookingId, setBookingId] = useState(s.bookings[0]?.id ?? "");
  const [amount, setAmount] = useState("");
  const [receipt, setReceipt] = useState<string | null>(null);
  const [reversing, setReversing] = useState<LedgerRow | null>(null);
  const [reason, setReason] = useState("");

  const chosen = s.bookings.find((b) => b.id === bookingId);
  const value = Number(amount);
  const valid = !!chosen && value > 0 && Number.isFinite(value);
  const myCash = s.ledger.filter((r) => r.by === s.userId && r.method === "cash" && r.kind === "payment");
  const notHanded = myCash.filter((r) => !r.handedToOwner).reduce((n, r) => n + r.amount, 0);
  const rows = [...s.ledger].slice(0, 30);

  return (
    <VStack gap={6}>
      <PageHeader title="Payments and cash" subtitle="Record cash you received. Only the owner can check and reconcile it." />

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))", gap: 16, alignItems: "start" }}>
        <Card padding={5}>
          <VStack gap={4}>
            <Heading level={3}>Record cash</Heading>
            <label style={{ display: "grid", gap: 6, fontSize: 16 }}>
              Event
              <select value={bookingId} onChange={(e) => setBookingId(e.target.value)} style={{ minHeight: 44, fontSize: 16, padding: "8px 10px", borderRadius: 10 }}>
                {s.bookings.filter((b) => b.status !== "cancelled").map((b) => (
                  <option key={b.id} value={b.id}>{b.customer} · {b.code}</option>
                ))}
              </select>
            </label>
            <TextInput label="Amount received (CAD)" value={amount} onChange={setAmount} placeholder="For example 1500" />
            {chosen && <Text size="sm" color="secondary">Customer: {chosen.customer}. Event on {format(new Date(chosen.date), "MMM d, yyyy")}.</Text>}
            <Button
              label="Record cash"
              variant="primary"
              size="lg"
              isDisabled={!valid}
              onClick={() => {
                if (!chosen) return;
                const rc = recordCash(chosen.id, Math.round(value * 100) / 100);
                setReceipt(rc);
                setAmount("");
                showToast(`Cash recorded. Receipt ${rc}`);
              }}
            />
            {receipt && (
              <Text role="status">Receipt number <strong>{receipt}</strong> has been created and sent to the client.</Text>
            )}
          </VStack>
        </Card>

        <Card padding={5}>
          <VStack gap={4}>
            <Heading level={3}>Cash to hand to the owner</Heading>
            <Text>You have recorded {money(notHanded)} that has not been handed over yet.</Text>
            <Button
              label="Handed to owner"
              variant="secondary"
              size="lg"
              isDisabled={notHanded === 0}
              onClick={() => {
                handOver(s.userId);
                showToast("Handed to owner. Waiting for the owner to check it.");
              }}
            />
          </VStack>
        </Card>
      </div>

      <Card padding={5}>
        <VStack gap={3}>
          <Heading level={3}>Ledger</Heading>
          <Text color="secondary" size="sm">Payments cannot be deleted. A mistake is fixed by reversing it, with a reason.</Text>
          {rows.map((r) => {
            const b = s.bookings.find((x) => x.id === r.bookingId);
            const reversed = s.ledger.some((x) => x.reverses === r.id);
            return (
              <HStack key={r.id} gap={3} justify="between" align="center" style={{ flexWrap: "wrap", borderTop: "1px solid var(--line)", paddingTop: 8 }}>
                <VStack gap={0}>
                  <Text weight="semibold">{r.receiptNo} · {b?.customer}</Text>
                  <Text size="sm" color="secondary">
                    {r.at} · {r.method === "cash" ? "Cash" : "Card"}{r.kind === "reversal" ? ` · reversal: ${r.reason}` : ""}
                    {r.handedToOwner ? " · handed to owner" : ""}{r.reconciled ? " · checked" : ""}
                  </Text>
                </VStack>
                <HStack gap={3} align="center">
                  <Text weight="semibold">{moneyExact(r.amount)}</Text>
                  {r.kind === "payment" && !reversed && (
                    <Button label="Reverse payment" variant="secondary" onClick={() => { setReversing(r); setReason(""); }} />
                  )}
                </HStack>
              </HStack>
            );
          })}
        </VStack>
      </Card>

      <ConfirmDialog
        isOpen={!!reversing}
        title="Reverse this payment?"
        body={`A new reversing row of ${reversing ? moneyExact(-reversing.amount) : ""} is added with your reason. The original stays in the ledger.`}
        confirmLabel="Reverse payment"
        confirmDisabled={reason.trim().length < 3}
        onConfirm={() => {
          if (reversing) {
            reverse(reversing.id, reason.trim());
            showToast("Payment reversed. The reason is saved.");
          }
        }}
        onClose={() => setReversing(null)}
      >
        <TextInput label="Reason (required)" value={reason} onChange={setReason} />
      </ConfirmDialog>
    </VStack>
  );
}
