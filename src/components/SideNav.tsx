"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useI18n } from "@/i18n/useI18n";
import type { TranslationKey } from "@/i18n/translations";

type NavItem = {
  href: string;
  labelKey?: TranslationKey;
  label?: string;
};

const navItems: NavItem[] = [
  { href: "/", labelKey: "nav.home" },
  { href: "/programs", labelKey: "nav.programs" },
  { href: "/community", labelKey: "nav.community" },
  { href: "/events", label: "Events" },
  { href: "/mentorship", label: "Mentorship" },
  { href: "/support/report", labelKey: "nav.support" },
];

export function SideNav() {
  const { t } = useI18n();
  const pathname = usePathname();

  return (
    <aside className="hidden w-full md:block">
      <div className="sticky top-24 rounded-[26px] border border-rose-100/70 bg-white/80 p-4 shadow-sm">
        <p className="px-3 py-2 text-xs font-semibold uppercase tracking-[0.28em] text-[var(--sdi-rose-deep)]">
          Navigate
        </p>
        <nav className="mt-2 flex flex-col gap-1">
          {navItems.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname === item.href || pathname.startsWith(`${item.href}/`);
            const label = item.labelKey
              ? t(item.labelKey as TranslationKey)
              : item.label ?? "";

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-xl px-3 py-2 text-sm font-semibold transition ${
                  isActive
                    ? "bg-[var(--sdi-rose-soft)] text-[var(--sdi-rose-deep)]"
                    : "text-slate-700 hover:bg-rose-50"
                }`}
              >
                {label}
              </Link>
            );
          })}
        </nav>
      </div>
    </aside>
  );
}
