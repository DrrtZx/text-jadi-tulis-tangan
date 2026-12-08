import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { DEFAULT_HEADER_FOOTER, DEFAULT_HANDWRITING_SETTINGS } from "@/lib/catalog";
import { renderHandwritingSvgPages } from "@/lib/renderer/handwritingRenderer";
import { ANON_COOKIE, savePreviewRun } from "@/lib/server/store";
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

  const runId = crypto.randomUUID();
  const pages = renderHandwritingSvgPages(
    text,
    settings,
    { watermark: false },
    freeMarks,
    headerFooter,
  );
  savePreviewRun({
    runId,
    pages,
    mode: "preview",
    createdAt: Date.now(),
  });

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const send = (event: string, data: unknown) => {
        controller.enqueue(
          encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`),
        );
      };
      controller.enqueue(encoder.encode("retry: 1000\n\n"));
      send("progress", { current: pages.length });
      for (let i = 0; i < pages.length; i++) {
        send("page", {
          page_number: i + 1,
          image_url: `/api/assets/previews/${runId}/page-${i + 1}.svg`,
          run_id: runId,
        });
      }
      send("complete", {
        total_pages: pages.length,
        was_trimmed: false,
        had_errors: false,
        run_id: runId,
      });
      controller.close();
    },
  });

  const jar = await cookies();
  const anonId = jar.get(ANON_COOKIE)?.value ?? crypto.randomUUID();
  const res = new NextResponse(stream, {
    status: 200,
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
  if (!jar.get(ANON_COOKIE)) {
    res.cookies.set(ANON_COOKIE, anonId, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
    });
  }
  return res;
}
