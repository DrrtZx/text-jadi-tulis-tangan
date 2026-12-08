import { NextResponse } from "next/server";
import { getOwnerDocuments, getStudioOwnerId } from "@/lib/server/store";

export async function GET() {
  const { ownerId } = await getStudioOwnerId();
  const docs = getOwnerDocuments(ownerId).map((d) => ({
    id: d.id,
    title: d.title,
    updatedAt: d.updatedAt,
    revision: d.revision,
    pageCount: d.pageCount ?? 1,
  }));
  return NextResponse.json({ documents: docs });
}
