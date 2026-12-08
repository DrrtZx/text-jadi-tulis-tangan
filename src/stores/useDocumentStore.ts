"use client";

import { create } from "zustand";

interface DocumentMetadataState {
  documentId: string | undefined;
  title: string;
  revision: number | null;
  updatedAt: number | null;
  baselineText: string | null;
  loadSeq: number;
  loading: boolean;
  setDocumentMeta: (
    patch: Partial<Omit<DocumentMetadataState, "setDocumentMeta" | "resetDocumentMeta">>,
  ) => void;
  resetDocumentMeta: () => void;
}

export const useDocumentStore = create<DocumentMetadataState>((set) => ({
  documentId: undefined,
  title: "Untitled Document",
  revision: null,
  updatedAt: null,
  baselineText: null,
  loadSeq: 0,
  loading: false,
  setDocumentMeta: (patch) => set((s) => ({ ...s, ...patch })),
  resetDocumentMeta: () =>
    set((s) => ({
      documentId: undefined,
      title: "Untitled Document",
      revision: null,
      updatedAt: null,
      baselineText: null,
      loadSeq: s.loadSeq + 1,
      loading: false,
    })),
}));
