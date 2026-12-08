"use client";

import Link from "next/link";
import React, { useState } from "react";
import { GUIDE_ARTICLES } from "@/lib/guides";
import { localeHref } from "@/lib/i18n";
import { useLocale } from "@/components/Providers";
import { StudioModals } from "@/components/studio/StudioModals";

export function BlogIndexPageView() {
  const { locale, copy } = useLocale();
  const [category, setCategory] = useState<"All" | "Recipes" | "Languages" | "Articles">("All");

  const filtered =
    category === "All"
      ? GUIDE_ARTICLES
      : GUIDE_ARTICLES.filter((g) => g.category === category);

  return (
    <div className="container" style={{ padding: "36px 16px 64px" }}>
      <h1 style={{ fontSize: "clamp(2rem, 4vw, 2.7rem)", marginBottom: 10 }}>
        {copy.nav.guides}
      </h1>
      <p style={{ color: "var(--ink-muted)", marginBottom: 20 }}>
        Practical recipes, paper settings, and script coverage notes for handwritten pages.
      </p>

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 24 }}>
        {(["All", "Recipes", "Languages", "Articles"] as const).map((cat) => (
          <button
            key={cat}
            type="button"
            className={category === cat ? "btn btn-primary btn-compact" : "btn btn-compact"}
            aria-pressed={category === cat}
            onClick={() => setCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="cards-three-grid">
        {filtered.map((guide) => (
          <Link
            key={guide.slug}
            href={localeHref(locale, `/blog/${guide.slug}`)}
            className="editorial-card"
            style={{ textDecoration: "none" }}
          >
            <span style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--accent)" }}>
              {guide.category} · {guide.readingTime}
            </span>
            <h2 style={{ margin: 0, fontSize: "1.2rem" }}>{guide.title}</h2>
            <p style={{ margin: 0, color: "var(--ink-muted)", fontSize: "0.92rem" }}>
              {guide.summary}
            </p>
          </Link>
        ))}
      </div>

      <StudioModals />
    </div>
  );
}
