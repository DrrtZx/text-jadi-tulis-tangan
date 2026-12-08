import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  CALLBACK_COOKIE,
  CSRF_COOKIE,
  SESSION_COOKIE,
  clearActiveSession,
  createDemoSession,
  getActiveAccount,
} from "@/lib/server/store";
import type { PlanTier } from "@/lib/types";

export async function GET() {
  const jar = await cookies();
  const account = await getActiveAccount();
  const csrf = jar.get(CSRF_COOKIE)?.value ?? crypto.randomUUID();
  const res = NextResponse.json(account ? { user: account.user } : null);

  if (!jar.get(CSRF_COOKIE)) {
    res.cookies.set(CSRF_COOKIE, csrf, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
    });
  }
  if (!jar.get(CALLBACK_COOKIE)) {
    res.cookies.set(CALLBACK_COOKIE, "/", {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
    });
  }
  return res;
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as {
    email?: string;
    provider?: "google" | "email";
    planCode?: PlanTier;
  };
  const email = (body.email ?? "").trim() || "demo@scriptsheet.local";
  const provider = body.provider === "google" ? "google" : "email";
  const planCode: PlanTier = body.planCode ?? "STARTER";

  const { token, account } = createDemoSession(email, provider, planCode);
  const res = NextResponse.json({ user: account.user });
  res.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
  });
  return res;
}

export async function DELETE() {
  await clearActiveSession();
  const res = NextResponse.json({ ok: true });
  res.cookies.delete(SESSION_COOKIE);
  return res;
}
