"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type Report = {
  id: string;
  title: string;
  description: string;
  category: string;
  severity: string;
  status: string;
  immediateDanger: boolean;
  reporterType: string;
  createdAt: string;
};

export default function AdminReportsListPage() {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Filters
  const [statusFilter, setStatusFilter] = useState("");
  const [severityFilter, setSeverityFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [immediateDangerFilter, setImmediateDangerFilter] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortOption, setSortOption] = useState("newest");

  useEffect(() => {
    fetchReports();
  }, [statusFilter, severityFilter, categoryFilter, immediateDangerFilter, searchQuery, sortOption]);

  async function fetchReports() {
    setLoading(true);
    setError(null);
    
    const params = new URLSearchParams();
    if (statusFilter) params.set("status", statusFilter);
    if (severityFilter) params.set("severity", severityFilter);
    if (categoryFilter) params.set("category", categoryFilter);
    if (immediateDangerFilter) params.set("immediateDanger", "true");
    if (searchQuery) params.set("search", searchQuery);
    if (sortOption) params.set("sort", sortOption);
    
    try {
      const response = await fetch(`/api/safety/reports?${params.toString()}`);
      if (!response.ok) throw new Error("Unable to load reports");
      const data = await response.json();
      setReports(data.reports);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error loading reports");
    } finally {
      setLoading(false);
    }
  }

  function handleExport(format: "excel" | "pdf") {
    const params = new URLSearchParams();
    if (statusFilter) params.set("status", statusFilter);
    if (severityFilter) params.set("severity", severityFilter);
    if (categoryFilter) params.set("category", categoryFilter);
    if (immediateDangerFilter) params.set("immediateDanger", "true");
    if (searchQuery) params.set("search", searchQuery);

    const url = `/api/admin/reports/export/${format}?${params.toString()}`;
    window.open(url, "_blank");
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
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">Safety Reports</h1>
            <p className="mt-2 text-sm text-slate-600">
              Review, filter, and triage incoming safety reports.
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => handleExport("excel")}
              className="flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white hover:bg-green-700"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              Export Excel
            </button>
            <button
              onClick={() => handleExport("pdf")}
              className="flex items-center gap-2 rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
              </svg>
              Export PDF
            </button>
          </div>
        </div>
      </header>

      {/* Filters */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <label className="flex flex-col gap-1 text-sm">
            <span className="font-medium text-slate-700">Status</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-md border border-slate-200 px-3 py-2 text-sm"
            >
              <option value="">All</option>
              <option value="new">New</option>
              <option value="in_review">In Review</option>
              <option value="escalated">Escalated</option>
              <option value="closed">Closed</option>
            </select>
          </label>
          
          <label className="flex flex-col gap-1 text-sm">
            <span className="font-medium text-slate-700">Severity</span>
            <select
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value)}
              className="rounded-md border border-slate-200 px-3 py-2 text-sm"
            >
              <option value="">All</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </label>
          
          <label className="flex flex-col gap-1 text-sm">
            <span className="font-medium text-slate-700">Category</span>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="rounded-md border border-slate-200 px-3 py-2 text-sm"
            >
              <option value="">All</option>
              {Object.entries(categoryLabels).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </label>
          
          <label className="flex flex-col gap-1 text-sm">
            <span className="font-medium text-slate-700">Sort By</span>
            <select
              value={sortOption}
              onChange={(e) => setSortOption(e.target.value)}
              className="rounded-md border border-slate-200 px-3 py-2 text-sm"
            >
              <option value="newest">Newest First</option>
              <option value="severity_high">High Severity First</option>
              <option value="immediate_danger">Immediate Danger First</option>
            </select>
          </label>
        </div>
        
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={immediateDangerFilter}
              onChange={(e) => setImmediateDangerFilter(e.target.checked)}
              className="h-4 w-4"
            />
            <span className="font-medium text-slate-700">Immediate Danger Only</span>
          </label>
          
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search reports..."
            className="flex-1 rounded-md border border-slate-200 px-3 py-2 text-sm"
          />
        </div>
      </div>

      {/* Reports list */}
      {loading && <p className="text-sm text-slate-500">Loading reports...</p>}
      {error && <p className="text-sm text-rose-600">{error}</p>}
      
      {!loading && !error && (
        <div className="space-y-3">
          {reports.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
              <p className="text-sm text-slate-600">No reports found.</p>
            </div>
          ) : (
            reports.map((report) => (
              <Link
                key={report.id}
                href={`/admin/reports/${report.id}`}
                className="block rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-base font-semibold text-slate-900">
                        {report.title || "Safety Report"}
                      </h2>
                      {report.immediateDanger && (
                        <span className="rounded-full bg-rose-100 px-2 py-0.5 text-xs font-semibold text-rose-700">
                          ⚠️ IMMEDIATE DANGER
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-sm text-slate-600 line-clamp-2">
                      {report.description}
                    </p>
                  </div>
                  
                  <div className="flex flex-wrap gap-2">
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      report.severity === "high" ? "bg-rose-100 text-rose-700" :
                      report.severity === "medium" ? "bg-amber-100 text-amber-700" :
                      "bg-slate-100 text-slate-700"
                    }`}>
                      {report.severity}
                    </span>
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                      {report.status.replace("_", " ")}
                    </span>
                    <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700">
                      {categoryLabels[report.category] || report.category}
                    </span>
                  </div>
                </div>
                
                <div className="mt-3 flex items-center gap-4 text-xs text-slate-500">
                  <span>{report.reporterType === "anonymous" ? "Anonymous" : "User Report"}</span>
                  <span>•</span>
                  <span>{new Date(report.createdAt).toLocaleString()}</span>
                </div>
              </Link>
            ))
          )}
        </div>
      )}
    </div>
  );
}
