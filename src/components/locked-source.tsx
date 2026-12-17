// The one source document a new form starts from when the page's address names it: shown as read
// only, with a link back to it. Presentational: the caller passes every text.

import { LockClosedIcon } from "@heroicons/react/16/solid";

export function LockedSource({
  label,
  number,
  meta,
  value,
  hint,
}: {
  label: string;
  /** The document's number, as a link. */
  number: React.ReactNode;
  /** One line after the number: date and what is left. */
  meta?: string;
  value?: string;
  /** Why it cannot be changed. */
  hint: string;
}) {
  return (
    <div>
      <p className="text-sm font-medium text-zinc-900 dark:text-white">{label}</p>
      <div className="mt-1 flex items-center gap-3 py-2 text-[13px]">
        <LockClosedIcon aria-hidden="true" className="size-4 shrink-0 text-zinc-400" />
        <span className="font-mono font-medium text-zinc-900 dark:text-white">{number}</span>
        {meta && <span className="min-w-0 truncate text-zinc-500 dark:text-zinc-400">{meta}</span>}
        {value && (
          <span className="ml-auto shrink-0 font-medium text-zinc-900 tabular-nums dark:text-white">
            {value}
          </span>
        )}
      </div>
      <p className="text-xs text-zinc-500 dark:text-zinc-400">{hint}</p>
    </div>
  );
}

export type SourceItem = {
  id: string;
  /** The document's number, as a link. */
  number: React.ReactNode;
  /** After the number: its date. */
  meta?: string;
  /** The source's amount. */
  value?: string;
  /** What this document takes from it, when it covers several sources. */
  taken?: string;
};

/**
 * Every source document an existing document was made from, one read-only line each. They cannot
 * be added to or removed: a different source means a different document.
 */
export function LockedSourceList({
  label,
  items,
  hint,
}: {
  label: string;
  items: SourceItem[];
  hint: string;
}) {
  return (
    <div>
      <p className="text-sm font-medium text-zinc-900 dark:text-white">{label}</p>
      <ul className="mt-1 divide-y divide-dashed divide-zinc-300 dark:divide-white/15">
        {items.map((item) => (
          <li key={item.id} className="py-2 text-[13px]">
            <div className="flex items-center gap-3">
              <LockClosedIcon aria-hidden="true" className="size-4 shrink-0 text-zinc-400" />
              <span className="font-mono font-medium text-zinc-900 dark:text-white">
                {item.number}
              </span>
              {item.meta && (
                <span className="min-w-0 truncate text-zinc-500 dark:text-zinc-400">
                  {item.meta}
                </span>
              )}
              {item.value && (
                <span className="ml-auto shrink-0 font-medium text-zinc-900 tabular-nums dark:text-white">
                  {item.value}
                </span>
              )}
            </div>
            {item.taken && (
              <p className="mt-0.5 pl-7 text-xs text-zinc-500 dark:text-zinc-400">{item.taken}</p>
            )}
          </li>
        ))}
      </ul>
      <p className="text-xs text-zinc-500 dark:text-zinc-400">{hint}</p>
    </div>
  );
}

/** The documents made from this one, as links: "Used by BIL-1, BIL-2". */
export function UsedBy({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <p className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[13px]">
      <span className="font-medium text-zinc-900 dark:text-white">{label}</span>
      <span className="flex flex-wrap items-center gap-x-3 font-mono">{children}</span>
    </p>
  );
}
