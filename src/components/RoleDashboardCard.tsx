type RoleDashboardCardProps = {
  title: string;
  description: string;
};

export function RoleDashboardCard({ title, description }: RoleDashboardCardProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <h2 className="text-base font-semibold text-slate-900">{title}</h2>
      <p className="mt-2 text-sm text-slate-600">{description}</p>
    </div>
  );
}
