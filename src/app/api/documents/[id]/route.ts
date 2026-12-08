import { NextResponse } from "next/server";
import {
  deleteOwnerDocument,
  getOwnerDocuments,
  getStudioOwnerId,
} from "@/lib/server/store";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { ownerId } = await getStudioOwnerId();
  const { id } = await context.params;
  const doc = getOwnerDocuments(ownerId).find((d) => d.id === id);
  if (!doc) {
    return NextResponse.json({ error: "Document not found" }, { status: 404 });
  }
  return NextResponse.json({ document: doc });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { ownerId } = await getStudioOwnerId();
  const { id } = await context.params;
  const deleted = deleteOwnerDocument(ownerId, id);
  return NextResponse.json({ ok: deleted });
}
