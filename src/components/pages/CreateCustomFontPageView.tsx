"use client";

import Link from "next/link";
import React from "react";
import { localeHref } from "@/lib/i18n";
import { useLocale } from "@/components/Providers";
import { StudioModals } from "@/components/studio/StudioModals";

export function CreateCustomFontPageView() {
  const { locale } = useLocale();

  return (
    <div className="container" style={{ padding: "36px 16px 64px", maxWidth: 920 }}>
      <h1 style={{ fontSize: "clamp(2rem, 4vw, 2.7rem)", marginBottom: 12 }}>
        Turn your handwriting into a custom font
      </h1>
      <p style={{ color: "var(--ink-muted)", marginBottom: 28 }}>
        Prepare a clean vector font file (TTF, OTF, WOFF, or WOFF2) and load it into ScriptSheet.
      </p>

      <div style={{ display: "grid", gap: 24 }}>
        <section className="editorial-card">
          <h2 style={{ margin: 0 }}>Step 1: Write on a clean template</h2>
          <p style={{ margin: 0, color: "var(--ink-muted)" }}>
            Use dark ink on bright white paper under even lighting so letter contours scan without shadows.
          </p>
        </section>

        <section className="editorial-card">
          <h2 style={{ margin: 0 }}>Step 2: Export TTF, OTF, or WOFF2</h2>
          <p style={{ margin: 0, color: "var(--ink-muted)" }}>
            ScriptSheet accepts font files up to 10 MB in TTF, OTF, WOFF, or WOFF2 format rather than raw photos.
          </p>
        </section>

        <section className="editorial-card">
          <h2 style={{ margin: 0 }}>Step 3: Upload in the Studio</h2>
          <p style={{ margin: 0, color: "var(--ink-muted)" }}>
            Open the Handwriting picker in the Studio and select Upload custom font (free, no account required).
          </p>
          <div>
            <Link href={localeHref(locale, "/#handwriting-generator")} className="btn btn-primary">
              Open Studio font picker
            </Link>
          </div>
        </section>
      </div>

      <StudioModals />
    </div>
  );
}
