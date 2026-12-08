import { NextResponse } from "next/server";
import { DEFAULT_HEADER_FOOTER, DEFAULT_HANDWRITING_SETTINGS } from "@/lib/catalog";
import { renderHandwritingSvgPages } from "@/lib/renderer/handwritingRenderer";
import { savePreviewRun } from "@/lib/server/store";
import type { FreeMarkStroke, HandwritingSettings, PageHeaderFooter } from "@/lib/types";

export async function POST(request: Request) {
  const formData = await request.formData().catch(() => null);
  if (!formData) {
    return NextResponse.json({ error: "Expected multipart/form-data" }, { status: 400 });
  }
  const text = String(formData.get("text") ?? "");
  const settingsRaw = String(formData.get("settings") ?? "");
  const freeMarksRaw = String(formData.get("freeMarks") ?? "");
  const headerFooterRaw = String(formData.get("headerFooter") ?? "");

  let settings: HandwritingSettings = DEFAULT_HANDWRITING_SETTINGS;
  if (settingsRaw) {
    try {
      settings = JSON.parse(settingsRaw) as HandwritingSettings;
    } catch {
      return NextResponse.json({ error: "Invalid settings JSON" }, { status: 400 });
    }
  }

  let freeMarks: FreeMarkStroke[] = [];
  if (freeMarksRaw) {
    try {
      const parsed = JSON.parse(freeMarksRaw);
      if (Array.isArray(parsed)) freeMarks = parsed as FreeMarkStroke[];
    } catch {
      freeMarks = [];
    }
  }

  let headerFooter: PageHeaderFooter | undefined;
  if (headerFooterRaw) {
    try {
      headerFooter = {
        ...DEFAULT_HEADER_FOOTER,
        ...(JSON.parse(headerFooterRaw) as Partial<PageHeaderFooter>),
      };
    } catch {
      headerFooter = undefined;
    }
  }

  const pages = renderHandwritingSvgPages(
    text,
    settings,
    { watermark: false },
    freeMarks,
    headerFooter,
  );
  const generationId = crypto.randomUUID();
  savePreviewRun({
    runId: generationId,
    pages,
    mode: "generated",
    createdAt: Date.now(),
  });

  return NextResponse.json({
    generationId,
    total_pages: pages.length,
    creditsRemaining: 999999,
    pages: pages.map((_, i) => ({
      page_number: i + 1,
      image_url: `/api/assets/previews/${generationId}/page-${i + 1}.svg`,
      run_id: generationId,
    })),
  });
}
