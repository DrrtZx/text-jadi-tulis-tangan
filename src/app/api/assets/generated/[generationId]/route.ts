import { NextResponse } from "next/server";
import { deletePreviewRun } from "@/lib/server/store";

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ generationId: string }> },
) {
  const { generationId } = await context.params;
  const deleted = deletePreviewRun(generationId);
  return NextResponse.json({ ok: true, deleted });
}
