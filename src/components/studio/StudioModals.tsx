"use client";

import JSZip from "jszip";
import katex from "katex";
import React, { useEffect, useState } from "react";
import { DEFAULT_HEADER_FOOTER } from "@/lib/catalog";
import type { PageHeaderFooter, SavedDocumentSummary } from "@/lib/types";
import { useDocumentStore } from "@/stores/useDocumentStore";
import { useEditorStore } from "@/stores/useEditorStore";
import { usePreviewStore } from "@/stores/usePreviewStore";
import { useSettingsStore } from "@/stores/useSettingsStore";
import { useStudioUiStore } from "@/stores/useStudioUiStore";

function ModalFrame({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      className="modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-panel" role="dialog" aria-modal="true" aria-label={title}>
        <div className="modal-header">
          <h2 style={{ margin: 0, fontSize: "1.35rem" }}>{title}</h2>
          <button type="button" className="btn btn-compact" onClick={onClose} aria-label="Close">
            Close
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

function escapeHtml(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function markdownToHtml(md: string): string {
  const lines = md.split(/\r?\n/);
  const out: string[] = [];
  let inUl = false;
  let inOl = false;

  const formatInline = (s: string) =>
    escapeHtml(s)
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(/~~([^~]+)~~/g, "<s>$1</s>")
      .replace(/__([^_]+)__/g, "<u>$1</u>");

  const splitPipe = (line: string): string[] | null => {
    const t = line.trim();
    if (!t.includes("|")) return null;
    let inner = t;
    if (inner.startsWith("|")) inner = inner.slice(1);
    if (inner.endsWith("|")) inner = inner.slice(0, -1);
    const cols = inner.split("|").map((c) => c.trim());
    return cols.length >= 2 ? cols : null;
  };
  const isSep = (line: string) => {
    const c = splitPipe(line);
    return Boolean(c && c.every((cell) => /^:?-{2,}:?$/.test(cell)));
  };

  const closeLists = () => {
    if (inUl) {
      out.push("</ul>");
      inUl = false;
    }
    if (inOl) {
      out.push("</ol>");
      inOl = false;
    }
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trimEnd();
    if (!line.trim()) {
      closeLists();
      continue;
    }

    // Markdown pipe table support
    const firstCols = splitPipe(line);
    if (firstCols && (line.trim().startsWith("|") || (i + 1 < lines.length && isSep(lines[i + 1])))) {
      const tableLines: string[] = [line];
      let j = i + 1;
      while (j < lines.length && splitPipe(lines[j])) {
        tableLines.push(lines[j]);
        j++;
      }
      if (tableLines.length >= 2 && (tableLines.some(isSep) || tableLines.every((tl) => tl.trim().startsWith("|")))) {
        closeLists();
        const sepIdx = tableLines.findIndex(isSep);
        out.push("<table><tbody>");
        tableLines.forEach((tl, rPos) => {
          if (rPos === sepIdx) return;
          const cells = splitPipe(tl) ?? [];
          const tag = (sepIdx > 0 ? rPos < sepIdx : rPos === 0) ? "th" : "td";
          out.push(
            `<tr>${cells.map((c) => `<${tag}><p>${formatInline(c)}</p></${tag}>`).join("")}</tr>`,
          );
        });
        out.push("</tbody></table>");
        i = j - 1;
        continue;
      }
    }

    const hMatch = line.match(/^(#{1,3})\s+(.*)$/);
    if (hMatch) {
      closeLists();
      const lvl = hMatch[1].length;
      out.push(`<h${lvl}>${formatInline(hMatch[2])}</h${lvl}>`);
      continue;
    }
    const ulMatch = line.match(/^[-*]\s+(.*)$/);
    if (ulMatch) {
      if (inOl) {
        out.push("</ol>");
        inOl = false;
      }
      if (!inUl) {
        out.push("<ul>");
        inUl = true;
      }
      out.push(`<li>${formatInline(ulMatch[1])}</li>`);
      continue;
    }
    const olMatch = line.match(/^\d+\.\s+(.*)$/);
    if (olMatch) {
      if (inUl) {
        out.push("</ul>");
        inUl = false;
      }
      if (!inOl) {
        out.push("<ol>");
        inOl = true;
      }
      out.push(`<li>${formatInline(olMatch[1])}</li>`);
      continue;
    }
    closeLists();
    out.push(`<p>${formatInline(line)}</p>`);
  }
  closeLists();
  return out.join("");
}

export function StudioModals() {
  const downloadOpen = useStudioUiStore((s) => s.downloadOpen);
  const setDownloadOpen = useStudioUiStore((s) => s.setDownloadOpen);
  const docsOpen = useStudioUiStore((s) => s.docsOpen);
  const setDocsOpen = useStudioUiStore((s) => s.setDocsOpen);
  const shortcutsOpen = useStudioUiStore((s) => s.shortcutsOpen);
  const setShortcutsOpen = useStudioUiStore((s) => s.setShortcutsOpen);
  const pushToast = useStudioUiStore((s) => s.pushToast);

  const html = useEditorStore((s) => s.html);
  const headerFooter = useEditorStore((s) => s.headerFooter);
  const setHeaderFooter = useEditorStore((s) => s.setHeaderFooter);
  const resetHeaderFooter = useEditorStore((s) => s.resetHeaderFooter);
  const clearOpen = useEditorStore((s) => s.clearOpen);
  const setClearOpen = useEditorStore((s) => s.setClearOpen);
  const pasteHelpOpen = useEditorStore((s) => s.pasteHelpOpen);
  const setPasteHelpOpen = useEditorStore((s) => s.setPasteHelpOpen);
  const importOpen = useEditorStore((s) => s.importOpen);
  const setImportOpen = useEditorStore((s) => s.setImportOpen);
  const aiWriterOpen = useEditorStore((s) => s.aiWriterOpen);
  const setAiWriterOpen = useEditorStore((s) => s.setAiWriterOpen);
  const mathDialog = useEditorStore((s) => s.mathDialog);
  const closeMathDialog = useEditorStore((s) => s.closeMathDialog);

  const settings = useSettingsStore((s) => s.settings);
  const pages = usePreviewStore((s) => s.pages);
  const docTitle = useDocumentStore((s) => s.title);
  const setDocumentMeta = useDocumentStore((s) => s.setDocumentMeta);

  // Math modal state
  const [latexInput, setLatexInput] = useState(
    mathDialog.latex || "v = \\frac{d}{t} = 5 \\text{ m/s}",
  );
  useEffect(() => {
    if (mathDialog.open) {
      setLatexInput(mathDialog.latex || "v = \\frac{d}{t} = 5 \\text{ m/s}");
    }
  }, [mathDialog.open, mathDialog.latex]);

  // Download modal state
  const [exportFormat, setExportFormat] = useState<"pdf" | "png" | "svg" | "zip">("pdf");
  const [exportBusy, setExportBusy] = useState(false);
  const [exportErr, setExportErr] = useState<string | null>(null);

  // Documents modal state
  const [savedDocs, setSavedDocs] = useState<SavedDocumentSummary[]>([]);
  const [docsLoading, setDocsLoading] = useState(false);
  const [docsErr, setDocsErr] = useState<string | null>(null);
  const [saveTitle, setSaveTitle] = useState(docTitle);

  // Draft Helper state
  const [draftTemplate, setDraftTemplate] = useState<"study" | "essay" | "math" | "letter">("study");
  const [aiPrompt, setAiPrompt] = useState("Newton's Laws of Motion and Real-World Forces");

  const loadDocumentsList = async () => {
    setDocsLoading(true);
    setDocsErr(null);
    try {
      const res = await fetch("/api/documents/list");
      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as { error?: string };
        setDocsErr(body.error ?? "Could not load saved documents.");
        setSavedDocs([]);
      } else {
        const data = (await res.json()) as { documents: SavedDocumentSummary[] };
        setSavedDocs(data.documents ?? []);
      }
    } catch {
      setDocsErr("Could not reach documents endpoint.");
    } finally {
      setDocsLoading(false);
    }
  };

  useEffect(() => {
    if (docsOpen) {
      void loadDocumentsList();
    }
  }, [docsOpen]);

  const handleSaveDocument = async () => {
    setDocsLoading(true);
    setDocsErr(null);
    try {
      const res = await fetch("/api/documents/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: saveTitle,
          text: html,
          headerFooter,
          settings,
          freeMarks: useStudioUiStore.getState().freeMarks,
          pageCount: Math.max(pages.length, 1),
        }),
      });
      if (!res.ok) {
        const err = (await res.json().catch(() => ({}))) as { error?: string };
        setDocsErr(err.error ?? "Save failed");
      } else {
        const data = (await res.json()) as { document: { id: string; title: string } };
        setDocumentMeta({ documentId: data.document.id, title: data.document.title });
        pushToast(`Saved "${data.document.title}".`, "success");
        await loadDocumentsList();
      }
    } finally {
      setDocsLoading(false);
    }
  };

  const handleDownload = async () => {
    setExportErr(null);
    const hasImg = /<img\b/i.test(html);
    const hasHf = Boolean(
      headerFooter.headerLeft.trim() ||
        headerFooter.headerRight.trim() ||
        headerFooter.footerLeft.trim() ||
        headerFooter.footerRight.trim(),
    );
    if (!html.replace(/<[^>]+>/g, "").trim() && !hasImg && !hasHf) {
      setExportErr("Add text in the editor before downloading.");
      return;
    }
    setExportBusy(true);
    try {
      const freeMarks = useStudioUiStore.getState().freeMarks;
      if (exportFormat === "pdf") {
        const res = await fetch("/api/pdf", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            text: html,
            imageUrls: pages.map((p) => p.image_url),
            paperSettings: settings,
            freeMarks,
            headerFooter,
          }),
        });
        if (!res.ok) throw new Error("PDF generation failed");
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "scriptsheet-pages.pdf";
        a.click();
        URL.revokeObjectURL(url);
        pushToast("Downloaded PDF.", "success");
        setDownloadOpen(false);
      } else if (exportFormat === "png") {
        const first = pages[0];
        if (!first) throw new Error("Wait for preview rendering first.");
        const res = await fetch(first.image_url);
        const svgText = await res.text();
        const svgBlob = new Blob([svgText], { type: "image/svg+xml;charset=utf-8" });
        const svgUrl = URL.createObjectURL(svgBlob);
        try {
          const img = new Image();
          img.src = svgUrl;
          await new Promise((resolve, reject) => {
            img.onload = resolve;
            img.onerror = () => reject(new Error("Could not rasterize page"));
          });
          const canvas = document.createElement("canvas");
          canvas.width = img.naturalWidth * 2;
          canvas.height = img.naturalHeight * 2;
          const ctx = canvas.getContext("2d");
          if (!ctx) throw new Error("Canvas context unavailable");
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          const pngBlob = await new Promise<Blob>((resolve, reject) => {
            canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("PNG encoding failed"))), "image/png");
          });
          const pngUrl = URL.createObjectURL(pngBlob);
          const a = document.createElement("a");
          a.href = pngUrl;
          a.download = "scriptsheet-page-1.png";
          a.click();
          URL.revokeObjectURL(pngUrl);
          pushToast("Downloaded HD PNG image.", "success");
          setDownloadOpen(false);
        } finally {
          URL.revokeObjectURL(svgUrl);
        }
      } else if (exportFormat === "svg") {
        const first = pages[0];
        if (!first) throw new Error("Wait for preview rendering first.");
        const res = await fetch(first.image_url);
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "scriptsheet-page-1.svg";
        a.click();
        URL.revokeObjectURL(url);
        pushToast("Downloaded SVG sheet.", "success");
        setDownloadOpen(false);
      } else {
        const zip = new JSZip();
        for (const p of pages) {
          const res = await fetch(p.image_url);
          const svg = await res.text();
          zip.file(`page-${p.page_number}.svg`, svg);
        }
        const blob = await zip.generateAsync({ type: "blob" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "scriptsheet-pages.zip";
        a.click();
        URL.revokeObjectURL(url);
        pushToast("Downloaded ZIP archive.", "success");
        setDownloadOpen(false);
      }
    } catch (err) {
      setExportErr(err instanceof Error ? err.message : "Download failed");
    } finally {
      setExportBusy(false);
    }
  };

  let mathPreviewHtml = "";
  try {
    mathPreviewHtml = katex.renderToString(latexInput, { throwOnError: false });
  } catch {
    mathPreviewHtml = "";
  }

  const buildDraftHtml = () => {
    const safeTopic = escapeHtml(aiPrompt.trim() || "Study Summary");
    if (draftTemplate === "essay") {
      return `<h2>${safeTopic}</h2><p><strong>Introduction:</strong> Understanding ${safeTopic} starts with identifying the core mechanisms and real-world evidence behind the topic.</p><p>First, carefully examine the primary observations and record supporting examples in clear numbered steps. Comparing each outcome against baseline expectations highlights key patterns.</p><p><strong>Conclusion:</strong> Reviewing these principles together connects theory directly to everyday applications.</p>`;
    }
    if (draftTemplate === "math") {
      return `<p><strong>Practice Sheet: ${safeTopic}</strong></p><p>1. Apply the core relationship cleanly step by step:</p><p><span data-type="inline-math" data-latex="F = ma = 5 \\times 2.4 = 12 \\text{ N}">F = ma</span></p><ol><li>Check units before substituting numbers.</li><li>Verify the final result matches the expected order of magnitude.</li></ol>`;
    }
    if (draftTemplate === "letter") {
      return `<p>Dear Reader,</p><p>I put together these handwritten notes on ${safeTopic} so everything is easy to review offline in one place.</p><p>Please let me know if you want another section expanded or adjusted on a fresh sheet.</p><p>Warm regards,<br/>Alex</p>`;
    }
    return `<p><strong>${safeTopic}</strong></p><ul><li><u>Core concept:</u> Summarize the central idea behind ${safeTopic} in plain words.</li><li><u>Key evidence:</u> Note the main formula, example, or observation you need to remember.</li><li><u>Review check:</u> List one common mistake to watch out for on exams.</li></ul>`;
  };

  return (
    <>
      {downloadOpen && (
        <ModalFrame title="Download pages" onClose={() => setDownloadOpen(false)}>
          <div style={{ display: "grid", gap: 12 }}>
            <p style={{ margin: 0, color: "var(--ink-muted)" }}>
              Rendered pages ready: {pages.length}. Free unlimited watermark-free exports.
            </p>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {(
                [
                  { id: "pdf", label: "Multi-page PDF" },
                  { id: "png", label: "Page 1 PNG (HD)" },
                  { id: "svg", label: "Page 1 SVG" },
                  { id: "zip", label: "ZIP of pages" },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className={exportFormat === opt.id ? "btn btn-primary" : "btn"}
                  onClick={() => setExportFormat(opt.id)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            {exportErr && <div className="status-banner status-error">{exportErr}</div>}
            <button
              type="button"
              className="btn btn-primary"
              disabled={exportBusy}
              onClick={handleDownload}
            >
              {exportBusy ? "Preparing file..." : `Download ${exportFormat.toUpperCase()}`}
            </button>
          </div>
        </ModalFrame>
      )}

      {docsOpen && (
        <ModalFrame title="Documents" onClose={() => setDocsOpen(false)}>
          <div style={{ display: "grid", gap: 12 }}>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label htmlFor="doc-title-input" className="form-label">
                Document title
              </label>
              <input
                id="doc-title-input"
                className="input-control"
                value={saveTitle}
                onChange={(e) => setSaveTitle(e.target.value)}
              />
            </div>
            <button
              type="button"
              className="btn btn-primary"
              disabled={docsLoading}
              onClick={handleSaveDocument}
            >
              {docsLoading ? "Saving..." : "Save current document"}
            </button>
            {docsErr && <div className="status-banner status-error">{docsErr}</div>}
            {savedDocs.length === 0 ? (
              <p style={{ color: "var(--ink-muted)", margin: 0 }}>
                No saved documents yet. Save your active draft above.
              </p>
            ) : (
              <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: 8 }}>
                {savedDocs.map((d) => (
                  <li
                    key={d.id}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      padding: 10,
                      border: "1px solid var(--border-subtle)",
                      borderRadius: "var(--radius-sm)",
                    }}
                  >
                    <span>
                      <strong>{d.title}</strong> ({d.pageCount ?? 1}p)
                    </span>
                    <div style={{ display: "flex", gap: 6 }}>
                      <button
                        type="button"
                        className="btn btn-compact"
                        onClick={async () => {
                          const res = await fetch(`/api/documents/${d.id}`);
                          if (res.ok) {
                            const payload = (await res.json()) as {
                              document: {
                                id: string;
                                title: string;
                                text: string;
                                headerFooter?: PageHeaderFooter;
                              };
                            };
                            setHeaderFooter(payload.document.headerFooter ?? DEFAULT_HEADER_FOOTER);
                            useEditorStore.getState().api?.setHtml(payload.document.text);
                            setDocumentMeta({
                              documentId: payload.document.id,
                              title: payload.document.title,
                            });
                            setDocsOpen(false);
                          }
                        }}
                      >
                        Open
                      </button>
                      <button
                        type="button"
                        className="btn btn-compact"
                        onClick={async () => {
                          await fetch(`/api/documents/${d.id}`, { method: "DELETE" });
                          await loadDocumentsList();
                        }}
                      >
                        Delete
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </ModalFrame>
      )}

      {mathDialog.open && (
        <ModalFrame title="Insert LaTeX formula" onClose={closeMathDialog}>
          <div style={{ display: "grid", gap: 12 }}>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label htmlFor="latex-formula-input" className="form-label">
                LaTeX expression
              </label>
              <input
                id="latex-formula-input"
                className="input-control"
                style={{ fontFamily: "var(--font-mono)" }}
                value={latexInput}
                onChange={(e) => setLatexInput(e.target.value)}
              />
            </div>
            <div
              style={{
                padding: 14,
                border: "1px solid var(--border-subtle)",
                borderRadius: "var(--radius-sm)",
                background: "var(--bg)",
                minHeight: 54,
              }}
              dangerouslySetInnerHTML={{ __html: mathPreviewHtml }}
            />
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                const escaped = latexInput.replace(/"/g, "&quot;");
                useEditorStore
                  .getState()
                  .api?.insertHtml(
                    `<span data-type="inline-math" data-latex="${escaped}" style="color: #1E40AF;">[${latexInput}]</span>&nbsp;`,
                  );
                closeMathDialog();
              }}
            >
              Insert formula
            </button>
          </div>
        </ModalFrame>
      )}

      {importOpen && (
        <ModalFrame title="Import document" onClose={() => setImportOpen(false)}>
          <div style={{ display: "grid", gap: 12 }}>
            <p style={{ margin: 0, color: "var(--ink-muted)" }}>
              Import a local plain text (.txt), Markdown (.md), or HTML (.html) file directly into the editor.
            </p>
            <input
              type="file"
              accept=".txt,.md,.html,.htm"
              aria-label="Choose file to import"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                const text = await file.text();
                const lower = file.name.toLowerCase();
                const htmlBody =
                  lower.endsWith(".html") || lower.endsWith(".htm")
                    ? text
                    : lower.endsWith(".md")
                      ? markdownToHtml(text)
                      : text
                          .split(/\r?\n/)
                          .filter((l) => l.length > 0)
                          .map((l) => `<p>${escapeHtml(l)}</p>`)
                          .join("");
                useEditorStore.getState().api?.setHtml(htmlBody);
                setImportOpen(false);
                pushToast(`Imported ${file.name}`, "success");
              }}
            />
          </div>
        </ModalFrame>
      )}

      {aiWriterOpen && (
        <ModalFrame title="Draft Helper" onClose={() => setAiWriterOpen(false)}>
          <div style={{ display: "grid", gap: 12 }}>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label htmlFor="draft-template-select" className="form-label">
                Template style
              </label>
              <select
                id="draft-template-select"
                className="select-control"
                value={draftTemplate}
                onChange={(e) => setDraftTemplate(e.target.value as typeof draftTemplate)}
              >
                <option value="study">Study outline bullets</option>
                <option value="essay">Structured short essay</option>
                <option value="math">Math &amp; physics practice sheet</option>
                <option value="letter">Personal stationery letter</option>
              </select>
            </div>
            <label htmlFor="ai-writer-topic" className="form-label">
              Topic or note outline
            </label>
            <textarea
              id="ai-writer-topic"
              className="textarea-control"
              value={aiPrompt}
              onChange={(e) => setAiPrompt(e.target.value)}
            />
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                useEditorStore.getState().api?.setHtml(buildDraftHtml());
                setAiWriterOpen(false);
                pushToast("Inserted structured draft.", "success");
              }}
            >
              Insert structured draft
            </button>
          </div>
        </ModalFrame>
      )}

      {shortcutsOpen && (
        <ModalFrame title="Keyboard shortcuts" onClose={() => setShortcutsOpen(false)}>
          <ul style={{ margin: 0, paddingLeft: 18, display: "grid", gap: 8 }}>
            <li>
              <code>Ctrl/Cmd + B</code>: Bold selected text
            </li>
            <li>
              <code>Ctrl/Cmd + U</code>: Underline selected text
            </li>
            <li>
              <code>Escape</code>: Close active dialog or menu
            </li>
            <li>
              <code>Tab</code>: Move across toolbar and style controls
            </li>
          </ul>
        </ModalFrame>
      )}

      {pasteHelpOpen && (
        <ModalFrame title="How paste works" onClose={() => setPasteHelpOpen(false)}>
          <p style={{ margin: 0 }}>
            Click inside the left editor pane and press <code>Ctrl+V</code> (or <code>Cmd+V</code> on macOS). Paragraphs, bold/underline formatting, lists, and tables paste cleanly into the editor.
          </p>
        </ModalFrame>
      )}

      {clearOpen && (
        <ModalFrame title="Clear editor text?" onClose={() => setClearOpen(false)}>
          <div style={{ display: "grid", gap: 12 }}>
            <p style={{ margin: 0 }}>
              This clears the current editor text and preview pages.
            </p>
            <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
              <button type="button" className="btn" onClick={() => setClearOpen(false)}>
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  resetHeaderFooter();
                  useEditorStore.getState().api?.setHtml("");
                  usePreviewStore.getState().clearPreview();
                  setClearOpen(false);
                }}
              >
                Clear text
              </button>
            </div>
          </div>
        </ModalFrame>
      )}
    </>
  );
}
