"use client";

import {
  getLocalTimeZone,
  parseDate,
  today as todayIn,
  type CalendarDate,
} from "@internationalized/date";
import {
  CalendarDaysIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ExclamationCircleIcon,
} from "@heroicons/react/16/solid";
import clsx from "clsx";
import { useContext, useImperativeHandle, useRef } from "react";
import {
  Button,
  Calendar,
  CalendarCell,
  CalendarGrid,
  CalendarGridBody,
  CalendarGridHeader,
  CalendarHeaderCell,
  DateInput,
  DatePicker,
  DatePickerStateContext,
  DateSegment,
  Dialog,
  FieldError,
  Group,
  Heading,
  I18nProvider,
  Label,
  Popover,
  Text,
} from "react-aria-components";
import { useUi } from "../provider";
import { useExtensionScope } from "./extension-scope";
import { fieldSizes, type FieldSize } from "./field-size";
import { SeamlessWrap } from "./seamless";

export type DateFieldProps = {
  label: string;
  /** `YYYY-MM-DD` (what `<input type="date">` holds), or "" / null for none. */
  value: string | null | undefined;
  /** `YYYY-MM-DD`, or "" once cleared. */
  onChange: (value: string) => void;
  onBlur?: () => void;
  /** Form-library focus on error: `focus()` lands on the first part of the date. */
  ref?: React.Ref<{ focus: () => void }>;
  /** Also submits the value under this name in a plain `<form>`. */
  name?: string;
  /** Earliest and latest pickable day, `YYYY-MM-DD`. */
  min?: string;
  max?: string;
  error?: string;
  hint?: React.ReactNode;
  disabled?: boolean;
  required?: boolean;
  autoFocus?: boolean;
  /** Dense variant for table-like rows: the label becomes screen-reader only. */
  compact?: boolean;
  /** Borderless cell that fills a table cell edge to edge (implies `compact`). */
  seamless?: boolean;
  /** Default `md`. `sm` implies `compact`; ignored when `seamless`. */
  size?: FieldSize;
};

/**
 * Day, month, year in both app languages (`19-12-2026`); the calendar's month and weekday names
 * follow the language.
 */
const LOCALES = { en: "en-GB", id: "id-ID" } as const;

function toDate(value: string | null | undefined): CalendarDate | null {
  if (!value) return null;
  try {
    return parseDate(value);
  } catch {
    return null;
  }
}

/** `19/12/2026` and `19.12.2026` read as `19-12-2026`, the app's date style. */
function literal(text: string) {
  return /[/.]/.test(text) ? "-" : text;
}

/**
 * Date picker (React Aria), drawn like `TextField`: type the day, month and year (Tab moves
 * between them, arrow keys step), or pick from the calendar. The value is a `YYYY-MM-DD` string, so
 * it drops into react-hook-form (`Controller`) and the existing schemas in place of
 * `<input type="date">`.
 */
