import { RoleGuard } from "@/components/role-guard";

export default function ManagerLayout({ children }: { children: React.ReactNode }) {
  return <RoleGuard roles={["manager", "owner"]}>{children}</RoleGuard>;
}
