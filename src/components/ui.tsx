"use client";

import type { ReactNode } from "react";
import { AlertTriangle, CheckCircle2, Clock3 } from "lucide-react";
import { Badge } from "@astryxdesign/core/Badge";
import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { Dialog } from "@astryxdesign/core/Dialog";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { Heading } from "@astryxdesign/core/Heading";
import { HStack } from "@astryxdesign/core/HStack";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import type { Booking } from "@/data/types";
import type { ReadyChip } from "@/lib/rules";

export function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: ReactNode }) {
  return (
    <HStack gap={4} align="center" justify="between" style={{ flexWrap: "wrap", marginBottom: 24 }}>
      <VStack gap={1}>
        <Heading level={1}>{title}</Heading>
        {subtitle && <Text color="secondary">{subtitle}</Text>}
      </VStack>
      {actions}
    </HStack>
  );
}

export function StatCard({ label, value, hint, tone }: { label: string; value: string; hint?: string; tone?: "accent" | "teal" }) {
  return (
    <Card padding={5}>
      <VStack gap={2}>
        <Text color="secondary" size="sm">{label}</Text>
        <Text size="3xl" weight="semibold">{value}</Text>
        {hint && <Text size="sm" color="secondary">{hint}</Text>}
        {tone && <div aria-hidden="true" style={{ height: 4, width: 48, borderRadius: 4, background: tone === "accent" ? "var(--accent)" : "var(--teal)" }} />}
      </VStack>
    </Card>
  );
}

const CHIP_ICON = {
  done: CheckCircle2,
  waiting: Clock3,
  late: AlertTriangle,
} as const;

const CHIP_COLOR = {
  done: "var(--success)",
  waiting: "var(--warning)",
  late: "var(--danger)",
} as const;

const CHIP_WORD = {
  done: "Done",
  waiting: "Waiting",
  late: "Late",
} as const;

/* Each state pairs a colour with an icon and a word, never colour alone. */
export function ReadyChips({ chips }: { chips: ReadyChip[] }) {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }} role="list" aria-label="Event readiness">
      {chips.map((c) => {
        const Icon = CHIP_ICON[c.state];
        return (
          <span
            key={c.key}
            role="listitem"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              minHeight: 32,
              padding: "4px 10px",
              borderRadius: 999,
              border: `1px solid ${CHIP_COLOR[c.state]}`,
              color: CHIP_COLOR[c.state],
              fontSize: 14,
              fontWeight: 600,
              background: "var(--surface)",
            }}
          >
            <Icon size={16} aria-hidden="true" />
            {c.label}: {CHIP_WORD[c.state]}
          </span>
        );
      })}
    </div>
  );
}

export function BookingStatus({ status, expiresAt }: { status: Booking["status"]; expiresAt?: string }) {
  if (status === "hold") {
    return <Badge variant="warning" label={expiresAt ? `Hold: ${expiresAt}` : "Tentative hold"} />;
  }
  if (status === "confirmed") return <Badge variant="success" label="Confirmed" />;
  if (status === "completed") return <Badge variant="info" label="Completed" />;
  return <Badge variant="error" label="Cancelled" />;
}

export function Empty({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  return <EmptyState title={title} description={description} actions={action} />;
}

export function Notice({ children }: { children: ReactNode }) {
  return (
    <div role="note" style={{ border: "1px solid var(--line)", borderRadius: "var(--radius-card)", padding: 16, background: "var(--surface)" }}>
      {children}
    </div>
  );
}

export function ConfirmDialog({
  isOpen,
  title,
  body,
  confirmLabel,
  confirmDisabled,
  children,
  onConfirm,
  onClose,
}: {
  isOpen: boolean;
  title: string;
  body: string;
  confirmLabel: string;
  confirmDisabled?: boolean;
  children?: ReactNode;
  onConfirm: () => void;
  onClose: () => void;
}) {
  return (
    <Dialog isOpen={isOpen} onOpenChange={(open) => !open && onClose()} width={460} padding={6}>
      <VStack gap={4}>
        <Heading level={2}>{title}</Heading>
        <Text>{body}</Text>
        {children}
        <HStack gap={3} justify="end">
          <Button label="Cancel" variant="secondary" onClick={onClose} />
          <Button
            label={confirmLabel}
            variant="primary"
            isDisabled={confirmDisabled}
            onClick={() => {
              onConfirm();
              onClose();
            }}
          />
        </HStack>
      </VStack>
    </Dialog>
  );
}

/* On Core Platform, Complete Operations screens show a short preview instead of the full tool. */
export function OpsGate({ title, description, bullets, children, plan }: { title: string; description: string; bullets: string[]; children: ReactNode; plan: "core" | "complete" }) {
  if (plan === "complete") return <>{children}</>;
  return (
    <VStack gap={4}>
      <PageHeaderLite title={title} />
      <Card padding={6}>
        <VStack gap={3}>
          <Badge variant="neutral" label="Complete Operations" />
          <Text size="lg">{description}</Text>
          <ul style={{ paddingLeft: 20, lineHeight: 1.8 }}>
            {bullets.map((b) => (
              <li key={b}>
                <Text>{b}</Text>
              </li>
            ))}
          </ul>
          <Text color="secondary" size="sm">Switch the plan to Complete Operations in the top bar to open it.</Text>
        </VStack>
      </Card>
    </VStack>
  );
}

function PageHeaderLite({ title }: { title: string }) {
  return <Heading level={1}>{title}</Heading>;
}
