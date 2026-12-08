"use client";

import Link from "next/link";
import React from "react";
import { localeHref } from "@/lib/i18n";
import { useLocale } from "./Providers";

export function SiteFooter() {
  const { locale, copy } = useLocale();

  const links = [
    { href: localeHref(locale, "/blog"), label: copy.nav.guides },
    { href: localeHref(locale, "/how-to-use"), label: copy.nav.howToUse },
    { href: localeHref(locale, "/create-custom-font"), label: copy.nav.createFont },
    { href: localeHref(locale, "/contact"), label: copy.nav.contact },
    { href: localeHref(locale, "/our-users"), label: copy.nav.ourUsers },
    { href: localeHref(locale, "/about"), label: copy.nav.about },
    { href: localeHref(locale, "/privacy"), label: copy.nav.privacy },
    { href: localeHref(locale, "/terms"), label: copy.nav.terms },
  ];

  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div>
          <Link href={localeHref(locale, "/")} className="brand-link">
            <img src="/assets/logo.svg" alt="" width={28} height={28} />
            <span>{copy.brandName}</span>
          </Link>
          <p style={{ color: "var(--ink-muted)", fontSize: "0.9rem", margin: "8px 0 0" }}>
            Free dynamic handwriting studio for converting typed notes, formulas, and tables into natural handwritten sheets.
          </p>
        </div>

        <nav aria-label="Footer">
          <ul className="footer-links">
            {links.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="nav-link"
                  style={{ padding: "6px 8px" }}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div style={{ color: "var(--ink-muted)", fontSize: "0.88rem" }}>
          <p style={{ margin: "0 0 6px" }}>All handwriting styles, paper photos, and exports unlocked free.</p>
          <p style={{ margin: 0 }}>2026 {copy.brandName}.</p>
        </div>
      </div>
    </footer>
  );
}
