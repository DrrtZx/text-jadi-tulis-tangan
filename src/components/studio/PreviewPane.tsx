"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  FONT_CATALOG,
  PAPER_FORMATS,
  PAPER_STYLES,
  SHOWCASE_GALLERY,
} from "@/lib/catalog";
import { useLocale } from "@/components/Providers";
import { useFontCoverageStore } from "@/stores/useFontCoverageStore";
import { usePreviewStore } from "@/stores/usePreviewStore";
import { useSettingsStore } from "@/stores/useSettingsStore";
import { useStudioUiStore } from "@/stores/useStudioUiStore";

interface UploadedFontSummary {
  id: string;
  name: string;
  format: string;
}

export function PreviewPane() {
  const { copy } = useLocale();

  const settings = useSettingsStore((s) => s.settings);
  const updateSettings = useSettingsStore((s) => s.updateSettings);
  const setPaperStyle = useSettingsStore((s) => s.setPaperStyle);
  const resetSettings = useSettingsStore((s) => s.resetSettings);

  const lookSection = useStudioUiStore((s) => s.lookSection);
  const setLookSection = useStudioUiStore((s) => s.setLookSection);
  const currentPage = useStudioUiStore((s) => s.currentPage);
  const setCurrentPage = useStudioUiStore((s) => s.setCurrentPage);
  const drawMode = useStudioUiStore((s) => s.drawMode);
  const setDrawMode = useStudioUiStore((s) => s.setDrawMode);
  const drawColor = useStudioUiStore((s) => s.drawColor);
  const setDrawColor = useStudioUiStore((s) => s.setDrawColor);
  const freeMarks = useStudioUiStore((s) => s.freeMarks);
  const addFreeMark = useStudioUiStore((s) => s.addFreeMark);
  const clearFreeMarks = useStudioUiStore((s) => s.clearFreeMarks);
  const pushToast = useStudioUiStore((s) => s.pushToast);

  const status = usePreviewStore((s) => s.status);
  const pages = usePreviewStore((s) => s.pages);
  const blobUrls = usePreviewStore((s) => s.blobUrls);
  const error = usePreviewStore((s) => s.error);

  const loadBaseCoverage = useFontCoverageStore((s) => s.loadBaseCoverage);

  const [galleryIdx, setGalleryIdx] = useState(0);
  const [uploadMsg, setUploadMsg] = useState<string | null>(null);
  const [customFonts, setCustomFonts] = useState<UploadedFontSummary[]>([]);
  const [activeStroke, setActiveStroke] = useState<Array<{ x: number; y: number }> | null>(null);
  const overlayRef = useRef<SVGSVGElement>(null);

  const activeFont = FONT_CATALOG.find((f) => String(f.id) === String(settings.font.family));
  const activeCustomFont = customFonts.find((f) => f.id === String(settings.font.family));
  const activePaper = PAPER_STYLES.find((p) => p.id === settings.paper.style_id);
  const safePageIndex = Math.min(Math.max(currentPage - 1, 0), Math.max(pages.length - 1, 0));
  const activePage = pages[safePageIndex];

  const fetchCustomFonts = async () => {
    try {
      const res = await fetch("/api/fonts");
      if (!res.ok) return;
      const data = (await res.json()) as { customFonts?: UploadedFontSummary[] };
      if (Array.isArray(data.customFonts)) {
        setCustomFonts(data.customFonts);
      }
    } catch {
      // Ignore network errors cleanly.
    }
  };

  useEffect(() => {
    if (lookSection === "font") {
      void loadBaseCoverage();
      void fetchCustomFonts();
    }
  }, [lookSection, loadBaseCoverage]);

  const handleOpenFontPicker = () => {
    void loadBaseCoverage();
    void fetchCustomFonts();
    setLookSection("font");
  };

  const handleFontUpload = async (file: File | undefined) => {
    if (!file) return;
    setUploadMsg(null);
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/fonts/upload", { method: "POST", body: fd });
    const data = (await res.json()) as { font?: UploadedFontSummary; error?: string };
    if (!res.ok || !data.font) {
      setUploadMsg(data.error ?? "Upload failed");
      return;
    }
    setUploadMsg(`Uploaded ${data.font.name}`);
    setCustomFonts((prev) => [...prev, data.font!]);
    updateSettings((prev) => ({
      ...prev,
      font: { ...prev.font, family: data.font!.id },
    }));
    pushToast(`Custom font "${data.font.name}" active.`, "success");
  };

  const getRelativeCoords = (e: React.PointerEvent<SVGSVGElement>) => {
    const svg = overlayRef.current;
    if (!svg) return { x: 0, y: 0 };
    const rect = svg.getBoundingClientRect();
    return {
      x: Math.round(((e.clientX - rect.left) / rect.width) * 1000) / 10,
      y: Math.round(((e.clientY - rect.top) / rect.height) * 1000) / 10,
    };
  };

  const pageStrokes = freeMarks.filter((m) => m.page === safePageIndex + 1);

  return (
    <>
      <div className="toolbar-row" role="toolbar" aria-label="Handwriting style">
        <button
          type="button"
          className="tool-btn"
          aria-expanded={lookSection === "font"}
          onClick={handleOpenFontPicker}
        >
          Handwriting:{" "}
          {activeFont
            ? `Font ${activeFont.id}`
            : activeCustomFont
              ? activeCustomFont.name
              : String(settings.font.family)}
        </button>

        <button
          type="button"
          className="tool-btn"
          aria-expanded={lookSection === "size"}
          onClick={() => setLookSection("size")}
        >
          Size {settings.font.size}
        </button>

        <button
          type="button"
          className="tool-btn"
          aria-expanded={lookSection === "paper"}
          onClick={() => setLookSection("paper")}
        >
          Paper: {activePaper?.label ?? settings.paper.style_id}
        </button>

        <button
          type="button"
          className="tool-btn"
          aria-expanded={lookSection === "realism"}
          onClick={() => setLookSection("realism")}
        >
          Realism
        </button>

        <button
          type="button"
          className="tool-btn"
          aria-expanded={lookSection === "margins"}
          onClick={() => setLookSection("margins")}
        >
          Margins
        </button>

        <button
          type="button"
          className="tool-btn"
          aria-expanded={lookSection === "page_size"}
          onClick={() => setLookSection("page_size")}
        >
          Page size: {settings.paper.format_id.toUpperCase()}, {settings.paper.orientation}
        </button>

        <button
          type="button"
          className="tool-btn"
          onClick={() => {
            resetSettings();
            pushToast("Reset all handwriting and paper settings.", "info");
          }}
        >
          {copy.studio.resetSettings}
        </button>
      </div>

      {lookSection === "font" && (
        <div className="look-popover" role="region" aria-label="Font selection">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <strong>Select handwriting style</strong>
            <button type="button" className="btn btn-compact" onClick={() => setLookSection(null)}>
              Done
            </button>
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(210px, 1fr))",
              gap: 8,
            }}
          >
            {FONT_CATALOG.map((f) => {
              const selected = String(settings.font.family) === String(f.id);
              return (
                <button
                  key={f.id}
                  type="button"
                  className={selected ? "btn btn-primary btn-compact" : "btn btn-compact"}
                  onClick={() =>
                    updateSettings((prev) => ({
                      ...prev,
                      font: { ...prev.font, family: f.id },
                    }))
                  }
                  style={{ justifyContent: "flex-start", textAlign: "left" }}
                  title={f.sampleNote}
                >
                  <span>{f.label}</span>
                </button>
              );
            })}
            {customFonts.map((cf) => {
              const selected = String(settings.font.family) === cf.id;
              return (
                <button
                  key={cf.id}
                  type="button"
                  className={selected ? "btn btn-primary btn-compact" : "btn btn-compact"}
                  onClick={() =>
                    updateSettings((prev) => ({
                      ...prev,
                      font: { ...prev.font, family: cf.id },
                    }))
                  }
                  style={{ justifyContent: "space-between", textAlign: "left" }}
                >
                  <span>{cf.name}</span>
                  <span style={{ fontSize: "0.75rem", opacity: 0.85 }}>Custom</span>
                </button>
              );
            })}
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 10 }}>
            <label htmlFor="custom-font-upload" className="btn btn-compact">
              Upload custom font (TTF/OTF/WOFF)
            </label>
            <input
              id="custom-font-upload"
              type="file"
              accept=".ttf,.otf,.woff"
              className="sr-only"
              onChange={(e) => void handleFontUpload(e.target.files?.[0])}
            />
            {uploadMsg && <span style={{ fontSize: "0.85rem" }}>{uploadMsg}</span>}
          </div>
        </div>
      )}

      {lookSection === "size" && (
        <div className="look-popover" role="region" aria-label="Font sizing">
          <label className="form-label" htmlFor="font-size-range">
            <span>Font size</span>
            <span>{settings.font.size} px</span>
          </label>
          <input
            id="font-size-range"
            type="range"
            min={14}
            max={48}
            value={settings.font.size}
            onChange={(e) =>
              updateSettings((prev) => ({
                ...prev,
                font: { ...prev.font, size: Number(e.target.value) },
              }))
            }
          />
          <label className="form-label" htmlFor="line-height-range">
            <span>Line spacing</span>
            <span>{settings.font.line_height.toFixed(2)}</span>
          </label>
          <input
            id="line-height-range"
            type="range"
            min={1.0}
            max={2.2}
            step={0.05}
            value={settings.font.line_height}
            onChange={(e) =>
              updateSettings((prev) => ({
                ...prev,
                font: { ...prev.font, line_height: Number(e.target.value) },
              }))
            }
          />
          <label className="form-label" htmlFor="letter-spacing-range">
            <span>Letter spacing</span>
            <span>{settings.font.letter_spacing}</span>
          </label>
          <input
            id="letter-spacing-range"
            type="range"
            min={-3}
            max={8}
            step={0.5}
            value={settings.font.letter_spacing}
            onChange={(e) =>
              updateSettings((prev) => ({
                ...prev,
                font: { ...prev.font, letter_spacing: Number(e.target.value) },
              }))
            }
          />
          <label className="form-label" htmlFor="word-spacing-range">
            <span>Word spacing</span>
            <span>{settings.font.word_spacing}</span>
          </label>
          <input
            id="word-spacing-range"
            type="range"
            min={-6}
            max={16}
            step={1}
            value={settings.font.word_spacing}
            onChange={(e) =>
              updateSettings((prev) => ({
                ...prev,
                font: { ...prev.font, word_spacing: Number(e.target.value) },
              }))
            }
          />
        </div>
      )}

      {lookSection === "paper" && (
        <div className="look-popover" role="region" aria-label="Paper style">
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(185px, 1fr))",
              gap: 8,
            }}
          >
            {PAPER_STYLES.map((p) => {
              const selected = settings.paper.style_id === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  className={selected ? "btn btn-primary btn-compact" : "btn btn-compact"}
                  onClick={() => setPaperStyle(p.id)}
                  style={{ justifyContent: "flex-start", textAlign: "left" }}
                >
                  {p.canvasAsset && (
                    <img
                      src={p.canvasAsset}
                      alt=""
                      width={20}
                      height={26}
                      style={{
                        width: 20,
                        height: 26,
                        objectFit: "cover",
                        borderRadius: 3,
                        border: "1px solid var(--border-subtle)",
                        flexShrink: 0,
                      }}
                    />
                  )}
                  <span>
                    {p.label} ({p.mode === "photo" ? "Photo" : "Print"})
                  </span>
                </button>
              );
            })}
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 16 }}>
            <label style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <input
                type="checkbox"
                checked={settings.general.transparent}
                onChange={(e) =>
                  updateSettings((prev) => ({
                    ...prev,
                    general: { ...prev.general, transparent: e.target.checked },
                  }))
                }
              />
              <span>Transparent background</span>
            </label>
            <label style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <input
                type="checkbox"
                checked={settings.paper.mirror_paper_background}
                onChange={(e) =>
                  updateSettings((prev) => ({
                    ...prev,
                    paper: { ...prev.paper, mirror_paper_background: e.target.checked },
                  }))
                }
              />
              <span>Mirror even pages</span>
            </label>
          </div>
        </div>
      )}

      {lookSection === "realism" && (
        <div className="look-popover" role="region" aria-label="Realism controls">
          <label style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <input
              type="checkbox"
              checked={settings.effects.enable_handwriting_variation}
              onChange={(e) =>
                updateSettings((prev) => ({
                  ...prev,
                  effects: { ...prev.effects, enable_handwriting_variation: e.target.checked },
                }))
              }
            />
            <span>Dynamic multi-font blend (per letter)</span>
          </label>
          {settings.effects.enable_handwriting_variation && (
            <div>
              <label className="form-label" htmlFor="blend-intensity-range">
                <span>Blend intensity</span>
                <span>{Math.round((settings.effects.handwriting_variation_amount ?? 0.7) * 100)}%</span>
              </label>
              <input
                id="blend-intensity-range"
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={settings.effects.handwriting_variation_amount ?? 0.7}
                onChange={(e) =>
                  updateSettings((prev) => ({
                    ...prev,
                    effects: {
                      ...prev.effects,
                      handwriting_variation_amount: Number(e.target.value),
                    },
                  }))
                }
              />
            </div>
          )}
          <label style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <input
              type="checkbox"
              checked={settings.effects.enable_alternate_forms}
              onChange={(e) =>
                updateSettings((prev) => ({
                  ...prev,
                  effects: { ...prev.effects, enable_alternate_forms: e.target.checked },
                }))
              }
            />
            <span>Per-letter shape variation</span>
          </label>
          <label style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <input
              type="checkbox"
              checked={settings.general.enable_letter_rotation}
              onChange={(e) =>
                updateSettings((prev) => ({
                  ...prev,
                  general: { ...prev.general, enable_letter_rotation: e.target.checked },
                }))
              }
            />
            <span>Letter rotation jitter</span>
          </label>
          <label style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <input
              type="checkbox"
              checked={settings.effects.enable_natural_line_starts}
              onChange={(e) =>
                updateSettings((prev) => ({
                  ...prev,
                  effects: { ...prev.effects, enable_natural_line_starts: e.target.checked },
                }))
              }
            />
            <span>Natural line starts</span>
          </label>
          <label style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <input
              type="checkbox"
              checked={settings.effects.enable_word_placement}
              onChange={(e) =>
                updateSettings((prev) => ({
                  ...prev,
                  effects: { ...prev.effects, enable_word_placement: e.target.checked },
                }))
              }
            />
            <span>Baseline wave &amp; word placement</span>
          </label>
          <label style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <input
              type="checkbox"
              checked={settings.effects.enable_inkflow}
              onChange={(e) =>
                updateSettings((prev) => ({
                  ...prev,
                  effects: { ...prev.effects, enable_inkflow: e.target.checked },
                }))
              }
            />
            <span>Ink pressure &amp; flow variation</span>
          </label>
          <label className="form-label" htmlFor="seed-input">
            <span>Variation seed</span>
            <button
              type="button"
              className="btn btn-compact"
              onClick={() =>
                updateSettings((prev) => ({
                  ...prev,
                  general: { ...prev.general, variation_seed: Math.floor(Math.random() * 900000) + 100000 },
                }))
              }
            >
              Randomize seed
            </button>
          </label>
          <input
            id="seed-input"
            type="number"
            className="input-control"
            value={settings.general.variation_seed}
            onChange={(e) =>
              updateSettings((prev) => ({
                ...prev,
                general: { ...prev.general, variation_seed: Number(e.target.value) || 1 },
              }))
            }
          />
        </div>
      )}

      {lookSection === "margins" && (
        <div className="look-popover" role="region" aria-label="Margin settings">
          <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 10 }}>
            {(["margin_top", "margin_right", "margin_bottom", "margin_left"] as const).map((key) => (
              <div key={key} className="form-field" style={{ marginBottom: 0 }}>
                <label htmlFor={key} className="form-label">
                  {key.replace("margin_", "Margin ")} (mm)
                </label>
                <input
                  id={key}
                  type="number"
                  min={0}
                  max={80}
                  className="input-control"
                  value={settings.general[key]}
                  onChange={(e) =>
                    updateSettings((prev) => ({
                      ...prev,
                      general: {
                        ...prev.general,
                        margin_mode: "custom",
                        [key]: Number(e.target.value) || 0,
                      },
                    }))
                  }
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {lookSection === "page_size" && (
        <div className="look-popover" role="region" aria-label="Page format and orientation">
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {PAPER_FORMATS.map((fmt) => (
              <button
                key={fmt.id}
                type="button"
                className={
                  settings.paper.format_id === fmt.id ? "btn btn-primary btn-compact" : "btn btn-compact"
                }
                onClick={() =>
                  updateSettings((prev) => ({
                    ...prev,
                    paper: { ...prev.paper, format_id: fmt.id },
                  }))
                }
              >
                {fmt.label}
              </button>
            ))}
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            {(["portrait", "landscape"] as const).map((ori) => (
              <button
                key={ori}
                type="button"
                className={
                  settings.paper.orientation === ori ? "btn btn-primary btn-compact" : "btn btn-compact"
                }
                onClick={() =>
                  updateSettings((prev) => ({
                    ...prev,
                    paper: { ...prev.paper, orientation: ori },
                  }))
                }
              >
                {ori}
              </button>
            ))}
          </div>
        </div>
      )}

      {drawMode && (
        <div className="toolbar-row" style={{ background: "var(--accent-soft)" }}>
          <strong>Marks draw mode</strong>
          <label htmlFor="draw-color" className="sr-only">
            Stroke color
          </label>
          <input
            id="draw-color"
            type="color"
            value={drawColor}
            onChange={(e) => setDrawColor(e.target.value)}
            style={{ width: 32, height: 32 }}
          />
          <button type="button" className="btn btn-compact" onClick={clearFreeMarks}>
            {copy.studio.clearMarks}
          </button>
          <button type="button" className="btn btn-primary btn-compact" onClick={() => setDrawMode(false)}>
            {copy.studio.exitMarks}
          </button>
        </div>
      )}

      <div className="preview-canvas-area">
        {status === "loading" || status === "streaming" ? (
          <div role="status" className="status-banner" style={{ background: "var(--surface)" }}>
            {copy.studio.renderingPages}
          </div>
        ) : null}

        {status === "error" && (
          <div role="alert" className="status-banner status-error">
            {error || copy.studio.previewError}
          </div>
        )}

        {activePage ? (
          <div className="preview-sheet-frame">
            <img
              src={blobUrls[activePage.image_url] ?? activePage.image_url}
              alt={`Generated handwritten page ${activePage.page_number}`}
              width={520}
              height={735}
              style={{ display: "block", width: "100%", height: "auto" }}
            />
            {drawMode && (
              <svg
                ref={overlayRef}
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                className="draw-overlay-svg"
                style={{ pointerEvents: "auto" }}
                onPointerDown={(e) => {
                  e.currentTarget.setPointerCapture(e.pointerId);
                  setActiveStroke([getRelativeCoords(e)]);
                }}
                onPointerMove={(e) => {
                  if (!activeStroke) return;
                  setActiveStroke((prev) => (prev ? [...prev, getRelativeCoords(e)] : null));
                }}
                onPointerUp={() => {
                  if (!activeStroke) return;
                  if (activeStroke.length > 1) {
                    addFreeMark({
                      id: `mk_${Date.now()}`,
                      page: safePageIndex + 1,
                      color: drawColor,
                      width: 0.5,
                      points: activeStroke,
                    });
                  }
                  setActiveStroke(null);
                }}
              >
                {pageStrokes.map((st) => (
                  <polyline
                    key={st.id}
                    fill="none"
                    stroke={st.color}
                    strokeWidth={st.width}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points={st.points.map((pt) => `${pt.x},${pt.y}`).join(" ")}
                  />
                ))}
                {activeStroke && (
                  <polyline
                    fill="none"
                    stroke={drawColor}
                    strokeWidth={0.5}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points={activeStroke.map((pt) => `${pt.x},${pt.y}`).join(" ")}
                  />
                )}
              </svg>
            )}
          </div>
        ) : (
          <div style={{ textAlign: "center", maxWidth: 460 }}>
            <figure style={{ margin: "0 0 12px" }}>
              <img
                src={SHOWCASE_GALLERY[galleryIdx].image}
                alt={SHOWCASE_GALLERY[galleryIdx].caption}
                width={380}
                height={420}
                fetchPriority="high"
                style={{
                  borderRadius: "var(--radius-sm)",
                  border: "1px solid var(--border)",
                  background: "#FFFFFF",
                }}
              />
              <figcaption style={{ color: "var(--ink-muted)", fontSize: "0.88rem", marginTop: 8 }}>
                {SHOWCASE_GALLERY[galleryIdx].title}: {SHOWCASE_GALLERY[galleryIdx].caption}
              </figcaption>
            </figure>
            <div style={{ display: "flex", justifyContent: "center", gap: 8, flexWrap: "wrap" }}>
              {SHOWCASE_GALLERY.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  className={idx === galleryIdx ? "btn btn-primary btn-compact" : "btn btn-compact"}
                  aria-pressed={idx === galleryIdx}
                  onClick={() => setGalleryIdx(idx)}
                >
                  Sample {idx + 1}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="studio-pane-footer">
        <div role="status">
          {pages.length > 0
            ? `${copy.studio.pagesUpToDate} (${pages.length} ${pages.length === 1 ? "page" : "pages"})`
            : "Empty preview: type text or click Try an example"}
        </div>
        {pages.length > 1 && (
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <button
              type="button"
              className="btn btn-compact"
              disabled={safePageIndex <= 0}
              onClick={() => setCurrentPage(safePageIndex)}
            >
              Prev
            </button>
            <span>
              Page {safePageIndex + 1} / {pages.length}
            </span>
            <button
              type="button"
              className="btn btn-compact"
              disabled={safePageIndex >= pages.length - 1}
              onClick={() => setCurrentPage(safePageIndex + 2)}
            >
              Next
            </button>
          </div>
        )}
      </div>
    </>
  );
}
