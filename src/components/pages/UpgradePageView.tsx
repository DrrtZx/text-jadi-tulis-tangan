"use client";

import Link from "next/link";
import React from "react";
import { localeHref } from "@/lib/i18n";
import { useLocale } from "@/components/Providers";
import { StudioModals } from "@/components/studio/StudioModals";

export function UpgradePageView() {
  const { locale, copy } = useLocale();

  const capabilities = [
    {
      title: "Dynamic multi-font human handwriting",
      body: "Blend similar open-license human handwriting fonts character by character with optical height normalization, subtle baseline wave, and inkflow pressure variation.",
    },
    {
      title: "Real photographic papers and notebook scenes",
      body: "Choose flat print papers (Plain, College ruled, Squared 5 mm, Dot grid) or top-down desk photographs of spiral and hardcover notebooks.",
    },
    {
      title: "Unlimited watermark-free exports",
      body: "Download crisp multi-page PDF documents, HD PNG images, standalone SVGs, or full ZIP archives with zero sign-in and zero usage limits.",
    },
    {
      title: "Custom TTF/OTF uploads and saved documents",
      body: "Upload your own TrueType or OpenType handwriting font, insert images and KaTeX formulas, draw freehand marks, and save named documents directly.",
    },
  ];

  return (
    <div className="container" style={{ padding: "36px 16px 64px", maxWidth: 960 }}>
      <div style={{ maxWidth: 720, marginBottom: 28 }}>
        <h1 style={{ fontSize: "clamp(2rem, 4vw, 2.8rem)", marginBottom: 10 }}>
          {copy.pricing.title}
        </h1>
        <p style={{ color: "var(--ink-muted)", margin: "0 0 20px" }}>{copy.pricing.subtitle}</p>
        <Link href={localeHref(locale, "/#handwriting-generator")} className="btn btn-primary">
          {copy.sections.comparePlans}
        </Link>
      </div>

      <div className="split-compare-grid">
        {capabilities.map((cap) => (
          <article key={cap.title} className="editorial-card">
            <h2 style={{ margin: 0, fontSize: "1.25rem" }}>{cap.title}</h2>
            <p style={{ margin: 0, color: "var(--ink-muted)" }}>{cap.body}</p>
          </article>
        ))}
      </div>

      <StudioModals />
    </div>
  );
}
