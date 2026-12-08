"use client";

import Link from "next/link";
import React from "react";
import { localeHref } from "@/lib/i18n";
import { useLocale } from "@/components/Providers";
import { StudioModals } from "@/components/studio/StudioModals";

export function OurUsersPageView() {
  const { locale } = useLocale();

  return (
    <div className="container" style={{ padding: "36px 16px 64px", maxWidth: 960 }}>
      <h1 style={{ fontSize: "clamp(2rem, 4vw, 2.7rem)", marginBottom: 12 }}>
        Handwriting workflows for study and documentation
      </h1>
      <p style={{ color: "var(--ink-muted)", marginBottom: 28 }}>
        How different readers structure typed notes, worksheets, and printed correspondence with ScriptSheet.
      </p>

      <div className="cards-three-grid" style={{ marginBottom: 32 }}>
        <article className="editorial-card">
          <h2 style={{ margin: 0, fontSize: "1.25rem" }}>STEM homework &amp; lab tables</h2>
          <p style={{ margin: 0, color: "var(--ink-muted)" }}>
            Combine inline LaTeX equations, 5 mm squared grids, and data tables in one consistent ink style.
          </p>
        </article>
        <article className="editorial-card">
          <h2 style={{ margin: 0, fontSize: "1.25rem" }}>Revision outlines &amp; flashcards</h2>
          <p style={{ margin: 0, color: "var(--ink-muted)" }}>
            Turn dense lecture notes into spaced college-ruled or A5 dot-grid pages for offline review.
          </p>
        </article>
        <article className="editorial-card">
          <h2 style={{ margin: 0, fontSize: "1.25rem" }}>Personal letters &amp; cards</h2>
          <p style={{ margin: 0, color: "var(--ink-muted)" }}>
            Upload a custom handwriting font file for free or choose Personal Letter Cursive Mix to print correspondence on plain stationery.
          </p>
        </article>
      </div>

      <section className="editorial-card" aria-label="Verified organization list">
        <h2 style={{ margin: 0, fontSize: "1.3rem" }}>[REAL DATA] Verified customer &amp; institution logos</h2>
        <p style={{ margin: 0, color: "var(--ink-muted)" }}>
          No customer logos or usage statistics are bundled in this rebuild. Supply verified partner or institution assets in <code>public/assets/</code> to populate this section.
        </p>
        <div>
          <Link href={localeHref(locale, "/#handwriting-generator")} className="btn btn-primary">
            Open the Studio
          </Link>
        </div>
      </section>

      <StudioModals />
    </div>
  );
}
