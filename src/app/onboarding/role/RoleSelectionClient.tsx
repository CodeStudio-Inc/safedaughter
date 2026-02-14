"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const roleCards = [
  {
    role: "girl",
    title: "Girl",
    description: "Learning, community, and safety support for girls.",
  },
  {
    role: "boy",
    title: "Boy",
    description: "Positive learning and community guidance for boys.",
  },
  {
    role: "young_woman",
    title: "Young Woman",
    description: "Advanced learning, mentorship, and career growth.",
  },
  {
    role: "guardian",
    title: "Guardian",
    description: "Support children and track their learning progress.",
  },
  {
    role: "mentor",
    title: "Mentor",
    description: "Guide learners and manage mentorship requests.",
  },
];

export function RoleSelectionClient() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [selectedRole, setSelectedRole] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSelect(role: string) {
    setSelectedRole(role);
    setError(null);
    setIsSubmitting(true);

    const response = await fetch("/api/onboarding/role", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role }),
    });

    setIsSubmitting(false);

    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      setError(data.error ?? "Unable to save role");
      return;
    }

    router.push("/dashboard");
  }

  return (
    <div className="mx-auto w-full max-w-3xl rounded-[26px] border border-rose-100/70 bg-white/90 p-8 shadow-sm">
      <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[var(--sdi-rose-deep)]">
        Onboarding
      </p>
      <h1 className="sdi-display mt-3 text-2xl font-semibold text-slate-900">
        Choose your role
      </h1>
      <p className="mt-2 text-sm text-slate-700">
        This helps us send you to the right dashboard.
      </p>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {roleCards.map((card) => (
          <button
            key={card.role}
            type="button"
            onClick={() => handleSelect(card.role)}
            disabled={isSubmitting}
            className={`rounded-2xl border p-5 text-left transition ${
              selectedRole === card.role
                ? "border-[var(--sdi-rose)] bg-[var(--sdi-rose-soft)]/50"
                : "border-rose-100/70 bg-white/90 hover:-translate-y-1 hover:shadow-md"
            }`}
          >
            <div className="h-1 w-10 rounded-full bg-[var(--sdi-rose)]/80" />
            <h2 className="mt-3 text-base font-semibold text-slate-900">
              {card.title}
            </h2>
            <p className="mt-2 text-sm text-slate-600">{card.description}</p>
          </button>
        ))}
      </div>
      {error && <p className="mt-4 text-sm text-rose-600">{error}</p>}
    </div>
  );
}
