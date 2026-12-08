"use client";

import { create } from "zustand";

export interface OperationStatus {
  state: "idle" | "pending" | "success" | "error";
  message?: string;
  timestamp: number;
}

interface StatusState {
  statuses: Record<string, OperationStatus>;
  setStatus: (key: string, state: OperationStatus["state"], message?: string) => void;
  setError: (key: string, message: string) => void;
}

export const useStatusStore = create<StatusState>((set) => ({
  statuses: {},
  setStatus: (key, state, message) =>
    set((s) => ({
      statuses: {
        ...s.statuses,
        [key]: { state, message, timestamp: Date.now() },
      },
    })),
  setError: (key, message) =>
    set((s) => ({
      statuses: {
        ...s.statuses,
        [key]: { state: "error", message, timestamp: Date.now() },
      },
    })),
}));
