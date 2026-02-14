"use client";

import { useEffect, useState } from "react";

type Post = {
  id: string;
  title: string;
  body: string;
  createdAt: string;
};

type PostsResponse = {
  group: {
    id: string;
    title: string;
    description: string;
  };
  posts: Post[];
};

export default function CommunityGroupPage({ params }: { params: { slug: string } }) {
  const [data, setData] = useState<PostsResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    let isActive = true;

    fetch(`/api/forums/groups/${params.slug}/posts`)
      .then(async (response) => {
        if (!response.ok) {
          throw new Error("Unable to load posts");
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
  }, [params.slug]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setSubmitError(null);

    const response = await fetch(`/api/forums/groups/${params.slug}/posts`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, body }),
    });

    setSubmitting(false);

    if (!response.ok) {
      const json = await response.json().catch(() => ({}));
      setSubmitError(json.error ?? "Unable to post");
      return;
    }

    const json = await response.json();
    setData((prev) =>
      prev
        ? { ...prev, posts: [json.post, ...prev.posts] }
        : prev
    );
    setTitle("");
    setBody("");
  }

  if (error) {
    return <p className="text-sm text-rose-600">{error}</p>;
  }

  if (!data) {
    return <p className="text-sm text-slate-500">Loading posts...</p>;
  }

  return (
    <div className="flex flex-col gap-6">
      <header className="sdi-panel rounded-[26px] px-6 py-8">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[var(--sdi-rose-deep)]">
          Community
        </p>
        <h1 className="sdi-display mt-3 text-2xl font-semibold text-slate-900">
          {data.group.title}
        </h1>
        <p className="mt-2 text-sm text-slate-700">{data.group.description}</p>
      </header>

      <form
        className="rounded-2xl border border-rose-100/70 bg-white/90 p-6 shadow-sm"
        onSubmit={handleSubmit}
      >
        <h2 className="text-base font-semibold text-slate-900">Start a post</h2>
        <label className="mt-4 block text-sm text-slate-700">
          Title
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            required
            className="mt-2 w-full rounded-md border border-rose-100/70 bg-white px-3 py-2"
          />
        </label>
        <label className="mt-4 block text-sm text-slate-700">
          Message
          <textarea
            value={body}
            onChange={(event) => setBody(event.target.value)}
            required
            rows={4}
            className="mt-2 w-full rounded-md border border-rose-100/70 bg-white px-3 py-2"
          />
        </label>
        {submitError && <p className="mt-3 text-sm text-rose-600">{submitError}</p>}
        <button
          type="submit"
          disabled={submitting}
          className="mt-4 rounded-full bg-[var(--sdi-rose)] px-4 py-2 text-sm font-semibold text-white"
        >
          {submitting ? "Posting..." : "Post"}
        </button>
      </form>

      <section className="space-y-4">
        {data.posts.map((post) => (
          <article
            key={post.id}
            className="rounded-2xl border border-rose-100/70 bg-white/90 p-5"
          >
            <div className="h-1 w-10 rounded-full bg-[var(--sdi-rose)]/80" />
            <h3 className="mt-3 text-base font-semibold text-slate-900">{post.title}</h3>
            <p className="mt-2 text-sm text-slate-600">{post.body}</p>
            <p className="mt-3 text-xs text-slate-400">
              {new Date(post.createdAt).toLocaleString()}
            </p>
          </article>
        ))}
      </section>
    </div>
  );
}
