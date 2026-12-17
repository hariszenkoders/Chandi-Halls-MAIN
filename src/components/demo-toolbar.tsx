"use client";

import { usePathname, useRouter } from "next/navigation";
import { Button } from "@astryxdesign/core/Button";
import { LOCATIONS, USERS } from "@/data/seed";
import { DEFAULT_USER, useDemo } from "@/lib/store";
import type { LocationFilter, PlanId, RoleId } from "@/data/types";
import { useToast } from "@/components/toaster";

const ROLE_HOME: Record<RoleId, string> = {
  owner: "/owner",
  manager: "/manager",
  chef: "/chef",
  accountant: "/accountant",
  customer: "/customer",
};

const ROLE_LABEL: Record<RoleId, string> = {
  owner: "Owner",
  manager: "Sales Manager",
  chef: "Chef",
  accountant: "Accountant",
  customer: "Customer",
};

export function DemoToolbar() {
  const router = useRouter();
  const pathname = usePathname();
  const role = useDemo((s) => s.role);
  const userId = useDemo((s) => s.userId);
  const locationId = useDemo((s) => s.locationId);
  const plan = useDemo((s) => s.plan);
  const setRole = useDemo((s) => s.setRole);
  const setUser = useDemo((s) => s.setUser);
  const setLocation = useDemo((s) => s.setLocation);
  const setPlan = useDemo((s) => s.setPlan);
  const resetDemo = useDemo((s) => s.resetDemo);
  const showToast = useToast((s) => s.show);

  const user = USERS.find((u) => u.id === userId);
  const allowedLocations = user && user.locations !== "all" ? LOCATIONS.filter((l) => user.locations.includes(l.id)) : LOCATIONS;
  const managers = USERS.filter((u) => u.role === "manager");

  return (
    <header className="no-print" aria-label="Prototype controls" style={{ background: "var(--ink)", color: "#fff", padding: "10px 16px", position: "sticky", top: 0, zIndex: 50 }}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center", justifyContent: "space-between", maxWidth: 1280, margin: "0 auto" }}>
        <strong style={{ fontSize: 14, letterSpacing: 0.2 }}>Prototype · sample data</strong>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center" }}>
          <label style={{ display: "flex", gap: 6, alignItems: "center", fontSize: 14 }}>
            Role
            <select
              value={role}
              onChange={(e) => {
                const next = e.target.value as RoleId;
                setRole(next);
                router.push(ROLE_HOME[next]);
              }}
              style={{ fontSize: 14, padding: "6px 8px", borderRadius: 8, minHeight: 44 }}
            >
              {(Object.keys(ROLE_LABEL) as RoleId[]).map((r) => (
                <option key={r} value={r}>
                  {ROLE_LABEL[r]}
                </option>
              ))}
            </select>
          </label>
          {role === "manager" && (
            <label style={{ display: "flex", gap: 6, alignItems: "center", fontSize: 14 }}>
              Manager
              <select
                value={userId}
                onChange={(e) => {
                  setUser(e.target.value);
                  if (e.target.value !== DEFAULT_USER.manager) router.push("/manager");
                }}
                style={{ fontSize: 14, padding: "6px 8px", borderRadius: 8, minHeight: 44 }}
              >
                {managers.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </label>
          )}
          <label style={{ display: "flex", gap: 6, alignItems: "center", fontSize: 14 }}>
            Location
            <select
              value={locationId}
              onChange={(e) => setLocation(e.target.value as LocationFilter)}
              style={{ fontSize: 14, padding: "6px 8px", borderRadius: 8, minHeight: 44, maxWidth: 220 }}
            >
              {user?.locations === "all" && <option value="all">All locations</option>}
              {allowedLocations.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name}
                </option>
              ))}
            </select>
          </label>
          <div role="group" aria-label="Plan" style={{ display: "flex", gap: 4 }}>
            {(["core", "complete"] as PlanId[]).map((p) => (
              <button
                key={p}
                type="button"
                aria-pressed={plan === p}
                onClick={() => {
                  setPlan(p);
                  showToast(p === "core" ? "Core Platform is on" : "Complete Operations is on");
                }}
                style={{
                  minHeight: 44,
                  padding: "0 12px",
                  borderRadius: 8,
                  border: "1px solid #4a4a55",
                  background: plan === p ? "var(--accent)" : "transparent",
                  color: plan === p ? "var(--accent-ink)" : "#fff",
                  fontSize: 14,
                  cursor: "pointer",
                }}
              >
                {p === "core" ? "Core Platform" : "Complete Operations"}
              </button>
            ))}
          </div>
          <Button
            label="Reset demo data"
            variant="secondary"
            size="sm"
            onClick={() => {
              resetDemo();
              showToast("Demo data reset");
              if (pathname) router.push(ROLE_HOME[useDemo.getState().role]);
            }}
          />
        </div>
      </div>
    </header>
  );
}
