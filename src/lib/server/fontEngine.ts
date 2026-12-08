import fs from "node:fs";
import path from "node:path";
import { parse as parseOpenType, type Font as OpenTypeFont } from "opentype.js";
import { FONT_CATALOG } from "../catalog";
import { findCustomFontPathById } from "./store";

export interface LoadedHandFont {
  key: string;
  font: OpenTypeFont;
  opticalScale: number;
  slantDeg: number;
  baseWeight: number;
}

const TARGET_X_HEIGHT_RATIO = 0.44;
const FONTS_ROOT = path.resolve(process.cwd(), "public", "fonts");
const fontCache = new Map<string, LoadedHandFont>();

function measureOpticalScale(font: OpenTypeFont): number {
  const samples = ["a", "e", "n", "o", "x"];
  const ratios: number[] = [];
  const upm = Math.max(font.unitsPerEm || 1000, 100);

  for (const ch of samples) {
    const g = font.charToGlyph(ch);
    if (!g || g.index === 0) continue;
    const bb = g.getBoundingBox();
    const h = bb.y2 - bb.y1;
    if (h > 0) ratios.push(h / upm);
  }

  if (ratios.length === 0) return 1;
  ratios.sort((a, b) => a - b);
  const median = ratios[Math.floor(ratios.length / 2)];
  const raw = TARGET_X_HEIGHT_RATIO / Math.max(median, 0.15);
  return Math.min(Math.max(raw, 0.72), 1.42);
}

function loadFontFromDisk(cacheKey: string, fullPath: string, slantDeg = 0, baseWeight = 400): LoadedHandFont | null {
  const existing = fontCache.get(cacheKey);
  if (existing) return existing;

  if (!fs.existsSync(fullPath)) return null;
  const buf = fs.readFileSync(fullPath);
  const ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
  const font = parseOpenType(ab);
  const loaded: LoadedHandFont = {
    key: cacheKey,
    font,
    opticalScale: measureOpticalScale(font),
    slantDeg,
    baseWeight,
  };
  fontCache.set(cacheKey, loaded);
  return loaded;
}

function loadBuiltInFontFile(fileName: string, slantDeg: number, baseWeight: number): LoadedHandFont | null {
  const safeName = path.basename(fileName);
  const fullPath = path.join(FONTS_ROOT, safeName);
  return loadFontFromDisk(`builtin:${safeName}`, fullPath, slantDeg, baseWeight);
}

export interface FontEnsemble {
  primaryGroup: LoadedHandFont[];
  fallbackGroup: LoadedHandFont[];
  styleWeight: number;
}

/**
 * Resolves the blend ensemble and Cyrillic/symbol fallback fonts for a font family setting.
 */
export function resolveFontEnsemble(
  family: number | string,
  enableMultiFont: boolean,
): FontEnsemble {
  const fallbackNames = ["Kalam-Regular.ttf", "BadScript-Regular.ttf", "Neucha.ttf"];
  const fallbackGroup: LoadedHandFont[] = [];
  for (const name of fallbackNames) {
    const f = loadBuiltInFontFile(name, -1, 400);
    if (f) fallbackGroup.push(f);
  }

  if (typeof family === "string" && family.startsWith("custom-")) {
    const customPath = findCustomFontPathById(family);
    const customLoaded = customPath ? loadFontFromDisk(`custom:${family}`, customPath, 0, 400) : null;
    if (customLoaded) {
      return {
        primaryGroup: [customLoaded],
        fallbackGroup,
        styleWeight: 400,
      };
    }
  }

  const def =
    FONT_CATALOG.find((f) => String(f.id) === String(family)) ??
    FONT_CATALOG.find((f) => f.id === 7) ??
    FONT_CATALOG[0];

  const primaryGroup: LoadedHandFont[] = [];
  const filesToLoad = enableMultiFont ? def.blendFiles : [def.primaryFile];

  for (const file of filesToLoad) {
    const loaded = loadBuiltInFontFile(file, def.slantDeg, def.weight);
    if (loaded) primaryGroup.push(loaded);
  }

  if (primaryGroup.length === 0 && fallbackGroup.length > 0) {
    primaryGroup.push(fallbackGroup[0]);
  }

  return {
    primaryGroup,
    fallbackGroup,
    styleWeight: def.weight,
  };
}

