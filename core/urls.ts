// A single path contract for metadata, public assets and server redirects.
// NEXT_PUBLIC_BASE_PATH is fixed at build time, like Next.js basePath.
export const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
if (basePath && !/^\/[a-z0-9/-]+$/.test(basePath))
  throw new Error("NEXT_PUBLIC_BASE_PATH must be an absolute path without a trailing slash");
if (basePath.endsWith("/")) throw new Error("Base path must not end with a slash");
export const origin = new URL(process.env.SITE_URL ?? "http://localhost:5193").origin;
export function publicPath(path: string): string {
  return `${basePath}${path === "/" ? "" : path}` || "/";
}
export function absoluteUrl(path: string): string {
  return new URL(publicPath(path), origin).href;
}
