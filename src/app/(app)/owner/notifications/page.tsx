"use client";

import { format } from "date-fns";
import { Badge } from "@astryxdesign/core/Badge";
import { Card } from "@astryxdesign/core/Card";
import { HStack } from "@astryxdesign/core/HStack";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import { useDemo } from "@/lib/store";
import { PageHeader, Empty } from "@/components/ui";

const STATUS = {
  sent: { variant: "info", label: "Sent" },
  delivered: { variant: "success", label: "Delivered" },
  failed: { variant: "error", label: "Failed, try again" },
} as const;

export default function MessagesPage() {
  const messages = useDemo((s) => s.messages);
  return (
    <VStack gap={5}>
      <PageHeader title="Messages sent" subtitle="Every email and text sent to clients: confirmations, receipts and reminders." />
      {messages.length === 0 && <Empty title="No messages yet" description="Confirmations and receipts appear here as they are sent." />}
      {messages.map((m) => {
        const st = STATUS[m.status];
        return (
          <Card key={m.id} padding={4}>
            <HStack gap={3} justify="between" align="center" style={{ flexWrap: "wrap" }}>
              <VStack gap={0}>
                <Text weight="semibold">{m.subject}</Text>
                <Text size="sm" color="secondary">
                  {m.channel === "email" ? "Email" : "Text message"} to {m.to} · {format(new Date(m.sentAt), "MMM d, h:mm a")}
                </Text>
              </VStack>
              <Badge variant={st.variant} label={st.label} />
            </HStack>
          </Card>
        );
      })}
    </VStack>
  );
}
