"use client";

import { useEffect, useState } from "react";

type SafetyReport = {
  id: string;
  title: string;
  description: string;
  severity: string;
  status: string;
  anonymous: boolean;
  contact: string;
  notes: string;
  createdAt: string;
};

type ReportsResponse = {
  reports: SafetyReport[];
};

export default function SafetyTriagePage() {
  const [data, setData] = useState<ReportsResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isActive = true;

    fetch("/api/safety/reports")
      .then(async (response) => {
        if (!response.ok) {
          throw new Error("Unable to load reports");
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

  async function updateStatus(reportId: string, status: string) {
    const response = await fetch(`/api/safety/reports/${reportId}`, {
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
            reports: prev.reports.map((report) =>
              report.id === reportId ? { ...report, status: json.report.status } : report
            ),
          }
        : prev
    );
  }

  if (error) {
    return <p className="text-sm text-rose-600">{error}</p>;
  }

  if (!data) {
    return <p className="text-sm text-slate-500">Loading safety reports...</p>;
  }

  return (
    <div className="flex flex-col gap-6">
      <header className="rounded-2xl bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-semibold text-slate-900">Safety triage</h1>
        <p className="mt-2 text-sm text-slate-600">
          Review and assign incoming safety reports.
        </p>
      </header>

      <section className="space-y-4">
        {data.reports.map((report) => (
          <article key={report.id} className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-semibold text-slate-900">
                {report.title || "Safety report"}
              </h2>
              <span className="rounded-full bg-rose-50 px-3 py-1 text-xs text-rose-600">
                {report.severity}
              </span>
            </div>
            <p className="mt-2 text-sm text-slate-600">{report.description}</p>
            <p className="mt-2 text-xs text-slate-400">
              Status: {report.status} · Anonymous: {report.anonymous ? "Yes" : "No"}
            </p>
            {report.contact && (
              <p className="mt-2 text-xs text-slate-500">Contact: {report.contact}</p>
            )}
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                className="rounded-full border border-slate-200 px-3 py-1 text-xs"
                onClick={() => updateStatus(report.id, "triage")}
              >
                Triage
              </button>
              <button
                type="button"
                className="rounded-full border border-slate-200 px-3 py-1 text-xs"
                onClick={() => updateStatus(report.id, "assigned")}
              >
                Assign
              </button>
              <button
                type="button"
                className="rounded-full border border-slate-200 px-3 py-1 text-xs"
                onClick={() => updateStatus(report.id, "resolved")}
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
