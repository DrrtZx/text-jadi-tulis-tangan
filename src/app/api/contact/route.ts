import { NextResponse } from "next/server";
import { recordContactSubmission } from "@/lib/server/store";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as {
    name?: string;
    email?: string;
    subject?: string;
    message?: string;
  } | null;

  if (!body) {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const name = (body.name ?? "").trim();
  const email = (body.email ?? "").trim();
  const subject = (body.subject ?? "").trim();
  const message = (body.message ?? "").trim();

  const fieldErrors: Record<string, string> = {};
  if (!name || name.length > 100) {
    fieldErrors.name = "Enter a name between 1 and 100 characters.";
  }
  if (!email || email.length > 255 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    fieldErrors.email = "Enter a valid email address.";
  }
  if (!subject || subject.length > 150) {
    fieldErrors.subject = "Enter a subject between 1 and 150 characters.";
  }
  if (message.length < 10 || message.length > 2000) {
    fieldErrors.message = "Message must be between 10 and 2000 characters.";
  }

  if (Object.keys(fieldErrors).length > 0) {
    return NextResponse.json({ error: "Validation failed", fieldErrors }, { status: 400 });
  }

  const saved = recordContactSubmission({ name, email, subject, message });
  return NextResponse.json({
    ok: true,
    id: saved.id,
    message: "Message received. Thank you for writing to ScriptSheet.",
  });
}
