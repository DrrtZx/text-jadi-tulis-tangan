"use client";

import React, { useEffect, useRef, useState } from "react";
import { DEFAULT_HEADER_FOOTER, STUDIO_EXAMPLES } from "@/lib/catalog";
import { useLocale } from "@/components/Providers";
import { useEditorStore } from "@/stores/useEditorStore";
import { useFontCoverageStore } from "@/stores/useFontCoverageStore";
import { useSettingsStore } from "@/stores/useSettingsStore";
import { useStudioUiStore } from "@/stores/useStudioUiStore";

const INK_PRESETS = [
  { label: "Hitam Pulpen", hex: "#1C212E" },
  { label: "Biru Pulpen", hex: "#1B3B8C" },
  { label: "Biru Tua", hex: "#162A5A" },
  { label: "Merah", hex: "#A61C1C" },
  { label: "Hijau", hex: "#166534" },
  { label: "Pensil", hex: "#4B4E54" },
] as const;

function escapeHtml(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function tryConvertPlainTextToTableHtml(rawText: string): string | null {
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trimEnd())
    .filter((l) => l.trim().length > 0);
  if (lines.length < 2) return null;

  // Check Markdown pipe table
  const parsePipe = (l: string): string[] | null => {
    const t = l.trim();
    if (!t.includes("|")) return null;
    let inner = t;
    if (inner.startsWith("|")) inner = inner.slice(1);
    if (inner.endsWith("|")) inner = inner.slice(0, -1);
    const cols = inner.split("|").map((c) => c.trim());
    return cols.length >= 2 ? cols : null;
  };
  const isSep = (l: string) => {
    const c = parsePipe(l);
    return Boolean(c && c.every((cell) => /^:?-{2,}:?$/.test(cell)));
  };

  if (lines.every((l) => Boolean(parsePipe(l)))) {
    const sepIdx = lines.findIndex(isSep);
    if (sepIdx >= 0 || lines.every((l) => l.trim().startsWith("|"))) {
      const trs = lines
        .map((l, idx) => {
          if (idx === sepIdx) return "";
          const cols = parsePipe(l) ?? [];
          const tag = (sepIdx > 0 ? idx < sepIdx : idx === 0) ? "th" : "td";
          return `<tr>${cols.map((c) => `<${tag}><p>${escapeHtml(c)}</p></${tag}>`).join("")}</tr>`;
        })
        .filter(Boolean)
        .join("");
      return `<table style="width: 100%;"><tbody>${trs}</tbody></table><p></p>`;
    }
  }

  // Check Tab-separated spreadsheet paste (2+ rows with matching >=2 tab columns)
  if (lines.every((l) => l.includes("\t"))) {
    const rows = lines.map((l) => l.split("\t").map((c) => c.trim()));
    if (rows[0].length >= 2 && rows.every((r) => r.length === rows[0].length)) {
      const trs = rows
        .map((cols, idx) => {
          const tag = idx === 0 ? "th" : "td";
          return `<tr>${cols.map((c) => `<${tag}><p>${escapeHtml(c)}</p></${tag}>`).join("")}</tr>`;
        })
        .join("");
      return `<table style="width: 100%;"><tbody>${trs}</tbody></table><p></p>`;
    }
  }

  return null;
}

