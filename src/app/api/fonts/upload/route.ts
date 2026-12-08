import fs from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";
import { parse as parseOpenType } from "opentype.js";
import {
  CUSTOM_FONTS_DIR,
  addOwnerCustomFont,
  getStudioOwnerId,
} from "@/lib/server/store";

const ALLOWED_EXT = new Set(["ttf", "otf", "woff"]);

export async function POST(request: Request) {
  const { ownerId } = await getStudioOwnerId();

  const form = await request.formData().catch(() => null);
  if (!form) {
    return NextResponse.json({ error: "Expected multipart/form-data" }, { status: 400 });
  }
  const file = form.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Missing font file" }, { status: 400 });
  }
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  if (!ALLOWED_EXT.has(ext)) {
    return NextResponse.json(
      { error: "Upload a TTF, OTF, or uncompressed WOFF font file." },
      { status: 400 },
    );
  }
  if (file.size > 10 * 1024 * 1024) {
    return NextResponse.json({ error: "Font file exceeds 10 MB limit." }, { status: 400 });
  }

  const ab = await file.arrayBuffer();
  try {
    parseOpenType(ab);
  } catch {
    return NextResponse.json(
      { error: "Could not parse font outlines. Use a valid TTF or OTF font file." },
      { status: 400 },
    );
  }

  fs.mkdirSync(CUSTOM_FONTS_DIR, { recursive: true });
  const id = `custom-${crypto.randomUUID().slice(0, 8)}`;
  const fullPath = path.join(CUSTOM_FONTS_DIR, `${id}.${ext}`);
  fs.writeFileSync(fullPath, Buffer.from(ab));

  const font = addOwnerCustomFont(ownerId, {
    id,
    name: file.name.replace(/\.[^.]+$/, ""),
    format: ext,
    filePath: fullPath,
    createdAt: Date.now(),
  });

  return NextResponse.json({ font });
}