export function DateField({
  label,
  value,
  onChange,
  onBlur,
  ref,
  name,
  min,
  max,
  error,
  hint,
  disabled,
  required,
  autoFocus,
  compact: compactProp,
  seamless,
  size = "md",
}: DateFieldProps) {
  const { locale, messages } = useUi();
  const scope = useExtensionScope();
  const groupRef = useRef<HTMLDivElement>(null);
  const compact = compactProp || seamless || size === "sm";
  const minValue = toDate(min);
  const maxValue = toDate(max);

  useImperativeHandle(ref, () => ({
    focus: () => groupRef.current?.querySelector<HTMLElement>("[role=spinbutton]")?.focus(),
  }));

  return (
    <I18nProvider locale={LOCALES[locale] ?? LOCALES.en}>
      <DatePicker
        name={name}
        value={toDate(value)}
        onChange={(next) => onChange(next ? next.toString() : "")}
        onBlur={onBlur}
        minValue={minValue}
        maxValue={maxValue}
        isDisabled={disabled}
        isRequired={required}
        isInvalid={Boolean(error)}
        autoFocus={autoFocus}
        // The schema says what is wrong (`error`), not the browser.
        validationBehavior="aria"
        className={clsx("group/date", !compact && "loose:space-y-1.5 space-y-1")}
      >
        <Label
          className={clsx(
            "loose:text-sm block text-[13px] font-medium text-zinc-900 dark:text-zinc-100",
            compact && "sr-only",
          )}
        >
          {label}
        </Label>
        <SeamlessWrap on={seamless}>
          <Group
            ref={groupRef}
            className={clsx(
              "flex w-full items-center text-zinc-900 dark:text-white",
              seamless
                ? [
                    "bg-zinc-900/5 py-2 pr-1 pl-2 text-sm hover:bg-zinc-900/10 dark:bg-white/10 dark:hover:bg-white/15",
                    "data-focus-within:ring-brand-600 dark:data-focus-within:ring-brand-400 ring-inset data-focus-within:ring-2",
                    "data-invalid:ring-danger-500 dark:data-invalid:ring-danger-400 data-invalid:ring-2",
                    "data-disabled:cursor-not-allowed data-disabled:bg-transparent data-disabled:opacity-60",
                  ]
                : [
                    "loose:pl-3.5 rounded-lg bg-white pr-1.5 pl-3 shadow-xs ring-1 ring-zinc-300 transition-shadow ring-inset dark:bg-white/5 dark:ring-white/10",
                    compact && size === "md" ? "py-1 text-sm" : fieldSizes[size],
                    "data-focus-within:ring-brand-600 dark:data-focus-within:ring-brand-400 data-focus-within:ring-2",
                    "data-invalid:ring-danger-500 dark:data-invalid:ring-danger-400",
                    "data-disabled:cursor-not-allowed data-disabled:opacity-60",
                  ],
            )}
          >
            <DateInput className="flex min-w-0 flex-1 items-center tabular-nums">
              {(segment) => (
                <DateSegment
                  segment={
                    segment.type === "literal"
                      ? { ...segment, text: literal(segment.text) }
                      : segment
                  }
                  className="data-focused:bg-brand-600 rounded px-px caret-transparent outline-none data-focused:text-white data-placeholder:text-zinc-400 dark:data-placeholder:text-zinc-500"
                />
              )}
            </DateInput>
            <Button
              aria-label={label}
              className="data-focus-visible:ring-brand-600 ml-1 shrink-0 rounded p-1 text-zinc-400 outline-none hover:text-zinc-600 data-disabled:cursor-not-allowed data-focus-visible:ring-2 data-pressed:text-zinc-700 dark:hover:text-zinc-300"
            >
              <CalendarDaysIcon aria-hidden="true" className="size-4" />
            </Button>
          </Group>
        </SeamlessWrap>
        {error ? (
          <FieldError
            className={clsx(
              "text-danger-700 dark:text-danger-400 flex items-center",
              seamless ? "gap-1 px-3 pb-1 text-xs" : "gap-1.5 text-sm",
            )}
          >
            <ExclamationCircleIcon aria-hidden="true" className="size-4 shrink-0" />
            {error}
          </FieldError>
        ) : hint && !compact ? (
          <Text slot="description" className="block text-sm text-zinc-500 dark:text-zinc-400">
            {hint}
          </Text>
        ) : null}
        <Popover
          {...scope}
          placement="bottom start"
          offset={6}
          className="z-50 rounded-xl bg-white p-3 shadow-lg ring-1 ring-zinc-900/5 outline-none dark:bg-zinc-900 dark:ring-white/10"
        >
          <Dialog aria-label={label} className="outline-none">
            <Calendar className="w-64">
              <header className="mb-2 flex items-center gap-1">
                <Button slot="previous" className={navButton}>
                  <ChevronLeftIcon aria-hidden="true" className="size-4" />
                </Button>
                <Heading className="flex-1 text-center text-sm font-semibold text-zinc-900 dark:text-white" />
                <Button slot="next" className={navButton}>
                  <ChevronRightIcon aria-hidden="true" className="size-4" />
                </Button>
              </header>
              <CalendarGrid className="w-full border-separate border-spacing-0.5">
                <CalendarGridHeader>
                  {(day) => (
                    <CalendarHeaderCell className="pb-1 text-xs font-medium text-zinc-500 dark:text-zinc-400">
                      {day}
                    </CalendarHeaderCell>
                  )}
                </CalendarGridHeader>
                <CalendarGridBody>
                  {(date) => (
                    <CalendarCell
                      date={date}
                      className={clsx(
                        "mx-auto flex size-8 cursor-default items-center justify-center rounded-lg text-sm text-zinc-700 tabular-nums outline-none dark:text-zinc-300",
                        "hover:bg-zinc-100 dark:hover:bg-white/10",
                        "data-today:text-brand-700 dark:data-today:text-brand-400 data-today:font-semibold",
                        "data-selected:bg-brand-600 data-selected:font-semibold data-selected:text-white dark:data-selected:text-white",
                        "data-focus-visible:ring-brand-600 dark:data-focus-visible:ring-brand-400 data-focus-visible:ring-2",
                        "data-outside-month:text-zinc-300 dark:data-outside-month:text-zinc-600",
                        "data-disabled:cursor-not-allowed data-disabled:text-zinc-300 data-disabled:hover:bg-transparent dark:data-disabled:text-zinc-600",
                        "data-unavailable:line-through",
                      )}
                    />
                  )}
                </CalendarGridBody>
              </CalendarGrid>
            </Calendar>
            <TodayButton label={messages.today} min={minValue} max={maxValue} />
          </Dialog>
        </Popover>
      </DatePicker>
    </I18nProvider>
  );
}

const navButton =
  "grid size-7 place-items-center rounded-lg text-zinc-500 outline-none hover:bg-zinc-100 hover:text-zinc-700 data-disabled:opacity-30 data-focus-visible:ring-2 data-focus-visible:ring-brand-600 dark:text-zinc-400 dark:hover:bg-white/10 dark:hover:text-zinc-200";

/** Picks today and closes, under the calendar. Off when today is outside `min`–`max`. */
function TodayButton({
  label,
  min,
  max,
}: {
  label: string;
  min: CalendarDate | null;
  max: CalendarDate | null;
}) {
  const state = useContext(DatePickerStateContext);
  const day = todayIn(getLocalTimeZone());
  const outside = (min && day.compare(min) < 0) || (max && day.compare(max) > 0);
  return (
    <div className="mt-2 border-t border-zinc-200 pt-2 dark:border-white/10">
      <Button
        isDisabled={Boolean(outside)}
        onPress={() => {
          state?.setValue(day);
          state?.close();
        }}
        className="text-brand-700 dark:text-brand-400 data-focus-visible:ring-brand-600 w-full rounded-lg px-2 py-1.5 text-sm font-medium outline-none hover:bg-zinc-100 data-disabled:opacity-40 data-focus-visible:ring-2 dark:hover:bg-white/10"
      >
        {label}
      </Button>
    </div>
  );
}
