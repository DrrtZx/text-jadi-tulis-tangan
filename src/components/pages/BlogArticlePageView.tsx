"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import React from "react";
import { buildPresetSettings, getGuideBySlug } from "@/lib/guides";
import { localeHref } from "@/lib/i18n";
import { useLocale } from "@/components/Providers";
import { useSettingsStore } from "@/stores/useSettingsStore";
import { StudioModals } from "@/components/studio/StudioModals";

export function BlogArticlePageView({ slug }: { slug: string }) {
  const { locale } = useLocale();
  const router = useRouter();
  const updateSettings = useSettingsStore((s) => s.updateSettings);
  const guide = getGuideBySlug(slug);

  if (!guide) {
    return (
      <div className="container" style={{ padding: "48px 16px" }}>
        <h1>Guide not found</h1>
        <p>The requested guide could not be found.</p>
        <Link href={localeHref(locale, "/blog")} className="btn btn-primary">
          Back to Guides
        </Link>
      </div>
    );
  }

  return (
    <article className="container" style={{ padding: "36px 16px 64px", maxWidth: 820 }}>
      <p style={{ color: "var(--accent)", fontWeight: 700, margin: "0 0 8px" }}>
        {guide.category} · {guide.readingTime}
      </p>
      <h1 style={{ fontSize: "clamp(1.85rem, 3.6vw, 2.5rem)", marginBottom: 12 }}>
        {guide.title}
      </h1>
      <p style={{ color: "var(--ink-muted)", fontSize: "1.05rem", marginBottom: 24 }}>
        {guide.summary}
      </p>

      {guide.studioPreset && (
        <div style={{ marginBottom: 28 }}>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              updateSettings((prev) => buildPresetSettings(prev, guide.studioPreset));
              router.push(localeHref(locale, "/#handwriting-generator"));
            }}
          >
            Load these settings in Studio
          </button>
        </div>
      )}

      <div style={{ display: "grid", gap: 22 }}>
        {guide.sections.map((sec) => (
          <section key={sec.heading}>
            <h2>{sec.heading}</h2>
            <p>{sec.body}</p>
          </section>
        ))}

        {guide.faqs.length > 0 && (
          <section>
            <h2>Questions</h2>
            <div className="faq-list">
              {guide.faqs.map((f) => (
                <div key={f.question} className="faq-item">
                  <h3 style={{ fontSize: "1.1rem", marginBottom: 6 }}>{f.question}</h3>
                  <p style={{ margin: 0, color: "var(--ink-muted)" }}>{f.answer}</p>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>

      <div style={{ marginTop: 32 }}>
        <Link href={localeHref(locale, "/blog")} className="btn">
          All guides
        </Link>
      </div>

      <StudioModals />
    </article>
  );
}
