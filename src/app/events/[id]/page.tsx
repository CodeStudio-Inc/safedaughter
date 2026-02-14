"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type Event = {
  id: string;
  title: string;
  description: string;
  location: string;
  startAt: string;
  endAt: string | null;
  capacity: number | null;
};

type EventResponse = {
  event: Event;
};

export default function EventDetailPage({ params }: { params: { id: string } }) {
  const [data, setData] = useState<EventResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    let isActive = true;

    fetch(`/api/events/${params.id}`)
      .then(async (response) => {
        if (!response.ok) {
          throw new Error("Unable to load event");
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
  }, [params.id]);

  async function handleRegister() {
    setIsSubmitting(true);
    setStatus(null);

    const response = await fetch(`/api/events/${params.id}/register`, {
      method: "POST",
    });

    setIsSubmitting(false);

    if (!response.ok) {
      const json = await response.json().catch(() => ({}));
      setStatus(json.error ?? "Unable to register");
      return;
    }

    setStatus("Registered successfully.");
  }

  if (error) {
    return <p className="text-sm text-rose-600">{error}</p>;
  }

  if (!data) {
    return <p className="text-sm text-slate-500">Loading event...</p>;
  }

  const event = data.event;

  return (
    <div className="flex flex-col gap-6">
      <header className="sdi-panel rounded-[26px] px-6 py-8">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[var(--sdi-rose-deep)]">
          Event details
        </p>
        <h1 className="sdi-display mt-3 text-2xl font-semibold text-slate-900">
          {event.title}
        </h1>
        <p className="mt-2 text-sm text-slate-700">{event.description}</p>
        <div className="mt-3 text-xs text-slate-500">
          <p>{new Date(event.startAt).toLocaleString()}</p>
          {event.location && <p>Location: {event.location}</p>}
        </div>
      </header>

      <section className="rounded-2xl border border-rose-100/70 bg-white/90 p-6 shadow-sm">
        <h2 className="text-base font-semibold text-slate-900">Register</h2>
        <p className="mt-2 text-sm text-slate-600">
          Reserve your seat for this event.
        </p>
        {status && <p className="mt-3 text-sm text-slate-600">{status}</p>}
        <button
          type="button"
          disabled={isSubmitting}
          onClick={handleRegister}
          className="mt-4 rounded-full bg-[var(--sdi-rose)] px-4 py-2 text-sm font-semibold text-white"
        >
          {isSubmitting ? "Registering..." : "Register"}
        </button>
      </section>

      <Link href="/events" className="text-sm font-semibold text-[var(--sdi-rose-deep)]">
        Back to events
      </Link>
    </div>
  );
}
