"use client";

import React from "react";
import type { Locale } from "@/lib/i18n";
import { LocaleProvider } from "./Providers";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";

export function PageShell({
  locale,
  children,
}: {
  locale: Locale;
  children: React.ReactNode;
}) {
  return (
    <LocaleProvider locale={locale}>
      <SiteHeader />
      <main id="main-content">{children}</main>
      <SiteFooter />
    </LocaleProvider>
  );
}
