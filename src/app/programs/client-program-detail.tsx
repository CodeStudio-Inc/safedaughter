"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useI18n } from "@/i18n/useI18n";

type ModuleLesson = {
  id: string;
  title: string;
};

type Module = {
  id: string;
  title: string;
  order: number;
  lessons: ModuleLesson[];
};

type Resource = {
  id: string;
  title: string;
  type: "pdf" | "link";
  url: string;
};

type ProgramDetailResponse = {
  program: {
    id: string;
    slug: string;
    title: string;
    summary: string;
    objectives: string[];
  };
  modules: Module[];
  resources: Resource[];
};

export default function ClientProgramDetail({ slug }: { slug: string }) {
  const { t } = useI18n();
  const [data, setData] = useState<ProgramDetailResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isActive = true;

    setError(null);

    fetch(`/api/programs/${slug}`)
      .then(async (response) => {
        if (!response.ok) {
          throw new Error("Unable to load program");
        }
        return response.json();
      })
      .then((json) => {
        if (isActive) {
          setData(json);
          setError(null);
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
  }, [slug]);

  if (error) {
    return <p className="text-sm text-rose-600">{error}</p>;
  }

  if (!data) {
    return <p className="text-sm text-slate-500">Loading program...</p>;
  }

  const firstLessonId = data.modules[0]?.lessons[0]?.id;
  const totalLessons = data.modules.reduce(
    (sum, module) => sum + module.lessons.length,
    0
  );

  return (
    <div className="flex flex-col gap-8">
      <header className="sdi-panel rounded-[28px] px-6 py-8">
        <Link
          href="/programs"
          className="text-sm font-semibold text-[var(--sdi-rose-deep)]"
        >
          ← {t("program.detail.back")}
        </Link>
        <div className="mt-4 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[var(--sdi-rose-deep)]">
              Course overview
            </p>
            <h1 className="sdi-display mt-3 text-3xl font-semibold text-slate-900">
              {data.program.title}
            </h1>
            <p className="mt-2 max-w-2xl text-base text-slate-700">
              {data.program.summary}
            </p>
            <div className="mt-4 flex flex-wrap gap-3 text-sm text-slate-600">
              <span className="rounded-full border border-rose-100/70 bg-white/80 px-3 py-1">
                {data.modules.length} modules
              </span>
              <span className="rounded-full border border-rose-100/70 bg-white/80 px-3 py-1">
                {totalLessons} lessons
              </span>
              <span className="rounded-full border border-rose-100/70 bg-white/80 px-3 py-1">
                Self-paced
              </span>
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            {firstLessonId && (
              <Link
                href={`/lessons/${firstLessonId}`}
                className="rounded-full bg-[var(--sdi-rose)] px-6 py-3 text-sm font-semibold text-white shadow-sm"
              >
                Start course
              </Link>
            )}
            <Link
              href="/support/report"
              className="rounded-full border border-rose-200 bg-white/80 px-5 py-3 text-sm font-semibold text-[var(--sdi-rose-deep)]"
            >
              Get help
            </Link>
          </div>
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-[1.5fr,1fr]">
        <div className="space-y-6">
          <section className="rounded-2xl border border-rose-100/70 bg-white/90 p-6">
            <div className="h-1 w-10 rounded-full bg-[var(--sdi-rose)]/80" />
            <h2 className="mt-3 text-lg font-semibold text-slate-900">
              What you will learn
            </h2>
            <ul className="mt-4 space-y-2 text-sm text-slate-700">
              {data.program.objectives.map((objective) => (
                <li key={objective} className="flex items-start gap-2">
                  <span className="mt-2 h-1.5 w-1.5 rounded-full bg-[var(--sdi-rose)]" />
                  {objective}
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-2xl border border-rose-100/70 bg-white/90 p-6">
            <div className="h-1 w-10 rounded-full bg-[var(--sdi-rose)]/80" />
            <div className="mt-3 flex items-center justify-between">
              <h2 className="text-xl font-semibold text-slate-900">
                Course outline
              </h2>
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--sdi-rose-deep)]">
                {data.modules.length} modules
              </span>
            </div>
            <div className="mt-5 space-y-5">
              {data.modules.map((module, index) => (
                <div
                  key={module.id}
                  className="rounded-2xl border border-rose-100/70 bg-white/95 p-5"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                      Module {index + 1}
                    </p>
                    <span className="text-xs text-slate-500">
                      {module.lessons.length} lessons
                    </span>
                  </div>
                  <p className="mt-2 text-base font-semibold text-slate-900">
                    {module.title}
                  </p>
                  <ul className="mt-3 space-y-2 text-sm text-slate-700">
                    {module.lessons.map((lesson) => (
                      <li key={lesson.id} className="flex items-start gap-2">
                        <span className="mt-2 h-1.5 w-1.5 rounded-full bg-[var(--sdi-rose)]" />
                        <Link
                          href={`/lessons/${lesson.id}`}
                          className="font-semibold text-slate-900 hover:text-[var(--sdi-rose-deep)]"
                        >
                          {lesson.title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        </div>

        <aside className="space-y-6">
          <section className="rounded-2xl border border-rose-100/70 bg-white/90 p-6">
            <div className="h-1 w-10 rounded-full bg-[var(--sdi-rose)]/80" />
            <h2 className="mt-3 text-lg font-semibold text-slate-900">
              {t("program.detail.resources")}
            </h2>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              {data.resources.map((resource) => (
                <li key={resource.id}>
                  <a
                    className="font-semibold text-slate-900 hover:text-[var(--sdi-rose-deep)]"
                    href={resource.url}
                  >
                    {resource.title}
                  </a>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-2xl border border-rose-100/70 bg-white/90 p-6">
            <div className="h-1 w-10 rounded-full bg-[var(--sdi-rose)]/80" />
            <h2 className="mt-3 text-lg font-semibold text-slate-900">
              {t("program.detail.events")}
            </h2>
            <p className="mt-3 text-sm text-slate-600">
              Upcoming events will be listed once schedules are confirmed.
            </p>
          </section>
        </aside>
      </div>
    </div>
  );
}