export function fontSupportsChar(loaded: LoadedHandFont, ch: string): boolean {
  const g = loaded.font.charToGlyph(ch);
  return Boolean(g && g.index !== 0);
}

export function pickGlyphFont(
  ch: string,
  ensemble: FontEnsemble,
  lastPrimaryIdx: number,
  prevChar: string,
  enableMultiFont: boolean,
  variationAmount: number,
  rng: () => number,
): { font: LoadedHandFont; chosenPrimaryIdx: number } {
  const candidates: Array<{ font: LoadedHandFont; idx: number }> = [];
  for (let i = 0; i < ensemble.primaryGroup.length; i++) {
    const f = ensemble.primaryGroup[i];
    if (fontSupportsChar(f, ch)) {
      candidates.push({ font: f, idx: i });
    }
  }

  if (candidates.length > 0) {
    if (!enableMultiFont || candidates.length === 1) {
      return { font: candidates[0].font, chosenPrimaryIdx: candidates[0].idx };
    }

    const isRepeatedLetter =
      ch.trim().length === 1 &&
      prevChar.trim().length === 1 &&
      ch.toLowerCase() === prevChar.toLowerCase();

    const switchProb = Math.min(Math.max(0.25 + variationAmount * 0.5, 0.2), 0.85);
    const shouldSwitch = isRepeatedLetter || rng() < switchProb || lastPrimaryIdx < 0;

    if (!shouldSwitch) {
      const same = candidates.find((c) => c.idx === lastPrimaryIdx);
      if (same) return { font: same.font, chosenPrimaryIdx: same.idx };
    }

    const nonSame = candidates.filter((c) => c.idx !== lastPrimaryIdx);
    const pool = nonSame.length > 0 ? nonSame : candidates;
    const picked = pool[Math.floor(rng() * pool.length)];
    return { font: picked.font, chosenPrimaryIdx: picked.idx };
  }

  for (const fb of ensemble.fallbackGroup) {
    if (fontSupportsChar(fb, ch)) {
      return { font: fb, chosenPrimaryIdx: lastPrimaryIdx };
    }
  }

  return {
    font: ensemble.primaryGroup[0] ?? ensemble.fallbackGroup[0],
    chosenPrimaryIdx: Math.max(lastPrimaryIdx, 0),
  };
}

export function measureCharAdvance(
  loaded: LoadedHandFont,
  ch: string,
  prevFont: LoadedHandFont | null,
  prevChar: string,
  fontSize: number,
): number {
  const effectiveSize = fontSize * loaded.opticalScale;
  const g = loaded.font.charToGlyph(ch);
  const upm = Math.max(loaded.font.unitsPerEm || 1000, 100);
  let adv = ((g.advanceWidth || upm * 0.45) / upm) * effectiveSize;

  if (prevFont && prevFont === loaded && prevChar) {
    const prevGlyph = loaded.font.charToGlyph(prevChar);
    const kernUnits = loaded.font.getKerningValue(prevGlyph, g);
    adv += (kernUnits / upm) * effectiveSize;
  }

  return adv;
}

export interface DynamicGlyphTransform {
  originX: number;
  originY: number;
  fontSize: number;
  scaleX: number;
  scaleY: number;
  rotateDeg: number;
  skewXDeg: number;
  perturbationPx: number;
  rng: () => number;
}

function fmt(n: number): string {
  const rounded = Math.round(n * 10) / 10;
  return Object.is(rounded, -0) ? "0" : String(rounded);
}

/**
 * Generates an SVG path fragment for a single glyph with optical sizing, affine
 * micro-variation, subtle Bezier control-point perturbation, and exact Q -> C
 * conversion for SVG + pdf-lib compatibility.
 */
