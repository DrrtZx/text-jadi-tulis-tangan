import fs from "node:fs";
import { NextResponse } from "next/server";
import {
  deleteOwnerCustomFont,
  findCustomFontPathById,
  getStudioOwnerId,
} from "@/lib/server/store";

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { ownerId } = await getStudioOwnerId();
  const { id } = await context.params;
  const diskPath = findCustomFontPathById(id);
  const deleted = deleteOwnerCustomFont(ownerId, id);
  if (diskPath && fs.existsSync(diskPath)) {
    fs.unlinkSync(diskPath);
  }
  return NextResponse.json({ ok: deleted || Boolean(diskPath) });
}
