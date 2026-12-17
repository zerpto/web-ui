// Pick one or more source documents (orders to receive, receipts to bill). Presentational: the
// caller owns the choice and passes every text.

import { CheckboxField } from "./checkbox-field";

export type SourceOption = {
  id: string;
  /** The document's number, as a link or plain text. */
  number: React.ReactNode;
  /** One line under the number: date and what is left. */
  meta: string;
  value: string;
  checked: boolean;
  /** Chosen by the page's address: shown checked and cannot be unchecked. */
  locked?: boolean;
};

export function SourcePicker({
  label,
  options,
  empty,
  error,
  selectLabel,
  onToggle,
  lockedHint,
}: {
  label: string;
  options: SourceOption[];
  empty: string;
  error?: string;
  /** The checkbox's name for one document. */
  selectLabel: (id: string) => string;
  onToggle: (id: string, checked: boolean) => void;
  /** Under the list when an option is locked: why, and that more can be added. */
  lockedHint?: string;
}) {
  return (
    <fieldset>
      <legend className="text-sm font-medium text-zinc-900 dark:text-white">{label}</legend>
      {options.length === 0 ? (
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">{empty}</p>
      ) : (
        <ul className="mt-1 divide-y divide-dashed divide-zinc-300 dark:divide-white/15">
          {options.map((option) => (
            <li key={option.id} className="flex items-center gap-3 py-2 text-[13px]">
              <CheckboxField
                label={<span className="sr-only">{selectLabel(option.id)}</span>}
                checked={option.checked}
                disabled={option.locked}
                onChange={(checked) => onToggle(option.id, checked)}
              />
              <span className="font-mono font-medium text-zinc-900 dark:text-white">
                {option.number}
              </span>
              <span className="min-w-0 truncate text-zinc-500 dark:text-zinc-400">
                {option.meta}
              </span>
              <span className="ml-auto shrink-0 font-medium text-zinc-900 tabular-nums dark:text-white">
                {option.value}
              </span>
            </li>
          ))}
        </ul>
      )}
      {lockedHint && options.some((option) => option.locked) && (
        <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">{lockedHint}</p>
      )}
      {error && (
        <p role="alert" className="text-danger-700 dark:text-danger-400 mt-1 text-sm">
          {error}
        </p>
      )}
    </fieldset>
  );
}
