"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import React, { useEffect, useRef, useState } from "react";
import {
  LOCALE_LABELS,
  SUPPORTED_LOCALES,
  localeHref,
  type Locale,
} from "@/lib/i18n";
import { useLocale, useTheme } from "./Providers";

function stripLocalePrefix(pathname: string): string {
  for (const loc of SUPPORTED_LOCALES) {
    if (loc === "en") continue;
    if (pathname === `/${loc}`) return "/";
    if (pathname.startsWith(`/${loc}/`)) return pathname.slice(loc.length + 1);
  }
  return pathname || "/";
}

export function SiteHeader() {
  const pathname = usePathname() || "/";
  const router = useRouter();
  const { locale, copy } = useLocale();
  const { theme, toggleTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const basePath = stripLocalePrefix(pathname);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileOpen(false);
        triggerRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  const navItems = [
    { href: localeHref(locale, "/"), label: copy.nav.home, match: "/" },
    { href: localeHref(locale, "/blog"), label: copy.nav.guides, match: "/blog" },
    { href: localeHref(locale, "/how-to-use"), label: copy.nav.howToUse, match: "/how-to-use" },
    { href: localeHref(locale, "/create-custom-font"), label: copy.nav.createFont, match: "/create-custom-font" },
    { href: localeHref(locale, "/contact"), label: copy.nav.contact, match: "/contact" },
    { href: localeHref(locale, "/our-users"), label: copy.nav.ourUsers, match: "/our-users" },
  ];

  const handleLocaleChange = (nextLocale: Locale) => {
    router.push(localeHref(nextLocale, basePath));
  };

  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      <header className="site-header">
        <div className="container header-inner">
          <Link href={localeHref(locale, "/")} className="brand-link" aria-label={`${copy.brandName} Home`}>
            <img
              src="/assets/logo.svg"
              alt=""
              width={32}
              height={32}
            />
            <span>{copy.brandName}</span>
          </Link>

          <nav className="primary-nav" aria-label="Primary">
            {navItems.map((item) => {
              const active =
                item.match === "/"
                  ? basePath === "/"
                  : basePath === item.match || basePath.startsWith(`${item.match}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="nav-link"
                  aria-current={active ? "page" : undefined}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="header-actions">
            <label htmlFor="header-lang-select" className="sr-only">
              Language
            </label>
            <select
              id="header-lang-select"
              className="select-control desktop-only-control"
              aria-label={`Language: ${LOCALE_LABELS[locale].nativeName}`}
              value={locale}
              onChange={(e) => handleLocaleChange(e.target.value as Locale)}
            >
              {SUPPORTED_LOCALES.map((loc) => (
                <option key={loc} value={loc}>
                  {LOCALE_LABELS[loc].code}
                </option>
              ))}
            </select>

            <button
              type="button"
              className="btn btn-compact"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === "light" ? "dark" : "light"} theme`}
              aria-pressed={theme === "dark"}
            >
              {theme === "light" ? "Dark" : "Light"}
            </button>

            <button
              ref={triggerRef}
              type="button"
              className="btn btn-compact mobile-menu-trigger"
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-drawer"
              onClick={() => setMobileOpen(true)}
            >
              {copy.nav.menu}
            </button>
          </div>
        </div>
      </header>

      {mobileOpen && (
        <div
          className="mobile-drawer-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setMobileOpen(false);
              triggerRef.current?.focus();
            }
          }}
        >
          <div
            id="mobile-nav-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            className="mobile-drawer"
          >
            <div className="modal-header">
              <strong>{copy.brandName}</strong>
              <button
                type="button"
                className="btn btn-compact"
                onClick={() => {
                  setMobileOpen(false);
                  triggerRef.current?.focus();
                }}
              >
                Close
              </button>
            </div>
            <nav aria-label="Mobile menu" style={{ display: "grid", gap: 6 }}>
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="nav-link"
                  onClick={() => setMobileOpen(false)}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
            <div className="form-field" style={{ marginTop: 12 }}>
              <label htmlFor="mobile-lang-select" className="form-label">
                Language
              </label>
              <select
                id="mobile-lang-select"
                className="select-control"
                value={locale}
                onChange={(e) => {
                  setMobileOpen(false);
                  handleLocaleChange(e.target.value as Locale);
                }}
              >
                {SUPPORTED_LOCALES.map((loc) => (
                  <option key={loc} value={loc}>
                    {LOCALE_LABELS[loc].nativeName} ({LOCALE_LABELS[loc].code})
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
