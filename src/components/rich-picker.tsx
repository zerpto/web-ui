"use client";

// A large, searchable picker for the one record a new document starts from (a vendor, a customer,
// a sales order, a delivery). It is the first field of the form, so it is wide and tall, and each
// option carries what the person needs to choose: a title, a second line, details and figures.
// The picked option stays visible under the input as the same summary, compactly. Search matches
// everything an option shows. Presentational: the caller owns the value and passes every text.

import {
  Combobox,
  ComboboxButton,
  ComboboxInput,
  ComboboxOption,
  ComboboxOptions,
  Description,
  Field,
  Label,
} from "@headlessui/react";
import { CheckIcon, ChevronUpDownIcon, ExclamationCircleIcon } from "@heroicons/react/16/solid";
import clsx from "clsx";
import { useMemo, useState } from "react";

export type RichTone = "neutral" | "brand" | "success" | "warning";

export type RichOption = {
  value: string;
  /** The main line: a name or a document number. Shown in the input once picked. */
  title: string;
  /** Mono text after the title: the record's code. */
  code?: string;
  /** A second line under the title, in normal weight (the customer of an order). */
  subtitle?: string;
  /** A status pill at the end of the title line. */
  tag?: { label: string; tone?: RichTone };
  /** Lines of facts under the title, each already formatted. */
  details?: string[];
  /** Figures: label over value. `warning` colours the value as something to look at. */
  stats?: { label: string; value: string; warning?: boolean }[];
  /** A small picture before the title (a logo, an avatar), about 20px. */
  media?: React.ReactNode;
};

const TAGS: Record<RichTone, string> = {
  neutral:
    "bg-zinc-100 text-zinc-800 ring-zinc-300 dark:bg-white/10 dark:text-zinc-200 dark:ring-white/20",
  brand:
    "bg-brand-50 text-brand-800 ring-brand-200 dark:bg-brand-500/15 dark:text-brand-200 dark:ring-brand-500/30",
  success:
    "bg-accent-50 text-accent-800 ring-accent-200 dark:bg-accent-500/15 dark:text-accent-200 dark:ring-accent-500/30",
  warning:
    "bg-danger-50 text-danger-800 ring-danger-200 dark:bg-danger-500/15 dark:text-danger-200 dark:ring-danger-500/30",
};

function Tag({ tag }: { tag: NonNullable<RichOption["tag"]> }) {
  return (
    <span
      className={clsx(
        "inline-flex shrink-0 items-center rounded-md px-2 py-0.5 text-xs font-medium whitespace-nowrap ring-1 ring-inset",
        TAGS[tag.tone ?? "neutral"],
      )}
    >
      {tag.label}
    </span>
  );
}

