"use client";

import React, { useCallback, useEffect, useRef } from "react";
import { loadBrowserDraft, saveBrowserDraft } from "@/lib/storage/indexedDb";
import { useAuthSession, useLocale } from "@/components/Providers";
import { useEditorStore } from "@/stores/useEditorStore";
import { useFontCoverageStore } from "@/stores/useFontCoverageStore";
import { usePreviewStore } from "@/stores/usePreviewStore";
import { useSettingsStore } from "@/stores/useSettingsStore";
import { useStudioUiStore } from "@/stores/useStudioUiStore";
import { PreviewPane } from "./PreviewPane";
import { RichTextEditor } from "./RichTextEditor";
import { StudioModals } from "./StudioModals";

export function HandwritingStudio() {
  const { copy } = useLocale();
  const { user } = useAuthSession();

  const settings = useSettingsStore((s) => s.settings);
  const hydrateSettings = useSettingsStore((s) => s.hydrate);
  const hydrated = useSettingsStore((s) => s.hydrated);

  const phoneTab = useStudioUiStore((s) => s.phoneTab);
  const setPhoneTab = useStudioUiStore((s) => s.setPhoneTab);
  const setDocsOpen = useStudioUiStore((s) => s.setDocsOpen);
  const setShortcutsOpen = useStudioUiStore((s) => s.setShortcutsOpen);
  const setDownloadOpen = useStudioUiStore((s) => s.setDownloadOpen);
  const freeMarks = useStudioUiStore((s) => s.freeMarks);
  const setFreeMarks = useStudioUiStore((s) => s.setFreeMarks);
  const toasts = useStudioUiStore((s) => s.toasts);
  const dismissToast = useStudioUiStore((s) => s.dismissToast);

  const html = useEditorStore((s) => s.html);
  const plainText = useEditorStore((s) => s.plainText);
  const headerFooter = useEditorStore((s) => s.headerFooter);
  const setContent = useEditorStore((s) => s.setContent);
  const setHeaderFooter = useEditorStore((s) => s.setHeaderFooter);

  const runPreview = usePreviewStore((s) => s.runPreview);
  const loadCoverageForFont = useFontCoverageStore((s) => s.loadCoverageForFont);
  const checkText = useFontCoverageStore((s) => s.checkText);

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const ownerId = user?.id ?? "anon";

  useEffect(() => {
    hydrateSettings();
    void loadBrowserDraft(ownerId).then((draft) => {
      if (draft?.headerFooter) {
        setHeaderFooter(draft.headerFooter);
      }
      if (draft?.text) {
        setContent(draft.text, draft.text.replace(/<[^>]+>/g, " ").trim());
        useEditorStore.getState().api?.setHtml(draft.text);
        if (draft.freeMarks) setFreeMarks(draft.freeMarks);
      }
    });
  }, [hydrateSettings, ownerId, setContent, setHeaderFooter, setFreeMarks]);

  useEffect(() => {
    void loadCoverageForFont(settings.font.family);
  }, [settings.font.family, loadCoverageForFont]);

  useEffect(() => {
    checkText(
      `${plainText} ${headerFooter.headerLeft} ${headerFooter.headerRight} ${headerFooter.footerLeft} ${headerFooter.footerRight}`,
      settings.font.family,
    );
  }, [plainText, headerFooter, settings.font.family, checkText]);

  const schedulePreview = useCallback(
    (nextHtml: string, nextPlain: string) => {
      try {
        if (nextPlain.length > 0) {
          window.localStorage.setItem("st-has-text", "1");
          document.documentElement.setAttribute("data-st-has-text", "");
        } else {
          window.localStorage.removeItem("st-has-text");
          document.documentElement.removeAttribute("data-st-has-text");
        }
      } catch {
        // Ignore storage errors.
      }

      const currentHf = useEditorStore.getState().headerFooter;
      void saveBrowserDraft(ownerId, nextHtml, freeMarks, null, currentHf);

      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(() => {
        void runPreview(
          nextHtml,
          useSettingsStore.getState().settings,
          useStudioUiStore.getState().freeMarks,
          useEditorStore.getState().headerFooter,
        );
      }, 320);
    },
    [freeMarks, ownerId, runPreview],
  );

  useEffect(() => {
    const hasHf = Boolean(
      headerFooter.headerLeft.trim() ||
        headerFooter.headerRight.trim() ||
        headerFooter.footerLeft.trim() ||
        headerFooter.footerRight.trim(),
    );
    if (!hydrated || (!plainText && !/<img\b/i.test(html) && !hasHf)) return;
    void saveBrowserDraft(ownerId, html, freeMarks, null, headerFooter);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      void runPreview(html, settings, freeMarks, headerFooter);
    }, 320);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [settings, hydrated, html, plainText, freeMarks, headerFooter, ownerId, runPreview]);

  return (
    <section
      id="handwriting-generator"
      aria-label={copy.studio.regionLabel}
      className="studio-shell"
    >
      <div className="studio-topbar">
        <div className="studio-topbar-group">
          <button
            type="button"
            className="btn btn-compact"
            onClick={() => setDocsOpen(true)}
          >
            {copy.studio.documents}
          </button>
          <span style={{ fontSize: "0.86rem", color: "var(--ink-muted)" }}>
            {copy.studio.savedBrowser}
          </span>
        </div>

        <div className="studio-topbar-group">
          <button
            type="button"
            className="btn btn-compact"
            onClick={() => setShortcutsOpen(true)}
          >
            {copy.studio.shortcuts}
          </button>
          <button
            type="button"
            className="btn btn-primary btn-compact"
            onClick={() => setDownloadOpen(true)}
          >
            {copy.studio.downloadPages}
          </button>
        </div>
      </div>

      <div className="studio-phone-tabs" role="tablist" aria-label="Studio workspace panes">
        <button
          type="button"
          role="tab"
          aria-selected={phoneTab === "text"}
          className={phoneTab === "text" ? "btn btn-primary btn-compact" : "btn btn-compact"}
          onClick={() => setPhoneTab("text")}
        >
          {copy.studio.textTab}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={phoneTab === "pages"}
          className={phoneTab === "pages" ? "btn btn-primary btn-compact" : "btn btn-compact"}
          onClick={() => setPhoneTab("pages")}
        >
          {copy.studio.pagesTab}
        </button>
      </div>

      <div className="studio-panes">
        <div
          className={`studio-pane studio-pane-left ${
            phoneTab !== "text" ? "pane-hidden-mobile" : ""
          }`}
        >
          <RichTextEditor onContentChange={schedulePreview} />
        </div>

        <div
          role="region"
          aria-label={copy.studio.yourPages}
          className={`studio-pane ${phoneTab !== "pages" ? "pane-hidden-mobile" : ""}`}
        >
          <PreviewPane />
        </div>
      </div>

      {toasts.length > 0 && (
        <div
          aria-live="polite"
          style={{
            position: "fixed",
            bottom: 16,
            right: 16,
            zIndex: 90,
            display: "grid",
            gap: 8,
            maxWidth: 340,
          }}
        >
          {toasts.map((t) => (
            <div
              key={t.id}
              className={`status-banner ${
                t.tone === "error"
                  ? "status-error"
                  : t.tone === "success"
                    ? "status-success"
                    : ""
              }`}
              style={{
                background:
                  t.tone === "info" ? "var(--surface)" : undefined,
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 8,
              }}
            >
              <span>{t.message}</span>
              <button
                type="button"
                className="btn btn-compact"
                onClick={() => dismissToast(t.id)}
                aria-label="Dismiss notification"
              >
                OK
              </button>
            </div>
          ))}
        </div>
      )}

      <StudioModals />
    </section>
  );
}
