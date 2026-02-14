"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useI18n } from "@/i18n/useI18n";

type LessonData = {
  id: string;
  title: string;
  content?: string;
  videoUrl?: string;
  pdfUrl?: string;
  quiz?: {
    question: string;
    options: string[];
  } | null;
  moduleId: string;
  moduleTitle: string;
};

type LessonResponse = {
  lesson: LessonData;
};

type ProgressState = {
  completedAt: string | null;
  quizScore: number | null;
};

export default function ClientLessonPage({ id }: { id: string }) {
  const { t } = useI18n();
  const [data, setData] = useState<LessonResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [quizError, setQuizError] = useState<string | null>(null);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [score, setScore] = useState<number | null>(null);
  const [progress, setProgress] = useState<ProgressState | null>(null);
  const [badges, setBadges] = useState<string[]>([]);

  useEffect(() => {
    let isActive = true;

    setError(null);

    fetch(`/api/lessons/${id}`)
      .then(async (response) => {
        if (!response.ok) {
          throw new Error("Unable to load lesson");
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

    fetch(`/api/progress/lesson/${id}`)
      .then(async (response) => {
        if (!response.ok) {
          return null;
        }
        return response.json();
      })
      .then((json) => {
        if (isActive && json) {
          setProgress(json.progress);
          setBadges(json.badges ?? []);
        }
      })
      .catch(() => null);

    return () => {
      isActive = false;
    };
  }, [id]);

  if (error) {
    return <p className="text-sm text-rose-600">{error}</p>;
  }

  if (!data) {
    return <p className="text-sm text-slate-500">Loading lesson...</p>;
  }

  const lesson = data.lesson;

  function getEmbedUrl(url?: string) {
    if (!url) return null;
    const normalized = url.trim();

    const youtubeMatch = normalized.match(
      /(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{6,})/i
    );
    if (youtubeMatch) {
      return `https://www.youtube.com/embed/${youtubeMatch[1]}`;
    }

    const vimeoMatch = normalized.match(/vimeo\.com\/(\d+)/i);
    if (vimeoMatch) {
      return `https://player.vimeo.com/video/${vimeoMatch[1]}`;
    }

    return null;
  }

  async function handleQuizSubmit() {
    if (selectedAnswer === null) {
      setQuizError("Select an answer first.");
      return;
    }

    setQuizError(null);

    const response = await fetch("/api/quiz/grade", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lessonId: lesson.id, answerIndex: selectedAnswer }),
    });

    if (!response.ok) {
      const json = await response.json().catch(() => ({}));
      setQuizError(json.error ?? "Unable to submit quiz");
      return;
    }

    const json = await response.json();
    setScore(json.score ?? null);

    const progressResponse = await fetch(`/api/progress/lesson/${id}`);
    if (progressResponse.ok) {
      const progressJson = await progressResponse.json();
      setProgress(progressJson.progress);
      setBadges(progressJson.badges ?? []);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <header className="rounded-2xl bg-white p-6 shadow-sm">
        <p className="text-xs uppercase tracking-wide text-slate-500">
          {lesson.moduleTitle}
        </p>
        <h1 className="text-2xl font-semibold text-slate-900">{lesson.title}</h1>
        <p className="mt-2 text-sm text-slate-600">{t("section.resources")}</p>
      </header>

      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <p className="text-sm text-slate-600">{lesson.content}</p>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-base font-semibold text-slate-900">Media</h2>
        <div className="mt-3 space-y-2 text-sm text-slate-600">
          {lesson.videoUrl ? (
            getEmbedUrl(lesson.videoUrl) ? (
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
                <iframe
                  src={getEmbedUrl(lesson.videoUrl) ?? undefined}
                  title="Lesson video"
                  className="aspect-video w-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            ) : (
              <a className="text-slate-900" href={lesson.videoUrl}>
                Watch video
              </a>
            )
          ) : (
            <p>No video linked yet.</p>
          )}
          {lesson.pdfUrl ? (
            <a className="text-slate-900" href={lesson.pdfUrl}>
              Download PDF
            </a>
          ) : (
            <p>No PDF linked yet.</p>
          )}
        </div>
      </section>

      {lesson.quiz && (
        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-base font-semibold text-slate-900">Quick quiz</h2>
          <p className="mt-2 text-sm text-slate-600">{lesson.quiz.question}</p>
          <div className="mt-4 space-y-2 text-sm text-slate-700">
            {lesson.quiz.options.map((option, index) => (
              <label key={option} className="flex items-center gap-2">
                <input
                  type="radio"
                  name="quiz"
                  value={index}
                  checked={selectedAnswer === index}
                  onChange={() => setSelectedAnswer(index)}
                />
                {option}
              </label>
            ))}
          </div>
          {quizError && <p className="mt-3 text-sm text-rose-600">{quizError}</p>}
          {score !== null && (
            <p className="mt-3 text-sm text-slate-600">Score: {score}%</p>
          )}
          <button
            type="button"
            className="mt-4 rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white"
            onClick={handleQuizSubmit}
          >
            Submit answer
          </button>
        </section>
      )}

      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-base font-semibold text-slate-900">Progress</h2>
        <p className="mt-2 text-sm text-slate-600">
          {progress?.completedAt ? "Lesson completed" : "Not completed yet"}
        </p>
        {progress?.quizScore !== null && (
          <p className="mt-1 text-sm text-slate-600">
            Latest quiz score: {progress?.quizScore}%
          </p>
        )}
        {badges.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2 text-xs text-slate-600">
            {badges.map((badge) => (
              <span key={badge} className="rounded-full bg-slate-100 px-3 py-1">
                {badge}
              </span>
            ))}
          </div>
        )}
      </section>

      <Link href="/programs" className="text-sm font-medium text-slate-500">
        Back to programs
      </Link>
    </div>
  );
}
