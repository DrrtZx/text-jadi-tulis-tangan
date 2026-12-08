import type { FreeMarkStroke, PageHeaderFooter, RenderedPageItem } from "../types";

const DB_NAME = "scriptsheet_storage";
const DB_VERSION = 3;
const STORE_NAME = "entries";

export interface DraftRecord {
  id: string;
  text: string;
  headerFooter?: PageHeaderFooter | null;
  rootId: string | null;
  freeMarks: FreeMarkStroke[] | null;
  editedAt: number;
}

export interface PreviewCacheRecord {
  id: string;
  pages: RenderedPageItem[];
  updatedAt: number;
}

let dbPromise: Promise<IDBDatabase> | null = null;

function openDb(): Promise<IDBDatabase> {
  if (typeof window === "undefined" || typeof indexedDB === "undefined") {
    return Promise.reject(new Error("IndexedDB unavailable"));
  }
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve, reject) => {
    try {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: "id" });
        }
      };
      req.onerror = () => {
        dbPromise = null;
        reject(req.error ?? new Error("Failed to open IndexedDB"));
      };
      req.onsuccess = () => {
        const db = req.result;
        db.onversionchange = () => {
          db.close();
          dbPromise = null;
        };
        db.onclose = () => {
          dbPromise = null;
        };
        resolve(db);
      };
    } catch (err) {
      dbPromise = null;
      reject(err);
    }
  });

  return dbPromise;
}

export async function idbGet<T>(id: string): Promise<T | null> {
  try {
    const db = await openDb();
    return await new Promise<T | null>((resolve, reject) => {
      const tx = db.transaction([STORE_NAME], "readonly");
      const req = tx.objectStore(STORE_NAME).get(id);
      req.onsuccess = () => resolve((req.result as T | undefined) ?? null);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return null;
  }
}

export async function idbPut<T extends { id: string }>(record: T): Promise<boolean> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction([STORE_NAME], "readwrite");
      tx.objectStore(STORE_NAME).put(record);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    return true;
  } catch {
    return false;
  }
}

export async function idbDelete(id: string): Promise<boolean> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction([STORE_NAME], "readwrite");
      tx.objectStore(STORE_NAME).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    return true;
  } catch {
    return false;
  }
}

export async function loadBrowserDraft(owner = "anon"): Promise<DraftRecord | null> {
  return idbGet<DraftRecord>(`draft:${owner}`);
}

export async function saveBrowserDraft(
  owner: string,
  text: string,
  freeMarks: FreeMarkStroke[] | null,
  rootId: string | null = null,
  headerFooter: PageHeaderFooter | null = null,
): Promise<boolean> {
  return idbPut<DraftRecord>({
    id: `draft:${owner}`,
    text,
    headerFooter,
    rootId,
    freeMarks,
    editedAt: Date.now(),
  });
}

export async function savePreviewCache(
  hash: string,
  pages: RenderedPageItem[],
): Promise<boolean> {
  return idbPut<PreviewCacheRecord>({
    id: `preview:${hash}`,
    pages,
    updatedAt: Date.now(),
  });
}

export async function loadPreviewCache(hash: string): Promise<PreviewCacheRecord | null> {
  return idbGet<PreviewCacheRecord>(`preview:${hash}`);
}
