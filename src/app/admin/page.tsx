"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ReportsCharts } from "@/components/admin/ReportsCharts";

type Metrics = {
  newReportsLast7Days: number;
  openHighSeverity: number;
  openImmediateDanger: number;
  topCategories: { category: string; count: number }[];
};

export default function AdminPage() {
  const [metrics, setMetrics] = useState<Metrics | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/admin/reports/metrics")
      .then((res) => {
        if (!res.ok) throw new Error("Unable to load metrics");
        return res.json();
      })
      .then((data) => setMetrics(data))
      .catch((err) => setError(err.message));
  }, []);

  if (error) {
    return (
      <div className="rounded-2xl bg-white p-8 shadow-sm">
        <p className="text-sm text-rose-600">{error}</p>
      </div>
    );
  }

  if (!metrics) {
    return (
      <div className="rounded-2xl bg-white p-8 shadow-sm">
        <p className="text-sm text-slate-500">Loading metrics...</p>
      </div>
    );
  }

  const categoryLabels: Record<string, string> = {
    harassment: "Harassment",
    abuse: "Abuse",
    forced_marriage_risk: "Forced Marriage Risk",
    trafficking_risk: "Trafficking Risk",
    domestic_violence: "Domestic Violence",
    online_exploitation: "Online Exploitation",
    other: "Other",
  };

  return (
    <div className="space-y-6">
      <header className="rounded-2xl bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-semibold text-slate-900">Admin Overview</h1>
        <p className="mt-2 text-sm text-slate-600">
          Safety reporting metrics and system health.
        </p>
      </header>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-sm font-medium text-slate-600">New Reports (7d)</p>
          <p className="mt-2 text-3xl font-bold text-slate-900">
            {metrics.newReportsLast7Days}
          </p>
        </div>
        
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-5">
          <p className="text-sm font-medium text-rose-700">Open High Severity</p>
          <p className="mt-2 text-3xl font-bold text-rose-900">
            {metrics.openHighSeverity}
          </p>
        </div>
        
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
          <p className="text-sm font-medium text-amber-700">Immediate Danger</p>
          <p className="mt-2 text-3xl font-bold text-amber-900">
            {metrics.openImmediateDanger}
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">Top Categories</h2>
        <div className="mt-4 space-y-3">
          {metrics.topCategories.map((cat) => (
            <div key={cat.category} className="flex items-center justify-between">
              <span className="text-sm text-slate-700">
                {categoryLabels[cat.category] || cat.category}
              </span>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-sm font-semibold text-slate-900">
                {cat.count}
              </span>
            </div>
          ))}
        </div>
      </div>

      <ReportsCharts />

      <div className="flex justify-center">
        <Link
          href="/admin/reports"
          className="rounded-full bg-slate-900 px-6 py-2 text-sm font-semibold text-white hover:bg-slate-800"
        >
          View All Reports
        </Link>
      </div>
    </div>
  );
}
