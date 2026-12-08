import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { DEFAULT_HANDWRITING_SETTINGS } from "@/lib/catalog";
import {
  ANON_COOKIE,
  SHARED_LOCAL_OWNER,
  upsertOwnerDocument,
} from "@/lib/server/store";
import type { FreeMarkStroke, HandwritingSettings, PageHeaderFooter } from "@/lib/types";

export async function POST(request: Request) {
  const jar = await cookies();
  const existingOwner = jar.get(ANON_COOKIE)?.value;
  const ownerId = existingOwner ?? SHARED_LOCAL_OWNER;

  const body = (await request.json().catch(() => null)) as {
    id?: string;
    title?: string;
    text?: string;
    headerFooter?: PageHeaderFooter;
    settings?: HandwritingSettings;
    freeMarks?: FreeMarkStroke[];
    pageCount?: number;
  } | null;
  if (!body) {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  const id = body.id || `doc_${crypto.randomUUID().slice(0, 8)}`;
  const doc = upsertOwnerDocument(ownerId, {
    id,
    title: (body.title ?? "Untitled Document").trim() || "Untitled Document",
    text: body.text ?? "",
    headerFooter: body.headerFooter,
    settings: body.settings ?? DEFAULT_HANDWRITING_SETTINGS,
    freeMarks: body.freeMarks ?? [],
    pageCount: body.pageCount ?? 1,
    updatedAt: Date.now(),
    revision: Date.now(),
  });
  return NextResponse.json({ document: doc });
}
