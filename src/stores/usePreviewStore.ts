"use client";

import { create } from "zustand";
import { savePreviewCache } from "@/lib/storage/indexedDb";
import type {
  FreeMarkStroke,
  HandwritingSettings,
  PageHeaderFooter,
  RenderedPageItem,
} from "@/lib/types";

export type PreviewStatus = "empty" | "loading" | "streaming" | "ready" | "error";

const MAX_BLOB_CACHE_BYTES = 40 * 1024 * 1024;

interface CachedBlobEntry {
  objectUrl: string;
  bytes: number;
}

const blobCache = new Map<string, CachedBlobEntry>();
let blobCacheBytes = 0;

function evictBlobsIfNeeded(incomingBytes: number) {
  while (blobCacheBytes + incomingBytes > MAX_BLOB_CACHE_BYTES && blobCache.size > 0) {
    const oldestKey = blobCache.keys().next().value;
    if (!oldestKey) break;
    const entry = blobCache.get(oldestKey);
    if (entry) {
      URL.revokeObjectURL(entry.objectUrl);
      blobCacheBytes -= entry.bytes;
    }
    blobCache.delete(oldestKey);
  }
}

interface PreviewEngineState {
  mode: "live";
  status: PreviewStatus;
  pages: RenderedPageItem[];
  blobUrls: Record<string, string>;
  expectedTotal: number;
  lastDurationMs: number | null;
  lastUpdatedAt: number | null;
  error: string | null;
  runId: string | null;
  abortController: AbortController | null;
  clearPreview: () => void;
  runPreview: (
    html: string,
    settings: HandwritingSettings,
    freeMarks?: FreeMarkStroke[],
    headerFooter?: PageHeaderFooter,
  ) => Promise<void>;
}

async function fetchPageBlob(url: string): Promise<string> {
  const existing = blobCache.get(url);
  if (existing) return existing.objectUrl;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed to fetch preview image (${res.status})`);
  const blob = await res.blob();
  evictBlobsIfNeeded(blob.size);
  const objectUrl = URL.createObjectURL(blob);
  blobCache.set(url, { objectUrl, bytes: blob.size });
  blobCacheBytes += blob.size;
  return objectUrl;
}

function hashInput(
  text: string,
  settings: HandwritingSettings,
  headerFooter?: PageHeaderFooter,
): string {
  const raw = `${text}::${JSON.stringify(settings)}::${JSON.stringify(headerFooter ?? {})}`;
  let hash = 2166136261;
  for (let i = 0; i < raw.length; i++) {
    hash ^= raw.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(16);
}

export const usePreviewStore = create<PreviewEngineState>((set, get) => ({
  mode: "live",
  status: "empty",
  pages: [],
  blobUrls: {},
  expectedTotal: 0,
  lastDurationMs: null,
  lastUpdatedAt: null,
  error: null,
  runId: null,
  abortController: null,

  clearPreview: () => {
    const prev = get().abortController;
    if (prev) prev.abort();
    set({
      status: "empty",
      pages: [],
      expectedTotal: 0,
      error: null,
      runId: null,
      abortController: null,
    });
  },

  runPreview: async (html, settings, freeMarks = [], headerFooter) => {
    const stripped = html.replace(/<[^>]+>/g, "").trim();
    const hasImg = /<img\b/i.test(html);
    const hasHeaderFooter = Boolean(
      headerFooter &&
        (headerFooter.headerLeft.trim() ||
          headerFooter.headerRight.trim() ||
          headerFooter.footerLeft.trim() ||
          headerFooter.footerRight.trim()),
    );
    if (!stripped && !hasImg && !hasHeaderFooter) {
      get().clearPreview();
      return;
    }

    const prev = get().abortController;
    if (prev) prev.abort();
    const controller = new AbortController();
    const started = performance.now();

    set({
      status: "loading",
      error: null,
      abortController: controller,
      expectedTotal: 0,
    });

    try {
      const form = new FormData();
      form.append("text", html);
      form.append("settings", JSON.stringify(settings));
      if (freeMarks.length > 0) {
        form.append("freeMarks", JSON.stringify(freeMarks));
      }
      if (hasHeaderFooter && headerFooter) {
        form.append("headerFooter", JSON.stringify(headerFooter));
      }

      const response = await fetch("/api/preview", {
        method: "POST",
        body: form,
        signal: controller.signal,
        headers: { Accept: "text/event-stream" },
      });

      if (!response.ok || !response.body) {
        const msg = await response.text().catch(() => "Preview request failed");
        throw new Error(msg || `HTTP ${response.status}`);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let currentEvent = "message";
      const collectedPages: RenderedPageItem[] = [];
      const blobMap: Record<string, string> = { ...get().blobUrls };

      set({ status: "streaming" });

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const chunks = buffer.split(/\r?\n\r?\n/);
        buffer = chunks.pop() ?? "";

        for (const chunk of chunks) {
          let evName = currentEvent;
          const dataLines: string[] = [];
          for (const line of chunk.split(/\r?\n/)) {
            if (line.startsWith("event:")) {
              evName = line.slice(6).trim();
            } else if (line.startsWith("data:")) {
              dataLines.push(line.slice(5).trim());
            }
          }
          if (dataLines.length === 0) continue;
          const payload = JSON.parse(dataLines.join("\n"));

          if (evName === "progress" && typeof payload.current === "number") {
            set({ expectedTotal: payload.current });
          } else if (evName === "page") {
            const item = payload as RenderedPageItem;
            collectedPages.push(item);
            try {
              const objUrl = await fetchPageBlob(item.image_url);
              blobMap[item.image_url] = objUrl;
            } catch {
              // Fall back to direct URL if blob prefetch fails.
            }
            set({
              pages: [...collectedPages],
              blobUrls: { ...blobMap },
              runId: item.run_id,
            });
          } else if (evName === "complete") {
            const elapsed = Math.round(performance.now() - started);
            set({
              status: "ready",
              pages: [...collectedPages],
              expectedTotal: payload.total_pages ?? collectedPages.length,
              lastDurationMs: elapsed,
              lastUpdatedAt: Date.now(),
              runId: payload.run_id ?? get().runId,
              abortController: null,
            });
            void savePreviewCache(hashInput(html, settings, headerFooter), collectedPages);
          } else if (evName === "error") {
            throw new Error(payload.message ?? "Preview stream error");
          }
        }
      }

      if (get().status === "streaming") {
        set({
          status: collectedPages.length > 0 ? "ready" : "empty",
          abortController: null,
        });
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") return;
      set({
        status: "error",
        error: err instanceof Error ? err.message : "Failed to render preview",
        abortController: null,
      });
    }
  },
}));
