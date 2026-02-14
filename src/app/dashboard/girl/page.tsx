import { requireRole } from "@/lib/rbac";
import { RoleDashboardCard } from "@/components/RoleDashboardCard";
import { RoleDashboardLayout } from "@/components/RoleDashboardLayout";

export default async function GirlDashboard() {
  await requireRole("girl");

  return (
    <RoleDashboardLayout
      title="Girl Dashboard"
      subtitle="Keep learning and stay connected with trusted mentors."
    >
      <RoleDashboardCard
        title="Learning"
        description="Continue lessons curated for your age group."
      />
      <RoleDashboardCard
        title="Community"
        description="Join safe discussion groups moderated by adults."
      />
      <RoleDashboardCard
        title="Events"
        description="See upcoming activities and workshops."
      />
      <RoleDashboardCard
        title="Support"
        description="Report anything that makes you feel unsafe."
      />
    </RoleDashboardLayout>
  );
}
