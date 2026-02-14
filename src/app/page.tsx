"use client";

import Image from "next/image";
import Link from "next/link";
import { ProgramCard } from "@/components/ProgramCard";
import { programs } from "@/data/programs";
import { useI18n } from "@/i18n/useI18n";

export default function Home() {
  const { t } = useI18n();

  return (
    <div className="flex flex-col gap-12">
      <section className="sdi-panel relative overflow-hidden rounded-[28px] px-6 py-10 sm:px-10">
        <div className="pointer-events-none absolute inset-0">
          <div className="sdi-orb absolute -left-10 -top-10 h-40 w-40 rounded-full" />
          <div className="sdi-orb absolute right-6 top-16 h-28 w-28 rounded-full" />
          <div className="absolute bottom-0 right-0 h-40 w-40 rounded-full bg-[radial-gradient(circle,rgba(255,122,168,0.35),rgba(255,122,168,0))]" />
        </div>
        <div className="relative flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex max-w-2xl flex-col gap-6">
            <div className="inline-flex w-fit rounded-full bg-[var(--sdi-rose-soft)] px-3 py-1 text-xs font-semibold text-[var(--sdi-rose-deep)]">
              {t("section.programs")}
            </div>
            <h1 className="sdi-display text-3xl font-semibold text-slate-900 sm:text-4xl">
              {t("hero.title")}
            </h1>
            <p className="text-base text-slate-700 sm:text-lg">
              {t("hero.subtitle")}
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/programs"
                className="w-fit rounded-full bg-[var(--sdi-rose)] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:translate-y-[-1px]"
              >
                {t("hero.cta")}
              </Link>
              <Link
                href="/support/report"
                className="w-fit rounded-full border border-[var(--sdi-rose)]/30 bg-white/70 px-5 py-3 text-sm font-semibold text-[var(--sdi-rose-deep)]"
              >
                Request help
              </Link>
            </div>
          </div>
          <div className="relative mt-6 w-full max-w-sm self-center lg:mt-0">
            <div className="absolute -left-6 -top-8 h-16 w-16 rounded-2xl bg-[var(--sdi-lilac)]/80" />
            <div className="absolute -right-4 bottom-2 h-12 w-12 rounded-full bg-[var(--sdi-mint)]/80" />
            <div className="rounded-[26px] border border-white/60 bg-white/80 p-6 backdrop-blur">
              <Image
                src="https://res.cloudinary.com/dwa3soopc/image/upload/v1771097084/safedaughter/safe_daughter_yxcdb3.jpg"
                alt="Safe Daughter Initiative hero"
                width={520}
                height={420}
                className="h-auto w-full rounded-2xl object-cover"
                priority
              />
              <div className="mt-5">
                <p className="text-xs uppercase tracking-[0.25em] text-[var(--sdi-rose-deep)]">
                  Focus areas
                </p>
                <ul className="mt-4 space-y-3 text-sm text-slate-700">
                  <li className="flex items-center gap-3">
                    <span className="h-2 w-2 rounded-full bg-[var(--sdi-rose)]" />
                    Safety reporting with rapid triage
                  </li>
                  <li className="flex items-center gap-3">
                    <span className="h-2 w-2 rounded-full bg-[var(--sdi-rose)]" />
                    Mentorship and counseling access
                  </li>
                  <li className="flex items-center gap-3">
                    <span className="h-2 w-2 rounded-full bg-[var(--sdi-rose)]" />
                    Community learning and events
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="flex flex-col gap-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="sdi-display text-2xl font-semibold text-slate-900">
            {t("section.programs")}
          </h2>
          <Link href="/programs" className="text-sm font-semibold text-[var(--sdi-rose-deep)]">
            {t("hero.cta")}
          </Link>
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          {programs.map((program) => (
            <ProgramCard
              key={program.slug}
              href={`/programs/${program.slug}`}
              title={t(program.titleKey)}
              summary={t(program.summaryKey)}
            />
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-[var(--sdi-rose)]/10 bg-white/80 p-6 text-sm text-slate-700">
        <p>{t("footer.notice")}</p>
        <div className="mt-3 flex flex-wrap gap-3 text-sm font-semibold text-[var(--sdi-rose-deep)]">
          <a
            href="https://www.linkedin.com/in/safe-daughter-a126b5375/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-rose-100/70 bg-white px-4 py-2"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="3" y="3" width="18" height="18" rx="3" />
              <path d="M7.5 10.5V17" />
              <path d="M7.5 7.5v.01" />
              <path d="M11 17v-4a2.5 2.5 0 0 1 5 0v4" />
            </svg>
            LinkedIn
          </a>
          <a
            href="https://www.instagram.com/safe_daughter/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-rose-100/70 bg-white px-4 py-2"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="4" y="4" width="16" height="16" rx="4" />
              <circle cx="12" cy="12" r="3.5" />
              <circle cx="16.5" cy="7.5" r="1" />
            </svg>
            Instagram
          </a>
        </div>
      </section>
    </div>
  );
}
