import { NextResponse } from "next/server";
import { getPreviewRun } from "@/lib/server/store";

export async function GET(
  _request: Request,
  context: { params: Promise<{ runId: string; filename: string }> },
) {
  const { runId, filename } = await context.params;
  const run = getPreviewRun(runId);
  if (!run) {
    return NextResponse.json({ error: "Preview run not found" }, { status: 404 });
  }
  const match = filename.match(/^page-(\d+)\.svg$/);
  if (!match) {
    return NextResponse.json({ error: "Invalid page filename" }, { status: 400 });
  }
  const pageIdx = Number(match[1]) - 1;
  const svg = run.pages[pageIdx];
  if (!svg) {
    return NextResponse.json({ error: "Page not found" }, { status: 404 });
  }
  return new NextResponse(svg, {
    status: 200,
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
