import Link from "next/link";
import { requireRole } from "@/lib/rbac";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireRole("admin");

  return (
    <div className="md:grid md:grid-cols-[220px,1fr] md:gap-6">
      <aside className="mb-6 rounded-[26px] border border-rose-100/70 bg-white/90 p-5 shadow-sm md:mb-0">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[var(--sdi-rose-deep)]">
          Admin
        </p>
        <nav className="mt-4 flex flex-col gap-2 text-sm">
          <Link href="/admin" className="rounded-xl px-3 py-2 font-semibold text-slate-700 hover:bg-rose-50">
            Overview
          </Link>
          <Link
            href="/admin/reports"
            className="rounded-xl px-3 py-2 font-semibold text-slate-700 hover:bg-rose-50"
          >
            Reports
          </Link>
        </nav>
      </aside>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
