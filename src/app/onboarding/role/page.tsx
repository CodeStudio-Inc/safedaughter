import { requireUser } from "@/lib/rbac";
import { RoleSelectionClient } from "@/app/onboarding/role/RoleSelectionClient";

export default async function OnboardingRolePage() {
  await requireUser();

  return <RoleSelectionClient />;
}
