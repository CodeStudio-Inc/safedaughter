import { requireRole } from "@/lib/rbac";
import { RoleDashboardCard } from "@/components/RoleDashboardCard";
import { RoleDashboardLayout } from "@/components/RoleDashboardLayout";

export default async function YoungWomanDashboard() {
  await requireRole("young_woman");

  return (
    <RoleDashboardLayout
      title="Young Woman Dashboard"
      subtitle="Advance your learning and mentorship opportunities."
    >
      <RoleDashboardCard
        title="Learning"
        description="Track your progress through advanced modules."
      />
      <RoleDashboardCard
        title="Mentorship"
        description="Connect with mentors and counselors."
      />
      <RoleDashboardCard
        title="Community"
        description="Join peer groups and professional networks."
      />
      <RoleDashboardCard
        title="Support"
        description="Reach out for safety or wellbeing support."
      />
    </RoleDashboardLayout>
  );
}
