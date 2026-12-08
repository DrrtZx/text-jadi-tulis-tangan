import { FONT_CATALOG, PAPER_STYLES, getPaperDimensionsMm } from "../catalog";
import {
  buildDynamicGlyphPath,
  fontSupportsChar,
  measureCharAdvance,
  pickGlyphFont,
  resolveFontEnsemble,
  type LoadedHandFont,
} from "../server/fontEngine";
import { getPaperCanvasDataUri } from "../server/paperAssets";
import type {
  FreeMarkStroke,
  HandwritingSettings,
  PageHeaderFooter,
  PaperStyleDefinition,
  RuledGridSpec,
} from "../types";

interface TextRun {
  text: string;
  bold?: boolean;
  underline?: boolean;
  strike?: boolean;
  color?: string;
  isMath?: boolean;
}

export interface TableCell {
  runs: TextRun[];
  isHeader?: boolean;
}

export type LayoutBlock =
  | { kind: "paragraph"; runs: TextRun[]; align?: "left" | "center" | "right"; heading?: number }
  | { kind: "list_item"; bullet: string; runs: TextRun[] }
  | { kind: "table"; rows: TableCell[][] }
  | { kind: "image"; src: string; alt: string };

export interface VectorPathBucket {
  fill: string;
  opacity: number;
  strokeWidth: number;
  d: string;
}

export interface VectorStrokePath {
  d: string;
  stroke: string;
  width: number;
  opacity: number;
}

export interface VectorLineSegment {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  stroke: string;
  width: number;
  opacity: number;
}

export interface EmbeddedRenderImage {
  x: number;
  y: number;
  width: number;
  height: number;
  href: string;
  alt: string;
}

export interface RenderedVectorPage {
  pageNumber: number;
  pageW: number;
  pageH: number;
  outerPad: number;
  sheetW: number;
  sheetH: number;
  ml: number;
  mr: number;
  mt: number;
  mb: number;
  styleDef: PaperStyleDefinition;
  isLandscape: boolean;
  mirrorImage: boolean;
  canvasDataUri: string | null;
  pathBuckets: VectorPathBucket[];
  strokePaths: VectorStrokePath[];
  lines: VectorLineSegment[];
  images: EmbeddedRenderImage[];
  freeMarks: Array<{ color: string; width: number; points: Array<{ x: number; y: number }> }>;
}

function createSeededRng(seed: number): () => number {
  let s = (seed >>> 0) || 461029;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function fmtCoord(n: number): string {
  const r = Math.round(n * 10) / 10;
  return Object.is(r, -0) ? "0" : String(r);
}

/**
 * Generates an organic hand-drawn pen stroke (pure M + cubic C commands so SVG
 * and pdf-lib drawSvgPath render identical natural wrist arch, tremor, and corner overshoots).
 */
function buildHandDrawnLinePath(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  rng: () => number,
  wobbleAmp = 1.4,
  cornerJitter = true,
): string {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  if (len < 1) return "";

  const ux = dx / len;
  const uy = dy / len;
  const nx = -uy;
  const ny = ux;

  const overshootStart = cornerJitter ? (rng() - 0.35) * 3.0 : 0;
  const overshootEnd = cornerJitter ? (rng() - 0.35) * 3.0 : 0;
  const startPerp = (rng() - 0.5) * wobbleAmp * 0.9;
  const endPerp = (rng() - 0.5) * wobbleAmp * 0.9;

  const sx = x1 - ux * overshootStart + nx * startPerp;
  const sy = y1 - uy * overshootStart + ny * startPerp;
  const ex = x2 + ux * overshootEnd + nx * endPerp;
  const ey = y2 + uy * overshootEnd + ny * endPerp;

  const segments = Math.min(Math.max(Math.round(len / 52), 2), 9);
  const archBow = (rng() - 0.5) * wobbleAmp * 1.4;

  const pts: Array<{ x: number; y: number }> = [];
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const bx = sx + (ex - sx) * t;
    const by = sy + (ey - sy) * t;
    const env = Math.sin(t * Math.PI);
    const perp = env * archBow + (i === 0 || i === segments ? 0 : (rng() - 0.5) * wobbleAmp);
    pts.push({ x: bx + nx * perp, y: by + ny * perp });
  }

  const cmds: string[] = [`M${fmtCoord(pts[0].x)} ${fmtCoord(pts[0].y)}`];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(i - 1, 0)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(i + 2, pts.length - 1)];

    const c1x = p1.x + (p2.x - p0.x) / 6;
    const c1y = p1.y + (p2.y - p0.y) / 6;
    const c2x = p2.x - (p3.x - p1.x) / 6;
    const c2y = p2.y - (p3.y - p1.y) / 6;
    cmds.push(
      `C${fmtCoord(c1x)} ${fmtCoord(c1y)} ${fmtCoord(c2x)} ${fmtCoord(c2y)} ${fmtCoord(p2.x)} ${fmtCoord(p2.y)}`,
    );
  }
  return cmds.join("");
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function decodeHtmlEntities(str: string): string {
  return str
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

function normalizeColor(raw: string | undefined): string | undefined {
  if (!raw) return undefined;
  const trimmed = raw.trim();
  if (/^#[0-9a-f]{3}$/i.test(trimmed)) {
    return `#${trimmed[1]}${trimmed[1]}${trimmed[2]}${trimmed[2]}${trimmed[3]}${trimmed[3]}`.toUpperCase();
  }
  if (/^#[0-9a-f]{6}$/i.test(trimmed)) {
    return trimmed.toUpperCase();
  }
  const rgbMatch = trimmed.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);
  if (rgbMatch) {
    const hex = [rgbMatch[1], rgbMatch[2], rgbMatch[3]]
      .map((n) => Math.min(Math.max(Number(n), 0), 255).toString(16).padStart(2, "0"))
      .join("");
    return `#${hex}`.toUpperCase();
  }
  return undefined;
}

/**
 * Extracts a brace-balanced argument starting at `idx` (which points at `{`).
 */
function readBraceGroup(str: string, idx: number): { content: string; nextIdx: number } | null {
  if (str[idx] !== "{") return null;
  let depth = 0;
  let i = idx;
  while (i < str.length) {
    if (str[i] === "\\" && i + 1 < str.length) {
      i += 2;
      continue;
    }
    if (str[i] === "{") depth++;
    else if (str[i] === "}") {
      depth--;
      if (depth === 0) {
        return { content: str.slice(idx + 1, i), nextIdx: i + 1 };
      }
    }
    i++;
  }
  return null;
}

function replaceLatexMacro2(
  str: string,
  macro: string,
  formatter: (a: string, b: string) => string,
): string {
  let out = str;
  let guard = 0;
  while (guard++ < 30) {
    const idx = out.indexOf(macro);
    if (idx === -1) break;
    let cursor = idx + macro.length;
    while (cursor < out.length && /\s/.test(out[cursor])) cursor++;
    const g1 = readBraceGroup(out, cursor);
    if (!g1) break;
    let cursor2 = g1.nextIdx;
    while (cursor2 < out.length && /\s/.test(out[cursor2])) cursor2++;
    const g2 = readBraceGroup(out, cursor2);
    if (!g2) break;
    out = out.slice(0, idx) + formatter(g1.content, g2.content) + out.slice(g2.nextIdx);
  }
  return out;
}

function replaceLatexMacro1(
  str: string,
  macro: string,
  formatter: (a: string) => string,
): string {
  let out = str;
  let guard = 0;
  while (guard++ < 30) {
    const idx = out.indexOf(macro);
    if (idx === -1) break;
    let cursor = idx + macro.length;
    while (cursor < out.length && /\s/.test(out[cursor])) cursor++;
    const g1 = readBraceGroup(out, cursor);
    if (!g1) break;
    out = out.slice(0, idx) + formatter(g1.content) + out.slice(g1.nextIdx);
  }
  return out;
}

