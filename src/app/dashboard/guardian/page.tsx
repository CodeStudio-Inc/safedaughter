import { requireRole } from "@/lib/rbac";
import { RoleDashboardCard } from "@/components/RoleDashboardCard";
import { RoleDashboardLayout } from "@/components/RoleDashboardLayout";

export default async function GuardianDashboard() {
  const user = await requireRole("guardian");

  return (
    <RoleDashboardLayout
      title="Guardian Dashboard"
      subtitle={`Welcome back, ${user.email}.`}
    >
      <RoleDashboardCard
        title="Learning"
        description="Track your child's learning progress and milestones."
      />
      <RoleDashboardCard
        title="Community"
        description="Join guardian support forums and local updates."
      />
      <RoleDashboardCard
        title="Events"
        description="Register for upcoming community events."
      />
      <RoleDashboardCard
        title="Support"
        description="Submit safety reports or request help."
      />
    </RoleDashboardLayout>
  );
}
