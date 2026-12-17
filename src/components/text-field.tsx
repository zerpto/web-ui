"use client";

import { Description, Field, Input, Label } from "@headlessui/react";
import { ExclamationCircleIcon } from "@heroicons/react/16/solid";
import clsx from "clsx";
import { useLayoutEffect, useRef } from "react";
import { fieldSizes, type FieldSize } from "./field-size";
import { seamlessBox, SeamlessWrap } from "./seamless";

export type TextFieldProps = Omit<
  React.ComponentProps<"input">,
  "className" | "size" | "prefix"
> & {
  label: string;
  error?: string;
  hint?: React.ReactNode;
  icon?: React.ComponentType<React.SVGProps<SVGSVGElement>>;
  /** Rendered inside the input on the right (e.g. a show/hide toggle). */
  trailing?: React.ReactNode;
  /**
   * Fixed text inside the field on the left (a currency code, a unit). It is not editable, takes
   * the place of `icon`, and is announced with the field (it is part of its description).
   */
  prefix?: React.ReactNode;
  /** Rendered on the right of the label (e.g. a "Forgot password?" link). */
  labelAction?: React.ReactNode;
  children?: React.ReactNode;
  /** Dense variant for table-like rows: label is screen-reader only, smaller padding. */
  compact?: boolean;
  /** Borderless cell that fills a table cell edge to edge (implies `compact`). */
  seamless?: boolean;
  /** Right-align the value (amounts). */
  align?: "right";
  /** Default `md`. `sm` implies `compact`; ignored when `seamless`. */
  size?: FieldSize;
};

export function TextField({
  label,
  error,
  hint,
  icon: Icon,
  trailing,
  prefix,
  labelAction,
  children,
  compact: compactProp,
  seamless,
  align,
  size = "md",
  ...props
}: TextFieldProps) {
  const compact = compactProp || seamless || size === "sm";
  const hasPrefix = prefix != null && prefix !== false && prefix !== "";
  const boxRef = useRef<HTMLDivElement>(null);
  const prefixRef = useRef<HTMLSpanElement>(null);

  // The prefix is as wide as its text, so the input's left padding is measured from it.
  useLayoutEffect(() => {
    const span = prefixRef.current;
    const input = boxRef.current?.querySelector("input");
    if (!hasPrefix || !span || !input) return;
    const apply = () => {
      input.style.paddingLeft = `${span.offsetLeft + span.offsetWidth + 6}px`;
    };
    apply();
    const observer = new ResizeObserver(apply);
    observer.observe(span);
    return () => {
      observer.disconnect();
      input.style.paddingLeft = "";
    };
  }, [hasPrefix]);
  return (
    <Field className={compact ? undefined : "loose:space-y-1.5 space-y-1"}>
      <div className={clsx("flex items-center justify-between gap-2", compact && "sr-only")}>
        <Label className="loose:text-sm text-[13px] font-medium text-zinc-900 dark:text-zinc-100">
          {label}
        </Label>
        {labelAction}
      </div>

      <SeamlessWrap on={seamless}>
        <div className="relative" ref={boxRef}>
          {hasPrefix && (
            <Description
              as="span"
              ref={prefixRef}
              className={clsx(
                "pointer-events-none absolute top-1/2 -translate-y-1/2 font-medium text-zinc-500 select-none dark:text-zinc-400",
                seamless ? "left-2 text-sm" : "loose:left-3.5 left-3",
                !seamless && (size === "sm" ? "text-xs" : size === "lg" ? "text-base" : "text-sm"),
              )}
            >
              {prefix}
            </Description>
          )}
          {Icon && !hasPrefix && (
            <Icon
              aria-hidden="true"
              className={clsx(
                "loose:left-3.5 loose:size-5 pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-zinc-400 dark:text-zinc-500",
                size === "lg" ? "size-5" : "size-4",
              )}
            />
          )}
          <Input
            autoComplete="off"
            {...props}
            invalid={Boolean(error)}
            className={clsx(
              seamless && [seamlessBox, "pr-2"],
              !seamless &&
                "loose:px-3.5 block w-full rounded-lg bg-white px-3 text-zinc-900 shadow-xs ring-1 ring-zinc-300 transition-shadow ring-inset placeholder:text-zinc-400",
              !seamless && "data-focus:ring-brand-600 focus:outline-none data-focus:ring-2",
              !seamless && "data-invalid:ring-danger-500 data-invalid:data-focus:ring-danger-500",
              !seamless &&
                "dark:data-focus:ring-brand-400 dark:data-invalid:ring-danger-400 dark:bg-white/5 dark:text-white dark:ring-white/10 dark:placeholder:text-zinc-500",
              !seamless && (compact && size === "md" ? "py-1 text-sm" : fieldSizes[size]),
              align === "right" && "text-right tabular-nums",
              Icon && !hasPrefix && (size === "lg" ? "loose:pl-11 pl-10" : "loose:pl-11 pl-9"),
              trailing && "loose:pr-11 pr-10",
            )}
          />
          {trailing && (
            <div className="absolute inset-y-0 right-0 flex items-center pr-1.5">{trailing}</div>
          )}
        </div>
      </SeamlessWrap>

      {children}

      {error ? (
        <Description
          role="alert"
          className={
            seamless
              ? "text-danger-700 dark:text-danger-400 flex items-center gap-1 px-3 pb-1 text-xs"
              : "text-danger-700 dark:text-danger-400 flex items-center gap-1.5 text-sm"
          }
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
