"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type Report = {
  id: string;
  title: string;
  description: string;
  category: string;
  tags: string[];
  severity: string;
  status: string;
  happenedWhen: string | null;
  happenedWhenApprox: string;
  happenedWhere: string;
  peopleInvolved: string;
  witnesses: string;
  injuriesOrDamage: string;
  immediateDanger: boolean;
  contactedSomeoneAlready: string;
  responseDetails: string;
  reporterType: string;
  linkToAccount: boolean;
  userId: string | null;
  contactInfo: string;
  preferredContactMethod: string;
  safeTimeToContact: string;
  attachments: { name: string; type: string; size: number; url: string }[];
  assignedTo: string | null;
  internalNotes: string[];
  linkedInstitutions: string[];
  linkedIndividuals: string[];
  flags: string[];
  auditTrail: {
    actorUserId?: string;
    actionType: string;
    timestamp: string;
    before?: string;
    after?: string;
    note?: string;
  }[];
  createdAt: string;
  updatedAt: string;
};

export function ReportDetailClient({ reportId }: { reportId: string }) {
  const [report, setReport] = useState<Report | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Action states
  const [newSeverity, setNewSeverity] = useState("");
  const [newStatus, setNewStatus] = useState("");
  const [newAssignment, setNewAssignment] = useState("");
  const [newNote, setNewNote] = useState("");
  const [newFlag, setNewFlag] = useState("");
  const [newInstitution, setNewInstitution] = useState("");
  const [newIndividual, setNewIndividual] = useState("");
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    fetchReport();
  }, [reportId]);

  async function fetchReport() {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`/api/safety/reports/${reportId}`);
      if (!response.ok) throw new Error("Unable to load report");
      const data = await response.json();
      setReport(data.report);
      setNewSeverity(data.report.severity);
      setNewStatus(data.report.status);
      setNewAssignment(data.report.assignedTo || "");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error loading report");
    } finally {
      setLoading(false);
    }
  }

  async function updateReport(payload: Record<string, unknown>) {
    setUpdating(true);
    try {
      const response = await fetch(`/api/safety/reports/${reportId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error("Unable to update report");
      await fetchReport();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Update failed");
    } finally {
      setUpdating(false);
    }
  }

  if (loading) {
    return <p className="text-sm text-slate-500">Loading report...</p>;
  }

  if (error || !report) {
    return (
      <div className="rounded-2xl bg-white p-8 shadow-sm">
        <p className="text-sm text-rose-600">{error || "Report not found"}</p>
        <Link href="/admin/reports" className="mt-4 text-sm text-blue-600 hover:underline">
          Back to reports
        </Link>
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
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex-1">
            <Link
              href="/admin/reports"
              className="text-sm text-blue-600 hover:underline"
            >
              ← Back to reports
            </Link>
            <h1 className="mt-2 text-2xl font-bold text-slate-900">
              {report.title || "Safety Report"}
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              ID: {report.id.slice(0, 12)}... • {new Date(report.createdAt).toLocaleString()}
            </p>
          </div>
          
          <div className="flex gap-2">
            <button
              onClick={() => window.open(`/api/admin/reports/export/excel?id=${report.id}`, "_blank")}
              className="flex items-center gap-2 rounded-lg bg-green-600 px-3 py-2 text-sm font-semibold text-white hover:bg-green-700"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              Excel
            </button>
            <button
              onClick={() => window.open(`/api/admin/reports/export/pdf?id=${report.id}`, "_blank")}
              className="flex items-center gap-2 rounded-lg bg-rose-600 px-3 py-2 text-sm font-semibold text-white hover:bg-rose-700"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
              </svg>
              PDF
            </button>
          </div>
        </div>
        
        {report.immediateDanger && (
          <div className="rounded-lg border-2 border-rose-300 bg-rose-50 px-4 py-2">
            <p className="text-sm font-bold text-rose-900">⚠️ IMMEDIATE DANGER</p>
          </div>
        )}
      </header>

      {/* Report details */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">Report Details</h2>
        
        <div className="mt-4 grid gap-4">
          <div>
            <p className="text-xs font-semibold uppercase text-slate-500">Category</p>
            <p className="mt-1 text-sm text-slate-900">
              {categoryLabels[report.category] || report.category}
            </p>
          </div>
          
          {report.tags.length > 0 && (
            <div>
              <p className="text-xs font-semibold uppercase text-slate-500">Tags</p>
              <div className="mt-1 flex flex-wrap gap-2">
                {report.tags.map((tag, i) => (
                  <span key={i} className="rounded-full bg-slate-100 px-2 py-1 text-xs text-slate-700">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}
          
          <div>
            <p className="text-xs font-semibold uppercase text-slate-500">Description</p>
            <p className="mt-1 whitespace-pre-wrap text-sm text-slate-900">{report.description}</p>
          </div>
          
          {report.happenedWhen && (
            <div>
              <p className="text-xs font-semibold uppercase text-slate-500">When</p>
              <p className="mt-1 text-sm text-slate-900">
                {new Date(report.happenedWhen).toLocaleString()}
              </p>
            </div>
          )}
          
          {report.happenedWhenApprox && (
            <div>
              <p className="text-xs font-semibold uppercase text-slate-500">Approximate Time</p>
              <p className="mt-1 text-sm text-slate-900">{report.happenedWhenApprox}</p>
            </div>
          )}
          
          {report.happenedWhere && (
            <div>
              <p className="text-xs font-semibold uppercase text-slate-500">Where</p>
              <p className="mt-1 text-sm text-slate-900">{report.happenedWhere}</p>
            </div>
          )}
          
          {report.peopleInvolved && (
            <div>
              <p className="text-xs font-semibold uppercase text-slate-500">People Involved</p>
              <p className="mt-1 whitespace-pre-wrap text-sm text-slate-900">{report.peopleInvolved}</p>
            </div>
          )}
          
          {report.witnesses && (
            <div>
              <p className="text-xs font-semibold uppercase text-slate-500">Witnesses</p>
              <p className="mt-1 whitespace-pre-wrap text-sm text-slate-900">{report.witnesses}</p>
            </div>
          )}
          
          {report.injuriesOrDamage && (
            <div>
              <p className="text-xs font-semibold uppercase text-slate-500">Injuries/Damage</p>
              <p className="mt-1 whitespace-pre-wrap text-sm text-slate-900">{report.injuriesOrDamage}</p>
            </div>
          )}
          
          {report.contactedSomeoneAlready && (
            <div>
              <p className="text-xs font-semibold uppercase text-slate-500">Contacted</p>
              <p className="mt-1 text-sm text-slate-900">{report.contactedSomeoneAlready}</p>
              {report.responseDetails && (
                <p className="mt-1 text-sm text-slate-600">{report.responseDetails}</p>
              )}
            </div>
          )}
          
          <div>
            <p className="text-xs font-semibold uppercase text-slate-500">Reporter Type</p>
            <p className="mt-1 text-sm text-slate-900">
              {report.reporterType === "anonymous" ? "Anonymous" : "User"}
              {report.linkToAccount && " (linked to account)"}
            </p>
          </div>
          
          {report.contactInfo && (
            <div>
              <p className="text-xs font-semibold uppercase text-slate-500">Contact Info</p>
              <p className="mt-1 text-sm text-slate-900">{report.contactInfo}</p>
              {report.preferredContactMethod && (
                <p className="text-xs text-slate-600">Preferred: {report.preferredContactMethod}</p>
              )}
              {report.safeTimeToContact && (
                <p className="text-xs text-slate-600">Safe time: {report.safeTimeToContact}</p>
              )}
            </div>
          )}
          
          {report.attachments && report.attachments.length > 0 && (
            <div>
              <p className="text-xs font-semibold uppercase text-slate-500">Attachments</p>
              <div className="mt-2 space-y-2">
                {report.attachments.map((attachment, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3"
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-200">
                      {attachment.type.startsWith("image/") ? (
                        <svg className="h-5 w-5 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                      ) : attachment.type === "application/pdf" ? (
                        <svg className="h-5 w-5 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                        </svg>
                      ) : (
                        <svg className="h-5 w-5 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                        </svg>
                      )}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-slate-900">{attachment.name}</p>
                      <p className="text-xs text-slate-500">{(attachment.size / 1024).toFixed(1)} KB</p>
                    </div>
                    <a
                      href={attachment.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-md bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                    >
                      View
                    </a>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Admin actions */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">Triage Actions</h2>
        
        <div className="mt-4 grid gap-4 lg:grid-cols-3">
          <label className="flex flex-col gap-1 text-sm">
            <span className="font-medium text-slate-700">Severity</span>
            <div className="flex gap-2">
              <select
                value={newSeverity}
                onChange={(e) => setNewSeverity(e.target.value)}
                className="flex-1 rounded-md border border-slate-200 px-3 py-2 text-sm"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
              {newSeverity !== report.severity && (
                <button
                  onClick={() => updateReport({ severity: newSeverity })}
                  disabled={updating}
                  className="rounded-md bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                >
                  Update
                </button>
              )}
            </div>
          </label>
          
          <label className="flex flex-col gap-1 text-sm">
            <span className="font-medium text-slate-700">Status</span>
            <div className="flex gap-2">
              <select
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value)}
                className="flex-1 rounded-md border border-slate-200 px-3 py-2 text-sm"
              >
                <option value="new">New</option>
                <option value="in_review">In Review</option>
                <option value="escalated">Escalated</option>
                <option value="closed">Closed</option>
              </select>
              {newStatus !== report.status && (
                <button
                  onClick={() => updateReport({ status: newStatus })}
                  disabled={updating}
                  className="rounded-md bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                >
                  Update
                </button>
              )}
            </div>
          </label>
          
          <label className="flex flex-col gap-1 text-sm">
            <span className="font-medium text-slate-700">Assigned To</span>
            <div className="flex gap-2">
              <input
                value={newAssignment}
                onChange={(e) => setNewAssignment(e.target.value)}
                placeholder="User ID or name"
                className="flex-1 rounded-md border border-slate-200 px-3 py-2 text-sm"
              />
              {newAssignment !== (report.assignedTo || "") && (
                <button
                  onClick={() => updateReport({ assignedTo: newAssignment || null })}
                  disabled={updating}
                  className="rounded-md bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                >
                  Update
                </button>
              )}
            </div>
          </label>
        </div>
        
        <div className="mt-4">
          <label className="flex flex-col gap-1 text-sm">
            <span className="font-medium text-slate-700">Add Internal Note</span>
            <div className="flex gap-2">
              <textarea
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
                placeholder="Admin-only note..."
                rows={2}
                className="flex-1 rounded-md border border-slate-200 px-3 py-2 text-sm"
              />
              <button
                onClick={() => {
                  updateReport({ addNote: newNote });
                  setNewNote("");
                }}
                disabled={!newNote.trim() || updating}
                className="rounded-md bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
              >
                Add
              </button>
            </div>
          </label>
        </div>
      </div>

      {/* Internal notes */}
      {report.internalNotes.length > 0 && (
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">Internal Notes</h2>
          <div className="mt-3 space-y-2">
            {report.internalNotes.map((note, i) => (
              <div key={i} className="rounded-lg border border-slate-200 bg-white p-3 text-sm text-slate-700">
                {note}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Flags & Links */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">Flags</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {report.flags.map((flag, i) => (
              <span
                key={i}
                className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-900"
              >
                {flag}
                <button
                  onClick={() => updateReport({ removeFlag: flag })}
                  className="ml-1 hover:text-amber-700"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
          <div className="mt-3 flex gap-2">
            <input
              value={newFlag}
              onChange={(e) => setNewFlag(e.target.value)}
              placeholder="Add flag..."
              className="flex-1 rounded-md border border-slate-200 px-3 py-2 text-sm"
            />
            <button
              onClick={() => {
                updateReport({ addFlag: newFlag });
                setNewFlag("");
              }}
              disabled={!newFlag.trim() || updating}
              className="rounded-md bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
            >
              Add
            </button>
          </div>
        </div>
        
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">Linked Institutions</h2>
          <div className="mt-3 space-y-1">
            {report.linkedInstitutions.map((inst, i) => (
              <div key={i} className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm">
                <span>{inst}</span>
                <button
                  onClick={() => updateReport({ removeLinkedInstitution: inst })}
                  className="text-rose-600 hover:text-rose-700"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
          <div className="mt-3 flex gap-2">
            <input
              value={newInstitution}
              onChange={(e) => setNewInstitution(e.target.value)}
              placeholder="Add institution..."
              className="flex-1 rounded-md border border-slate-200 px-3 py-2 text-sm"
            />
            <button
              onClick={() => {
                updateReport({ addLinkedInstitution: newInstitution });
                setNewInstitution("");
              }}
              disabled={!newInstitution.trim() || updating}
              className="rounded-md bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
            >
              Add
            </button>
          </div>
        </div>
      </div>

      {/* Audit trail */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">Audit Trail</h2>
        <div className="mt-4 space-y-2">
          {report.auditTrail.map((entry, i) => (
            <div key={i} className="rounded-lg border border-slate-100 bg-slate-50 p-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-900">{entry.actionType.replace(/_/g, " ")}</span>
                <span className="text-xs text-slate-500">
                  {new Date(entry.timestamp).toLocaleString()}
                </span>
              </div>
              {entry.before && entry.after && (
                <p className="mt-1 text-xs text-slate-600">
                  {entry.before} → {entry.after}
                </p>
              )}
              {entry.note && (
                <p className="mt-1 text-xs text-slate-600">{entry.note}</p>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
