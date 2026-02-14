"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LanguageToggle } from "@/components/LanguageToggle";
import { useI18n } from "@/i18n/useI18n";

export function SiteHeader() {
  const { t } = useI18n();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [user, setUser] = useState<{ id: string; role: string } | null>(null);
  const router = useRouter();

  useEffect(() => {
    let isActive = true;

    fetch("/api/auth/session")
      .then((response) => response.json())
      .then((data) => {
        if (isActive) {
          setUser(data.user ?? null);
        }
      })
      .catch(() => {
        if (isActive) {
          setUser(null);
        }
      });

    return () => {
      isActive = false;
    };
  }, []);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    setMobileOpen(false);
    router.push("/");
    router.refresh();
  }

  const publicNav = [
    { href: "/programs", label: t("nav.explore") },
    { href: "/auth/login", label: t("nav.login") },
    { href: "/auth/register", label: t("nav.signup") },
  ];

  const authNav = [
    { href: "/dashboard", label: t("nav.dashboard") },
  ];

  return (
    <header className="border-b border-rose-100/60 bg-white/80 backdrop-blur">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-4">
        <Link href="/" className="flex items-center gap-3 text-base font-semibold text-slate-900">
          <img
            src="https://res.cloudinary.com/dwa3soopc/image/upload/v1771102399/safedaughter/356fe4e2-1_wbxeil.png"
            alt="Safe Daughter Initiative logo"
            className="h-11 w-11 rounded-xl object-cover"
            loading="lazy"
          />
          {t("app.name")}
        </Link>
        <nav className="hidden items-center gap-4 text-sm text-slate-600 md:flex">
          {(user ? authNav : publicNav).map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="font-semibold text-slate-600 hover:text-[var(--sdi-rose-deep)]"
            >
              {item.label}
            </Link>
          ))}
          {user && (
            <button
              type="button"
              onClick={handleLogout}
              className="font-semibold text-slate-600 hover:text-[var(--sdi-rose-deep)]"
            >
              {t("nav.logout")}
            </button>
          )}
        </nav>
        <div className="flex items-center gap-2">
          <LanguageToggle />
          <button
            type="button"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-rose-100/70 text-slate-600 md:hidden"
            aria-label="Open menu"
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
          >
            <span className="text-lg">☰</span>
          </button>
        </div>
      </div>
      {mobileOpen && (
        <div className="border-t border-rose-100/70 bg-white/95 px-6 py-4 md:hidden">
          <nav className="flex flex-col gap-2">
            {(user ? authNav : publicNav).map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-rose-50"
              >
                {item.label}
              </Link>
            ))}
            {user && (
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-xl px-3 py-2 text-left text-sm font-semibold text-slate-700 hover:bg-rose-50"
              >
                {t("nav.logout")}
              </button>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