export function formatLatexToReadable(latex: string): string {
  let s = latex.replace(/\{,\}/g, ",");
  s = replaceLatexMacro2(s, "\\dfrac", (a, b) => `(${a}) / (${b})`);
  s = replaceLatexMacro2(s, "\\tfrac", (a, b) => `(${a})/(${b})`);
  s = replaceLatexMacro2(s, "\\frac", (a, b) => `(${a}) / (${b})`);
  s = replaceLatexMacro1(s, "\\sqrt", (a) => `√(${a})`);
  s = replaceLatexMacro1(s, "\\text", (a) => a);
  s = replaceLatexMacro1(s, "\\mathrm", (a) => a);

  const symbolMap: Array<[RegExp, string]> = [
    [/\\left\[/g, "["],
    [/\\right\]/g, "]"],
    [/\\left\(/g, "("],
    [/\\right\)/g, ")"],
    [/\\left\|/g, "|"],
    [/\\right\|/g, "|"],
    [/\\times/g, "×"],
    [/\\div/g, "÷"],
    [/\\cdot/g, "·"],
    [/\\pm/g, "±"],
    [/\\rightarrow/g, "→"],
    [/\\to\b/g, "→"],
    [/\\leftarrow/g, "←"],
    [/\\neq/g, "≠"],
    [/\\leq/g, "≤"],
    [/\\geq/g, "≥"],
    [/\\approx/g, "≈"],
    [/\\infty/g, "∞"],
    [/\\int/g, "∫"],
    [/\\sum/g, "∑"],
    [/\\alpha/g, "α"],
    [/\\beta/g, "β"],
    [/\\gamma/g, "γ"],
    [/\\delta/g, "δ"],
    [/\\theta/g, "θ"],
    [/\\lambda/g, "λ"],
    [/\\pi/g, "π"],
    [/\\sigma/g, "σ"],
    [/\\phi/g, "φ"],
    [/\\omega/g, "ω"],
    [/\\Delta/g, "Δ"],
    [/\\Omega/g, "Ω"],
    [/\\,/g, " "],
    [/\\;/g, " "],
    [/\\:/g, " "],
  ];
  for (const [re, rep] of symbolMap) {
    s = s.replace(re, rep);
  }

  s = s
    .replace(/\^\{2\}|\^2/g, "²")
    .replace(/\^\{3\}|\^3/g, "³")
    .replace(/\^\{n\}|\^n/g, "ⁿ")
    .replace(/_\{0\}|_0/g, "₀")
    .replace(/_\{1\}|_1/g, "₁")
    .replace(/_\{2\}|_2/g, "₂")
    .replace(/_\{3\}|_3/g, "₃")
    .replace(/_\{6\}|_6/g, "₆")
    .replace(/_\{12\}/g, "₁₂")
    .replace(/[{}]/g, "")
    .replace(/\\/g, "")
    .replace(/\s+/g, " ")
    .trim();

  return s;
}

