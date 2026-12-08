import { NextResponse } from "next/server";
import { getOwnerDocuments, getStudioOwnerId } from "@/lib/server/store";

export async function GET() {
  const { ownerId } = await getStudioOwnerId();
  const docs = getOwnerDocuments(ownerId);
  return NextResponse.json({ document: docs[0] ?? null });
}
