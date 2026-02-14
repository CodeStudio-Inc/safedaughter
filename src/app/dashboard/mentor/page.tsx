import { requireRole } from "@/lib/rbac";
import { RoleDashboardCard } from "@/components/RoleDashboardCard";
import { RoleDashboardLayout } from "@/components/RoleDashboardLayout";

export default async function MentorDashboard() {
  await requireRole("mentor");

  return (
    <RoleDashboardLayout
      title="Mentor Dashboard"
      subtitle="Guide learners and manage mentorship requests."
    >
      <RoleDashboardCard
        title="Mentees"
        description="Review mentorship requests and schedules."
      />
      <RoleDashboardCard
        title="Learning"
        description="Access professional development content."
      />
      <RoleDashboardCard
        title="Community"
        description="Share guidance in moderated forums."
      />
      <RoleDashboardCard
        title="Support"
        description="Escalate any safety concerns to coordinators."
      />
    </RoleDashboardLayout>
  );
}