export function buildDynamicGlyphPath(
  loaded: LoadedHandFont,
  ch: string,
  opts: DynamicGlyphTransform,
): string {
  const glyph = loaded.font.charToGlyph(ch);
  if (!glyph || glyph.index === 0) return "";

  const effectiveSize = opts.fontSize * loaded.opticalScale;
  const rawPath = glyph.getPath(0, 0, effectiveSize);
  const cmds = rawPath.commands;
  if (!cmds || cmds.length === 0) return "";

  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const c of cmds) {
    if ("x" in c && typeof c.x === "number" && typeof c.y === "number") {
      if (c.x < minX) minX = c.x;
      if (c.x > maxX) maxX = c.x;
      if (c.y < minY) minY = c.y;
      if (c.y > maxY) maxY = c.y;
    }
  }
  if (!Number.isFinite(minX)) return "";

  const midX = (minX + maxX) * 0.5;
  const midY = (minY + maxY) * 0.5;
  const rad = (opts.rotateDeg * Math.PI) / 180;
  const cosR = Math.cos(rad);
  const sinR = Math.sin(rad);
  const skewTan = Math.tan((opts.skewXDeg * Math.PI) / 180);

  const tx = (px: number, py: number): [number, number] => {
    let dx = (px - midX) * opts.scaleX;
    const dy = (py - midY) * opts.scaleY;
    dx -= dy * skewTan;
    const rx = dx * cosR - dy * sinR + midX + opts.originX;
    const ry = dx * sinR + dy * cosR + midY + opts.originY;
    return [rx, ry];
  };

  const jitter = () => (opts.perturbationPx > 0 ? (opts.rng() - 0.5) * 2 * opts.perturbationPx : 0);

  const parts: string[] = [];
  let cx0 = 0;
  let cy0 = 0;

  for (const cmd of cmds) {
    if (cmd.type === "M") {
      const [x, y] = tx(cmd.x, cmd.y);
      parts.push(`M${fmt(x)} ${fmt(y)}`);
      cx0 = cmd.x;
      cy0 = cmd.y;
    } else if (cmd.type === "L") {
      const [x, y] = tx(cmd.x, cmd.y);
      parts.push(`L${fmt(x)} ${fmt(y)}`);
      cx0 = cmd.x;
      cy0 = cmd.y;
    } else if (cmd.type === "Q") {
      // Exact quadratic -> cubic Bezier elevation
      const c1RawX = cx0 + (2 / 3) * (cmd.x1 - cx0);
      const c1RawY = cy0 + (2 / 3) * (cmd.y1 - cy0);
      const c2RawX = cmd.x + (2 / 3) * (cmd.x1 - cmd.x);
      const c2RawY = cmd.y + (2 / 3) * (cmd.y1 - cmd.y);

      const [c1x, c1y] = tx(c1RawX, c1RawY);
      const [c2x, c2y] = tx(c2RawX, c2RawY);
      const [x, y] = tx(cmd.x, cmd.y);
      parts.push(
        `C${fmt(c1x + jitter())} ${fmt(c1y + jitter())} ${fmt(c2x + jitter())} ${fmt(c2y + jitter())} ${fmt(x)} ${fmt(y)}`,
      );
      cx0 = cmd.x;
      cy0 = cmd.y;
    } else if (cmd.type === "C") {
      const [c1x, c1y] = tx(cmd.x1, cmd.y1);
      const [c2x, c2y] = tx(cmd.x2, cmd.y2);
      const [x, y] = tx(cmd.x, cmd.y);
      parts.push(
        `C${fmt(c1x + jitter())} ${fmt(c1y + jitter())} ${fmt(c2x + jitter())} ${fmt(c2y + jitter())} ${fmt(x)} ${fmt(y)}`,
      );
      cx0 = cmd.x;
      cy0 = cmd.y;
    } else if (cmd.type === "Z") {
      parts.push("Z");
    }
  }

  return parts.join("");
}
