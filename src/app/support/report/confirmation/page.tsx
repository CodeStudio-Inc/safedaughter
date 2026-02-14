import Link from "next/link";
import { redirect } from "next/navigation";

export default async function ConfirmationPage({
  searchParams,
}: {
  searchParams: Promise<{ ref?: string }>;
}) {
  const params = await searchParams;
  const refId = params.ref;

  if (!refId) {
    redirect("/support/report");
  }

  return (
    <div className="mx-auto w-full max-w-2xl rounded-2xl bg-white p-8 shadow-sm">
      <div className="text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100">
          <svg
            className="h-8 w-8 text-emerald-600"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M5 13l4 4L19 7"
            />
          </svg>
        </div>
        
        <h1 className="mt-4 text-2xl font-bold text-slate-900">
          Report Submitted
        </h1>
        
        <p className="mt-2 text-sm text-slate-600">
          Your safety report has been received. Our team will review it as soon as possible.
        </p>
        
        <div className="mt-6 rounded-lg border border-slate-200 bg-slate-50 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-600">
            Reference ID
          </p>
          <p className="mt-1 font-mono text-lg font-semibold text-slate-900">
            {refId.slice(0, 12)}...
          </p>
          <p className="mt-2 text-xs text-slate-600">
            Save this reference ID if you need to follow up on your report.
          </p>
        </div>
        
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link
            href="/"
            className="rounded-full bg-slate-900 px-6 py-2 text-sm font-semibold text-white hover:bg-slate-800"
          >
            Return Home
          </Link>
          <Link
            href="/support"
            className="rounded-full border border-slate-200 bg-white px-6 py-2 text-sm font-semibold text-slate-900 hover:bg-slate-50"
          >
            Support Resources
          </Link>
        </div>
      </div>
    </div>
  );
}
