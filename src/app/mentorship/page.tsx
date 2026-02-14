"use client";

import { useEffect, useState } from "react";

type Mentor = {
  id: string;
  name: string;
  bio: string;
  topics: string[];
  location: string;
  availabilityNote: string;
};

type MentorsResponse = {
  mentors: Mentor[];
};

export default function MentorshipPage() {
  const [data, setData] = useState<MentorsResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selectedMentor, setSelectedMentor] = useState<Mentor | null>(null);
  const [message, setMessage] = useState("");
  const [topic, setTopic] = useState("");
  const [status, setStatus] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    let isActive = true;

    fetch("/api/mentors")
      .then(async (response) => {
        if (!response.ok) {
          throw new Error("Unable to load mentors");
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

  async function handleRequest(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedMentor) return;

    setIsSubmitting(true);
    setStatus(null);

    const response = await fetch(`/api/mentors/${selectedMentor.id}/requests`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message, topic }),
    });

    setIsSubmitting(false);

    if (!response.ok) {
      const json = await response.json().catch(() => ({}));
      setStatus(json.error ?? "Unable to send request");
      return;
    }

    setStatus("Request sent.");
    setMessage("");
    setTopic("");
  }

  if (error) {
    return <p className="text-sm text-rose-600">{error}</p>;
  }

  if (!data) {
    return <p className="text-sm text-slate-500">Loading mentors...</p>;
  }

  return (
    <div className="flex flex-col gap-6">
      <header className="sdi-panel rounded-[26px] px-6 py-8">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[var(--sdi-rose-deep)]">
          Mentorship
        </p>
        <h1 className="sdi-display mt-3 text-2xl font-semibold text-slate-900">Mentorship</h1>
        <p className="mt-2 text-sm text-slate-700">
          Connect with trusted mentors and professionals.
        </p>
      </header>

      <section className="grid gap-4 md:grid-cols-2">
        {data.mentors.map((mentor) => (
          <button
            key={mentor.id}
            type="button"
            onClick={() => setSelectedMentor(mentor)}
            className={`rounded-2xl border p-5 text-left transition hover:-translate-y-1 hover:shadow-md ${
              selectedMentor?.id === mentor.id
                ? "border-[var(--sdi-rose)] bg-[var(--sdi-rose-soft)]/50"
                : "border-rose-100/70 bg-white/90"
            }`}
          >
            <div className="h-1 w-10 rounded-full bg-[var(--sdi-rose)]/80" />
            <h2 className="mt-3 text-base font-semibold text-slate-900">{mentor.name}</h2>
            <p className="mt-2 text-sm text-slate-600">{mentor.bio}</p>
            <p className="mt-2 text-xs text-slate-400">
              Topics: {mentor.topics.join(", ") || "General"}
            </p>
          </button>
        ))}
      </section>

      {selectedMentor && (
        <form
          className="rounded-2xl border border-rose-100/70 bg-white/90 p-6 shadow-sm"
          onSubmit={handleRequest}
        >
          <h2 className="text-base font-semibold text-slate-900">
            Request mentorship with {selectedMentor.name}
          </h2>
          <label className="mt-4 block text-sm text-slate-700">
            Topic
            <input
              value={topic}
              onChange={(event) => setTopic(event.target.value)}
              className="mt-2 w-full rounded-md border border-rose-100/70 px-3 py-2"
            />
          </label>
          <label className="mt-4 block text-sm text-slate-700">
            Message
            <textarea
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              required
              rows={4}
              className="mt-2 w-full rounded-md border border-rose-100/70 px-3 py-2"
            />
          </label>
          {status && <p className="mt-3 text-sm text-slate-600">{status}</p>}
          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-4 rounded-full bg-[var(--sdi-rose)] px-4 py-2 text-sm font-semibold text-white"
          >
            {isSubmitting ? "Sending..." : "Send request"}
          </button>
        </form>
      )}
    </div>
  );
}
