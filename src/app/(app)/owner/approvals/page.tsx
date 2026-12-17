"use client";

import { useState } from "react";
import { Badge } from "@astryxdesign/core/Badge";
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
import { ConfirmDialog, Empty, PageHeader } from "@/components/ui";
import { money } from "@/lib/rules";
import type { Approval, ApprovalKind } from "@/data/types";

const KIND_LABEL: Record<ApprovalKind, string> = {
  discount: "Discount request",
  refund: "Refund request",
  "contract-change": "Contract change",
  cancellation: "Cancellation",
  "cash-reconciliation": "Cash reconciliation",
};

export default function ApprovalsPage() {
  const s = useScope();
  const decide = useDemo((st) => st.decideApproval);
  const showToast = useToast((st) => st.show);
  const pending = s.approvals.filter((a) => a.status === "pending");
  const history = s.approvals.filter((a) => a.status !== "pending");
  const bookingFor = (id?: string) => s.bookings.find((b) => b.id === id);

  return (
    <VStack gap={6}>
      <PageHeader title="Approvals" subtitle="Nothing that changes money or a contract happens until you approve it here." />
      {pending.length === 0 && <Empty title="No approvals waiting" description="Requests from managers and customers will appear here." />}
      {pending.map((a) => (
        <ApprovalCard
          key={a.id}
          approval={a}
          bookingCode={bookingFor(a.bookingId)?.code}
          customer={bookingFor(a.bookingId)?.customer}
          onDecide={(decision, note) => {
            decide(a.id, decision, note);
            showToast(decision === "approved" ? "Approved and saved to the history" : "Declined. The manager has been told.");
          }}
        />
      ))}

      {history.length > 0 && (
        <Card padding={5}>
          <VStack gap={3}>
            <Heading level={3}>History</Heading>
            {history.map((a) => (
              <HStack key={a.id} gap={3} justify="between" align="center" style={{ flexWrap: "wrap" }}>
                <Text>{KIND_LABEL[a.kind]}: {a.reason}</Text>
                <Text size="sm" color="secondary">
                  {a.status === "approved" ? "Approved" : "Declined"} by {a.decidedBy} {a.decidedAt ? new Date(a.decidedAt).toLocaleString("en-CA", { dateStyle: "medium", timeStyle: "short" }) : ""}
                </Text>
              </HStack>
            ))}
          </VStack>
        </Card>
      )}
    </VStack>
  );
}

function ApprovalCard({
  approval,
  bookingCode,
  customer,
  onDecide,
}: {
  approval: Approval;
  bookingCode?: string;
  customer?: string;
  onDecide: (decision: "approved" | "declined", note?: string) => void;
}) {
  const [note, setNote] = useState("");
  const [confirming, setConfirming] = useState(false);
  const impact = approval.moneyImpact;
  return (
    <Card padding={5}>
      <VStack gap={3}>
        <HStack gap={2} align="center" justify="between" style={{ flexWrap: "wrap" }}>
          <Heading level={3}>{KIND_LABEL[approval.kind]}</Heading>
          <Badge variant="warning" label="Waiting for you" />
        </HStack>
        <Text size="sm" color="secondary">
          {approval.requestedBy} · {approval.locationId} {bookingCode ? `· ${bookingCode} ${customer ?? ""}` : ""}
        </Text>
        <Text>{approval.reason}</Text>
        <Grid2>
          <Box label="Before" value={approval.before} />
          <Box label="After" value={approval.after} />
          <Box label="Money impact" value={impact === 0 ? "None" : `${impact > 0 ? "+" : "−"}${money(Math.abs(impact))}`} />
        </Grid2>
        <TextInput label="Note for the manager (optional)" value={note} onChange={setNote} />
        <HStack gap={3} style={{ flexWrap: "wrap" }}>
          <Button label="Approve" variant="primary" size="lg" onClick={() => setConfirming(true)} />
          <Button label="Decline" variant="secondary" size="lg" onClick={() => onDecide("declined", note || undefined)} />
        </HStack>
        <ConfirmDialog
          isOpen={confirming}
          title="Approve this change?"
          body={`${KIND_LABEL[approval.kind]} for ${customer ?? "this event"}. ${impact === 0 ? "No money moves." : `Money impact: ${money(Math.abs(impact))}.`} This is saved with your name and the time.`}
          confirmLabel="Yes, approve"
          onConfirm={() => onDecide("approved", note || undefined)}
          onClose={() => setConfirming(false)}
        />
      </VStack>
    </Card>
  );
}

function Grid2({ children }: { children: React.ReactNode }) {
  return <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 12 }}>{children}</div>;
}

function Box({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ border: "1px solid var(--line)", borderRadius: "var(--radius-input)", padding: 12 }}>
      <Text size="sm" color="secondary">{label}</Text>
      <Text weight="semibold">{value}</Text>
    </div>
  );
}
