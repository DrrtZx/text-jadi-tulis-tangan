import fs from "node:fs";
import path from "node:path";

const jpgBufferCache = new Map<string, Buffer>();
const dataUriCache = new Map<string, string>();

const ASSETS_ROOT = path.resolve(process.cwd(), "public", "assets");

function resolveSafeAssetPath(assetPath: string): string | null {
  if (!assetPath.startsWith("/assets/")) return null;
  const rel = assetPath.slice("/assets/".length);
  const resolved = path.resolve(ASSETS_ROOT, rel);
  const prefix = ASSETS_ROOT.endsWith(path.sep) ? ASSETS_ROOT : `${ASSETS_ROOT}${path.sep}`;
  if (!resolved.startsWith(prefix)) {
    return null;
  }
  return resolved;
}

/**
 * Loads and caches a static paper canvas JPEG buffer from public/assets.
 */
export function getPaperCanvasJpgBuffer(assetPath: string): Buffer | null {
  const cached = jpgBufferCache.get(assetPath);
  if (cached) return cached;

  const fullPath = resolveSafeAssetPath(assetPath);
  if (!fullPath || !fs.existsSync(fullPath)) return null;

  const buf = fs.readFileSync(fullPath);
  jpgBufferCache.set(assetPath, buf);
  return buf;
}

/**
 * Returns a memoized base64 data URI for inline embedding inside standalone SVGs.
 */
export function getPaperCanvasDataUri(assetPath: string): string | null {
  const cached = dataUriCache.get(assetPath);
  if (cached) return cached;

  const buf = getPaperCanvasJpgBuffer(assetPath);
  if (!buf) return null;

  const ext = path.extname(assetPath).toLowerCase();
  const mime =
    ext === ".png"
      ? "image/png"
      : ext === ".svg"
        ? "image/svg+xml"
        : ext === ".webp"
          ? "image/webp"
          : "image/jpeg";
  const uri = `data:${mime};base64,${buf.toString("base64")}`;
  dataUriCache.set(assetPath, uri);
  return uri;
}
