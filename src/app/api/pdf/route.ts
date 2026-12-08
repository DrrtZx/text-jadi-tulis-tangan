import { NextResponse } from "next/server";
import { PDFDocument, degrees, rgb } from "pdf-lib";
import { DEFAULT_HANDWRITING_SETTINGS } from "@/lib/catalog";
import { layoutHandwritingDocument } from "@/lib/renderer/handwritingRenderer";
import { getPaperCanvasJpgBuffer } from "@/lib/server/paperAssets";
import type { FreeMarkStroke, HandwritingSettings, PageHeaderFooter } from "@/lib/types";

function hexToPdfRgb(hex: string) {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return rgb(0.11, 0.13, 0.18);
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  return rgb(
    Number.isFinite(r) ? r : 0.11,
    Number.isFinite(g) ? g : 0.13,
    Number.isFinite(b) ? b : 0.18,
  );
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as {
    text?: string;
    imageUrls?: string[];
    paperSettings?: HandwritingSettings;
    freeMarks?: FreeMarkStroke[];
    headerFooter?: PageHeaderFooter;
  } | null;

  if (!body) {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const settings = body.paperSettings ?? DEFAULT_HANDWRITING_SETTINGS;
  const vectorPages = layoutHandwritingDocument(
    body.text ?? "",
    settings,
    body.freeMarks ?? [],
    body.headerFooter,
  );

  // SVG uses 3.78 px per mm; PDF points use 2.83465 pt per mm
  const ptPerPx = 2.83465 / 3.78;
  const pdfDoc = await PDFDocument.create();

  const firstStyle = vectorPages[0]?.styleDef;
  const jpgBuf =
    firstStyle?.canvasAsset && !settings.general.transparent
      ? getPaperCanvasJpgBuffer(firstStyle.canvasAsset)
      : null;
  const bgImage = jpgBuf ? await pdfDoc.embedJpg(jpgBuf) : null;

  for (const vp of vectorPages) {
    const pageWidth = vp.pageW * ptPerPx;
    const pageHeight = vp.pageH * ptPerPx;
    const page = pdfDoc.addPage([pageWidth, pageHeight]);

    if (bgImage) {
      if (vp.isLandscape) {
        page.drawImage(bgImage, {
          x: pageWidth,
          y: 0,
          width: pageHeight,
          height: pageWidth,
          rotate: degrees(90),
        });
      } else {
        page.drawImage(bgImage, {
          x: 0,
          y: 0,
          width: pageWidth,
          height: pageHeight,
        });
      }
    }

    const shouldDrawOverlay =
      !settings.general.transparent && (Boolean(vp.styleDef.overlayRuling) || !bgImage);
    if (shouldDrawOverlay) {
      const r = vp.styleDef.ruling;
      if (r === "college_ruled" || r === "wide_ruled" || r === "margin_exam") {
        const g = vp.styleDef.ruledGrid;
        if (g && !vp.isLandscape) {
          const leftX = vp.pageW * g.leftMarginLinePct * ptPerPx;
          const hdrY = pageHeight - vp.pageH * g.headerBottomPct * ptPerPx;
          const firstPx = vp.pageH * g.firstBodyLinePct;
          const stepPx = vp.pageH * g.lineStepPct;
          const lastPx = vp.pageH * g.lastBodyLinePct;
          page.drawLine({
            start: { x: leftX, y: 0 },
            end: { x: leftX, y: pageHeight },
            thickness: 1.0,
            color: rgb(0.2, 0.2, 0.2),
            opacity: 0.68,
          });
          if (r === "margin_exam") {
            page.drawLine({
              start: { x: leftX - 4.5 * ptPerPx, y: 0 },
              end: { x: leftX - 4.5 * ptPerPx, y: pageHeight },
              thickness: 0.72,
              color: rgb(0.2, 0.2, 0.2),
              opacity: 0.58,
            });
          }
          page.drawLine({
            start: { x: 0, y: hdrY },
            end: { x: pageWidth, y: hdrY },
            thickness: 1.1,
            color: rgb(0.17, 0.17, 0.17),
            opacity: 0.72,
          });
          page.drawLine({
            start: { x: 0, y: hdrY - 3.4 },
            end: { x: pageWidth, y: hdrY - 3.4 },
            thickness: 0.8,
            color: rgb(0.23, 0.23, 0.23),
            opacity: 0.6,
          });
          for (let ry = firstPx; ry <= lastPx + 2; ry += stepPx) {
            const pdfY = pageHeight - ry * ptPerPx;
            page.drawLine({
              start: { x: 0, y: pdfY },
              end: { x: pageWidth, y: pdfY },
              thickness: 0.7,
              color: rgb(0.23, 0.23, 0.23),
              opacity: 0.58,
            });
          }
        } else {
          const step = (r === "wide_ruled" ? 33 : 26) * ptPerPx;
          const marginX = (r === "margin_exam" ? vp.ml - 8 : Math.max(vp.ml - 14, 72)) * ptPerPx;
          page.drawLine({
            start: { x: marginX, y: 12 },
            end: { x: marginX, y: pageHeight - 12 },
            thickness: 0.85,
            color: rgb(0.2, 0.2, 0.2),
            opacity: 0.65,
          });
          for (let ry = Math.max(vp.mt, 54) * ptPerPx; ry < pageHeight - 18; ry += step) {
            const pdfY = pageHeight - ry;
            page.drawLine({
              start: { x: 8, y: pdfY },
              end: { x: pageWidth - 8, y: pdfY },
              thickness: 0.65,
              color: rgb(0.23, 0.23, 0.23),
              opacity: 0.58,
            });
          }
        }
      } else if (r === "dot_grid") {
        const step = 19 * ptPerPx;
        for (let dx = 16 * ptPerPx; dx < pageWidth - 12; dx += step) {
          for (let dy = 16 * ptPerPx; dy < pageHeight - 12; dy += step) {
            page.drawCircle({
              x: dx,
              y: pageHeight - dy,
              size: 0.85,
              color: rgb(0.49, 0.52, 0.56),
              opacity: 0.58,
            });
          }
        }
      }
    }

    for (const imgItem of vp.images) {
      try {
        const m = imgItem.href.match(/^data:(image\/(?:png|jpeg|jpg));base64,(.+)$/i);
        if (!m) continue;
        const rawBytes = Buffer.from(m[2], "base64");
        const embedded = m[1].toLowerCase().includes("png")
          ? await pdfDoc.embedPng(rawBytes)
          : await pdfDoc.embedJpg(rawBytes);
        const w = imgItem.width * ptPerPx;
        const h = imgItem.height * ptPerPx;
        page.drawImage(embedded, {
          x: imgItem.x * ptPerPx,
          y: pageHeight - imgItem.y * ptPerPx - h,
          width: w,
          height: h,
        });
      } catch {
        // Skip unsupported inline image encodings gracefully.
      }
    }

    for (const ln of vp.lines) {
      page.drawLine({
        start: { x: ln.x1 * ptPerPx, y: pageHeight - ln.y1 * ptPerPx },
        end: { x: ln.x2 * ptPerPx, y: pageHeight - ln.y2 * ptPerPx },
        thickness: ln.width * ptPerPx,
        color: hexToPdfRgb(ln.stroke),
        opacity: ln.opacity,
      });
    }

    for (const sp of vp.strokePaths) {
      if (!sp.d) continue;
      page.drawSvgPath(sp.d, {
        x: 0,
        y: pageHeight,
        scale: ptPerPx,
        borderColor: hexToPdfRgb(sp.stroke),
        borderWidth: sp.width * ptPerPx,
        borderOpacity: sp.opacity,
      });
    }

    for (const bucket of vp.pathBuckets) {
      if (!bucket.d) continue;
      const color = hexToPdfRgb(bucket.fill);
      page.drawSvgPath(bucket.d, {
        x: 0,
        y: pageHeight,
        scale: ptPerPx,
        color,
        opacity: bucket.opacity,
        borderColor: bucket.strokeWidth > 0 ? color : undefined,
        borderWidth: bucket.strokeWidth > 0 ? bucket.strokeWidth * ptPerPx : undefined,
        borderOpacity: bucket.strokeWidth > 0 ? bucket.opacity : undefined,
      });
    }

    for (const mk of vp.freeMarks) {
      const col = hexToPdfRgb(mk.color);
      for (let i = 1; i < mk.points.length; i++) {
        page.drawLine({
          start: {
            x: mk.points[i - 1].x * ptPerPx,
            y: pageHeight - mk.points[i - 1].y * ptPerPx,
          },
          end: {
            x: mk.points[i].x * ptPerPx,
            y: pageHeight - mk.points[i].y * ptPerPx,
          },
          thickness: mk.width * ptPerPx,
          color: col,
        });
      }
    }
  }

  const pdfBytes = await pdfDoc.save();
  return new NextResponse(Buffer.from(pdfBytes), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": 'attachment; filename="scriptsheet-pages.pdf"',
    },
  });
}
