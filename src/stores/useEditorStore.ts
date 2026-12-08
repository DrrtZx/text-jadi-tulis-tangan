"use client";

import { create } from "zustand";
import { DEFAULT_HEADER_FOOTER } from "@/lib/catalog";
import type { PageHeaderFooter } from "@/lib/types";

export interface EditorImperativeApi {
  getHtml: () => string;
  getPlainText: () => string;
  setHtml: (html: string) => void;
  insertHtml: (html: string) => void;
  applyCommand: (command: string, value?: string) => void;
  focus: () => void;
}

export interface MathDialogState {
  open: boolean;
  mode: "insert" | "edit";
  latex: string;
}

interface EditorStoreState {
  api: EditorImperativeApi | null;
  html: string;
  plainText: string;
  headerFooter: PageHeaderFooter;
  clearOpen: boolean;
  pasteHelpOpen: boolean;
  importOpen: boolean;
  aiWriterOpen: boolean;
  mathDialog: MathDialogState;
  setApi: (api: EditorImperativeApi | null) => void;
  setContent: (html: string, plainText: string) => void;
  setHeaderFooter: (patch: Partial<PageHeaderFooter>) => void;
  resetHeaderFooter: () => void;
  setClearOpen: (open: boolean) => void;
  setPasteHelpOpen: (open: boolean) => void;
  setImportOpen: (open: boolean) => void;
  setAiWriterOpen: (open: boolean) => void;
  openMathDialog: (latex?: string, mode?: "insert" | "edit") => void;
  closeMathDialog: () => void;
}

export const useEditorStore = create<EditorStoreState>((set) => ({
  api: null,
  html: "",
  plainText: "",
  headerFooter: DEFAULT_HEADER_FOOTER,
  clearOpen: false,
  pasteHelpOpen: false,
  importOpen: false,
  aiWriterOpen: false,
  mathDialog: { open: false, mode: "insert", latex: "" },
  setApi: (api) => set({ api }),
  setContent: (html, plainText) => set({ html, plainText }),
  setHeaderFooter: (patch) =>
    set((s) => ({ headerFooter: { ...s.headerFooter, ...patch } })),
  resetHeaderFooter: () => set({ headerFooter: DEFAULT_HEADER_FOOTER }),
  setClearOpen: (clearOpen) => set({ clearOpen }),
  setPasteHelpOpen: (pasteHelpOpen) => set({ pasteHelpOpen }),
  setImportOpen: (importOpen) => set({ importOpen }),
  setAiWriterOpen: (aiWriterOpen) => set({ aiWriterOpen }),
  openMathDialog: (latex = "", mode = "insert") =>
    set({ mathDialog: { open: true, mode, latex } }),
  closeMathDialog: () =>
    set((s) => ({ mathDialog: { ...s.mathDialog, open: false } })),
}));
