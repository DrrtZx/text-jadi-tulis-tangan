import { NextResponse } from "next/server";
import {
  buildDynamicGlyphPath,
  measureCharAdvance,
  resolveFontEnsemble,
} from "@/lib/server/fontEngine";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const font = searchParams.get("font") ?? "7";
  const text = (searchParams.get("text") ?? "Sample handwritten note").slice(0, 80);
  const colorRaw = searchParams.get("color") ?? "#1C1A17";
  const color = /^#[0-9a-fA-F]{6}$/.test(colorRaw) ? colorRaw : "#1C1A17";

  const ensemble = resolveFontEnsemble(font, true);
  let cursorX = 14;
  let d = "";
  let s = 12345;
  const rng = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
  let prevCh = "";
  let prevFont = null;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const f = ensemble.primaryGroup[i % ensemble.primaryGroup.length];
    if (ch.trim()) {
      d += buildDynamicGlyphPath(f, ch, {
        originX: cursorX,
        originY: 42,
        fontSize: 22,
        scaleX: 1,
        scaleY: 1,
        rotateDeg: (rng() - 0.5) * 2,
        skewXDeg: -2,
        perturbationPx: 0.2,
        rng,
      });
    }
    cursorX += measureCharAdvance(f, ch, prevFont, prevCh, 22);
    prevCh = ch;
    prevFont = f;
    if (cursorX > 360) break;
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 380 64" width="380" height="64">
  <rect width="380" height="64" rx="4" fill="#FAF7F2" stroke="#D6D0C4"/>
  <path d="${d}" fill="${color}"/>
</svg>`;
  return new NextResponse(svg, {
    status: 200,
    headers: { "Content-Type": "image/svg+xml; charset=utf-8" },
  });
}
