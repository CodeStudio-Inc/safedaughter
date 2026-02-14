import Link from "next/link";

type ProgramCardProps = {
  title: string;
  summary: string;
  href: string;
};

export function ProgramCard({ title, summary, href }: ProgramCardProps) {
  return (
    <Link
      href={href}
      className="group rounded-2xl border border-rose-100/70 bg-white/90 p-6 shadow-sm transition hover:-translate-y-1 hover:border-rose-200 hover:shadow-md"
    >
      <div className="flex h-full flex-col gap-3">
        <div className="h-1 w-10 rounded-full bg-[var(--sdi-rose)]/80" />
        <h3 className="text-lg font-semibold text-slate-900 group-hover:text-[var(--sdi-rose-deep)]">
          {title}
        </h3>
        <p className="text-sm text-slate-600">{summary}</p>
        <span className="text-sm font-semibold text-[var(--sdi-rose-deep)]">
          Learn more →
        </span>
      </div>
    </Link>
  );
}
