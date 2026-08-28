// Vite owns the deployment base; runtime links use the same value as assets.
export const SITE_BASE = import.meta.env.BASE_URL;

export function sitePath(path, base = SITE_BASE) {
  if (!path.startsWith("/") || path.startsWith("//")) return path;
  if (base !== "/" && path.startsWith(base)) return path;
  return `${base}${path.slice(1)}`;
}

export function currentSitePath(pathname, base = SITE_BASE) {
  const path =
    base !== "/" && pathname.startsWith(base)
      ? `/${pathname.slice(base.length)}`
      : pathname;
  return path === "/" ? "/index.html" : path;
}
