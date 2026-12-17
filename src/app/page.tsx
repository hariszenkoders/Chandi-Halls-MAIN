"use client";

import Link from "next/link";
import { Card } from "@astryxdesign/core/Card";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import { Grid } from "@astryxdesign/core/Grid";
import { Crown, UserRound, ChefHat, Calculator, Smile } from "lucide-react";
import { useDemo } from "@/lib/store";
import type { RoleId } from "@/data/types";

const ROLES: { role: RoleId; title: string; text: string; href: string; icon: typeof Crown }[] = [
  { role: "owner", title: "Owner", text: "Approvals, money received, the weekend board and every hall.", href: "/owner", icon: Crown },
  { role: "manager", title: "Sales Manager", text: "Create a booking, send the contract and record cash.", href: "/manager", icon: UserRound },
  { role: "chef", title: "Chef", text: "Weekend dish totals, allergies and printable production sheets.", href: "/chef", icon: ChefHat },
  { role: "accountant", title: "Accountant", text: "Payments ledger, cash check and the HST summary.", href: "/accountant", icon: Calculator },
  { role: "customer", title: "Customer", text: "Sign the contract, pay the deposit and choose your menu.", href: "/customer", icon: Smile },
];

export default function RoleChooser() {
  const setRole = useDemo((s) => s.setRole);
  return (
    <main id="main" style={{ padding: "48px 24px", maxWidth: 1120, margin: "0 auto" }}>
      <VStack gap={6}>
        <VStack gap={2}>
          <Heading level={1}>Chandni Halls</Heading>
          <Text size="lg" color="secondary">Who are you today? Pick a card. You can switch at any time in the top bar.</Text>
        </VStack>
        <Grid columns={3} gap={4}>
          {ROLES.map(({ role, title, text, href, icon: Icon }) => (
            <Link
              key={role}
              href={href}
              onClick={() => setRole(role)}
              style={{ textDecoration: "none", color: "inherit", display: "block", minHeight: 44 }}
            >
              <Card padding={6}>
                <VStack gap={3}>
                  <Icon size={28} aria-hidden="true" color="var(--teal)" />
                  <Heading level={3}>{title}</Heading>
                  <Text color="secondary">{text}</Text>
                </VStack>
              </Card>
            </Link>
          ))}
        </Grid>
      </VStack>
    </main>
  );
}
