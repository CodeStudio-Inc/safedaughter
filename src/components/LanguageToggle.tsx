"use client";

import { locales, type Locale } from "@/i18n/translations";
import { useI18n } from "@/i18n/useI18n";

const labels: Record<Locale, string> = {
  en: "English",
  am: "አማርኛ",
  om: "Afaan Oromo",
  ti: "ትግርኛ",
};

export function LanguageToggle() {
  const { locale, setLocale } = useI18n();

  return (
    <label className="flex items-center gap-2 text-sm text-slate-700">
      <span className="sr-only">Language</span>
      <select
        value={locale}
        onChange={(event) => setLocale(event.target.value as Locale)}
        className="rounded-md border border-slate-200 bg-white px-2 py-1 text-sm text-slate-700"
        aria-label="Language"
      >
        {locales.map((value) => (
          <option key={value} value={value}>
            {labels[value]}
          </option>
        ))}
      </select>
    </label>
  );
}
