"use client";

import type { ReactNode } from "react";
import { Button } from "@astryxdesign/core/Button";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { useDemo } from "@/lib/store";
import type { RoleId } from "@/data/types";

const HOME: Record<RoleId, string> = {
  owner: "/owner",
  manager: "/manager",
  chef: "/chef",
  accountant: "/accountant",
  customer: "/customer",
};

export function RoleGuard({ roles, children }: { roles: RoleId[]; children: ReactNode }) {
  const role = useDemo((s) => s.role);
  if (roles.includes(role)) return <>{children}</>;
  return (
    <EmptyState
      title="This screen is for a different role"
      description="Switch the role in the top bar to open it."
      actions={<Button label="Go to my home" variant="primary" href={HOME[role]} />}
    />
  );
}
