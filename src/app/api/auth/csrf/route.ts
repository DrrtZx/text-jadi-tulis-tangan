import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { CSRF_COOKIE } from "@/lib/server/store";

export async function GET() {
  const jar = await cookies();
  const csrfToken = jar.get(CSRF_COOKIE)?.value ?? crypto.randomUUID();
  const res = NextResponse.json({ csrfToken });
  if (!jar.get(CSRF_COOKIE)) {
    res.cookies.set(CSRF_COOKIE, csrfToken, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
    });
  }
  return res;
}
