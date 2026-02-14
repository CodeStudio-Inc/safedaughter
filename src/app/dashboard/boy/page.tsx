import { requireRole } from "@/lib/rbac";
import { RoleDashboardCard } from "@/components/RoleDashboardCard";
import { RoleDashboardLayout } from "@/components/RoleDashboardLayout";

export default async function BoyDashboard() {
  await requireRole("boy");

  return (
    <RoleDashboardLayout
      title="Boy Dashboard"
      subtitle="Learn respect, safety, and positive community values."
    >
      <RoleDashboardCard
        title="Learning"
        description="Explore lessons on respect and responsibility."
      />
      <RoleDashboardCard
        title="Community"
        description="Join moderated forums for positive discussion."
      />
      <RoleDashboardCard
        title="Events"
        description="Register for youth-focused activities."
      />
      <RoleDashboardCard
        title="Support"
        description="Ask questions or report concerns."
      />
    </RoleDashboardLayout>
  );
}
