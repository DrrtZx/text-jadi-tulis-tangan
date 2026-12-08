import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json({
    ok: true,
    free: true,
    planCode: "FREE",
    message: "All features are free to use with no subscription required.",
  });
}
