"use client";

import { Badge } from "@astryxdesign/core/Badge";
import { Card } from "@astryxdesign/core/Card";
import { Heading } from "@astryxdesign/core/Heading";
import { HStack } from "@astryxdesign/core/HStack";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import { USERS } from "@/data/seed";
import { useScope } from "@/lib/scope";
import { useDemo } from "@/lib/store";
import { useToast } from "@/components/toaster";
import { Empty, PageHeader } from "@/components/ui";
import { money } from "@/lib/rules";

/* Owner-only: cash is reconciled here, never by a manager. */
export default function CashCheck() {
  const s = useScope();
  const decide = useDemo((st) => st.decideApproval);
  const showToast = useToast((st) => st.show);
  const managers = USERS.filter((u) => u.role === "manager");
  const requests = s.approvals.filter((a) => a.kind === "cash-reconciliation" && a.status === "pending");

  return (
    <VStack gap={6}>
      <PageHeader title="Cash check" subtitle="Cash each manager collected, what they handed over, and the difference." />
      {managers.map((m) => {
        const cash = s.ledger.filter((r) => r.by === m.id && r.method === "cash" && r.kind === "payment");
        const collected = cash.reduce((n, r) => n + r.amount, 0);
        const submitted = cash.filter((r) => r.handedToOwner).reduce((n, r) => n + r.amount, 0);
        const diff = submitted - collected;
        const req = requests.find((a) => a.managerId === m.id);
        if (cash.length === 0) return null;
        return (
          <Card key={m.id} padding={5}>
            <VStack gap={3}>
              <HStack gap={3} justify="between" align="center" style={{ flexWrap: "wrap" }}>
                <Heading level={3}>{m.name}, {m.title}</Heading>
                {diff === 0 ? <Badge variant="success" label="Balanced" /> : <Badge variant="warning" label={`Difference ${money(Math.abs(diff))}`} />}
              </HStack>
              <Text>Cash collected: <strong>{money(collected)}</strong></Text>
              <Text>Cash handed to the owner: <strong>{money(submitted)}</strong></Text>
              {req ? (
                <HStack gap={3}>
                  <button
                    type="button"
                    onClick={() => {
                      decide(req.id, "approved", "Reconciled");
                      showToast("Cash reconciled and saved");
                    }}
                    style={{ minHeight: 44, padding: "0 18px", borderRadius: 10, border: "none", background: "var(--accent)", color: "var(--accent-ink)", fontSize: 16, fontWeight: 600, cursor: "pointer" }}
                  >
                    Confirm reconciliation
                  </button>
                </HStack>
              ) : (
                <Text color="secondary" size="sm">Reconciled.</Text>
              )}
            </VStack>
          </Card>
        );
      })}
      {s.ledger.every((r) => r.method !== "cash") && <Empty title="No cash to check" description="Cash recorded by managers will appear here." />}
    </VStack>
  );
}