export function RichTextEditor({
  onContentChange,
}: {
  onContentChange: (html: string, plainText: string) => void;
}) {
  const { copy } = useLocale();
  const editorRef = useRef<HTMLDivElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const savedRangeRef = useRef<Range | null>(null);

  const [blockStyle, setBlockStyle] = useState("P");
  const [inkOpen, setInkOpen] = useState(false);
  const [inkScope, setInkScope] = useState<"page" | "selection">("page");
  const [selectionInkColor, setSelectionInkColor] = useState("#1B3B8C");
  const [tableBuilderOpen, setTableBuilderOpen] = useState(false);
  const [tableRows, setTableRows] = useState(3);
  const [tableCols, setTableCols] = useState(3);
  const [moreOpen, setMoreOpen] = useState(false);
  const [zonesOpen, setZonesOpen] = useState(true);

  const html = useEditorStore((s) => s.html);
  const plainText = useEditorStore((s) => s.plainText);
  const headerFooter = useEditorStore((s) => s.headerFooter);
  const setHeaderFooter = useEditorStore((s) => s.setHeaderFooter);
  const setApi = useEditorStore((s) => s.setApi);
  const setContent = useEditorStore((s) => s.setContent);
  const openMathDialog = useEditorStore((s) => s.openMathDialog);
  const setImportOpen = useEditorStore((s) => s.setImportOpen);
  const setAiWriterOpen = useEditorStore((s) => s.setAiWriterOpen);
  const setPasteHelpOpen = useEditorStore((s) => s.setPasteHelpOpen);
  const setClearOpen = useEditorStore((s) => s.setClearOpen);

  const drawMode = useStudioUiStore((s) => s.drawMode);
  const setDrawMode = useStudioUiStore((s) => s.setDrawMode);
  const advanceExampleIndex = useStudioUiStore((s) => s.advanceExampleIndex);
  const setEditorFocused = useStudioUiStore((s) => s.setEditorFocused);
  const pushToast = useStudioUiStore((s) => s.pushToast);

  const settings = useSettingsStore((s) => s.settings);
  const missingChars = useFontCoverageStore((s) => s.missingChars);
  const suggestedFonts = useFontCoverageStore((s) => s.suggestedFonts);
  const updateSettings = useSettingsStore((s) => s.updateSettings);

  const activePageInk = settings.font.color ?? "#1C212E";

  const captureSelectionRange = () => {
    const el = editorRef.current;
    const sel = window.getSelection();
    if (!el || !sel || sel.rangeCount === 0) return;
    const range = sel.getRangeAt(0);
    if (el.contains(range.commonAncestorContainer)) {
      savedRangeRef.current = range.cloneRange();
    }
  };

  const restoreSelectionRange = (): boolean => {
    const el = editorRef.current;
    const saved = savedRangeRef.current;
    const sel = window.getSelection();
    if (!el || !saved || !sel) return false;
    if (!el.contains(saved.commonAncestorContainer)) return false;
    try {
      el.focus();
      sel.removeAllRanges();
      sel.addRange(saved);
      return !saved.collapsed;
    } catch {
      return false;
    }
  };

  const syncFromDom = () => {
    const el = editorRef.current;
    if (!el) return;
    const nextHtml = el.innerHTML;
    const nextText = (el.innerText || "").trim();
    setContent(nextHtml, nextText);
    onContentChange(nextHtml, nextText);
  };

  useEffect(() => {
    setApi({
      getHtml: () => editorRef.current?.innerHTML ?? "",
      getPlainText: () => (editorRef.current?.innerText ?? "").trim(),
      setHtml: (nextHtml: string) => {
        if (!editorRef.current) return;
        editorRef.current.innerHTML = nextHtml;
        syncFromDom();
      },
      insertHtml: (snippet: string) => {
        if (!editorRef.current) return;
        editorRef.current.focus();
        if (document.execCommand) {
          document.execCommand("insertHTML", false, snippet);
        } else {
          editorRef.current.innerHTML += snippet;
        }
        syncFromDom();
      },
      applyCommand: (cmd: string, val?: string) => {
        if (!editorRef.current) return;
        editorRef.current.focus();
        document.execCommand(cmd, false, val);
        syncFromDom();
      },
      focus: () => editorRef.current?.focus(),
    });
    return () => setApi(null);
  }, [setApi]);

  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== html) {
      if (!html && !editorRef.current.innerHTML) return;
      if (html && editorRef.current.innerHTML === "") {
        editorRef.current.innerHTML = html;
      }
    }
  }, [html]);

  const exec = (cmd: string, val?: string) => {
    if (!editorRef.current) return;
    editorRef.current.focus();
    document.execCommand(cmd, false, val);
    syncFromDom();
  };

  const handleToggleInk = () => {
    captureSelectionRange();
    const hasSel = Boolean(savedRangeRef.current && !savedRangeRef.current.collapsed);
    setInkScope(hasSel ? "selection" : "page");
    setInkOpen((v) => !v);
    setTableBuilderOpen(false);
  };

  const applyInkColor = (hex: string, scopeOverride?: "page" | "selection") => {
    const targetScope = scopeOverride ?? inkScope;
    if (targetScope === "selection") {
      setSelectionInkColor(hex);
      const restored = restoreSelectionRange();
      if (!restored) {
        pushToast("Blok teks di editor terlebih dahulu untuk mewarnai sebagian teks.", "info");
        return;
      }
      document.execCommand("foreColor", false, hex);
      syncFromDom();
      pushToast(`Applied selection ink ${hex}.`, "success");
      return;
    }

    updateSettings((prev) => ({
      ...prev,
      font: { ...prev.font, color: hex },
    }));
    pushToast(`Page pen ink set to ${hex}.`, "success");
  };

  const handleParagraphChange = (tag: string) => {
    setBlockStyle(tag);
    exec("formatBlock", tag);
  };

  const handleBuildAndInsertTable = () => {
    const rCount = Math.min(Math.max(tableRows, 1), 10);
    const cCount = Math.min(Math.max(tableCols, 1), 8);
    const headerCells = Array.from(
      { length: cCount },
      (_, c) => `<th><p>Kolom ${c + 1}</p></th>`,
    ).join("");
    const bodyRows = Array.from({ length: Math.max(rCount - 1, 1) }, (_, r) => {
      const tds = Array.from(
        { length: cCount },
        (_, c) => `<td><p>Data ${r + 1}.${c + 1}</p></td>`,
      ).join("");
      return `<tr>${tds}</tr>`;
    }).join("");
    const tableHtml = `<table style="width: 100%;"><tbody><tr>${headerCells}</tr>${bodyRows}</tbody></table><p></p>`;

    if (editorRef.current) {
      editorRef.current.focus();
      const sel = window.getSelection();
      const inEditor = sel && sel.rangeCount > 0 && editorRef.current.contains(sel.getRangeAt(0).commonAncestorContainer);
      if (inEditor && document.execCommand) {
        document.execCommand("insertHTML", false, tableHtml);
      } else {
        editorRef.current.innerHTML += tableHtml;
      }
      syncFromDom();
    }
    setTableBuilderOpen(false);
    pushToast(`Inserted ${rCount}x${cCount} hand-drawn table.`, "success");
  };

  const handleAddRowToLastTable = () => {
    const el = editorRef.current;
    if (!el) return;
    const tables = el.querySelectorAll("table");
    const lastTable = tables[tables.length - 1];
    if (!lastTable) {
      handleBuildAndInsertTable();
      return;
    }
    const tbody = lastTable.querySelector("tbody") ?? lastTable;
    const firstRow = tbody.querySelector("tr");
    const colCount = firstRow ? firstRow.children.length : tableCols;
    const tr = document.createElement("tr");
    for (let c = 0; c < colCount; c++) {
      const td = document.createElement("td");
      td.innerHTML = "<p>Isi</p>";
      tr.appendChild(td);
    }
    tbody.appendChild(tr);
    syncFromDom();
  };

  const handleAddColToLastTable = () => {
    const el = editorRef.current;
    if (!el) return;
    const tables = el.querySelectorAll("table");
    const lastTable = tables[tables.length - 1];
    if (!lastTable) {
      handleBuildAndInsertTable();
      return;
    }
    const trs = lastTable.querySelectorAll("tr");
    trs.forEach((tr, rIdx) => {
      const cell = document.createElement(rIdx === 0 && tr.querySelector("th") ? "th" : "td");
      cell.innerHTML = rIdx === 0 ? `<p>Kolom ${tr.children.length + 1}</p>` : "<p>Isi</p>";
      tr.appendChild(cell);
    });
    syncFromDom();
  };

  const handleTryExample = () => {
    const idx = advanceExampleIndex(STUDIO_EXAMPLES.length);
    const example = STUDIO_EXAMPLES[idx];
    if (example.headerFooter) {
      setHeaderFooter({ ...DEFAULT_HEADER_FOOTER, ...example.headerFooter });
    } else {
      setHeaderFooter(DEFAULT_HEADER_FOOTER);
    }
    useEditorStore.getState().api?.setHtml(example.html);
    pushToast(`Loaded example: ${example.title}`, "info");
  };

  const handlePasteAction = async () => {
    try {
      if (navigator.clipboard?.readText) {
        const clip = await navigator.clipboard.readText();
        if (clip.trim()) {
          const tableSnippet = tryConvertPlainTextToTableHtml(clip);
          if (tableSnippet) {
            useEditorStore.getState().api?.insertHtml(tableSnippet);
            pushToast("Pasted table converted to handwritten format.", "success");
            return;
          }
          const escaped = clip
            .split(/\r?\n/)
            .map((line) => `<p>${escapeHtml(line)}</p>`)
            .join("");
          useEditorStore.getState().api?.insertHtml(escaped);
          return;
        }
      }
    } catch {
      // Clipboard permission unavailable; open paste helper dialog.
    }
    setPasteHelpOpen(true);
  };

  const handleEditorPaste = (e: React.ClipboardEvent<HTMLDivElement>) => {
    const plain = e.clipboardData?.getData("text/plain") ?? "";
    const htmlData = e.clipboardData?.getData("text/html") ?? "";
    if (!htmlData.includes("<table") && plain) {
      const tableSnippet = tryConvertPlainTextToTableHtml(plain);
      if (tableSnippet) {
        e.preventDefault();
        document.execCommand("insertHTML", false, tableSnippet);
        syncFromDom();
        pushToast("Converted pasted table into hand-drawn table.", "success");
      }
    }
  };

  const handleImageFileSelected = async (file: File | undefined) => {
    if (!file) return;
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/editor-images", { method: "POST", body: fd });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        pushToast(data.error ?? "Image upload failed.", "error");
        return;
      }
      const safeAlt = file.name.replace(/["<>]/g, "");
      const imgSnippet = `<p><img src="${data.url}" alt="${safeAlt}" style="max-width: 100%; height: auto;" /></p>`;
      useEditorStore.getState().api?.insertHtml(imgSnippet);
      pushToast(`Inserted ${file.name}.`, "success");
    } catch {
      pushToast("Could not upload image.", "error");
    } finally {
      if (imageInputRef.current) imageInputRef.current.value = "";
    }
  };

  const charCount = plainText.length;

  return (
    <>
      <div className="toolbar-row" role="toolbar" aria-label="Text formatting">
        <label htmlFor="block-style-select" className="sr-only">
          Paragraph style
        </label>
        <select
          id="block-style-select"
          className="select-control"
          value={blockStyle}
          onChange={(e) => handleParagraphChange(e.target.value)}
          aria-label="Paragraph style"
        >
          <option value="P">Paragraph</option>
          <option value="H1">Heading 1</option>
          <option value="H2">Heading 2</option>
          <option value="H3">Heading 3</option>
        </select>

        <button type="button" className="tool-btn" onClick={() => exec("bold")} aria-label="Bold">
          <strong>B</strong>
        </button>
        <button type="button" className="tool-btn" onClick={() => exec("underline")} aria-label="Underline">
          <u>U</u>
        </button>
        <button type="button" className="tool-btn" onClick={() => exec("strikeThrough")} aria-label="Strikethrough">
          <s>S</s>
        </button>

        <button
          type="button"
          className="tool-btn"
          aria-expanded={inkOpen}
          onClick={handleToggleInk}
          aria-label="Ink colour"
        >
          <span
            aria-hidden="true"
            style={{
              width: 14,
              height: 14,
              borderRadius: "50%",
              background: inkScope === "selection" ? selectionInkColor : activePageInk,
              border: "1px solid var(--border)",
              display: "inline-block",
            }}
          />
          <span>Ink</span>
        </button>

        <button
          type="button"
          className="tool-btn"
          onClick={() => exec("insertUnorderedList")}
          aria-label="Bulleted list"
        >
          Bullets
        </button>
        <button
          type="button"
          className="tool-btn"
          onClick={() => exec("insertOrderedList")}
          aria-label="Numbered list"
        >
          1. List
        </button>
        <button
          type="button"
          className="tool-btn"
          aria-expanded={tableBuilderOpen}
          onClick={() => {
            setTableBuilderOpen((v) => !v);
            setInkOpen(false);
          }}
          aria-label="Table builder"
        >
          Table
        </button>
        <button
          type="button"
          className="tool-btn"
          onClick={() => openMathDialog("", "insert")}
          aria-label="Maths (LaTeX formula)"
        >
          Maths
        </button>

        <button
          type="button"
          className="tool-btn"
          onClick={() => imageInputRef.current?.click()}
          aria-label="Insert image"
        >
          Image
        </button>
        <input
          ref={imageInputRef}
          id="editor-image-upload"
          type="file"
          accept="image/png,image/jpeg,image/webp"
          className="sr-only"
          onChange={(e) => void handleImageFileSelected(e.target.files?.[0])}
        />

        <button
          type="button"
          className="tool-btn"
          onClick={() => setImportOpen(true)}
          aria-label="Import text, Markdown, or HTML file"
        >
          Import
        </button>
        <button
          type="button"
          className="tool-btn"
          aria-pressed={drawMode}
          onClick={() => setDrawMode(!drawMode)}
          aria-label="Marks"
        >
          {copy.studio.marksMode}
        </button>
        <button
          type="button"
          className="tool-btn"
          onClick={() => setAiWriterOpen(true)}
          aria-label="Draft Helper"
        >
          Draft Helper
        </button>
        <button
          type="button"
          className="tool-btn"
          aria-expanded={zonesOpen}
          onClick={() => setZonesOpen((v) => !v)}
          aria-label="Toggle Header and Footer fields"
        >
          Header / Footer
        </button>
        <button
          type="button"
          className="tool-btn"
          aria-expanded={moreOpen}
          onClick={() => setMoreOpen((v) => !v)}
          aria-label="More formatting options"
        >
          More
        </button>
      </div>

      {inkOpen && (
        <div className="look-popover" role="region" aria-label="Ink color">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
            <strong>Warna tinta pulpen</strong>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              <button
                type="button"
                className={inkScope === "page" ? "btn btn-primary btn-compact" : "btn btn-compact"}
                onClick={() => setInkScope("page")}
              >
                Seluruh halaman
              </button>
              <button
                type="button"
                className={inkScope === "selection" ? "btn btn-primary btn-compact" : "btn btn-compact"}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => setInkScope("selection")}
              >
                Teks terpilih
              </button>
            </div>
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
            {INK_PRESETS.map((preset) => {
              const currentHex = inkScope === "page" ? activePageInk : selectionInkColor;
              const selected = currentHex.toUpperCase() === preset.hex.toUpperCase();
              return (
                <button
                  key={preset.hex}
                  type="button"
                  className={selected ? "btn btn-primary btn-compact" : "btn btn-compact"}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => applyInkColor(preset.hex)}
                  style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
                >
                  <span
                    aria-hidden="true"
                    style={{
                      width: 14,
                      height: 14,
                      borderRadius: "50%",
                      background: preset.hex,
                      border: "1px solid rgba(255,255,255,0.65)",
                      display: "inline-block",
                    }}
                  />
                  <span>{preset.label}</span>
                </button>
              );
            })}
            <label className="btn btn-compact" htmlFor="ink-color-picker">
              <span>Custom</span>
              <input
                id="ink-color-picker"
                type="color"
                value={inkScope === "page" ? activePageInk : selectionInkColor}
                onChange={(e) => applyInkColor(e.target.value.toUpperCase())}
                style={{ width: 22, height: 22, border: 0, padding: 0, background: "transparent" }}
              />
            </label>
          </div>
        </div>
      )}

      {tableBuilderOpen && (
        <div className="look-popover" role="region" aria-label="Table builder">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
            <strong>Buat tabel coretan tangan</strong>
            <button type="button" className="btn btn-compact" onClick={() => setTableBuilderOpen(false)}>
              Tutup
            </button>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center" }}>
            <label htmlFor="table-rows-input" style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              <span>Baris:</span>
              <input
                id="table-rows-input"
                type="number"
                min={2}
                max={10}
                className="input-control"
                style={{ width: 72 }}
                value={tableRows}
                onChange={(e) => setTableRows(Number(e.target.value) || 2)}
              />
            </label>
            <label htmlFor="table-cols-input" style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              <span>Kolom:</span>
              <input
                id="table-cols-input"
                type="number"
                min={2}
                max={8}
                className="input-control"
                style={{ width: 72 }}
                value={tableCols}
                onChange={(e) => setTableCols(Number(e.target.value) || 2)}
              />
            </label>
            <button type="button" className="btn btn-primary btn-compact" onClick={handleBuildAndInsertTable}>
              Insert table
            </button>
            <button type="button" className="btn btn-compact" onClick={handleAddRowToLastTable}>
              + Row
            </button>
            <button type="button" className="btn btn-compact" onClick={handleAddColToLastTable}>
              + Column
            </button>
          </div>
        </div>
      )}

      {moreOpen && (
        <div className="toolbar-row" style={{ background: "var(--surface-muted)" }}>
          <button type="button" className="btn btn-compact" onClick={() => exec("justifyLeft")}>
            Align left
          </button>
          <button type="button" className="btn btn-compact" onClick={() => exec("justifyCenter")}>
            Align center
          </button>
          <button type="button" className="btn btn-compact" onClick={() => exec("justifyRight")}>
            Align right
          </button>
          <button type="button" className="btn btn-compact" onClick={() => setPasteHelpOpen(true)}>
            How paste works
          </button>
          <button
            type="button"
            className="btn btn-compact"
            onClick={() => setClearOpen(true)}
            disabled={charCount === 0 && !headerFooter.headerLeft && !headerFooter.headerRight}
          >
            Clear text
          </button>
        </div>
      )}

      {zonesOpen && (
        <section className="editor-zone-box" aria-label="Header kertas">
          <div className="editor-zone-header">
            <span>Header Kertas (di atas garis ganda)</span>
            <label className="editor-zone-check">
              <input
                type="checkbox"
                checked={headerFooter.repeatHeader}
                onChange={(e) => setHeaderFooter({ repeatHeader: e.target.checked })}
              />
              <span>Ulangi tiap halaman</span>
            </label>
          </div>
          <div className="editor-hf-grid">
            <textarea
              id="page-header-left"
              rows={2}
              className="editor-hf-input"
              aria-label="Header kiri"
              placeholder={"Nama: ...\nNPM / NIM: ..."}
              value={headerFooter.headerLeft}
              onChange={(e) => setHeaderFooter({ headerLeft: e.target.value })}
            />
            <textarea
              id="page-header-right"
              rows={2}
              className="editor-hf-input"
              aria-label="Header kanan"
              placeholder={"Kelas: ...\nTanggal: ..."}
              value={headerFooter.headerRight}
              onChange={(e) => setHeaderFooter({ headerRight: e.target.value })}
            />
          </div>
        </section>
      )}

      <div className="editor-surface-wrap">
        <div className="editor-body-label">Isi Halaman (Body · Mengikuti Garis Kertas)</div>
        <div
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          role="textbox"
          aria-multiline="true"
          aria-label="Handwriting text editor"
          className="editor-editable"
          onInput={syncFromDom}
          onPaste={handleEditorPaste}
          onMouseUp={captureSelectionRange}
          onKeyUp={captureSelectionRange}
          onFocus={() => setEditorFocused(true)}
          onBlur={() => {
            captureSelectionRange();
            setEditorFocused(false);
          }}
          data-placeholder="Type or paste your notes here..."
        />

        {charCount === 0 && (
          <div style={{ marginTop: 12 }}>
            <p style={{ color: "var(--ink-muted)", margin: "0 0 8px", fontSize: "0.92rem" }}>
              Pasted formatted text keeps headings, lists, tables, and math formulas.
            </p>
            <div className="editor-empty-actions">
              <button type="button" className="btn btn-compact" onClick={handlePasteAction}>
                {copy.studio.paste}
              </button>
              <button type="button" className="btn btn-primary btn-compact" onClick={handleTryExample}>
                {copy.studio.tryExample}
              </button>
              <button
                type="button"
                className="btn btn-compact"
                onClick={() => setImportOpen(true)}
              >
                {copy.studio.importFile}
              </button>
            </div>
          </div>
        )}
      </div>

      {zonesOpen && (
        <section className="editor-zone-box editor-zone-footer" aria-label="Footer kertas">
          <div className="editor-zone-header">
            <span>Footer Kertas (di bawah garis paling bawah)</span>
            <label className="editor-zone-check">
              <input
                type="checkbox"
                checked={headerFooter.repeatFooter}
                onChange={(e) => setHeaderFooter({ repeatFooter: e.target.checked })}
              />
              <span>Ulangi tiap halaman</span>
            </label>
          </div>
          <div className="editor-hf-grid">
            <input
              id="page-footer-left"
              type="text"
              className="editor-hf-input"
              aria-label="Footer kiri"
              placeholder="Catatan bawah / Mata kuliah"
              value={headerFooter.footerLeft}
              onChange={(e) => setHeaderFooter({ footerLeft: e.target.value })}
            />
            <input
              id="page-footer-right"
              type="text"
              className="editor-hf-input"
              aria-label="Footer kanan"
              placeholder="Hal. {page} / {total}"
              value={headerFooter.footerRight}
              onChange={(e) => setHeaderFooter({ footerRight: e.target.value })}
            />
          </div>
        </section>
      )}

      {missingChars.length > 0 && (
        <div className="status-banner status-error" style={{ margin: "0 12px 10px" }}>
          Missing glyphs in Font {settings.font.family}: {missingChars.join(" ")}.{" "}
          {suggestedFonts.length > 0 && (
            <button
              type="button"
              className="btn btn-compact"
              style={{ marginLeft: 8 }}
              onClick={() =>
                updateSettings((prev) => ({
                  ...prev,
                  font: { ...prev.font, family: suggestedFonts[0] },
                }))
              }
            >
              Switch to Font {suggestedFonts[0]}
            </button>
          )}
        </div>
      )}

      <div className="studio-pane-footer">
        <span>{charCount === 0 ? copy.studio.noTextYet : `${charCount} characters`}</span>
        <span>Ctrl/Cmd+B bold · Ctrl/Cmd+U underline</span>
      </div>
    </>
  );
}
