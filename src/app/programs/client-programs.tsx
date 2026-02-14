"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ProgramCard } from "@/components/ProgramCard";
import { programs as fallbackPrograms } from "@/data/programs";
import { useI18n } from "@/i18n/useI18n";

type Program = {
  id: string;
  slug: string;
  title: string;
  summary: string;
};

type ProgramsResponse = {
  programs: Program[];
};

export default function ClientProgramsPage() {
  const { t } = useI18n();
  const [data, setData] = useState<ProgramsResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isActive = true;

    fetch("/api/programs")
      .then(async (response) => {
        if (!response.ok) {
          throw new Error("Unable to load programs");
        }
        return response.json();
      })
      .then((json) => {
        if (isActive) {
          setData(json);
        }
      })
      .catch((err) => {
        if (isActive) {
          setError(err.message);
        }
      });

    return () => {
      isActive = false;
    };
  }, []);

  const programsToRender = data?.programs?.length
    ? data.programs
    : fallbackPrograms.map((program) => ({
        id: program.slug,
        slug: program.slug,
        title: t(program.titleKey),
        summary: t(program.summaryKey),
      }));

  return (
    <div className="flex flex-col gap-8">
      <header className="sdi-panel rounded-[26px] px-6 py-8">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[var(--sdi-rose-deep)]">
          {t("section.programs")}
        </p>
        <h1 className="sdi-display mt-3 text-3xl font-semibold text-slate-900">
          {t("section.programs")}
        </h1>
        <p className="mt-2 text-base text-slate-700">{t("hero.subtitle")}</p>
      </header>

      {error && <p className="text-sm text-rose-600">{error}</p>}

      <div className="grid gap-6 md:grid-cols-2">
        {programsToRender.map((program) => (
          <ProgramCard
            key={program.id}
            href={`/programs/${program.slug}`}
            title={program.title}
            summary={program.summary}
          />
        ))}
      </div>

      <Link href="/" className="text-sm font-semibold text-[var(--sdi-rose-deep)]">
        {t("nav.home")}
      </Link>
    </div>
  );
}
