"use client";

import Link from "next/link";
import React from "react";
import { localeHref } from "@/lib/i18n";
import { useLocale } from "@/components/Providers";
import { StudioModals } from "@/components/studio/StudioModals";

export function EditorialDocPageView({ kind }: { kind: "about" | "privacy" | "terms" }) {
  const { locale, copy } = useLocale();

  const docs = {
    about: {
      title: `About ${copy.brandName}`,
      showBackHome: false,
      sections: [
        {
          heading: `What ${copy.brandName} does`,
          body: `${copy.brandName} converts typed text, formatted lists, tables, and mathematical equations into printable or photographed handwritten sheets.`,
        },
        {
          heading: "Who it is for",
          body: "Students, educators, researchers, and writers who want legible handwritten layouts without manually transcribing long drafts.",
        },
        {
          heading: "Free access and contact",
          body: "Every handwriting style, paper scene, custom font upload, and export format runs free in your browser. Visit Contact to send feedback or questions.",
        },
      ],
    },
    privacy: {
      title: "Privacy Policy",
      showBackHome: true,
      sections: [
        {
          heading: "1. Scope",
          body: "This policy describes how this local ScriptSheet application stores drafts, handwriting settings, and demo session data.",
        },
        {
          heading: "2. Local Browser Storage",
          body: "Your editor drafts are saved locally in IndexedDB (scriptsheet_storage) and handwriting settings in localStorage (handwritingSettings).",
        },
        {
          heading: "3. Preview Rendering",
          body: "Submitted editor HTML and settings are sent to /api/preview solely to render SVG preview pages during your session.",
        },
        {
          heading: "4. Cookies",
          body: "HttpOnly cookies store anonymous preview identity, CSRF tokens, and optional demo sign-in session tokens.",
        },
      ],
    },
    terms: {
      title: "Terms of Service",
      showBackHome: true,
      sections: [
        {
          heading: "1. Acceptance",
          body: "By using ScriptSheet you agree to use the handwriting generator and exported sheets responsibly.",
        },
        {
          heading: "2. The Service",
          body: "ScriptSheet provides browser-based text formatting, SSE page rendering, and PDF/ZIP/SVG export tools.",
        },
        {
          heading: "3. Custom Fonts",
          body: "Only upload TTF, OTF, WOFF, or WOFF2 font files that you own or have permission to use.",
        },
        {
          heading: "4. Contact",
          body: "Questions about these terms can be sent through the Contact page.",
        },
      ],
    },
  } as const;

  const doc = docs[kind];

  return (
    <div className="container" style={{ padding: "36px 16px 64px", maxWidth: 820 }}>
      {doc.showBackHome && (
        <div style={{ marginBottom: 16 }}>
          <Link href={localeHref(locale, "/")} className="btn btn-compact">
            Back to Home
          </Link>
        </div>
      )}
      <h1 style={{ fontSize: "clamp(2rem, 4vw, 2.6rem)", marginBottom: 24 }}>{doc.title}</h1>
      <div style={{ display: "grid", gap: 20 }}>
        {doc.sections.map((sec) => (
          <section key={sec.heading}>
            <h2>{sec.heading}</h2>
            <p style={{ color: "var(--ink-muted)" }}>{sec.body}</p>
          </section>
        ))}
      </div>
      <StudioModals />
    </div>
  );
}
