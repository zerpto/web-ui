import type { ExtensionRoutesProps } from "../extension";

/** Where the page is and how to move: the host's `path`, `search` and `navigate`. */
export type UrlState = Pick<ExtensionRoutesProps, "path" | "search" | "navigate">;

/** `path` with `search`'s params, `key` set to `value` (left out when it is `fallback`). */
function withParam(url: UrlState, key: string, value: string, fallback: string) {
  const params = new URLSearchParams(url.search);
  if (value === fallback) params.delete(key);
  else params.set(key, value);
  const query = params.toString();
  return query ? `${url.path}?${query}` : url.path;
}

/**
 * Like `useState` for a string filter, stored in `?key=` so a filtered list can be copied or linked
 * to. `allowed` rejects values the page doesn't know (they fall back to `fallback`). Other params
 * are kept, and the default is left out of the URL.
 */
export function useUrlParam<T extends string>(
  url: UrlState,
  key: string,
  fallback: NoInfer<T>,
  allowed: readonly T[],
): [T, (value: T) => void] {
  const raw = new URLSearchParams(url.search).get(key) as T | null;
  const value = raw && allowed.includes(raw) ? raw : fallback;
  return [value, (next) => url.navigate(withParam(url, key, next, fallback), { replace: true })];
}

/** Free text in `?key=` (an id, a date): `""` is the default and is left out. */
export function useUrlText(url: UrlState, key: string): [string, (value: string) => void] {
  const value = new URLSearchParams(url.search).get(key) ?? "";
  return [value, (next) => url.navigate(withParam(url, key, next.trim(), ""), { replace: true })];
}

/** An on/off filter, stored as `?key=true`. */
export function useUrlFlag(url: UrlState, key: string): [boolean, (value: boolean) => void] {
  const [value, set] = useUrlText(url, key);
  return [value === "true", (next) => set(next ? "true" : "")];
}
