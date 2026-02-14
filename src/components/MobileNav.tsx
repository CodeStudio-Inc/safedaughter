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
];

export function MobileNav() {
  const { t } = useI18n();
  const pathname = usePathname();

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-rose-100/70 bg-white/90 px-4 py-2 backdrop-blur md:hidden">
      <nav className="mx-auto flex w-full max-w-6xl items-center justify-between">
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
              className={`rounded-full px-3 py-2 text-xs font-semibold transition ${
                isActive
                  ? "bg-[var(--sdi-rose)] text-white"
                  : "text-slate-600"
              }`}
            >
              {label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
