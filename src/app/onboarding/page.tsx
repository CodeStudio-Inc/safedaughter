"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function OnboardingPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setError(null);

    const formData = new FormData(event.currentTarget);
    const payload = Object.fromEntries(formData.entries());

    const response = await fetch("/api/onboarding", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...payload,
        age: Number(payload.age),
        guardianConsentGranted: payload.guardianConsentGranted === "on",
      }),
    });

    setIsSubmitting(false);

    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      setError(data.error ?? "Unable to complete onboarding");
      return;
    }

    router.push("/dashboard");
  }

  return (
    <div className="mx-auto w-full max-w-2xl rounded-2xl bg-white p-8 shadow-sm">
      <h1 className="text-2xl font-semibold text-slate-900">Onboarding</h1>
      <p className="mt-2 text-sm text-slate-600">
        Tell us a bit about you to personalize learning and support.
      </p>
      <form className="mt-6 grid gap-4" onSubmit={handleSubmit}>
        <label className="flex flex-col gap-2 text-sm text-slate-700">
          Age
          <input
            name="age"
            type="number"
            min={3}
            max={120}
            required
            className="rounded-md border border-slate-200 px-3 py-2"
          />
        </label>
        <label className="flex flex-col gap-2 text-sm text-slate-700">
          Preferred language
          <input
            name="language"
            type="text"
            required
            className="rounded-md border border-slate-200 px-3 py-2"
          />
        </label>
        <label className="flex flex-col gap-2 text-sm text-slate-700">
          Location
          <input
            name="location"
            type="text"
            required
            className="rounded-md border border-slate-200 px-3 py-2"
          />
        </label>
        <label className="flex flex-col gap-2 text-sm text-slate-700">
          Goals
          <textarea
            name="goals"
            rows={3}
            className="rounded-md border border-slate-200 px-3 py-2"
          />
        </label>
        <label className="flex items-center gap-2 text-sm text-slate-700">
          <input name="guardianConsentGranted" type="checkbox" />
          Guardian consent granted (required if under 18)
        </label>
        {error && <p className="text-sm text-rose-600">{error}</p>}
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white"
        >
          {isSubmitting ? "Saving..." : "Finish onboarding"}
        </button>
      </form>
    </div>
  );
}