/** Everything an option shows, so a search finds it by any of it. */
const haystack = (option: RichOption) =>
  [
    option.title,
    option.code,
    option.subtitle,
    option.tag?.label,
    ...(option.details ?? []),
    ...(option.stats ?? []).flatMap((stat) => [stat.label, stat.value]),
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

export function RichPicker({
  label,
  value,
  onChange,
  options,
  placeholder,
  emptyText,
  hint,
  error,
  disabled,
  autoFocus,
  size = "lg",
  maxResults = 100,
}: {
  label: string;
  /** The picked option's value, or "" for none. */
  value: string;
  onChange: (value: string) => void;
  options: RichOption[];
  placeholder?: string;
  emptyText: string;
  hint?: React.ReactNode;
  error?: string;
  disabled?: boolean;
  autoFocus?: boolean;
  /** `lg` for the form's first field (the focal point); `md` is a regular field's size. */
  size?: "lg" | "md";
  maxResults?: number;
}) {
  const [query, setQuery] = useState("");
  const large = size === "lg";
  const current = options.find((option) => option.value === value) ?? null;
  const index = useMemo(
    () => options.map((option) => ({ option, text: haystack(option) })),
    [options],
  );

  const results = useMemo(() => {
    // Every word must be found somewhere in what the option shows.
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    const found = words.length
      ? index.filter(({ text }) => words.every((word) => text.includes(word)))
      : index;
    return found.map(({ option }) => option).slice(0, maxResults);
  }, [index, query, maxResults]);

  return (
    <Field disabled={disabled} className={large ? "space-y-1.5" : "loose:space-y-1.5 space-y-1"}>
      <Label
        className={clsx(
          "font-medium text-zinc-900 dark:text-zinc-100",
          large ? "text-sm" : "loose:text-sm text-[13px]",
        )}
      >
        {label}
      </Label>
      <Combobox
        value={current}
        by="value"
        immediate
        disabled={disabled}
        onChange={(option: RichOption | null) => onChange(option?.value ?? "")}
        onClose={() => setQuery("")}
      >
        <div
          className={clsx(
            "bg-white shadow-xs ring-1 transition-shadow ring-inset focus-within:ring-2 dark:bg-white/5",
            large ? "rounded-xl" : "rounded-lg",
            error
              ? "ring-danger-500 focus-within:ring-danger-500"
              : "focus-within:ring-brand-600 dark:focus-within:ring-brand-400 ring-zinc-300 dark:ring-white/10",
            disabled && "opacity-60",
          )}
        >
          <div className="relative">
            {current?.media && (
              <span
                className={clsx(
                  "pointer-events-none absolute inset-y-0 flex items-center",
                  large ? "left-4" : "left-3",
                )}
              >
                {current.media}
              </span>
            )}
            <ComboboxInput
              autoComplete="off"
              autoFocus={autoFocus}
              aria-invalid={Boolean(error) || undefined}
              placeholder={placeholder}
              displayValue={(option: RichOption | null) => option?.title ?? ""}
              onChange={(event) => setQuery(event.target.value)}
              className={clsx(
                "block w-full truncate border-0 bg-transparent text-zinc-950 placeholder:font-normal placeholder:text-zinc-400 focus:ring-0 focus:outline-none dark:text-white dark:placeholder:text-zinc-500",
                large
                  ? "py-4 pr-12 text-xl leading-snug font-semibold tracking-tight sm:text-2xl"
                  : "loose:py-2.5 py-1.5 pr-9 text-sm",
                large
                  ? current?.media
                    ? "pl-12"
                    : "pl-4"
                  : current?.media
                    ? "pl-10"
                    : "loose:pl-3.5 pl-3",
              )}
            />
            <ComboboxButton
              className={clsx(
                "absolute inset-y-0 right-0 grid place-items-center",
                large ? "w-12" : "w-9",
              )}
            >
              <ChevronUpDownIcon
                aria-hidden="true"
                className={clsx("text-zinc-400", large ? "size-5" : "size-4")}
              />
            </ComboboxButton>
          </div>
          {current && (
            <div
              className={clsx(
                "flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-zinc-100 text-zinc-500 dark:border-white/5 dark:text-zinc-400",
                large ? "px-4 py-2 text-[13px]" : "px-3 py-1.5 text-xs",
              )}
            >
              {current.code && <span className="font-mono">{current.code}</span>}
              {current.tag && <Tag tag={current.tag} />}
              {current.subtitle && <span>{current.subtitle}</span>}
              {current.details?.map((line) => (
                <span key={line}>{line}</span>
              ))}
              {current.stats?.map((stat) => (
                <span key={stat.label}>
                  {stat.label}{" "}
                  <span
                    className={clsx(
                      "font-medium tabular-nums",
                      stat.warning
                        ? "text-danger-700 dark:text-danger-400"
                        : "text-zinc-900 dark:text-white",
                    )}
                  >
                    {stat.value}
                  </span>
                </span>
              ))}
            </div>
          )}
        </div>
        <ComboboxOptions
          anchor="bottom start"
          transition
          className="z-50 max-h-[min(30rem,60vh)] w-(--input-width) overflow-auto rounded-xl bg-white p-1.5 shadow-lg ring-1 ring-zinc-900/5 transition duration-100 ease-out [--anchor-gap:10px] focus:outline-none data-closed:opacity-0 dark:bg-zinc-900 dark:ring-white/10"
        >
          {results.length === 0 && (
            <p className="px-3 py-3 text-sm text-zinc-500 dark:text-zinc-400">{emptyText}</p>
          )}
          {results.map((option) => (
            <ComboboxOption
              key={option.value}
              value={option}
              className="group flex cursor-default items-start gap-3 rounded-lg px-3 py-2.5 text-sm text-zinc-700 select-none data-focus:bg-zinc-100 dark:text-zinc-300 dark:data-focus:bg-white/5"
            >
              <CheckIcon
                aria-hidden="true"
                className="text-brand-600 dark:text-brand-400 invisible mt-1 size-4 shrink-0 group-data-selected:visible"
              />
              {option.media && <span className="mt-0.5 flex shrink-0">{option.media}</span>}
              <span className="min-w-0 flex-1 sm:flex sm:items-start sm:justify-between sm:gap-6">
                <span className="block min-w-0">
                  <span className="flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-1">
                    <span className="truncate text-base font-semibold text-zinc-950 dark:text-white">
                      {option.title}
                    </span>
                    {option.code && (
                      <span className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
                        {option.code}
                      </span>
                    )}
                    {option.tag && <Tag tag={option.tag} />}
                  </span>
                  {option.subtitle && (
                    <span className="mt-0.5 block truncate text-zinc-800 dark:text-zinc-200">
                      {option.subtitle}
                    </span>
                  )}
                  {option.details?.map((line) => (
                    <span
                      key={line}
                      className="mt-0.5 block truncate text-xs text-zinc-500 dark:text-zinc-400"
                    >
                      {line}
                    </span>
                  ))}
                </span>
                {option.stats && option.stats.length > 0 && (
                  <span className="mt-1.5 flex shrink-0 flex-wrap gap-x-5 gap-y-1 sm:mt-0 sm:justify-end">
                    {option.stats.map((stat) => (
                      <span key={stat.label} className="block sm:text-right">
                        <span className="block text-[11px] text-zinc-500 dark:text-zinc-400">
                          {stat.label}
                        </span>
                        <span
                          className={clsx(
                            "block text-[13px] font-medium whitespace-nowrap tabular-nums",
                            stat.warning
                              ? "text-danger-700 dark:text-danger-400"
                              : "text-zinc-900 dark:text-white",
                          )}
                        >
                          {stat.value}
                        </span>
                      </span>
                    ))}
                  </span>
                )}
              </span>
            </ComboboxOption>
          ))}
        </ComboboxOptions>
      </Combobox>
      {error ? (
        <Description
          role="alert"
          className="text-danger-700 dark:text-danger-400 flex items-center gap-1.5 text-sm"
        >
          <ExclamationCircleIcon aria-hidden="true" className="size-4 shrink-0" />
          {error}
        </Description>
      ) : hint ? (
        <Description className="text-sm text-zinc-500 dark:text-zinc-400">{hint}</Description>
      ) : null}
    </Field>
  );
}
