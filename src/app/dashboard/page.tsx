import { redirect } from "next/navigation";
import { requireUser } from "@/lib/rbac";

export default async function DashboardPage() {
  const user = await requireUser();

  if (user.role === "admin") {
    redirect("/admin");
  }

  const rolePathMap: Record<string, string> = {
    girl: "/dashboard/girl",
    boy: "/dashboard/boy",
    guardian: "/dashboard/guardian",
    mentor: "/dashboard/mentor",
    young_woman: "/dashboard/young-woman",
  };

  redirect(rolePathMap[user.role] ?? "/dashboard");
}
