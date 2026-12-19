"use client";

import {
  Combobox,
  ComboboxButton,
  ComboboxInput,
  ComboboxOption,
  ComboboxOptions,
  Description,
  Field,
  Input,
  Label,
} from "@headlessui/react";
import { CheckIcon, ChevronUpDownIcon, ExclamationCircleIcon } from "@heroicons/react/16/solid";
import clsx from "clsx";
import { useMemo, useState } from "react";
import { useUi } from "../provider";
import { fieldSizes, type FieldSize } from "./field-size";
import { SeamlessWrap } from "./seamless";

/** One entry of the country code list. The host loads the list and passes it in. */
export type PhoneCountry = {
  /** ISO 3166-1 alpha-2 code, the picked value: `ID`. */
  code: string;
  name: string;
  /** Calling code, digits only: `62` (shown as `+62`). */
  dialCode: string;
};

export type PhoneFieldProps = Omit<
  React.ComponentProps<"input">,
  "className" | "size" | "type" | "prefix"
> & {
  label: string;
  /** The country code list. Empty while the host is still loading it: the picker is then off. */
  countries: PhoneCountry[];
  /** Picked country's `code`, or "" for none. */
  country: string;
  onCountryChange: (code: string) => void;
  error?: string;
  hint?: React.ReactNode;
  /** Default `md`, or `sm` when `compact`. */
  size?: FieldSize;
  /**
   * Table cell variant. One tight box: the `label` stays for screen readers only, the picker is
   * narrow (its list keeps its normal width), there is no hint, and the error is not printed: the
   * box gets the danger ring and a `title`, the number gets `aria-invalid`, and a screen-reader-only
   * description announces the text. Default false.
   */
  compact?: boolean;
  /**
   * Borderless cell of an `EditableTable`, like `TextField` and `SelectField` with `seamless`: it
   * fills the cell edge to edge with the filled background, and a brand or red inset ring for focus
   * or an error. Implies `compact`; `size` is ignored.
   */
  seamless?: boolean;
};

const MAX_RESULTS = 100;

/** "+62", "62", " 6 2" all search by calling code. */
const digitsOf = (text: string) => text.replace(/[^\d]/g, "");

/**
 * Phone number with a leading country code picker. The number input takes the rest props, so
 * `register("…")` works on it; the country is controlled (`country`, `onCountryChange`). It only
 * draws: the host loads `countries`, checks the number (for example, no leading `0` since the
 * country code replaces it) and joins the two into the form the API wants (`+62812…`).
 *
 * `compact` fits it into a table cell, `seamless` into an `EditableTable` cell (see the props).
 */
