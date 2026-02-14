import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="border-t border-rose-100/70 bg-white/70">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-6 py-10">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div className="max-w-md">
            <div className="flex items-center gap-3">
              <img
                src="https://res.cloudinary.com/dwa3soopc/image/upload/v1771102399/safedaughter/356fe4e2-1_wbxeil.png"
                alt="Safe Daughter Initiative logo"
                className="h-10 w-10 rounded-lg object-cover"
                loading="lazy"
              />
              <p className="text-base font-semibold text-slate-900">
                Safe Daughter Initiative
              </p>
            </div>
            <p className="mt-2 text-sm text-slate-600">
              Privacy-first support, learning, and mentorship rooted in Ethiopia and expanding across Africa.
            </p>
          </div>
          <div className="flex flex-wrap gap-6 text-sm">
            <div className="flex flex-col gap-2">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                Explore
              </p>
              <Link href="/programs" className="font-semibold text-slate-700">
                Programs
              </Link>
              <Link href="/community" className="font-semibold text-slate-700">
                Community
              </Link>
              <Link href="/events" className="font-semibold text-slate-700">
                Events
              </Link>
            </div>
            <div className="flex flex-col gap-2">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                Support
              </p>
              <Link href="/support/report" className="font-semibold text-slate-700">
                Safety report
              </Link>
              <Link href="/mentorship" className="font-semibold text-slate-700">
                Mentorship
              </Link>
              <Link href="/auth/login" className="font-semibold text-slate-700">
                Log in
              </Link>
            </div>
            <div className="flex flex-col gap-2">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                Social
              </p>
              <a
                href="https://www.linkedin.com/in/safe-daughter-a126b5375/"
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-slate-700"
              >
                LinkedIn
              </a>
              <a
                href="https://www.instagram.com/safe_daughter/"
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-slate-700"
              >
                Instagram
              </a>
            </div>
          </div>
        </div>
        <div className="flex flex-col gap-2 border-t border-rose-100/60 pt-4 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <span>Safe Daughter Initiative Platform</span>
          <span>Support and safety resources are confidential.</span>
        </div>
      </div>
    </footer>
  );
}
