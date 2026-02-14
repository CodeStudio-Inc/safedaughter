"use client";

import { useEffect, useState } from "react";

type Flag = {
  id: string;
  targetType: string;
  targetId: string;
  reason: string;
  status: string;
  notes: string;
  createdAt: string;
};

type FlagsResponse = {
  flags: Flag[];
};

export default function ModerationPage() {
  const [data, setData] = useState<FlagsResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isActive = true;

    fetch("/api/forums/flags")
      .then(async (response) => {
        if (!response.ok) {
          throw new Error("Unable to load flags");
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

  async function handleUpdate(flagId: string, status: string) {
    const response = await fetch(`/api/forums/flags/${flagId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });

    if (!response.ok) {
      return;
    }

    const json = await response.json();
    setData((prev) =>
      prev
        ? {
            flags: prev.flags.map((flag) =>
              flag.id === flagId ? { ...flag, status: json.flag.status } : flag
            ),
          }
        : prev
    );
  }

  if (error) {
    return <p className="text-sm text-rose-600">{error}</p>;
  }

  if (!data) {
    return <p className="text-sm text-slate-500">Loading flags...</p>;
  }

  return (
    <div className="flex flex-col gap-6">
      <header className="rounded-2xl bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-semibold text-slate-900">Moderation</h1>
        <p className="mt-2 text-sm text-slate-600">Review flagged content.</p>
      </header>

      <section className="space-y-4">
        {data.flags.map((flag) => (
          <article key={flag.id} className="rounded-2xl border border-slate-200 bg-white p-5">
            <p className="text-xs uppercase text-slate-400">{flag.targetType}</p>
            <p className="mt-2 text-sm text-slate-600">Reason: {flag.reason}</p>
            <p className="mt-2 text-xs text-slate-400">
              Status: {flag.status}
            </p>
            <div className="mt-3 flex gap-2">
              <button
                type="button"
                className="rounded-full border border-slate-200 px-3 py-1 text-xs"
                onClick={() => handleUpdate(flag.id, "reviewing")}
              >
                Reviewing
              </button>
              <button
                type="button"
                className="rounded-full border border-slate-200 px-3 py-1 text-xs"
                onClick={() => handleUpdate(flag.id, "resolved")}
              >
                Resolve
              </button>
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}
