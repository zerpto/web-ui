"use client";

import { useLayoutEffect, useRef, useState } from "react";
import type { ExtensionLocale } from "../extension";
import { useUi } from "../provider";
import {
  caretAfter,
  formatParts,
  moneySeparators,
  normalize,
  parsePasted,
  parsePlain,
  parseTyped,
  sameAmount,
  significantBefore,
  toFixedParts,
  toPlain,
  toValue,
  type MoneyParts,
  type MoneyRules,
  type MoneySeparators,
} from "./money-input";
import { TextField, type TextFieldProps } from "./text-field";

export type MoneyFieldProps = Omit<
  TextFieldProps,
  "value" | "defaultValue" | "onChange" | "type" | "inputMode" | "prefix" | "align"
> & {
  /** A plain decimal string: "1234567.50", "-5", "". Never a number. */
  value?: string | null;
  /** Gets a plain decimal string ("1234567.50"), or "" when the field is empty. */
  onChange?: (value: string) => void;
  /** Code shown inside the field on the left (IDR, USD). Fixed, not editable. */
  currency?: string;
  /** Digits after the decimal separator: typing stops there, leaving the field pads to it. Default 2. */
  decimals?: number;
  /** Allow a leading "-". Default false. */
  allowNegative?: boolean;
  /** Most digits before the decimal separator. */
  maxIntegerDigits?: number;
  /** Separator style. Default: the language of `UiProvider`. */
  locale?: ExtensionLocale;
  /** Default `right`. */
  align?: "left" | "right";
};

/**
 * A money amount typed with a thousands separator ("1.234.567,50" in Indonesian, "1,234,567.50"
 * in English), so a missing zero can be seen. The value in and out is a plain decimal string.
 * Works standalone and as a react-hook-form `Controller` field (`value`, `onChange`, `onBlur`,
 * `ref`).
 */
export function MoneyField({
  value,
  onChange,
  onBlur,
  onPaste,
  currency,
  decimals = 2,
  allowNegative = false,
  maxIntegerDigits,
  locale: localeProp,
  align = "right",
  ref,
  ...props
}: MoneyFieldProps) {
  const ui = useUi();
  const seps = moneySeparators(localeProp ?? ui.locale);
  const rules: MoneyRules = { decimals, allowNegative, maxIntegerDigits };

  const [text, setText] = useState(() => (value == null ? "" : displayOf(value, seps, decimals)));
  // A value that differs from what the text says came from outside (a reset, a load): show it.
  // Our own echo is the same amount, so it leaves the text (and a trailing "." ) alone.
  if (value != null && !sameAmount(value, toValue(parseTyped(text, seps)), decimals)) {
    setText(displayOf(value, seps, decimals));
  }

  const inputRef = useRef<HTMLInputElement | null>(null);
  const caret = useRef<number | null>(null);

  useLayoutEffect(() => {
    const input = inputRef.current;
    if (caret.current != null && input && document.activeElement === input) {
      input.setSelectionRange(caret.current, caret.current);
    }
    caret.current = null;
  });

  function setRef(node: HTMLInputElement | null) {
    inputRef.current = node;
    if (typeof ref === "function") ref(node);
    else if (ref) ref.current = node;
  }

  /** Shows `parts`, puts the caret after `significant` characters, and reports a changed value. */
  function commit(parts: MoneyParts, significant: number) {
    const next = formatParts(parts, seps);
    const emitted = toValue(parts);
    const before = toValue(parseTyped(text, seps));
    caret.current = caretAfter(next, significant, seps);
    setText(next);
    if (emitted !== before) onChange?.(emitted);
  }

  function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    let raw = input.value;
    let at = input.selectionStart ?? raw.length;
    // Deleting a group separator would change nothing, so the caret would not move. Delete the
    // digit beside it instead.
    const inputType = (event.nativeEvent as InputEvent).inputType;
    if (raw.length === text.length - 1 && text[at] === seps.group) {
      if (inputType === "deleteContentBackward") {
        raw = raw.slice(0, at - 1) + raw.slice(at);
        at -= 1;
      } else if (inputType === "deleteContentForward") {
        raw = raw.slice(0, at) + raw.slice(at + 1);
      }
    }
    const typed = parseTyped(raw, seps);
    const parts = normalize(typed, rules);
    // Leading zeros that were dropped must not push the caret along.
    const dropped = Math.max(0, typed.int.length - parts.int.length);
    const significant = Math.max(0, significantBefore(raw, at, seps) - dropped);
    commit(parts, significant);
  }

  function handlePaste(event: React.ClipboardEvent<HTMLInputElement>) {
    onPaste?.(event);
    if (event.defaultPrevented) return;
    const clip = event.clipboardData.getData("text");
    if (!clip) return;
    event.preventDefault();
    const input = event.currentTarget;
    const start = input.selectionStart ?? text.length;
    const end = input.selectionEnd ?? start;
    const head =
      toPlain(parseTyped(text.slice(0, start), seps)) + toPlain(parsePasted(clip, seps, decimals));
    const tail = toPlain(parseTyped(text.slice(end), seps));
    const parts = normalize(parsePlain(head + tail), rules);
    const significant = toPlain(normalize(parsePlain(head), rules)).length;
    commit(parts, significant);
  }

  function handleBlur(event: React.FocusEvent<HTMLInputElement>) {
    const fixed = toFixedParts(normalize(parseTyped(text, seps), rules), decimals);
    const emitted = toValue(fixed);
    setText(formatParts(fixed, seps));
    if (emitted !== (value ?? toValue(parseTyped(text, seps)))) onChange?.(emitted);
    onBlur?.(event);
  }

  return (
    <TextField
      {...props}
      ref={setRef}
      value={text}
      onChange={handleChange}
      onPaste={handlePaste}
      onBlur={handleBlur}
      inputMode="decimal"
      autoComplete="off"
      prefix={currency}
      align={align === "right" ? "right" : undefined}
    />
  );
}

/** The text for a value from outside: rounded and padded to `decimals`, then grouped. */
function displayOf(value: string, seps: MoneySeparators, decimals: number): string {
  return formatParts(toFixedParts(parsePlain(value), decimals), seps);
}
