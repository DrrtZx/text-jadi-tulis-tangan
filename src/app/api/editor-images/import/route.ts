import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { url?: string } | null;
  if (!body?.url) {
    return NextResponse.json({ error: "Missing url" }, { status: 400 });
  }
  return NextResponse.json({ url: body.url, imported: true });
}
