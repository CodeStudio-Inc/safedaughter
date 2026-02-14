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

type EventsResponse = {
  events: Event[];
};

export default function EventsPage() {
  const [data, setData] = useState<EventsResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isActive = true;

    fetch("/api/events")
      .then(async (response) => {
        if (!response.ok) {
          throw new Error("Unable to load events");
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

  if (error) {
    return <p className="text-sm text-rose-600">{error}</p>;
  }

  if (!data) {
    return <p className="text-sm text-slate-500">Loading events...</p>;
  }

  return (
    <div className="flex flex-col gap-6">
      <header className="sdi-panel rounded-[26px] px-6 py-8">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[var(--sdi-rose-deep)]">
          Events
        </p>
        <h1 className="sdi-display mt-3 text-2xl font-semibold text-slate-900">Events</h1>
        <p className="mt-2 text-sm text-slate-700">
          Upcoming community and learning sessions.
        </p>
      </header>

      <section className="grid gap-4 md:grid-cols-2">
        {data.events.map((event) => (
          <Link
            key={event.id}
            href={`/events/${event.id}`}
            className="group rounded-2xl border border-rose-100/70 bg-white/90 p-5 transition hover:-translate-y-1 hover:border-rose-200 hover:shadow-md"
          >
            <div className="h-1 w-10 rounded-full bg-[var(--sdi-rose)]/80" />
            <h2 className="mt-3 text-base font-semibold text-slate-900 group-hover:text-[var(--sdi-rose-deep)]">
              {event.title}
            </h2>
            <p className="mt-2 text-sm text-slate-600">{event.description}</p>
            <p className="mt-3 text-xs text-slate-500">
              {new Date(event.startAt).toLocaleString()}
            </p>
          </Link>
        ))}
      </section>
    </div>
  );
}
