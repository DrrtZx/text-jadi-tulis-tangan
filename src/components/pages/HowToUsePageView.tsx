"use client";

import Link from "next/link";
import React from "react";
import { localeHref } from "@/lib/i18n";
import { useLocale } from "@/components/Providers";
import { StudioModals } from "@/components/studio/StudioModals";

export function HowToUsePageView() {
  const { locale } = useLocale();

  return (
    <div className="container" style={{ padding: "36px 16px 64px", maxWidth: 920 }}>
      <h1 style={{ fontSize: "clamp(2rem, 4vw, 2.7rem)", marginBottom: 12 }}>
        How to use ScriptSheet
      </h1>
      <p style={{ color: "var(--ink-muted)", marginBottom: 28 }}>
        Step-by-step reference for editing text, formatting math and tables, choosing Print or Photo output, and exporting pages.
      </p>

      <div style={{ display: "grid", gap: 28 }}>
        <section>
          <h2>Your first page</h2>
          <p>
            Open the Studio on the home page, click inside the left pane, and type or paste your notes. To test every formatting feature at once, click <strong>Try an example</strong> to load physics homework with tables and formulas.
          </p>
        </section>

        <section>
          <h2>Writing, formulas, and tables</h2>
          <p>
            Use the editor toolbar for headings, bold, underline, strikethrough, ink color, bulleted or numbered lists, tables, and inline LaTeX formulas via the Maths modal.
          </p>
        </section>

        <section id="print-vs-photo">
          <h2>Print vs. Photo output modes</h2>
          <p>
            Choose <strong>Print</strong> styles (Plain, College ruled, Wide ruled, Squared 5 mm, Dot grid, Exam margin) for clean flat pages ready for printing or PDF export. Choose <strong>Photo</strong> styles (Spiral notebook photo or Hardcover desk photo) for an angled notebook scene.
          </p>
        </section>

        <section id="settings">
          <h2>Editor settings and realism</h2>
          <p>
            Open the right-pane toolbar to adjust font family, font size, line spacing, custom margins in millimeters, paper format, and variation seed. Settings persist automatically in your browser.
          </p>
        </section>

        <section id="faq">
          <h2>Frequently asked questions</h2>
          <p>
            Need help with custom font uploads or downloads? Visit the{" "}
            <Link href={localeHref(locale, "/create-custom-font")}>Custom Font Guide</Link> or{" "}
            <Link href={localeHref(locale, "/contact")}>contact support</Link>.
          </p>
        </section>
      </div>

      <StudioModals />
    </div>
  );
}
