"use client";

import { useState } from "react";

export default function MentorshipFeedbackPage() {
  const [requestId, setRequestId] = useState("");
  const [rating, setRating] = useState(5);
  const [comments, setComments] = useState("");
  const [status, setStatus] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus(null);

    const response = await fetch(`/api/mentorship/requests/${requestId}/feedback`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ rating, comments }),
    });

    if (!response.ok) {
      const json = await response.json().catch(() => ({}));
      setStatus(json.error ?? "Unable to submit feedback");
      return;
    }

    setStatus("Feedback submitted.");
    setComments("");
  }

  return (
    <div className="mx-auto w-full max-w-xl rounded-[26px] border border-rose-100/70 bg-white/90 p-8 shadow-sm">
      <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[var(--sdi-rose-deep)]">
        Mentorship
      </p>
      <h1 className="sdi-display mt-3 text-2xl font-semibold text-slate-900">
        Mentorship feedback
      </h1>
      <p className="mt-2 text-sm text-slate-700">
        Share feedback after a mentorship session.
      </p>
      <form className="mt-6 grid gap-4" onSubmit={handleSubmit}>
        <label className="flex flex-col gap-2 text-sm text-slate-700">
          Request ID
          <input
            value={requestId}
            onChange={(event) => setRequestId(event.target.value)}
            required
            className="rounded-md border border-rose-100/70 px-3 py-2"
          />
        </label>
        <label className="flex flex-col gap-2 text-sm text-slate-700">
          Rating
          <select
            value={rating}
            onChange={(event) => setRating(Number(event.target.value))}
            className="rounded-md border border-rose-100/70 px-3 py-2"
          >
            {[1, 2, 3, 4, 5].map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-2 text-sm text-slate-700">
          Comments (optional)
          <textarea
            value={comments}
            onChange={(event) => setComments(event.target.value)}
            rows={4}
            className="rounded-md border border-rose-100/70 px-3 py-2"
          />
        </label>
        {status && <p className="text-sm text-slate-600">{status}</p>}
        <button
          type="submit"
          className="w-full rounded-full bg-[var(--sdi-rose)] px-4 py-2 text-sm font-semibold text-white"
        >
          Submit feedback
        </button>
      </form>
    </div>
  );
}
