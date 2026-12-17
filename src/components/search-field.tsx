import { MagnifyingGlassIcon } from "@heroicons/react/20/solid";
import clsx from "clsx";
import type { FieldSize } from "./field-size";

/** Search box for list toolbars: monospace, as wide as its container. */
export function SearchField({
  value,
  onChange,
  placeholder,
  label,
  size = "md",
  disabled,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  label: string;
  size?: FieldSize;
  /** Greyed out and not typable; the label shows on hover. */
  disabled?: boolean;
}) {
  return (
    <div className="relative w-full">
      <MagnifyingGlassIcon
        aria-hidden="true"
        className={clsx(
          "pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-zinc-400",
          size === "lg" ? "size-5" : "size-4",
        )}
      />
      <input
        type="search"
        autoComplete="off"
        aria-label={label}
        disabled={disabled}
        title={disabled ? label : undefined}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className={clsx(
          "focus:ring-brand-600 dark:focus:ring-brand-400 block w-full rounded-lg bg-white pr-3 font-mono disabled:cursor-not-allowed disabled:opacity-60 text-zinc-900 shadow-xs ring-1 ring-zinc-300 ring-inset placeholder:text-zinc-400 focus:ring-2 focus:outline-none dark:bg-white/5 dark:text-white dark:ring-white/10",
          size === "sm" && "py-1 pl-9 text-xs",
          size === "md" && "py-1.5 pl-9 text-sm",
          size === "lg" && "py-2.5 pl-10 text-base",
        )}
      />
    </div>
  );
}
