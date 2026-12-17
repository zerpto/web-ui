import type { ExtensionLocale } from "../extension";

const LOCALES: Record<ExtensionLocale, string> = { en: "en-GB", id: "id-ID" };

/**
 * A date as people read it in the user's language: `6 Dec 2026` / `6 Des 2026`. Takes a date-only
 * `"2026-12-06"` (read as that calendar day, never shifted by the time zone) or a full timestamp.
 * Anything it can't read is returned as it came.
 */
export function formatDate(text: string, locale: ExtensionLocale): string {
  const day = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
  const date = day ? new Date(Number(day[1]), Number(day[2]) - 1, Number(day[3])) : new Date(text);
  if (Number.isNaN(date.getTime())) return text;
  return new Intl.DateTimeFormat(LOCALES[locale], {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

/** Today in the user's time zone, as `YYYY-MM-DD`. */
export function today(): string {
  const now = new Date();
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}
