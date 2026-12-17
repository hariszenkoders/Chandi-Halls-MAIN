"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { CreditCard, FileSignature, Home, Users, UtensilsCrossed } from "lucide-react";
import { useMyBooking } from "@/lib/my-booking";

const TABS = [
  { href: "/customer", label: "Home", icon: Home },
  { href: "/customer/contract", label: "Contract", icon: FileSignature },
  { href: "/customer/payments", label: "Pay", icon: CreditCard },
  { href: "/customer/menu", label: "Menu", icon: UtensilsCrossed },
  { href: "/customer/guests", label: "Guests", icon: Users },
];

export function CustomerShell({ children }: { children: ReactNode }) {
  const pathname = usePathname() ?? "";
  const { booking } = useMyBooking();
  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <header style={{ background: "var(--surface)", borderBottom: "1px solid var(--line)", padding: "14px 16px", position: "sticky", top: 0, zIndex: 10 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, maxWidth: 720, margin: "0 auto" }}>
          <strong style={{ fontSize: 18 }}>{booking ? booking.customer : "Your event"}</strong>
          <span style={{ fontSize: 14, color: "var(--muted)" }}>{booking?.code}</span>
        </div>
      </header>
      <main id="main" style={{ flex: 1, padding: "20px 16px 110px", maxWidth: 720, width: "100%", margin: "0 auto" }}>
        {children}
      </main>
      <nav aria-label="Customer" style={{ position: "fixed", bottom: 0, left: 0, right: 0, background: "var(--surface)", borderTop: "1px solid var(--line)", zIndex: 20 }}>
        <ul style={{ display: "grid", gridTemplateColumns: `repeat(${TABS.length}, minmax(0, 1fr))`, listStyle: "none", margin: 0, padding: 0 }}>
          {TABS.map((t) => {
            const Icon = t.icon;
            const active = t.href === "/customer" ? pathname === "/customer" : pathname.startsWith(t.href);
            return (
              <li key={t.href}>
                <Link
                  href={t.href}
                  aria-current={active ? "page" : undefined}
                  style={{ minHeight: 60, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 2, color: active ? "var(--ink)" : "var(--muted)", fontWeight: active ? 700 : 500, fontSize: 14, textDecoration: "none" }}
                >
                  <Icon size={22} aria-hidden="true" />
                  {t.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
