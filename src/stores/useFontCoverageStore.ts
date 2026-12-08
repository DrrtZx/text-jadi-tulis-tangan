"use client";

import { create } from "zustand";
import { FONT_CATALOG } from "@/lib/catalog";

export interface CoverageData {
  ranges: Array<number | [number, number]>;
  scripts: string[];
}

interface FontCoverageState {
  cache: Record<string, CoverageData>;
  baseLoaded: boolean;
  missingChars: string[];
  suggestedFonts: number[];
  loading: boolean;
  loadCoverageForFont: (fontId: number | string) => Promise<void>;
  loadBaseCoverage: () => Promise<void>;
  checkText: (text: string, fontId: number | string) => void;
}

function isCodePointSupported(cp: number, ranges: CoverageData["ranges"]): boolean {
  for (const r of ranges) {
    if (typeof r === "number") {
      if (cp === r) return true;
    } else if (cp >= r[0] && cp <= r[1]) {
      return true;
    }
  }
  return false;
}

function collectMissingChars(text: string, ranges: CoverageData["ranges"]): string[] {
  if (!text) return [];
  const missing = new Set<string>();
  const chars =
    typeof Intl !== "undefined" && "Segmenter" in Intl
      ? Array.from(
          new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(text),
          (s) => s.segment,
        )
      : [...text];
  for (const ch of chars) {
    if (/\s/.test(ch)) continue;
    const cp = ch.codePointAt(0);
    if (cp === undefined) continue;
    if (!isCodePointSupported(cp, ranges)) {
      missing.add(ch);
    }
  }
  return [...missing].slice(0, 12);
}

export const useFontCoverageStore = create<FontCoverageState>((set, get) => ({
  cache: {},
  baseLoaded: false,
  missingChars: [],
  suggestedFonts: [],
  loading: false,

  loadCoverageForFont: async (fontId) => {
    const key = String(fontId);
    if (get().cache[key]) return;
    if (typeof fontId === "string" && fontId.startsWith("custom-")) return;
    set({ loading: true });
    try {
      const res = await fetch(`/font-coverage/${encodeURIComponent(key)}.json`);
      if (res.ok) {
        const data = (await res.json()) as CoverageData;
        set((s) => ({
          cache: { ...s.cache, [key]: data },
          loading: false,
        }));
        return;
      }
    } catch {
      // Ignore network errors for optional coverage hints.
    }
    set({ loading: false });
  },

  loadBaseCoverage: async () => {
    if (get().baseLoaded) return;
    try {
      const res = await fetch("/font-coverage-base.json");
      if (res.ok) {
        const data = (await res.json()) as Record<string, CoverageData>;
        set((s) => ({
          cache: { ...data, ...s.cache },
          baseLoaded: true,
        }));
      }
    } catch {
      // Ignore.
    }
  },

  checkText: (text, fontId) => {
    const key = String(fontId);
    const cov = get().cache[key];
    if (!cov) {
      set({ missingChars: [], suggestedFonts: [] });
      return;
    }
    const missingChars = collectMissingChars(text, cov.ranges);
    if (missingChars.length === 0) {
      set({ missingChars: [], suggestedFonts: [] });
      return;
    }
    const cache = get().cache;
    const suggestedFonts = FONT_CATALOG.filter((f) => {
      const candidate = cache[String(f.id)];
      if (!candidate) return false;
      return collectMissingChars(missingChars.join(""), candidate.ranges).length === 0;
    }).map((f) => f.id);
    set({ missingChars, suggestedFonts });
  },
}));
