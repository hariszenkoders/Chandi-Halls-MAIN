import { RoleGuard } from "@/components/role-guard";

export default function ChefLayout({ children }: { children: React.ReactNode }) {
  return <RoleGuard roles={["chef", "owner"]}>{children}</RoleGuard>;
}