function parseInlineRuns(
  htmlFragment: string,
  inherited: Omit<TextRun, "text"> = {},
): TextRun[] {
  const runs: TextRun[] = [];
  const tokenRegex =
    /<span[^>]*data-latex="([^"]*)"[^>]*>[\s\S]*?<\/span>|<(strong|b|u|s|del|font|span)([^>]*)>([\s\S]*?)<\/\2>|<br\s*\/?>|([^<]+)/gi;
  let m: RegExpExecArray | null;
  while ((m = tokenRegex.exec(htmlFragment)) !== null) {
    if (m[1] !== undefined) {
      runs.push({
        text: formatLatexToReadable(decodeHtmlEntities(m[1])),
        isMath: true,
        color: inherited.color ?? "#1E40AF",
      });
    } else if (m[2]) {
      const tag = m[2].toLowerCase();
      const attrs = m[3] ?? "";
      const colorAttr =
        attrs.match(/color:\s*([^;"']+)/i)?.[1] ??
        attrs.match(/\bcolor=["']([^"']+)["']/i)?.[1];
      const nextColor = normalizeColor(colorAttr) ?? inherited.color;
      const nextProps: Omit<TextRun, "text"> = {
        ...inherited,
        bold: inherited.bold || tag === "strong" || tag === "b",
        underline: inherited.underline || tag === "u",
        strike: inherited.strike || tag === "s" || tag === "del",
        color: nextColor,
      };
      runs.push(...parseInlineRuns(m[4] ?? "", nextProps));
    } else if (m[5]) {
      const plain = decodeHtmlEntities(m[5]);
      if (plain) runs.push({ ...inherited, text: plain });
    } else {
      runs.push({ text: "\n" });
    }
  }
  return runs;
}

function parsePipeRowCells(line: string): string[] | null {
  const trimmed = line.trim();
  if (!trimmed.includes("|")) return null;
  let inner = trimmed;
  if (inner.startsWith("|")) inner = inner.slice(1);
  if (inner.endsWith("|")) inner = inner.slice(0, -1);
  const parts = inner.split("|").map((p) => p.trim());
  return parts.length >= 2 ? parts : null;
}

function isMarkdownSeparatorRow(line: string): boolean {
  const trimmed = line.trim();
  if (!trimmed.includes("-") || !trimmed.includes("|")) return false;
  const cells = parsePipeRowCells(trimmed);
  if (!cells) return false;
  return cells.every((c) => /^:?-{2,}:?$/.test(c));
}

function convertInlineCellMarkdown(raw: string): TextRun[] {
  const formatted = raw
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/__([^_]+)__/g, "<u>$1</u>")
    .replace(/~~([^~]+)~~/g, "<s>$1</s>");
  const runs = parseInlineRuns(formatted);
  return runs.length > 0 ? runs : [{ text: "" }];
}

function splitMultiLinePipeParagraphs(blocks: LayoutBlock[]): LayoutBlock[] {
  const expanded: LayoutBlock[] = [];
  for (const b of blocks) {
    if (b.kind !== "paragraph") {
      expanded.push(b);
      continue;
    }
    const rawText = b.runs.map((r) => r.text).join("");
    if (rawText.includes("\n")) {
      const subLines = rawText.split(/\r?\n/);
      const pipeLines = subLines.filter((l) => l.trim().includes("|"));
      if (pipeLines.length >= 2) {
        for (const sl of subLines) {
          if (sl.trim()) {
            expanded.push({ kind: "paragraph", runs: [{ text: sl.trim() }], align: b.align });
          }
        }
        continue;
      }
    }
    expanded.push(b);
  }
  return expanded;
}

function collapsePipeTableParagraphs(rawBlocks: LayoutBlock[]): LayoutBlock[] {
  const blocks = splitMultiLinePipeParagraphs(rawBlocks);
  const out: LayoutBlock[] = [];
  let i = 0;

  while (i < blocks.length) {
    const cur = blocks[i];
    if (cur.kind !== "paragraph") {
      out.push(cur);
      i++;
      continue;
    }

    const firstText = cur.runs.map((r) => r.text).join("").trim();
    const firstCells = parsePipeRowCells(firstText);
    if (!firstCells || (!firstText.startsWith("|") && !(i + 1 < blocks.length && blocks[i + 1].kind === "paragraph" && isMarkdownSeparatorRow(blocks[i + 1].kind === "paragraph" ? (blocks[i + 1] as { runs: TextRun[] }).runs.map((r) => r.text).join("") : "")))) {
      out.push(cur);
      i++;
      continue;
    }

    const candidateIndices: number[] = [i];
    let j = i + 1;
    let hasSeparator = isMarkdownSeparatorRow(firstText);

    while (j < blocks.length && blocks[j].kind === "paragraph") {
      const t = (blocks[j] as { kind: "paragraph"; runs: TextRun[] }).runs
        .map((r) => r.text)
        .join("")
        .trim();
      const cells = parsePipeRowCells(t);
      if (!cells) break;
      if (isMarkdownSeparatorRow(t)) {
        hasSeparator = true;
        candidateIndices.push(j);
        j++;
        continue;
      }
      if (!t.startsWith("|") && !hasSeparator) break;
      if (Math.abs(cells.length - firstCells.length) > 1 && !hasSeparator) break;
      candidateIndices.push(j);
      j++;
    }

    if (candidateIndices.length >= 2 && (hasSeparator || candidateIndices.every((idx) => (blocks[idx] as { runs: TextRun[] }).runs.map((r) => r.text).join("").trim().startsWith("|")))) {
      const tableRows: TableCell[][] = [];
      let sepIndex = -1;
      const lineTexts = candidateIndices.map((idx) =>
        (blocks[idx] as { runs: TextRun[] }).runs.map((r) => r.text).join("").trim(),
      );
      sepIndex = lineTexts.findIndex((t) => isMarkdownSeparatorRow(t));

      lineTexts.forEach((lt, rPos) => {
        if (rPos === sepIndex) return;
        const rawCells = parsePipeRowCells(lt);
        if (!rawCells) return;
        const isHdr = sepIndex > 0 ? rPos < sepIndex : rPos === 0;
        tableRows.push(
          rawCells.map((cellTxt) => ({
            runs: convertInlineCellMarkdown(cellTxt),
            isHeader: isHdr,
          })),
        );
      });

      if (tableRows.length >= 1) {
        out.push({ kind: "table", rows: tableRows });
        i = j;
        continue;
      }
    }

    out.push(cur);
    i++;
  }

  return out;
}

export function parseHtmlToBlocks(html: string): LayoutBlock[] {
  const blocks: LayoutBlock[] = [];
  const cleaned = html
    .replace(/<colgroup>[\s\S]*?<\/colgroup>/gi, "")
    .trim();

  if (!cleaned) return blocks;

  const blockRegex =
    /<table[^>]*>([\s\S]*?)<\/table>|<(ul|ol)[^>]*>([\s\S]*?)<\/\2>|<img\b([^>]*)>|<(p|div|h1|h2|h3)([^>]*)>([\s\S]*?)<\/\5>/gi;
  let match: RegExpExecArray | null;
  let lastIdx = 0;

  while ((match = blockRegex.exec(cleaned)) !== null) {
    if (match.index > lastIdx) {
      const loose = decodeHtmlEntities(
        cleaned.slice(lastIdx, match.index).replace(/<[^>]+>/g, "").trim(),
      );
      if (loose) blocks.push({ kind: "paragraph", runs: [{ text: loose }] });
    }
    lastIdx = blockRegex.lastIndex;

    if (match[1] !== undefined) {
      const rows: TableCell[][] = [];
      const trRegex = /<tr[^>]*>([\s\S]*?)<\/tr>/gi;
      let tr: RegExpExecArray | null;
      while ((tr = trRegex.exec(match[1])) !== null) {
        const cells: TableCell[] = [];
        const cellRegex = /<(th|td)[^>]*>([\s\S]*?)<\/\1>/gi;
        let cell: RegExpExecArray | null;
        while ((cell = cellRegex.exec(tr[1])) !== null) {
          const isTh = cell[1].toLowerCase() === "th";
          const innerHtml = cell[2].replace(/<\/?(?:p|div)[^>]*>/gi, " ").trim();
          const parsedRuns = parseInlineRuns(innerHtml);
          cells.push({
            runs: parsedRuns.length > 0 ? parsedRuns : [{ text: "" }],
            isHeader: isTh,
          });
        }
        if (cells.length > 0) rows.push(cells);
      }
      if (rows.length > 0) blocks.push({ kind: "table", rows });
    } else if (match[2] && match[3] !== undefined) {
      const ordered = match[2].toLowerCase() === "ol";
      const liRegex = /<li[^>]*>([\s\S]*?)<\/li>/gi;
      let li: RegExpExecArray | null;
      let idx = 1;
      while ((li = liRegex.exec(match[3])) !== null) {
        const runs = parseInlineRuns(li[1]);
        if (runs.length > 0) {
          blocks.push({
            kind: "list_item",
            bullet: ordered ? `${idx}.` : "•",
            runs,
          });
          idx++;
        }
      }
    } else if (match[4] !== undefined) {
      const attrs = match[4];
      const src = attrs.match(/\bsrc=["']([^"']+)["']/i)?.[1];
      const alt = attrs.match(/\balt=["']([^"']*)["']/i)?.[1] ?? "Inserted image";
      if (src) blocks.push({ kind: "image", src, alt });
    } else if (match[5]) {
      const tag = match[5].toLowerCase();
      const attrs = match[6] ?? "";
      const bodyHtml = match[7] ?? "";

      // Unwrap block containers (e.g. Chrome contentEditable <div><table>...</table></div>)
      if ((tag === "div" || tag === "p") && /<(?:table|ul|ol|div|p|h1|h2|h3)\b/i.test(bodyHtml)) {
        blocks.push(...parseHtmlToBlocks(bodyHtml));
        continue;
      }

      // Check if paragraph wraps a standalone image
      const nestedImg = bodyHtml.match(/<img\b([^>]*)>/i);
      if (nestedImg && !bodyHtml.replace(/<[^>]+>/g, "").trim()) {
        const src = nestedImg[1].match(/\bsrc=["']([^"']+)["']/i)?.[1];
        const alt = nestedImg[1].match(/\balt=["']([^"']*)["']/i)?.[1] ?? "Inserted image";
        if (src) {
          blocks.push({ kind: "image", src, alt });
          continue;
        }
      }
      const alignMatch =
        attrs.match(/text-align:\s*(left|center|right)/i) ??
        attrs.match(/\balign=["'](left|center|right)["']/i);
      const align = alignMatch ? (alignMatch[1].toLowerCase() as "left" | "center" | "right") : "left";
      const heading = tag.startsWith("h") ? Number(tag.slice(1)) : undefined;
      const runs = parseInlineRuns(bodyHtml);
      if (runs.length > 0) {
        blocks.push({
          kind: "paragraph",
          runs,
          align,
          heading,
        });
      }
    }
  }

  if (lastIdx < cleaned.length) {
    const tail = decodeHtmlEntities(
      cleaned.slice(lastIdx).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim(),
    );
    if (tail) blocks.push({ kind: "paragraph", runs: [{ text: tail }] });
  }

  return collapsePipeTableParagraphs(blocks);
}

const INK_OPACITY_BUCKETS = [0.85, 0.89, 0.93, 0.96, 0.99];

const SYMBOL_FALLBACK_MAP: Record<string, string> = {
  "₀": "0",
  "₁": "1",
  "₂": "2",
  "₃": "3",
  "₄": "4",
  "₅": "5",
  "₆": "6",
  "₇": "7",
  "₈": "8",
  "₉": "9",
  "ⁿ": "n",
  Δ: "Delta ",
  "→": "->",
  "←": "<-",
  "≤": "<=",
  "≥": ">=",
  "≠": "!=",
  "≈": "~=",
  "√": "sqrt",
  "×": "x",
  "·": ".",
  "±": "+/-",
  "∞": "inf",
  "∑": "Sum",
  "∫": "Int",
  π: "pi",
  θ: "theta",
  α: "a",
  β: "b",
  λ: "lambda",
  μ: "u",
  Ω: "Ohm",
};

function expandUnsupportedSymbols(
  word: string,
  ensemble: ReturnType<typeof resolveFontEnsemble>,
): string[] {
  const allFonts = [...ensemble.primaryGroup, ...ensemble.fallbackGroup];
  const out: string[] = [];
  for (const ch of Array.from(word)) {
    const supported = allFonts.some((f) => fontSupportsChar(f, ch));
    if (supported) {
      out.push(ch);
    } else if (SYMBOL_FALLBACK_MAP[ch]) {
      out.push(...Array.from(SYMBOL_FALLBACK_MAP[ch]));
    } else {
      out.push(ch);
    }
  }
  return out;
}

function computeWritableBox(
  pageW: number,
  pageH: number,
  outerPad: number,
  styleDef: PaperStyleDefinition,
  settings: HandwritingSettings,
  scale: number,
) {
  const sheetW = pageW - outerPad * 2;
  const sheetH = pageH - outerPad * 2;
  const isLandscape = pageW > pageH;

  let boxX = outerPad;
  let boxY = outerPad;
  let boxW = sheetW;
  let boxH = sheetH;

  if (styleDef.pageBox) {
    const b = styleDef.pageBox;
    const mapped = isLandscape
      ? {
          xPct: 1 - (b.yPct + b.hPct),
          yPct: b.xPct,
          wPct: b.hPct,
          hPct: b.wPct,
        }
      : b;
    boxX = outerPad + mapped.xPct * sheetW;
    boxY = outerPad + mapped.yPct * sheetH;
    boxW = mapped.wPct * sheetW;
    boxH = mapped.hPct * sheetH;
  }

  const ratioScale = boxW / Math.max(pageW, 1);
  const ml = boxX + settings.general.margin_left * scale * ratioScale;
  const mr = settings.general.margin_right * scale * ratioScale;
  const mt = boxY + settings.general.margin_top * scale * (boxH / Math.max(pageH, 1));
  const mb = settings.general.margin_bottom * scale * (boxH / Math.max(pageH, 1));
  const contentW = Math.max(boxX + boxW - mr - ml, 100);
  const bottomLimit = boxY + boxH - mb;

  return { sheetW, sheetH, isLandscape, boxX, boxY, boxW, boxH, ml, mr, mt, mb, contentW, bottomLimit };
}

/**
 * Shared vector layout & dynamic multi-font handwriting synthesis engine used
 * identically by SVG preview rendering and PDF export.
 */
export function layoutHandwritingDocument(
  html: string,
  settings: HandwritingSettings,
  freeMarks: FreeMarkStroke[] = [],
  headerFooter?: PageHeaderFooter,
): RenderedVectorPage[] {
  const { widthMm, heightMm } = getPaperDimensionsMm(
    settings.paper.format_id,
    settings.paper.orientation,
  );

  // 3.78 px/mm -> A4 portrait ~794x1123 SVG user units
  const scale = 3.78;
  const pageW = Math.round(widthMm * scale);
  const pageH = Math.round(heightMm * scale);

  const fontDef =
    FONT_CATALOG.find((f) => String(f.id) === String(settings.font.family)) ??
    FONT_CATALOG.find((f) => f.id === 7) ??
    FONT_CATALOG[0];
  const styleDef =
    PAPER_STYLES.find((s) => s.id === settings.paper.style_id) ?? PAPER_STYLES[0];

  const isPhoto = styleDef.mode === "photo";
  const outerPad = isPhoto && !styleDef.canvasAsset ? 24 : 0;

  const box = computeWritableBox(pageW, pageH, outerPad, styleDef, settings, scale);
  const { sheetW, sheetH, isLandscape } = box;

  const enableMultiFont = Boolean(settings.effects.enable_handwriting_variation);
  const variationAmount = Math.min(Math.max(settings.effects.handwriting_variation_amount ?? 0.7, 0), 1);
  const ensemble = resolveFontEnsemble(settings.font.family, enableMultiFont);

  const rawFontPx = Math.min(Math.max(settings.font.size * 0.86, 13), 52);
  const baseFontSize = styleDef.pageBox ? rawFontPx * Math.max(box.boxW / pageW, 0.58) : rawFontPx;
  const lineH = baseFontSize * settings.font.line_height;
  const defaultInkColor = normalizeColor(settings.font.color) ?? "#1C212E";

  const ruledSpec: RuledGridSpec | undefined =
    !isLandscape && styleDef.ruledGrid ? styleDef.ruledGrid : undefined;

  const leftRuleX = ruledSpec ? pageW * ruledSpec.leftMarginLinePct : 0;
  const ml = ruledSpec ? Math.max(box.ml, leftRuleX + 10) : box.ml;
  const contentW = Math.max(box.boxX + box.boxW - box.mr - ml, 100);

  const hdrLeftLines = (headerFooter?.headerLeft ?? "")
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .slice(0, 3);
  const hdrRightLines = (headerFooter?.headerRight ?? "")
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .slice(0, 3);
  const hasHeader = hdrLeftLines.length > 0 || hdrRightLines.length > 0;
  const hasFooter = Boolean(
    headerFooter && (headerFooter.footerLeft.trim() || headerFooter.footerRight.trim()),
  );

  const hdrFontSize = Math.min(baseFontSize * 0.84, 21);
  const hdrStep = hdrFontSize * 1.18;
  const ftrFontSize = Math.min(baseFontSize * 0.8, 19);

  const ruledStartY = ruledSpec ? pageH * ruledSpec.firstBodyLinePct - 2.6 : 0;
  const ruledStepY = ruledSpec ? pageH * ruledSpec.lineStepPct : 0;
  const headerMaxLines = Math.max(hdrLeftLines.length, hdrRightLines.length);

  const unruledHeaderBottom = hasHeader
    ? box.boxY + 18 + headerMaxLines * hdrStep + 10
    : box.mt;
  const bodyStartY = ruledSpec
    ? ruledStartY
    : Math.max(box.mt + baseFontSize, unruledHeaderBottom + baseFontSize * 0.8);

  const bottomLimit = ruledSpec
    ? pageH * ruledSpec.lastBodyLinePct + 3
    : hasFooter
      ? Math.min(box.bottomLimit, box.boxY + box.boxH - Math.max(box.mb, ftrFontSize * 1.9))
      : box.bottomLimit;

  const advanceLineY = (y: number, fSize: number, effLineH: number): number => {
    if (!ruledSpec || ruledStepY <= 0) return y + effLineH;
    const slots = Math.max(1, Math.ceil((fSize * 0.92) / ruledStepY));
    return y + slots * ruledStepY;
  };

  const snapToNextRuledLine = (y: number): number => {
    if (!ruledSpec || ruledStepY <= 0) return y;
    const slot = Math.ceil((y - ruledStartY - 0.5) / ruledStepY);
    return ruledStartY + Math.max(0, slot) * ruledStepY;
  };

  const rng = createSeededRng(settings.general.variation_seed);
  const blocks = parseHtmlToBlocks(html);

  const canvasDataUri =
    styleDef.canvasAsset && !settings.general.transparent
      ? getPaperCanvasDataUri(styleDef.canvasAsset)
      : null;

  interface BucketAccumulator {
    bucketMap: Map<string, VectorPathBucket>;
    strokePaths: VectorStrokePath[];
    lines: VectorLineSegment[];
    images: EmbeddedRenderImage[];
  }

  const pageAccs: BucketAccumulator[] = [
    { bucketMap: new Map(), strokePaths: [], lines: [], images: [] },
  ];

  let activePageIdx = 0;
  let curY = bodyStartY;

  const ensureSpace = (needed: number) => {
    if (curY + needed > bottomLimit) {
      pageAccs.push({ bucketMap: new Map(), strokePaths: [], lines: [], images: [] });
      activePageIdx = pageAccs.length - 1;
      curY = bodyStartY;
    }
  };

  const currentPage = () => pageAccs[activePageIdx];

  const appendPath = (fill: string, opacity: number, strokeWidth: number, fragment: string) => {
    if (!fragment) return;
    const p = currentPage();
    const key = `${fill}|${opacity.toFixed(2)}|${strokeWidth.toFixed(2)}`;
    let bucket = p.bucketMap.get(key);
    if (!bucket) {
      bucket = { fill, opacity, strokeWidth, d: "" };
      p.bucketMap.set(key, bucket);
    }
    bucket.d += fragment;
  };

  const appendStrokePath = (sp: VectorStrokePath) => {
    if (sp.d) currentPage().strokePaths.push(sp);
  };

  const appendLine = (seg: VectorLineSegment) => {
    currentPage().lines.push(seg);
  };

  interface GlyphPlan {
    ch: string;
    font: LoadedHandFont;
    advance: number;
    run: TextRun;
  }

  let lastPrimaryIdx = -1;
  let prevChar = "";
  let prevFont: LoadedHandFont | null = null;

  const planRunTokens = (
    runs: TextRun[],
    prefix: string,
    fSize: number,
  ): Array<{ glyphs: GlyphPlan[]; width: number; isSpace: boolean; isNewline: boolean }> => {
    const words: Array<{ glyphs: GlyphPlan[]; width: number; isSpace: boolean; isNewline: boolean }> = [];
    const expandedRuns: TextRun[] = prefix
      ? [{ text: prefix, bold: true, color: runs[0]?.color }, ...runs]
      : runs;

    for (const run of expandedRuns) {
      if (run.text === "\n") {
        words.push({ glyphs: [], width: 0, isSpace: false, isNewline: true });
        prevChar = "";
        prevFont = null;
        continue;
      }
      const chunks = run.text.split(/(\s+)/);
      for (const chunk of chunks) {
        if (!chunk) continue;
        const isSpace = /^\s+$/.test(chunk);
        if (isSpace) {
          const spFont = ensemble.primaryGroup[0];
          const baseAdv = measureCharAdvance(spFont, " ", null, "", fSize);
          const w = chunk.length * (baseAdv + settings.font.word_spacing * 0.45);
          words.push({
            glyphs: [{ ch: " ", font: spFont, advance: w, run }],
            width: w,
            isSpace: true,
            isNewline: false,
          });
          prevChar = " ";
          prevFont = spFont;
          continue;
        }

        const glyphs: GlyphPlan[] = [];
        let wordW = 0;
        for (const ch of expandUnsupportedSymbols(chunk, ensemble)) {
          const picked = pickGlyphFont(
            ch,
            ensemble,
            lastPrimaryIdx,
            prevChar,
            enableMultiFont,
            variationAmount,
            rng,
          );
          lastPrimaryIdx = picked.chosenPrimaryIdx;
          const adv =
            measureCharAdvance(picked.font, ch, prevFont, prevChar, fSize) +
            settings.font.letter_spacing * 0.35;
          const jitterAdv = adv * (1 + (rng() - 0.5) * 0.05);
          glyphs.push({ ch, font: picked.font, advance: jitterAdv, run });
          wordW += jitterAdv;
          prevChar = ch;
          prevFont = picked.font;
        }
        words.push({ glyphs, width: wordW, isSpace: false, isNewline: false });
      }
    }
    return words;
  };

  const renderGlyphPlanLine = (
    lineWords: Array<{ glyphs: GlyphPlan[]; width: number }>,
    align: "left" | "center" | "right",
    indent: number,
    fSize: number,
    lineBaselineY: number,
    isHeading: boolean,
    zoneLeftX = ml,
    zoneWidth = contentW,
    suppressLineJitter = false,
  ) => {
    const lineTotalW = lineWords.reduce((sum, w) => sum + w.width, 0);
    const availableW = Math.max(zoneWidth - indent, 40);
    let alignOffset = 0;
    if (align === "center") {
      alignOffset = Math.max((availableW - lineTotalW) * 0.5, 0);
    } else if (align === "right") {
      alignOffset = Math.max(availableW - lineTotalW, 0);
    }

    const lineStartJitter =
      !suppressLineJitter && align === "left" && settings.effects.enable_natural_line_starts
        ? (rng() - 0.5) * 10 * settings.effects.natural_line_starts_amount
        : 0;
    const lineSpaceJitter =
      !suppressLineJitter && settings.effects.enable_natural_line_spacing
        ? (rng() - 0.5) * 5 * settings.effects.natural_line_spacing_amount
        : 0;

    let cursorX = zoneLeftX + indent + alignOffset + lineStartJitter;
    const lineWavePhase = rng() * Math.PI * 2;
    const lineWaveFreq = 0.012 + rng() * 0.01;
    const wordAmp = settings.effects.enable_word_placement
      ? 2.4 * (0.4 + settings.effects.word_placement_amount)
      : 0;
    const rotRange = settings.general.enable_letter_rotation
      ? Math.min(Math.max(settings.general.letter_rotation_range, 0), 12) * 0.28
      : 0;

    const lineSlopeTilt = (rng() - 0.5) * 0.004;
    const lineStartX = cursorX;

    for (const word of lineWords) {
      const wordOffsetY = settings.effects.enable_word_placement
        ? (rng() - 0.5) * 1.4 * settings.effects.word_placement_amount
        : 0;

      // Track underline/strikethrough span per run
      let spanStartX = cursorX;
      let prevRun: TextRun | null = null;

      const flushDecoration = (endX: number, yPos: number, run: TextRun | null) => {
        if (!run || endX <= spanStartX) return;
        const color =
          run.color ?? (run.isMath && defaultInkColor === "#1C212E" ? "#1E40AF" : defaultInkColor);
        if (run.underline) {
          const uY = yPos + 3.4;
          appendStrokePath({
            d: buildHandDrawnLinePath(spanStartX, uY, endX, uY, rng, 0.85, false),
            stroke: color,
            width: 1.25,
            opacity: 0.9,
          });
        }
        if (run.strike) {
          const sY = yPos - fSize * 0.28;
          appendStrokePath({
            d: buildHandDrawnLinePath(spanStartX, sY, endX, sY, rng, 0.9, false),
            stroke: "#B91C1C",
            width: 1.45,
            opacity: 0.92,
          });
        }
      };

      for (const gp of word.glyphs) {
        if (prevRun && gp.run !== prevRun) {
          flushDecoration(cursorX, lineBaselineY + lineSpaceJitter, prevRun);
          spanStartX = cursorX;
        }
        prevRun = gp.run;

        if (!/^\s+$/.test(gp.ch)) {
          const waveY = Math.sin(cursorX * lineWaveFreq + lineWavePhase) * wordAmp;
          const slopeY = (cursorX - lineStartX) * lineSlopeTilt;
          const charJitterY = settings.effects.enable_alternate_forms ? (rng() - 0.5) * 1.3 : 0;
          const glyphY = lineBaselineY + lineSpaceJitter + wordOffsetY + waveY + slopeY + charJitterY;

          const altScale = settings.effects.enable_alternate_forms ? 0.045 : 0;
          const scaleX = 1 + (rng() - 0.5) * 2 * altScale;
          const scaleY = 1 + (rng() - 0.5) * 2 * altScale;
          const rotateDeg = rotRange > 0 ? (rng() - 0.5) * 2 * rotRange : 0;
          const skewXDeg =
            fontDef.slantDeg +
            (settings.effects.enable_alternate_forms ? (rng() - 0.5) * 3 : 0) +
            (gp.run.isMath ? 4 : 0);
          const perturbationPx = settings.effects.enable_alternate_forms
            ? 0.28 * (fSize / 22)
            : 0;

          const d = buildDynamicGlyphPath(gp.font, gp.ch, {
            originX: cursorX,
            originY: glyphY,
            fontSize: fSize,
            scaleX,
            scaleY,
            rotateDeg,
            skewXDeg,
            perturbationPx,
            rng,
          });

          const fill =
            gp.run.color ??
            (gp.run.isMath && defaultInkColor === "#1C212E" ? "#1E40AF" : defaultInkColor);
          const opacity = settings.effects.enable_inkflow
            ? INK_OPACITY_BUCKETS[Math.floor(rng() * INK_OPACITY_BUCKETS.length)]
            : 0.94;
          const heavyStyle = ensemble.styleWeight >= 700;
          const isBold = Boolean(gp.run.bold || isHeading);
          const boldStroke = heavyStyle
            ? gp.font.baseWeight >= 700
              ? isBold
                ? 0.25
                : 0.1
              : isBold
                ? 0.62
                : 0.42
            : isBold
              ? gp.font.baseWeight >= 700
                ? 0.18
                : 0.42
              : 0;

          appendPath(fill, opacity, boldStroke, d);
        }

        cursorX += gp.advance;
      }

      if (prevRun && (prevRun.underline || prevRun.strike)) {
        flushDecoration(cursorX, lineBaselineY + lineSpaceJitter, prevRun);
      }
    }
  };

  for (const block of blocks) {
    if (block.kind === "image") {
      let href = block.src;
      if (href.startsWith("/assets/")) {
        href = getPaperCanvasDataUri(href) ?? href;
      }
      if (href.startsWith("data:image/")) {
        const imgW = Math.min(contentW * 0.72, 340);
        const imgH = Math.round(imgW * 0.65);
        ensureSpace(imgH + 12);
        currentPage().images.push({
          x: ml,
          y: curY - baseFontSize * 0.65,
          width: imgW,
          height: imgH,
          href,
          alt: block.alt,
        });
        curY = snapToNextRuledLine(curY + imgH + lineH * 0.45);
      }
      continue;
    }

    if (block.kind === "table") {
      const colCount = Math.max(...block.rows.map((r) => r.length), 1);
      const cellSize = baseFontSize * 0.84;
      const cellLineH = Math.max(cellSize * 1.28, lineH * 0.92);
      const cellPadX = 8;
      const cellPadY = 6;

      // Measure desired column widths proportionally from real cell content
      const colMaxTextW = new Array<number>(colCount).fill(36);
      block.rows.forEach((row) => {
        row.forEach((cell, cIdx) => {
          const toks = planRunTokens(cell.runs, "", cellSize);
          const w = toks.reduce((sum, t) => sum + t.width, 0) + cellPadX * 2 + 8;
          if (w > colMaxTextW[cIdx]) colMaxTextW[cIdx] = w;
        });
      });

      const rawTotalW = colMaxTextW.reduce((s, w) => s + w, 0);
      const minTableW = Math.min(contentW, colCount * 76);
      const targetTableW = Math.min(contentW, Math.max(rawTotalW, minTableW));
      const colWidths = colMaxTextW.map((w) =>
        Math.max((w / Math.max(rawTotalW, 1)) * targetTableW, 44),
      );
      // Re-normalize to exact targetTableW
      const normSum = colWidths.reduce((s, w) => s + w, 0);
      const finalColWidths = colWidths.map((w) => (w / normSum) * targetTableW);
      const colLeftX: number[] = [0];
      for (let c = 0; c < colCount; c++) {
        colLeftX.push(colLeftX[c] + finalColWidths[c]);
      }
      const totalW = colLeftX[colCount];

      // Wrap each cell's runs into wrapped lines and compute exact row heights
      const wrappedTable = block.rows.map((row) =>
        Array.from({ length: colCount }, (_, cIdx) => {
          const cell = row[cIdx] ?? { runs: [{ text: "" }], isHeader: false };
          const maxCellTextW = Math.max(finalColWidths[cIdx] - cellPadX * 2, 24);
          const toks = planRunTokens(cell.runs, "", cellSize);
          const lines: Array<Array<{ glyphs: GlyphPlan[]; width: number }>> = [[]];
          let lineW = 0;
          for (const tok of toks) {
            if (tok.isNewline) {
              lines.push([]);
              lineW = 0;
              continue;
            }
            const last = lines[lines.length - 1];
            if (lineW + tok.width > maxCellTextW && last.length > 0) {
              lines.push([]);
              lineW = 0;
              if (tok.isSpace) continue;
            }
            lines[lines.length - 1].push(tok);
            lineW += tok.width;
          }
          return { lines, isHeader: Boolean(cell.isHeader) };
        }),
      );

      const rowHeights = wrappedTable.map((row) => {
        const maxLines = row.reduce((m, c) => Math.max(m, c.lines.length), 1);
        return Math.max(cellLineH + cellPadY * 1.4, maxLines * cellLineH + cellPadY * 2);
      });

      // Draw rows with automatic multi-page splitting + hand-drawn cubic Bezier borders
      let rowCursor = 0;
      while (rowCursor < wrappedTable.length) {
        if (curY + rowHeights[rowCursor] + 8 > bottomLimit && curY > bodyStartY + 4) {
          ensureSpace(bottomLimit);
        }

        const chunkStartRow = rowCursor;
        let chunkEndRow = rowCursor;
        let chunkH = 0;
        while (chunkEndRow < wrappedTable.length) {
          const h = rowHeights[chunkEndRow];
          if (chunkEndRow > chunkStartRow && curY - baseFontSize * 0.6 + chunkH + h > bottomLimit) {
            break;
          }
          chunkH += h;
          chunkEndRow++;
        }

        const startY = curY - baseFontSize * 0.65;
        let yPos = startY;
        const rowYPositions: number[] = [startY];

        for (let r = chunkStartRow; r < chunkEndRow; r++) {
          const row = wrappedTable[r];
          const rh = rowHeights[r];
          row.forEach((cell, cIdx) => {
            const cx = ml + colLeftX[cIdx] + cellPadX;
            const cw = Math.max(finalColWidths[cIdx] - cellPadX * 2, 24);
            cell.lines.forEach((cellLine, lIdx) => {
              const baseline = yPos + cellPadY + cellSize * 0.85 + lIdx * cellLineH;
              renderGlyphPlanLine(
                cellLine,
                "left",
                0,
                cellSize,
                baseline,
                cell.isHeader,
                cx,
                cw,
                true,
              );
            });
          });
          yPos += rh;
          rowYPositions.push(yPos);
        }

        const endY = yPos;
        // Hand-drawn horizontal rules (with firmer / double pass under header row)
        rowYPositions.forEach((hy, idx) => {
          const absRow = chunkStartRow + idx;
          const isUnderHeader =
            idx > 0 && absRow === 1 && wrappedTable[0]?.some((c) => c.isHeader);
          appendStrokePath({
            d: buildHandDrawnLinePath(ml, hy, ml + totalW, hy, rng, 1.45, true),
            stroke: defaultInkColor,
            width: idx === 0 || idx === rowYPositions.length - 1 || isUnderHeader ? 1.45 : 1.15,
            opacity: 0.82,
          });
          if (isUnderHeader) {
            appendStrokePath({
              d: buildHandDrawnLinePath(ml, hy + 2.2, ml + totalW, hy + 2.2, rng, 1.0, false),
              stroke: defaultInkColor,
              width: 0.9,
              opacity: 0.65,
            });
          }
        });

        // Hand-drawn vertical column separators
        for (let c = 0; c <= colCount; c++) {
          const vx = ml + colLeftX[c];
          appendStrokePath({
            d: buildHandDrawnLinePath(vx, startY, vx, endY, rng, 1.4, true),
            stroke: defaultInkColor,
            width: c === 0 || c === colCount ? 1.45 : 1.15,
            opacity: 0.82,
          });
        }

        curY = snapToNextRuledLine(endY + cellSize * 0.8 + lineH * 0.35);
        rowCursor = chunkEndRow;
        if (rowCursor < wrappedTable.length) {
          ensureSpace(bottomLimit);
        }
      }
      continue;
    }

    const prefix = block.kind === "list_item" ? `${block.bullet} ` : "";
    const headingLevel = block.kind === "paragraph" ? block.heading : undefined;
    const headingScale =
      headingLevel === 1 ? 1.28 : headingLevel === 2 ? 1.16 : headingLevel === 3 ? 1.08 : 1;
    const fSize = baseFontSize * headingScale;
    const effectiveLineH = lineH * headingScale;
    const align = block.kind === "paragraph" ? (block.align ?? "left") : "left";
    const indent = block.kind === "list_item" ? 14 : 0;
    const maxLineW = Math.max(contentW - indent, 60);

    const tokens = planRunTokens(block.runs, prefix, fSize);
    const wrappedLines: Array<Array<{ glyphs: GlyphPlan[]; width: number }>> = [[]];
    let curLineW = 0;

    for (const tok of tokens) {
      if (tok.isNewline) {
        wrappedLines.push([]);
        curLineW = 0;
        continue;
      }
      const lastLine = wrappedLines[wrappedLines.length - 1];
      if (curLineW + tok.width > maxLineW && lastLine.length > 0) {
        wrappedLines.push([]);
        curLineW = 0;
        if (tok.isSpace) continue;
      }
      wrappedLines[wrappedLines.length - 1].push(tok);
      curLineW += tok.width;
    }

    for (const lineWords of wrappedLines) {
      ensureSpace(ruledSpec ? 1 : effectiveLineH * 0.6);
      renderGlyphPlanLine(
        lineWords,
        align,
        indent,
        fSize,
        curY,
        Boolean(headingLevel),
      );
      curY = advanceLineY(curY, fSize, effectiveLineH);
    }

    curY = snapToNextRuledLine(
      curY + (ruledSpec ? 0 : Math.max(settings.general.paragraph_spacing * 2, effectiveLineH * 0.25)),
    );
  }

  // Render Header and Footer zones across generated pages (so {total} reflects exact page count)
  const totalPages = pageAccs.length;
  const renderZoneLine = (
    pageIdx: number,
    text: string,
    zoneX: number,
    baselineY: number,
    align: "left" | "center" | "right",
    zoneW: number,
    fSize: number,
    color: string,
  ) => {
    if (!text.trim()) return;
    activePageIdx = pageIdx;
    prevChar = "";
    prevFont = null;
    const tokens = planRunTokens([{ text, color }], "", fSize);
    renderGlyphPlanLine(tokens, align, 0, fSize, baselineY, false, zoneX, zoneW, true);
  };

  for (let pIdx = 0; pIdx < totalPages; pIdx++) {
    const pageNum = pIdx + 1;
    if (hasHeader && (pIdx === 0 || headerFooter?.repeatHeader)) {
      const hdrTop = ruledSpec ? pageH * ruledSpec.headerTopPct : box.boxY + 10;
      const hdrBot = ruledSpec ? pageH * ruledSpec.headerBottomPct : bodyStartY - baseFontSize;
      const maxHdr = Math.max(hdrLeftLines.length, hdrRightLines.length, 1);
      const span = Math.max(hdrBot - hdrTop, hdrFontSize + 8);
      const startHdrY = Math.max(
        hdrTop + hdrFontSize * 0.95,
        hdrBot - 10 - (maxHdr - 1) * hdrStep - Math.max((span - maxHdr * hdrStep - 12) * 0.2, 0),
      );

      hdrLeftLines.forEach((line, lIdx) => {
        renderZoneLine(
          pIdx,
          line,
          ml,
          startHdrY + lIdx * hdrStep,
          "left",
          contentW,
          hdrFontSize,
          defaultInkColor,
        );
      });
      hdrRightLines.forEach((line, lIdx) => {
        renderZoneLine(
          pIdx,
          line,
          ml,
          startHdrY + lIdx * hdrStep,
          "right",
          contentW,
          hdrFontSize,
          defaultInkColor,
        );
      });
    }

    if (hasFooter && (headerFooter?.repeatFooter || pIdx === 0)) {
      const replaceVars = (str: string) =>
        str.replace(/\{page\}/gi, String(pageNum)).replace(/\{total\}/gi, String(totalPages));
      const ftrY = ruledSpec
        ? pageH * ruledSpec.footerBaselinePct
        : box.boxY + box.boxH - Math.max(box.mb * 0.35, 16);
      const fLeft = replaceVars(headerFooter?.footerLeft ?? "");
      const fRight = replaceVars(headerFooter?.footerRight ?? "");
      if (fLeft.trim()) {
        renderZoneLine(pIdx, fLeft, ml, ftrY, "left", contentW, ftrFontSize, defaultInkColor);
      }
      if (fRight.trim()) {
        renderZoneLine(pIdx, fRight, ml, ftrY, "right", contentW, ftrFontSize, defaultInkColor);
      }
    }
  }

  return pageAccs.map((acc, index) => {
    const pageNum = index + 1;
    const marksOnPage = freeMarks
      .filter((m) => m.page === pageNum && m.points.length > 1)
      .map((m) => ({
        color: m.color,
        width: Math.max(m.width * 3.5, 1.8),
        points: m.points.map((pt) => ({
          x: (pt.x / 100) * pageW,
          y: (pt.y / 100) * pageH,
        })),
      }));

    return {
      pageNumber: pageNum,
      pageW,
      pageH,
      outerPad,
      sheetW,
      sheetH,
      ml,
      mr: box.mr,
      mt: box.mt,
      mb: box.mb,
      styleDef,
      isLandscape,
      mirrorImage: Boolean(settings.paper.mirror_paper_background && index % 2 === 1),
      canvasDataUri,
      pathBuckets: Array.from(acc.bucketMap.values()),
      strokePaths: acc.strokePaths,
      lines: acc.lines,
      images: acc.images,
      freeMarks: marksOnPage,
    };
  });
}

export function renderHandwritingSvgPages(
  html: string,
  settings: HandwritingSettings,
  options: { watermark: boolean } = { watermark: false },
  freeMarks: FreeMarkStroke[] = [],
  headerFooter?: PageHeaderFooter,
): string[] {
  const vectorPages = layoutHandwritingDocument(html, settings, freeMarks, headerFooter);

  return vectorPages.map((vp, index) => {
    const { pageW, pageH, outerPad, sheetW, sheetH, ml, mt, styleDef, isLandscape, canvasDataUri } = vp;
    const isPhoto = styleDef.mode === "photo";
    const sheetRx = isPhoto && !canvasDataUri ? 6 : 2;
    const sheetBg = settings.general.transparent ? "none" : "#FFFEFA";
    const bgLines: string[] = [];

    if (isPhoto && !canvasDataUri) {
      bgLines.push(`<rect width="${pageW}" height="${pageH}" fill="#DED6C8"/>`);
      bgLines.push(
        `<rect x="${outerPad + 6}" y="${outerPad + 8}" width="${sheetW}" height="${sheetH}" rx="6" fill="#000000" opacity="0.14"/>`,
      );
    }

    if (canvasDataUri) {
      const cx = outerPad + sheetW / 2;
      const cy = outerPad + sheetH / 2;
      const imageEl = isLandscape
        ? `<image href="${canvasDataUri}" x="${(cx - sheetH / 2).toFixed(1)}" y="${(cy - sheetW / 2).toFixed(1)}" width="${sheetH}" height="${sheetW}" preserveAspectRatio="xMidYMid slice" transform="rotate(90 ${cx.toFixed(1)} ${cy.toFixed(1)})"/>`
        : `<image href="${canvasDataUri}" x="${outerPad}" y="${outerPad}" width="${sheetW}" height="${sheetH}" preserveAspectRatio="xMidYMid slice"/>`;
      const wrappedImage = vp.mirrorImage
        ? `<g transform="translate(${pageW} 0) scale(-1 1)">${imageEl}</g>`
        : imageEl;
      bgLines.push(
        `<defs><clipPath id="paper_clip_${index}"><rect x="${outerPad}" y="${outerPad}" width="${sheetW}" height="${sheetH}" rx="${sheetRx}"/></clipPath></defs>`,
      );
      bgLines.push(`<g clip-path="url(#paper_clip_${index})">${wrappedImage}</g>`);
      bgLines.push(
        `<rect x="${outerPad}" y="${outerPad}" width="${sheetW}" height="${sheetH}" rx="${sheetRx}" fill="none" stroke="#C5BEB2" stroke-width="1"/>`,
      );
    } else {
      bgLines.push(
        `<rect x="${outerPad}" y="${outerPad}" width="${sheetW}" height="${sheetH}" rx="${sheetRx}" fill="${sheetBg}" stroke="#D6D0C4" stroke-width="1"/>`,
      );
    }

    const shouldDrawOverlay =
      !settings.general.transparent && (Boolean(styleDef.overlayRuling) || !canvasDataUri);
    if (shouldDrawOverlay) {
      if (
        styleDef.ruling === "college_ruled" ||
        styleDef.ruling === "wide_ruled" ||
        styleDef.ruling === "margin_exam"
      ) {
        const g = styleDef.ruledGrid;
        if (g && !isLandscape) {
          const leftX = pageW * g.leftMarginLinePct;
          const hdrY = pageH * g.headerBottomPct;
          const firstY = pageH * g.firstBodyLinePct;
          const stepY = pageH * g.lineStepPct;
          const lastY = pageH * g.lastBodyLinePct;
          bgLines.push(
            `<line x1="${leftX.toFixed(1)}" y1="${outerPad}" x2="${leftX.toFixed(1)}" y2="${pageH - outerPad}" stroke="#343434" stroke-width="1.35" opacity="0.68"/>`,
          );
          if (styleDef.ruling === "margin_exam") {
            bgLines.push(
              `<line x1="${(leftX - 4.5).toFixed(1)}" y1="${outerPad}" x2="${(leftX - 4.5).toFixed(1)}" y2="${pageH - outerPad}" stroke="#343434" stroke-width="0.95" opacity="0.58"/>`,
            );
          }
          bgLines.push(
            `<line x1="${outerPad}" y1="${hdrY.toFixed(1)}" x2="${pageW - outerPad}" y2="${hdrY.toFixed(1)}" stroke="#2B2B2B" stroke-width="1.5" opacity="0.72"/>`,
            `<line x1="${outerPad}" y1="${(hdrY + 4.5).toFixed(1)}" x2="${pageW - outerPad}" y2="${(hdrY + 4.5).toFixed(1)}" stroke="#3B3B3B" stroke-width="1.05" opacity="0.6"/>`,
          );
          for (let ry = firstY; ry <= lastY + 2; ry += stepY) {
            bgLines.push(
              `<line x1="${outerPad}" y1="${ry.toFixed(1)}" x2="${pageW - outerPad}" y2="${ry.toFixed(1)}" stroke="#3B3B3B" stroke-width="0.95" opacity="0.58"/>`,
            );
          }
        } else {
          const step = styleDef.ruling === "wide_ruled" ? 33 : 26;
          const marginX = styleDef.ruling === "margin_exam" ? ml - 8 : Math.max(ml - 14, 72);
          bgLines.push(
            `<line x1="${marginX}" y1="${outerPad}" x2="${marginX}" y2="${pageH - outerPad}" stroke="#343434" stroke-width="1.25" opacity="0.65"/>`,
          );
          for (let ry = Math.max(mt, 54); ry < pageH - outerPad - 24; ry += step) {
            bgLines.push(
              `<line x1="${outerPad + 8}" y1="${ry}" x2="${pageW - outerPad - 8}" y2="${ry}" stroke="#3B3B3B" stroke-width="0.95" opacity="0.58"/>`,
            );
          }
        }
      } else if (styleDef.ruling === "squared_5mm") {
        const gridStep = 19;
        bgLines.push(
          `<defs><pattern id="grid5_${index}" width="${gridStep}" height="${gridStep}" patternUnits="userSpaceOnUse"><path d="M ${gridStep} 0 L 0 0 0 ${gridStep}" fill="none" stroke="#C4CEDE" stroke-width="0.9" opacity="0.6"/></pattern></defs>`,
        );
        bgLines.push(
          `<rect x="${outerPad + 10}" y="${outerPad + 10}" width="${pageW - (outerPad + 10) * 2}" height="${pageH - (outerPad + 10) * 2}" fill="url(#grid5_${index})"/>`,
        );
      } else if (styleDef.ruling === "dot_grid") {
        const dotStep = 19;
        bgLines.push(
          `<defs><pattern id="dots_${index}" width="${dotStep}" height="${dotStep}" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.15" fill="#7D8590" opacity="0.58"/></pattern></defs>`,
        );
        bgLines.push(
          `<rect x="${outerPad + 14}" y="${outerPad + 14}" width="${pageW - (outerPad + 14) * 2}" height="${pageH - (outerPad + 14) * 2}" fill="url(#dots_${index})"/>`,
        );
      }
    }

    if (options.watermark) {
      bgLines.push(
        `<text x="${pageW - 24}" y="${pageH - 18}" text-anchor="end" font-family="sans-serif" font-size="11" fill="#475569" opacity="0.7">ScriptSheet · Page ${vp.pageNumber}</text>`,
      );
    }

    const inkElements: string[] = [];
    for (const img of vp.images) {
      inkElements.push(
        `<image href="${escapeXml(img.href)}" x="${img.x.toFixed(1)}" y="${img.y.toFixed(1)}" width="${img.width.toFixed(1)}" height="${img.height.toFixed(1)}" preserveAspectRatio="xMidYMid meet"/>`,
      );
    }
    for (const ln of vp.lines) {
      inkElements.push(
        `<line x1="${ln.x1.toFixed(1)}" y1="${ln.y1.toFixed(1)}" x2="${ln.x2.toFixed(1)}" y2="${ln.y2.toFixed(1)}" stroke="${ln.stroke}" stroke-width="${ln.width}" opacity="${ln.opacity}" stroke-linecap="round"/>`,
      );
    }
    for (const sp of vp.strokePaths) {
      inkElements.push(
        `<path d="${sp.d}" fill="none" stroke="${sp.stroke}" stroke-width="${sp.width.toFixed(2)}" opacity="${sp.opacity.toFixed(2)}" stroke-linecap="round" stroke-linejoin="round"/>`,
      );
    }
    for (const bucket of vp.pathBuckets) {
      const strokeAttr =
        bucket.strokeWidth > 0
          ? ` stroke="${bucket.fill}" stroke-width="${bucket.strokeWidth}" stroke-linejoin="round"`
          : "";
      inkElements.push(
        `<path d="${bucket.d}" fill="${bucket.fill}" opacity="${bucket.opacity}"${strokeAttr}/>`,
      );
    }
    for (const mk of vp.freeMarks) {
      const pts = mk.points.map((pt) => `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`).join(" ");
      inkElements.push(
        `<polyline fill="none" stroke="${mk.color}" stroke-width="${mk.width}" stroke-linecap="round" stroke-linejoin="round" points="${pts}"/>`,
      );
    }

    const groupAttrs = [
      settings.effects.enable_blur ? `opacity="0.96"` : "",
      canvasDataUri ? `style="mix-blend-mode: multiply;"` : "",
    ]
      .filter(Boolean)
      .join(" ");

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${pageW} ${pageH}" width="${pageW}" height="${pageH}">
  ${bgLines.join("\n  ")}
  <g${groupAttrs ? ` ${groupAttrs}` : ""}>
    ${inkElements.join("\n    ")}
  </g>
</svg>`;
  });
}
