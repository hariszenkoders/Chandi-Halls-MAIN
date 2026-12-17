"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { AppShell } from "@astryxdesign/core/AppShell";
import { TopNav } from "@astryxdesign/core/TopNav";
import { SideNav, SideNavItem, SideNavSection, SideNavHeading } from "@astryxdesign/core/SideNav";
import { Badge } from "@astryxdesign/core/Badge";
import { Text } from "@astryxdesign/core/Text";
import { useDemo } from "@/lib/store";
import type { RoleId } from "@/data/types";
import { LOCATIONS, USERS } from "@/data/seed";
import type { LocationFilter } from "@/data/types";

interface NavEntry {
  href: string;
  label: string;
  ops?: boolean;
}

const NAV: Record<RoleId, { section: string; items: NavEntry[] }[]> = {
  owner: [
    {
      section: "Run the business",
      items: [
        { href: "/owner", label: "Overview" },
        { href: "/owner/approvals", label: "Approvals" },
        { href: "/owner/bookings", label: "Bookings" },
        { href: "/owner/calendar", label: "Calendar" },
        { href: "/owner/cash", label: "Cash check" },
        { href: "/owner/notifications", label: "Messages sent" },
      ],
    },
    {
      section: "Complete Operations",
      items: [
        { href: "/owner/inventory", label: "Inventory", ops: true },
        { href: "/owner/staff", label: "Staff", ops: true },
        { href: "/owner/reports", label: "Reports", ops: true },
        { href: "/kiosk", label: "Clock-in kiosk", ops: true },
      ],
    },
  ],
  manager: [
    {
      section: "My work",
      items: [
        { href: "/manager", label: "Today" },
        { href: "/manager/new-booking", label: "New booking" },
        { href: "/manager/calendar", label: "Calendar" },
        { href: "/manager/payments", label: "Payments and cash" },
      ],
    },
  ],
  chef: [{ section: "Kitchen", items: [{ href: "/chef", label: "Weekend production" }] }],
  accountant: [{ section: "Money", items: [{ href: "/accountant", label: "Ledger and HST" }] }],
  customer: [],
};

const ROLE_TITLE: Record<RoleId, string> = {
  owner: "Owner",
  manager: "Sales",
  chef: "Kitchen",
  accountant: "Accounts",
  customer: "Customer",
};

export function AppFrame({ children }: { children: ReactNode }) {
  const pathname = usePathname() ?? "";
  const role = useDemo((s) => s.role);
  const userId = useDemo((s) => s.userId);
  const locationId = useDemo((s) => s.locationId);
  const setLocation = useDemo((s) => s.setLocation);
  const plan = useDemo((s) => s.plan);
  const user = USERS.find((u) => u.id === userId);
  const choices = user && user.locations !== "all" ? LOCATIONS.filter((l) => user.locations.includes(l.id)) : LOCATIONS;
  const groups = NAV[role];
  const isActive = (href: string) => (href === "/owner" || href === "/manager" || href === "/chef" || href === "/accountant" ? pathname === href : pathname.startsWith(href));

  return (
    <AppShell
      topNav={
        <TopNav
          label="Main navigation"
          heading={<Text weight="semibold">Chandni Halls</Text>}
          endContent={
            <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
              <label style={{ display: "flex", gap: 8, alignItems: "center", fontSize: 14 }}>
                <span className="sr-only-hint">Showing</span>
                <select
                  value={locationId}
                  onChange={(e) => setLocation(e.target.value as LocationFilter)}
                  style={{ fontSize: 15, minHeight: 44, padding: "6px 10px", borderRadius: 10, maxWidth: 240 }}
                >
                  {user?.locations === "all" && <option value="all">All locations</option>}
                  {choices.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.name}
                    </option>
                  ))}
                </select>
              </label>
              <Text size="sm" color="secondary">{ROLE_TITLE[role]}</Text>
            </div>
          }
        />
      }
      sideNav={
        groups.length > 0 ? (
          <SideNav
            header={<SideNavHeading heading="Chandni Halls" />}
            collapsible={{ defaultIsCollapsed: false }}
          >
            {groups.map((g) => (
              <SideNavSection key={g.section} title={g.section}>
                {g.items.map((item) => (
                  <SideNavItem
                    key={item.href}
                    as={Link}
                    href={item.href}
                    label={item.label}
                    isSelected={isActive(item.href)}
                    endContent={
                      item.ops ? (
                        <Badge label={plan === "complete" ? "On" : "Preview"} variant={plan === "complete" ? "success" : "neutral"} />
                      ) : undefined
                    }
                  />
                ))}
              </SideNavSection>
            ))}
          </SideNav>
        ) : undefined
      }
    >
      <div id="main" style={{ padding: 24, maxWidth: 1280, margin: "0 auto" }}>
        {children}
      </div>
    </AppShell>
  );
}
