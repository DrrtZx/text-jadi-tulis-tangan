import fs from "node:fs";
import path from "node:path";
import { cookies } from "next/headers";
import type {
  PlanTier,
  SavedDocumentFull,
  SessionUser,
} from "../types";

export const CUSTOM_FONTS_DIR = path.resolve(process.cwd(), "data", "custom-fonts");
export const SHARED_LOCAL_OWNER = "local-studio";

export interface CustomFontEntry {
  id: string;
  name: string;
  format: string;
  filePath: string;
  createdAt: number;
}

export interface PreviewRunRecord {
  runId: string;
  pages: string[];
  mode: "preview" | "generated";
  createdAt: number;
}

export interface ServerAccountState {
  user: SessionUser;
  creditsRemaining: number;
  aiCreditsRemaining: number;
}

interface GlobalStoreShape {
  previewRuns: Map<string, PreviewRunRecord>;
  documents: Map<string, SavedDocumentFull[]>;
  customFonts: Map<string, CustomFontEntry[]>;
  accounts: Map<string, ServerAccountState>;
  contactMessages: Array<{
    id: string;
    name: string;
    email: string;
    subject: string;
    message: string;
    createdAt: number;
  }>;
}

const g = globalThis as typeof globalThis & { __scriptsheetStore?: GlobalStoreShape };

function getStore(): GlobalStoreShape {
  if (!g.__scriptsheetStore) {
    g.__scriptsheetStore = {
      previewRuns: new Map(),
      documents: new Map(),
      customFonts: new Map(),
      accounts: new Map(),
      contactMessages: [],
    };
  }
  return g.__scriptsheetStore;
}

export const CSRF_COOKIE = "scriptsheet.csrf-token";
export const CALLBACK_COOKIE = "scriptsheet.callback-url";
export const SESSION_COOKIE = "scriptsheet.session-token";
export const ANON_COOKIE = "scriptsheet_anon_id";

export function savePreviewRun(run: PreviewRunRecord) {
  const store = getStore();
  store.previewRuns.set(run.runId, run);
  if (store.previewRuns.size > 80) {
    const oldest = store.previewRuns.keys().next().value;
    if (oldest) store.previewRuns.delete(oldest);
  }
}

export function getPreviewRun(runId: string): PreviewRunRecord | undefined {
  return getStore().previewRuns.get(runId);
}

export function deletePreviewRun(runId: string): boolean {
  return getStore().previewRuns.delete(runId);
}

export async function getActiveAccount(): Promise<ServerAccountState | null> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  return getStore().accounts.get(token) ?? null;
}

export async function getStudioOwnerId(): Promise<{ ownerId: string; isNewCookie: boolean }> {
  const jar = await cookies();
  const existing = jar.get(ANON_COOKIE)?.value;
  if (existing) {
    return { ownerId: existing, isNewCookie: false };
  }
  return { ownerId: SHARED_LOCAL_OWNER, isNewCookie: false };
}

export function findCustomFontPathById(fontId: string): string | null {
  if (!/^custom-[a-zA-Z0-9_-]+$/.test(fontId)) return null;
  const store = getStore();
  for (const list of store.customFonts.values()) {
    const match = list.find((f) => f.id === fontId);
    if (match && fs.existsSync(match.filePath)) {
      return match.filePath;
    }
  }
  if (fs.existsSync(CUSTOM_FONTS_DIR)) {
    for (const ext of ["ttf", "otf", "woff"]) {
      const candidate = path.join(CUSTOM_FONTS_DIR, `${fontId}.${ext}`);
      if (fs.existsSync(candidate)) return candidate;
    }
  }
  return null;
}

export function listAllCustomFontsForOwner(ownerId: string): CustomFontEntry[] {
  const fromMem = getStore().customFonts.get(ownerId) ?? [];
  if (fromMem.length > 0 || !fs.existsSync(CUSTOM_FONTS_DIR)) {
    return fromMem;
  }
  const files = fs.readdirSync(CUSTOM_FONTS_DIR);
  const discovered: CustomFontEntry[] = [];
  for (const file of files) {
    const m = file.match(/^(custom-[a-zA-Z0-9_-]+)\.(ttf|otf|woff)$/i);
    if (m) {
      const fullPath = path.join(CUSTOM_FONTS_DIR, file);
      discovered.push({
        id: m[1],
        name: m[1],
        format: m[2].toLowerCase(),
        filePath: fullPath,
        createdAt: fs.statSync(fullPath).mtimeMs,
      });
    }
  }
  return discovered;
}

