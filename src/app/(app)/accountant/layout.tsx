import { RoleGuard } from "@/components/role-guard";

export default function AccountantLayout({ children }: { children: React.ReactNode }) {
  return <RoleGuard roles={["accountant", "owner"]}>{children}</RoleGuard>;
}
