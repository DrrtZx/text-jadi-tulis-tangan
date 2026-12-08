"use client";

import { create } from "zustand";
import type { FreeMarkStroke, GatedFeature, PlanTier } from "@/lib/types";

export type LookSection = "font" | "size" | "paper" | "realism" | "margins" | "page_size" | null;

export interface ToastItem {
  id: string;
  message: string;
  tone: "info" | "success" | "error";
}

export interface UpgradeModalState {
  focus: "starter" | "pro" | "premium";
  reason: string;
  feature?: GatedFeature;
  requiredTier?: PlanTier;
}

interface StudioUiState {
  docsOpen: boolean;
  lookSection: LookSection;
  downloadOpen: boolean;
  upgradeModal: UpgradeModalState | null;
  signInOpen: boolean;
  shortcutsOpen: boolean;
  drawMode: boolean;
  drawColor: string;
  drawWidth: number;
  freeMarks: FreeMarkStroke[];
  currentPage: number;
  phoneTab: "text" | "pages";
  exampleIndex: number;
  editorFocused: boolean;
  toasts: ToastItem[];
  setDocsOpen: (open: boolean) => void;
  setLookSection: (section: LookSection) => void;
  setDownloadOpen: (open: boolean) => void;
  openUpgradeModal: (payload: UpgradeModalState) => void;
  closeUpgradeModal: () => void;
  setSignInOpen: (open: boolean) => void;
  setShortcutsOpen: (open: boolean) => void;
  setDrawMode: (on: boolean) => void;
  setDrawColor: (color: string) => void;
  addFreeMark: (stroke: FreeMarkStroke) => void;
  setFreeMarks: (marks: FreeMarkStroke[]) => void;
  clearFreeMarks: () => void;
  setCurrentPage: (page: number) => void;
  setPhoneTab: (tab: "text" | "pages") => void;
  advanceExampleIndex: (total: number) => number;
  setEditorFocused: (focused: boolean) => void;
  pushToast: (message: string, tone?: ToastItem["tone"]) => void;
  dismissToast: (id: string) => void;
}

export const useStudioUiStore = create<StudioUiState>((set, get) => ({
  docsOpen: false,
  lookSection: null,
  downloadOpen: false,
  upgradeModal: null,
  signInOpen: false,
  shortcutsOpen: false,
  drawMode: false,
  drawColor: "#1E40AF",
  drawWidth: 2.5,
  freeMarks: [],
  currentPage: 1,
  phoneTab: "text",
  exampleIndex: 0,
  editorFocused: false,
  toasts: [],
  setDocsOpen: (docsOpen) => set({ docsOpen }),
  setLookSection: (lookSection) =>
    set((s) => ({ lookSection: s.lookSection === lookSection ? null : lookSection })),
  setDownloadOpen: (downloadOpen) => set({ downloadOpen }),
  openUpgradeModal: (upgradeModal) => set({ upgradeModal }),
  closeUpgradeModal: () => set({ upgradeModal: null }),
  setSignInOpen: (signInOpen) => set({ signInOpen }),
  setShortcutsOpen: (shortcutsOpen) => set({ shortcutsOpen }),
  setDrawMode: (drawMode) => set({ drawMode }),
  setDrawColor: (drawColor) => set({ drawColor }),
  addFreeMark: (stroke) =>
    set((s) => ({ freeMarks: [...s.freeMarks, stroke] })),
  setFreeMarks: (freeMarks) => set({ freeMarks }),
  clearFreeMarks: () => set({ freeMarks: [] }),
  setCurrentPage: (currentPage) => set({ currentPage }),
  setPhoneTab: (phoneTab) => set({ phoneTab }),
  advanceExampleIndex: (total) => {
    const current = get().exampleIndex;
    const next = (current + 1) % Math.max(total, 1);
    set({ exampleIndex: next });
    return current;
  },
  setEditorFocused: (editorFocused) => set({ editorFocused }),
  pushToast: (message, tone = "info") => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    set((s) => ({ toasts: [...s.toasts, { id, message, tone }] }));
    if (typeof window !== "undefined") {
      window.setTimeout(() => get().dismissToast(id), 4000);
    }
  },
  dismissToast: (id) =>
    set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}));