export function createDemoSession(
  email: string,
  provider: "google" | "email",
  planCode: PlanTier = "FREE",
): { token: string; account: ServerAccountState } {
  const token = `ss_${crypto.randomUUID()}`;
  const creditsByPlan: Record<PlanTier, number> = {
    FREE: 5,
    STARTER: 150,
    PRO: 600,
    PREMIUM: 2000,
    LEGACY: 9999,
  };
  const aiByPlan: Record<PlanTier, number> = {
    FREE: 0,
    STARTER: 0,
    PRO: 0,
    PREMIUM: 100,
    LEGACY: 500,
  };
  const account: ServerAccountState = {
    user: {
      id: `usr_${token.slice(3, 11)}`,
      email,
      name: email.split("@")[0] || "Studio User",
      provider,
      planCode,
    },
    creditsRemaining: creditsByPlan[planCode],
    aiCreditsRemaining: aiByPlan[planCode],
  };
  getStore().accounts.set(token, account);
  return { token, account };
}

export async function updateActivePlan(planCode: PlanTier): Promise<ServerAccountState | null> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const store = getStore();
  const acc = store.accounts.get(token);
  if (!acc) return null;
  const creditsByPlan: Record<PlanTier, number> = {
    FREE: 5,
    STARTER: 150,
    PRO: 600,
    PREMIUM: 2000,
    LEGACY: 9999,
  };
  const aiByPlan: Record<PlanTier, number> = {
    FREE: 0,
    STARTER: 0,
    PRO: 0,
    PREMIUM: 100,
    LEGACY: 500,
  };
  acc.user = { ...acc.user, planCode };
  acc.creditsRemaining = creditsByPlan[planCode];
  acc.aiCreditsRemaining = aiByPlan[planCode];
  store.accounts.set(token, acc);
  return acc;
}

export async function clearActiveSession(): Promise<void> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) {
    getStore().accounts.delete(token);
  }
}

export function getOwnerDocuments(ownerId: string): SavedDocumentFull[] {
  return getStore().documents.get(ownerId) ?? [];
}

export function upsertOwnerDocument(ownerId: string, doc: SavedDocumentFull): SavedDocumentFull {
  const store = getStore();
  const list = store.documents.get(ownerId) ?? [];
  const idx = list.findIndex((d) => d.id === doc.id);
  if (idx >= 0) {
    list[idx] = doc;
  } else {
    list.unshift(doc);
  }
  store.documents.set(ownerId, list);
  return doc;
}

export function deleteOwnerDocument(ownerId: string, docId: string): boolean {
  const store = getStore();
  const list = store.documents.get(ownerId) ?? [];
  const next = list.filter((d) => d.id !== docId);
  if (next.length === list.length) return false;
  store.documents.set(ownerId, next);
  return true;
}

export function getOwnerCustomFonts(ownerId: string): CustomFontEntry[] {
  return getStore().customFonts.get(ownerId) ?? [];
}

export function addOwnerCustomFont(ownerId: string, font: CustomFontEntry): CustomFontEntry {
  const store = getStore();
  const list = store.customFonts.get(ownerId) ?? [];
  list.push(font);
  store.customFonts.set(ownerId, list);
  return font;
}

export function deleteOwnerCustomFont(ownerId: string, fontId: string): boolean {
  const store = getStore();
  const list = store.customFonts.get(ownerId) ?? [];
  const next = list.filter((f) => f.id !== fontId);
  if (next.length === list.length) return false;
  store.customFonts.set(ownerId, next);
  return true;
}

export function recordContactSubmission(entry: {
  name: string;
  email: string;
  subject: string;
  message: string;
}) {
  const item = {
    id: `msg_${crypto.randomUUID().slice(0, 8)}`,
    ...entry,
    createdAt: Date.now(),
  };
  getStore().contactMessages.push(item);
  return item;
}
