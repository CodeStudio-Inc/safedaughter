import Link from "next/link";
import { requireRole } from "@/lib/rbac";
import { RoleDashboardCard } from "@/components/RoleDashboardCard";
import { RoleDashboardLayout } from "@/components/RoleDashboardLayout";

export default async function AdminDashboard() {
  await requireRole("admin");

  return (
    <RoleDashboardLayout
      title="Admin Dashboard"
      subtitle="Coordinate programs, moderation, and safety workflows."
    >
      <RoleDashboardCard
        title="Programs"
        description="Manage modules, lessons, and resources."
      />
      <RoleDashboardCard
        title="Moderation"
        description="Review flagged content and reports."
      />
      <RoleDashboardCard
        title="Events"
        description="Publish upcoming events and registrations."
      />
      <RoleDashboardCard
        title="Safety"
        description="Triage safety reports and assign follow-up."
      />
      <Link href="/admin" className="text-sm font-medium text-slate-700">
        Go to admin workspace →
      </Link>
    </RoleDashboardLayout>
  );
}
