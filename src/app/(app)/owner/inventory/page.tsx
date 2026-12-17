"use client";

import { Badge } from "@astryxdesign/core/Badge";
import { Card } from "@astryxdesign/core/Card";
import { Heading } from "@astryxdesign/core/Heading";
import { HStack } from "@astryxdesign/core/HStack";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import { useDemo } from "@/lib/store";
import { useToast } from "@/components/toaster";
import { ConfirmDialog, OpsGate, PageHeader } from "@/components/ui";
import { useState } from "react";
import { LOCATIONS } from "@/data/seed";
import { useScope } from "@/lib/scope";
import { weekendRange, eventDay } from "@/lib/rules";

interface StockLine {
  item: string;
  location: string;
  onHand: number;
  par: number;
  unit: string;
}

const STOCK: StockLine[] = [
  { item: "Basmati rice", location: "Gateway", onHand: 180, par: 150, unit: "kg" },
  { item: "Paneer", location: "Victoria", onHand: 22, par: 40, unit: "kg" },
  { item: "Chicken thigh", location: "Banquet", onHand: 36, par: 60, unit: "kg" },
  { item: "Cream", location: "Convention", onHand: 48, par: 30, unit: "L" },
  { item: "Naan flour", location: "Gateway", onHand: 95, par: 80, unit: "kg" },
];

export default function InventoryPage() {
  const s = useScope();
  const plan = useDemo((st) => st.plan);
  const showToast = useToast((st) => st.show);
  const [confirmPo, setConfirmPo] = useState(false);
  const { sat, sun } = weekendRange(new Date());
  const weekendEvents = s.bookings.filter((b) => {
    const d = eventDay(b).getTime();
    return b.status !== "cancelled" && (d === sat.getTime() || d === sun.getTime());
  });
  const portions = (dish: string) => weekendEvents.filter((b) => b.menu.includes(dish)).reduce((n, b) => n + b.guests, 0);

  return (
    <OpsGate
      plan={plan}
      title="Inventory"
      description="Stock by location, what this weekend's menus need, and purchase orders that wait for owner approval."
      bullets={["Stock by location with low-stock chips", "Ingredient needs generated from this weekend's menus", "Purchase orders need owner approval", "Transfers between locations"]}
    >
      <VStack gap={6}>
        <PageHeader
          title="Inventory"
          subtitle="Sample data. Low stock shows when on hand is below the par level."
          actions={<button type="button" onClick={() => setConfirmPo(true)} style={{ minHeight: 44, padding: "0 18px", borderRadius: 10, border: "none", background: "var(--accent)", color: "var(--accent-ink)", fontSize: 16, fontWeight: 600, cursor: "pointer" }}>Create purchase order</button>}
        />
        <Card padding={5}>
          <VStack gap={3}>
            <Heading level={3}>Stock by location</Heading>
            {STOCK.map((r) => {
              const low = r.onHand < r.par;
              return (
                <HStack key={r.item + r.location} gap={3} justify="between" align="center" style={{ flexWrap: "wrap" }}>
                  <Text>{r.item} · {r.location}</Text>
                  <HStack gap={2} align="center">
                    <Text>{r.onHand} {r.unit} (par {r.par})</Text>
                    {low ? <Badge variant="warning" label="Low stock" /> : <Badge variant="success" label="In stock" />}
                  </HStack>
                </HStack>
              );
            })}
          </VStack>
        </Card>
        <Card padding={5}>
          <VStack gap={3}>
            <Heading level={3}>This weekend needs</Heading>
            <Text>Butter Chicken: {portions("butter-chicken")} portions</Text>
            <Text>Paneer Tikka: {portions("paneer-tikka")} portions</Text>
            <Text color="secondary" size="sm">From {weekendEvents.length} events. Locations: {LOCATIONS.length}.</Text>
          </VStack>
        </Card>
        <Card padding={5}>
          <VStack gap={2}>
            <Heading level={3}>Transfer stock</Heading>
            <Text color="secondary">Move stock between halls and kitchens. The move is logged with both locations.</Text>
            <HStack gap={3}>
              <button type="button" onClick={() => showToast("Transfer logged (demo only)")} style={{ minHeight: 44, padding: "0 16px", borderRadius: 10, border: "1px solid var(--line)", background: "var(--surface)", fontSize: 16, cursor: "pointer" }}>Log a transfer</button>
            </HStack>
          </VStack>
        </Card>
        <ConfirmDialog
          isOpen={confirmPo}
          title="Send purchase order for approval?"
          body="The order goes to the owner for approval before any money is spent."
          confirmLabel="Send for approval"
          onConfirm={() => showToast("Purchase order sent to the owner for approval")}
          onClose={() => setConfirmPo(false)}
        />
      </VStack>
    </OpsGate>
  );
}
