"use client";

import Link from "next/link";
import React, { useState } from "react";
import { GUIDE_ARTICLES } from "@/lib/guides";
import { localeHref } from "@/lib/i18n";
import { useLocale } from "@/components/Providers";
import { HandwritingStudio } from "@/components/studio/HandwritingStudio";

export function HomePageView() {
  const { locale, copy } = useLocale();
  const [readMoreOpen, setReadMoreOpen] = useState(false);

  const featuredGuides = GUIDE_ARTICLES.slice(0, 8);

  return (
    <div className="container">
      <section className="hero-section">
        <div className="hero-grid">
          <div>
            <h1 className="hero-title">{copy.hero.title}</h1>
            <p className="hero-subtitle">{copy.hero.subtitle}</p>
            <div className="hero-links">
              <a href="#output-modes" className="btn btn-compact">
                {copy.hero.tutorialLink}
              </a>
              <button
                type="button"
                className="btn btn-compact"
                aria-expanded={readMoreOpen}
                onClick={() => setReadMoreOpen((v) => !v)}
              >
                {copy.hero.readMore}
              </button>
            </div>
            {readMoreOpen && (
              <p style={{ marginTop: 12, color: "var(--ink-muted)", maxWidth: "60ch" }}>
                {copy.hero.readMoreBody}
              </p>
            )}
          </div>

          <aside className="quick-guide-card" aria-label={copy.hero.quickGuideTitle}>
            <h2>{copy.hero.quickGuideTitle}</h2>
            <ol className="quick-guide-list">
              <li>{copy.hero.quickSteps[0]}</li>
              <li>{copy.hero.quickSteps[1]}</li>
              <li>{copy.hero.quickSteps[2]}</li>
            </ol>
          </aside>
        </div>
      </section>

      <HandwritingStudio />

      <section id="output-modes" className="editorial-section" aria-label={copy.sections.printVsPhotoTitle}>
        <div className="section-header-row">
          <h2 className="section-title">{copy.sections.printVsPhotoTitle}</h2>
          <Link href={localeHref(locale, "/how-to-use#print-vs-photo")} className="btn btn-compact">
            {copy.sections.compareOutputModes}
          </Link>
        </div>
        <div className="split-compare-grid">
          <article className="editorial-card">
            <img
              src="/assets/example-print.png"
              alt="Flat A4 page in Print mode with dynamic handwriting"
              width={420}
              height={300}
              style={{ borderRadius: "var(--radius-sm)", border: "1px solid var(--border-subtle)" }}
            />
            <h3 style={{ margin: 0 }}>{copy.sections.printTitle}</h3>
            <p style={{ margin: 0, color: "var(--ink-muted)" }}>{copy.sections.printBody}</p>
          </article>

          <article className="editorial-card">
            <img
              src="/assets/example-photo.png"
              alt="Top-down spiral notebook photograph in Photo mode"
              width={420}
              height={300}
              style={{ borderRadius: "var(--radius-sm)", border: "1px solid var(--border-subtle)" }}
            />
            <h3 style={{ margin: 0 }}>{copy.sections.photoTitle}</h3>
            <p style={{ margin: 0, color: "var(--ink-muted)" }}>{copy.sections.photoBody}</p>
          </article>
        </div>
      </section>

      <section className="editorial-section" aria-label={copy.sections.customizeTitle}>
        <div className="section-header-row">
          <h2 className="section-title">{copy.sections.customizeTitle}</h2>
          <Link href={localeHref(locale, "/how-to-use#settings")} className="btn btn-compact">
            {copy.sections.exploreSettings}
          </Link>
        </div>
        <div className="cards-three-grid">
          <div className="editorial-card">
            <h3 style={{ margin: 0 }}>Handwriting and layout</h3>
            <p style={{ margin: 0, color: "var(--ink-muted)" }}>
              Adjust font size, line height, margins, and orientation across A4, Letter, Legal, A5, and A3 sheets.
            </p>
          </div>
          <div className="editorial-card">
            <h3 style={{ margin: 0 }}>Structured content</h3>
            <p style={{ margin: 0, color: "var(--ink-muted)" }}>
              Format headings, nested lists, data tables, and inline LaTeX equations inside the same pen stroke.
            </p>
          </div>
          <div className="editorial-card">
            <h3 style={{ margin: 0 }}>Finishing details</h3>
            <p style={{ margin: 0, color: "var(--ink-muted)" }}>
              Combine natural line-start jitter, word placement offsets, inkflow variation, and freehand marks.
            </p>
          </div>
        </div>
      </section>

      <section className="editorial-section" aria-label={copy.sections.faqTitle}>
        <div className="section-header-row">
          <h2 className="section-title">{copy.sections.faqTitle}</h2>
        </div>
        <div className="faq-list">
          <details className="faq-item">
            <summary>Is ScriptSheet completely free, with no watermark?</summary>
            <p style={{ color: "var(--ink-muted)", marginBottom: 0 }}>
              Yes. Every handwriting style, dynamic multi-font blend, real paper photo, custom font upload, and PDF/PNG/SVG/ZIP export is completely free without signing in or watermarks.
            </p>
          </details>
          <details className="faq-item">
            <summary>Can I import existing text or Markdown files?</summary>
            <p style={{ color: "var(--ink-muted)", marginBottom: 0 }}>
              Yes. Use Import in the editor to load local .txt, .md, or .html files with headings, lists, and formatting before exporting.
            </p>
          </details>
          <details className="faq-item">
            <summary>Can I use my own handwriting font?</summary>
            <p style={{ color: "var(--ink-muted)", marginBottom: 0 }}>
              Anyone can upload a custom TTF or OTF font file directly in the Handwriting picker with no account needed.{" "}
              <Link href={localeHref(locale, "/create-custom-font")}>Read the custom font guide</Link>.
            </p>
          </details>
          <details className="faq-item">
            <summary>How does dynamic human handwriting work?</summary>
            <p style={{ color: "var(--ink-muted)", marginBottom: 0 }}>
              Realism mode blends multiple similar human handwriting fonts letter by letter with optical x-height matching, anti-repetition on double letters, subtle baseline waves, and inkflow variation.
            </p>
          </details>
        </div>
      </section>

      <section className="editorial-section" aria-label={copy.sections.guidesTitle}>
        <div className="section-header-row">
          <h2 className="section-title">{copy.sections.guidesTitle}</h2>
          <Link href={localeHref(locale, "/blog")} className="btn btn-compact">
            {copy.sections.allGuides}
          </Link>
        </div>
        <div className="guides-list-grid">
          {featuredGuides.map((guide) => (
            <Link
              key={guide.slug}
              href={localeHref(locale, `/blog/${guide.slug}`)}
              className="editorial-card"
              style={{ textDecoration: "none" }}
            >
              <span style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--accent)" }}>
                {guide.category}
              </span>
              <strong style={{ fontSize: "1rem" }}>{guide.title}</strong>
              <span style={{ fontSize: "0.88rem", color: "var(--ink-muted)" }}>
                {guide.readingTime}
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="editorial-section" aria-label={copy.sections.helpTitle}>
        <div className="section-header-row">
          <h2 className="section-title">{copy.sections.helpTitle}</h2>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <Link href={localeHref(locale, "/how-to-use")} className="btn">
              {copy.sections.readEditorGuide}
            </Link>
            <Link href={localeHref(locale, "/#handwriting-generator")} className="btn btn-primary">
              {copy.sections.comparePlans}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