export function PhoneField({
  label,
  countries,
  country,
  onCountryChange,
  error,
  hint,
  size,
  compact: compactProp = false,
  seamless = false,
  disabled,
  ...props
}: PhoneFieldProps) {
  const { messages } = useUi();
  const compact = compactProp || seamless;
  const fieldSize: FieldSize = size ?? (compact ? "sm" : "md");
  // A seamless cell takes the height and text of the other seamless fields, not a field size.
  const partSize = seamless ? "py-2 text-sm" : fieldSizes[fieldSize];
  const [query, setQuery] = useState("");
  const current = countries.find((option) => option.code === country) ?? null;

  const results = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return countries.slice(0, MAX_RESULTS);
    const digits = digitsOf(needle);
    return countries
      .filter(
        (option) =>
          option.name.toLowerCase().includes(needle) ||
          option.code.toLowerCase() === needle ||
          (digits !== "" && option.dialCode.startsWith(digits)),
      )
      .slice(0, MAX_RESULTS);
  }, [countries, query]);

  return (
    <Field
      className={clsx(compact ? "min-w-0" : "loose:space-y-1.5 space-y-1")}
      disabled={disabled}
    >
      <Label
        className={
          compact
            ? "sr-only"
            : "loose:text-sm text-[13px] font-medium text-zinc-900 dark:text-zinc-100"
        }
      >
        {label}
      </Label>

      {/* One box around both parts: it takes the focus ring of whichever part has focus. */}
      <SeamlessWrap on={seamless}>
        <div
          title={compact && error ? error : undefined}
          className={clsx(
            "flex ring-inset",
            seamless
              ? [
                  "min-w-0 bg-zinc-900/5 hover:bg-zinc-900/10 dark:bg-white/10 dark:hover:bg-white/15",
                  error
                    ? "ring-danger-500 dark:ring-danger-400 ring-2"
                    : "focus-within:ring-brand-600 dark:focus-within:ring-brand-400 focus-within:ring-2",
                  disabled &&
                    "bg-transparent opacity-60 hover:bg-transparent dark:bg-transparent dark:hover:bg-transparent",
                ]
              : [
                  "rounded-lg bg-white shadow-xs ring-1 ring-zinc-300 transition-shadow focus-within:ring-2 dark:bg-white/5 dark:ring-white/10",
                  error
                    ? "ring-danger-500! dark:ring-danger-400!"
                    : "focus-within:ring-brand-600 dark:focus-within:ring-brand-400",
                  compact && "min-w-0",
                  disabled && "opacity-60",
                ],
          )}
        >
          {/* Its own `Field`, so the picker gets its own label and id, apart from the number's. */}
          <Field className="relative shrink-0" disabled={disabled || countries.length === 0}>
            <Label className="sr-only">{messages.phoneCountry}</Label>
            <Combobox
              value={current}
              by="code"
              immediate
              onChange={(option: PhoneCountry | null) => onCountryChange(option?.code ?? "")}
              onClose={() => setQuery("")}
            >
              <ComboboxInput
                autoComplete="off"
                placeholder="+"
                displayValue={(option: PhoneCountry | null) =>
                  option ? `+${option.dialCode}` : ""
                }
                onChange={(event) => setQuery(event.target.value)}
                className={clsx(
                  "block bg-transparent text-zinc-900 tabular-nums placeholder:text-zinc-400 focus:outline-none data-disabled:cursor-not-allowed dark:text-white dark:placeholder:text-zinc-500",
                  !seamless && "rounded-l-lg",
                  compact ? "w-16 pr-6 pl-2" : "loose:pl-3.5 w-20 pr-7 pl-3",
                  partSize,
                )}
              />
              <ComboboxButton
                className={clsx(
                  "absolute inset-y-0 right-0 grid place-items-center",
                  compact ? "w-6" : "w-7",
                )}
              >
                <ChevronUpDownIcon aria-hidden="true" className="size-4 text-zinc-400" />
              </ComboboxButton>
              <ComboboxOptions
                anchor="bottom start"
                transition
                className="z-50 max-h-64 w-max max-w-[min(24rem,calc(100vw-1rem))] min-w-64 overflow-auto rounded-xl bg-white p-1 shadow-lg ring-1 ring-zinc-900/5 transition duration-100 ease-out [--anchor-gap:6px] focus:outline-none data-closed:opacity-0 dark:bg-zinc-900 dark:ring-white/10"
              >
                {results.length === 0 && (
                  <p className="px-2.5 py-2 text-sm text-zinc-500 dark:text-zinc-400">
                    {messages.phoneNoCountries}
                  </p>
                )}
                {results.map((option) => (
                  <ComboboxOption
                    key={option.code}
                    value={option}
                    className="group flex cursor-default items-center gap-2 rounded-lg px-2.5 py-1.5 text-sm text-zinc-700 select-none data-focus:bg-zinc-100 dark:text-zinc-300 dark:data-focus:bg-white/5"
                  >
                    <CheckIcon
                      aria-hidden="true"
                      className="text-brand-600 dark:text-brand-400 invisible size-4 shrink-0 group-data-selected:visible"
                    />
                    <span className="min-w-0 flex-1 truncate group-data-selected:font-medium">
                      {option.name}
                    </span>
                    <span className="shrink-0 text-zinc-500 tabular-nums dark:text-zinc-400">
                      +{option.dialCode}
                    </span>
                  </ComboboxOption>
                ))}
              </ComboboxOptions>
            </Combobox>
          </Field>

          <span
            aria-hidden="true"
            className={clsx(
              "w-px shrink-0",
              seamless
                ? "my-2 bg-zinc-900/10 dark:bg-white/15"
                : "my-2 bg-zinc-200 dark:bg-white/10",
            )}
          />

          <Input
            type="tel"
            inputMode="tel"
            autoComplete="tel-national"
            {...props}
            invalid={Boolean(error)}
            aria-invalid={error ? true : undefined}
            className={clsx(
              "block w-full min-w-0 flex-1 bg-transparent text-zinc-900 tabular-nums placeholder:text-zinc-400 focus:outline-none data-disabled:cursor-not-allowed dark:text-white dark:placeholder:text-zinc-500",
              !seamless && "rounded-r-lg",
              compact ? "px-2" : "loose:px-3.5 px-3",
              partSize,
            )}
          />
        </div>
      </SeamlessWrap>

      {compact ? (
        error ? (
          <Description role="alert" className="sr-only">
            {error}
          </Description>
        ) : null
      ) : error ? (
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
