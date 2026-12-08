"use client";

import { create } from "zustand";
import {
  DEFAULT_HANDWRITING_SETTINGS,
  PAPER_STYLES,
  getPaperDimensionsMm,
} from "@/lib/catalog";
import type { HandwritingSettings } from "@/lib/types";

const STORAGE_KEY = "handwritingSettings";
let debounceTimer: ReturnType<typeof setTimeout> | null = null;
let pendingPayload: HandwritingSettings | null = null;
let flushListenersBound = false;

function flushPendingSettings() {
  if (debounceTimer !== null) {
    clearTimeout(debounceTimer);
    debounceTimer = null;
  }
  if (pendingPayload && typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(pendingPayload));
    } catch {
      // Ignore storage quota errors in restricted environments.
    }
    pendingPayload = null;
  }
}

function schedulePersist(settings: HandwritingSettings) {
  if (typeof window === "undefined") return;
  if (!flushListenersBound) {
    flushListenersBound = true;
    window.addEventListener("pagehide", flushPendingSettings);
    window.addEventListener("beforeunload", flushPendingSettings);
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden") flushPendingSettings();
    });
  }
  pendingPayload = settings;
  if (debounceTimer !== null) clearTimeout(debounceTimer);
  debounceTimer = setTimeout(flushPendingSettings, 250);
}

function clampMarginPair(
  maxTotal: number,
  first: number,
  second: number,
): [number, number] {
  const limit = Math.max(Math.min(maxTotal - 10, 280), 0);
  const a = Math.round(Math.max(Math.min(first, limit), 0) * 100) / 100;
  const b = Math.round(Math.max(Math.min(second, limit), 0) * 100) / 100;
  if (a + b <= limit) return [a, b];
  return [a, Math.round(Math.max(limit - a, 0) * 100) / 100];
}

function clampSettings(next: HandwritingSettings): HandwritingSettings {
  const { widthMm, heightMm } = getPaperDimensionsMm(
    next.paper.format_id,
    next.paper.orientation,
  );
  const [margin_left, margin_right] = clampMarginPair(
    widthMm,
    next.general.margin_left,
    next.general.margin_right,
  );
  const [margin_top, margin_bottom] = clampMarginPair(
    heightMm,
    next.general.margin_top,
    next.general.margin_bottom,
  );
  return {
    ...next,
    schema_version: 5,
    font: {
      ...next.font,
      size: Math.min(Math.max(Number(next.font.size) || 26, 12), 64),
      line_height: Math.min(Math.max(Number(next.font.line_height) || 1.3, 0.9), 2.5),
      letter_spacing: Math.min(Math.max(Number(next.font.letter_spacing) || 0, -4), 12),
      word_spacing: Math.min(Math.max(Number(next.font.word_spacing) || 0, -8), 24),
      color:
        typeof next.font.color === "string" && /^#[0-9a-fA-F]{6}$/.test(next.font.color.trim())
          ? next.font.color.trim().toUpperCase()
          : "#1C212E",
    },
    general: {
      ...next.general,
      margin_left,
      margin_right,
      margin_top,
      margin_bottom,
    },
  };
}

interface SettingsState {
  settings: HandwritingSettings;
  hydrated: boolean;
  hydrate: () => void;
  updateSettings: (
    updater: (prev: HandwritingSettings) => HandwritingSettings,
  ) => void;
  setPaperStyle: (styleId: string) => void;
  resetSettings: () => void;
}

export const useSettingsStore = create<SettingsState>((set, get) => ({
  settings: DEFAULT_HANDWRITING_SETTINGS,
  hydrated: false,
  hydrate: () => {
    if (get().hydrated || typeof window === "undefined") return;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<HandwritingSettings>;
        const merged = clampSettings({
          ...DEFAULT_HANDWRITING_SETTINGS,
          ...parsed,
          paper: { ...DEFAULT_HANDWRITING_SETTINGS.paper, ...parsed.paper },
          font: { ...DEFAULT_HANDWRITING_SETTINGS.font, ...parsed.font },
          effects: { ...DEFAULT_HANDWRITING_SETTINGS.effects, ...parsed.effects },
          general: { ...DEFAULT_HANDWRITING_SETTINGS.general, ...parsed.general },
        });
        set({ settings: merged, hydrated: true });
        return;
      }
    } catch {
      try {
        window.localStorage.removeItem(STORAGE_KEY);
      } catch {
        // Ignore.
      }
    }
    set({ hydrated: true });
  },
  updateSettings: (updater) => {
    const next = clampSettings(updater(get().settings));
    set({ settings: next });
    schedulePersist(next);
  },
  setPaperStyle: (styleId) => {
    const style = PAPER_STYLES.find((s) => s.id === styleId);
    get().updateSettings((prev) => {
      const marginUpdate =
        style && prev.general.margin_mode === "style"
          ? {
              margin_top: style.defaultMarginsMm.top,
              margin_right: style.defaultMarginsMm.right,
              margin_bottom: style.defaultMarginsMm.bottom,
              margin_left: style.defaultMarginsMm.left,
            }
          : {};
      return {
        ...prev,
        paper: {
          ...prev.paper,
          style_id: styleId,
          template_id: style?.mode === "photo" ? styleId : null,
        },
        general: {
          ...prev.general,
          ...marginUpdate,
        },
      };
    });
  },
  resetSettings: () => {
    const fresh = clampSettings(DEFAULT_HANDWRITING_SETTINGS);
    set({ settings: fresh });
    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
      } catch {
        // Ignore.
      }
    }
  },
}));
