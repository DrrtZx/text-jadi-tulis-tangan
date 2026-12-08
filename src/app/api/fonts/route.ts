import { NextResponse } from "next/server";
import { FONT_CATALOG } from "@/lib/catalog";
import { getStudioOwnerId, listAllCustomFontsForOwner } from "@/lib/server/store";

export async function GET() {
  const { ownerId } = await getStudioOwnerId();
  const customFonts = listAllCustomFontsForOwner(ownerId);
  return NextResponse.json({
    fonts: FONT_CATALOG,
    customFonts,
  });
}
