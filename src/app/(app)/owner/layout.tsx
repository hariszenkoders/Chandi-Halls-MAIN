import { RoleGuard } from "@/components/role-guard";

export default function OwnerLayout({ children }: { children: React.ReactNode }) {
  return <RoleGuard roles={["owner"]}>{children}</RoleGuard>;
}
