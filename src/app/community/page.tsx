"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type ForumGroup = {
  id: string;
  slug: string;
  title: string;
  description: string;
};

type GroupsResponse = {
  groups: ForumGroup[];
};

export default function CommunityPage() {
  const [data, setData] = useState<GroupsResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isActive = true;

    fetch("/api/forums/groups")
      .then(async (response) => {
        if (!response.ok) {
          throw new Error("Unable to load forums");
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
    return <p className="text-sm text-slate-500">Loading forums...</p>;
  }

  return (
    <div className="flex flex-col gap-6">
      <header className="sdi-panel rounded-[26px] px-6 py-8">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[var(--sdi-rose-deep)]">
          Community
        </p>
        <h1 className="sdi-display mt-3 text-2xl font-semibold text-slate-900">
          Community forums
        </h1>
        <p className="mt-2 text-sm text-slate-700">
          Choose a group to start a discussion.
        </p>
      </header>

      <section className="grid gap-4 md:grid-cols-2">
        {data.groups.map((group) => (
          <Link
            key={group.id}
            href={`/community/${group.slug}`}
            className="group rounded-2xl border border-rose-100/70 bg-white/90 p-5 transition hover:-translate-y-1 hover:border-rose-200 hover:shadow-md"
          >
            <div className="h-1 w-10 rounded-full bg-[var(--sdi-rose)]/80" />
            <h2 className="mt-3 text-base font-semibold text-slate-900 group-hover:text-[var(--sdi-rose-deep)]">
              {group.title}
            </h2>
            <p className="mt-2 text-sm text-slate-600">{group.description}</p>
          </Link>
        ))}
      </section>
    </div>
  );
}
