/*
 * Pure string logic of `MoneyField`. Money is never a float: nothing here uses `Number`,
 * `parseFloat` or arithmetic on values. Amounts are strings of digits; rounding adds one to a
 * digit string.
 *
 * The plain value (what the field receives and emits) is "1234567.50": "." as decimal, no
 * grouping, "-" in front when negative.
 */

export type MoneySeparators = { decimal: "." | ","; group: "." | "," };

/** Indonesian writes 1.234.567,50; English 1,234,567.50. */
export function moneySeparators(locale: string): MoneySeparators {
  return locale === "id" ? { decimal: ",", group: "." } : { decimal: ".", group: "," };
}

export type MoneyRules = {
  decimals: number;
  allowNegative: boolean;
  maxIntegerDigits?: number;
};

/** An amount taken apart. `dot` is true while a decimal separator is present ("5." has one). */
export type MoneyParts = { neg: boolean; int: string; dot: boolean; frac: string };

const EMPTY: MoneyParts = { neg: false, int: "", dot: false, frac: "" };

/** Parses a plain value ("-1234.5"). Anything else is dropped; a later "." is dropped too. */
export function parsePlain(text: string): MoneyParts {
  const s = text.trim();
  const neg = s.startsWith("-");
  let int = "";
  let frac = "";
  let dot = false;
  for (const ch of s) {
    if (ch >= "0" && ch <= "9") {
      if (dot) frac += ch;
      else int += ch;
    } else if (ch === ".") dot = true;
  }
  return { neg, int, dot, frac };
}

/**
 * Parses what the user types. The text is the field's own output plus one edit, so only the
 * locale's decimal separator counts; the group separator is dropped (so deleting a digit from
 * "1.234" in Indonesian can never turn it into 1,23).
 */
export function parseTyped(text: string, seps: MoneySeparators): MoneyParts {
  const s = text.trim();
  const neg = s.startsWith("-");
  let int = "";
  let frac = "";
  let dot = false;
  for (const ch of s) {
    if (ch >= "0" && ch <= "9") {
      if (dot) frac += ch;
      else int += ch;
    } else if (ch === seps.decimal) dot = true;
  }
  return { neg, int, dot, frac };
}

/**
 * Parses pasted text, in either style. The rule, in order:
 *
 * 1. With `decimals` 0 there is no decimal part: every separator is a group separator.
 * 2. Both "." and "," present: the one that comes last is the decimal separator, if it occurs
 *    once ("1,234.50", "1.234,50"). Otherwise there is no decimal part.
 * 3. One kind, more than once ("1.234.567"): group separators.
 * 4. One kind, once, followed by exactly 3 digits and preceded by a digit ("1.234", "1,234"):
 *    ambiguous, so a group separator. (Exception: the locale's own decimal separator when
 *    `decimals` is 3 or more, as then 3 decimals are valid.)
 * 5. One kind, once, anything else ("1234.5", "1,5", ".5"): the decimal separator, whichever
 *    character it is.
 */
export function parsePasted(text: string, seps: MoneySeparators, decimals: number): MoneyParts {
  const s = text.trim();
  const neg = s.startsWith("-") || s.startsWith("−");
  const clean = s.replace(/[^0-9.,]/g, "");
  const dots = count(clean, ".");
  const commas = count(clean, ",");
  let decimalChar: string | null = null;
  if (decimals > 0) {
    if (dots && commas) {
      const last = clean.lastIndexOf(".") > clean.lastIndexOf(",") ? "." : ",";
      decimalChar = count(clean, last) === 1 ? last : null;
    } else if (dots + commas === 1) {
      const ch = dots ? "." : ",";
      const at = clean.indexOf(ch);
      const after = clean.length - at - 1;
      const ambiguous = after === 3 && at > 0 && !(ch === seps.decimal && decimals >= 3);
      decimalChar = ambiguous ? null : ch;
    }
  }
  let int = "";
  let frac = "";
  let dot = false;
  for (const ch of clean) {
    if (ch >= "0" && ch <= "9") {
      if (dot) frac += ch;
      else int += ch;
    } else if (ch === decimalChar && !dot) dot = true;
  }
  return { neg, int, dot, frac };
}

function count(text: string, ch: string): number {
  let n = 0;
  for (const c of text) if (c === ch) n++;
  return n;
}

/** Applies the rules while typing: no leading zeros, decimals and integer digits limited. */
export function normalize(parts: MoneyParts, rules: MoneyRules): MoneyParts {
  let int = parts.int.replace(/^0+(?=\d)/, "");
  if (rules.maxIntegerDigits != null) int = int.slice(0, Math.max(0, rules.maxIntegerDigits));
  const dot = rules.decimals > 0 && parts.dot;
  const frac = dot ? parts.frac.slice(0, rules.decimals) : "";
  if (int === "" && frac !== "") int = "0";
  if (int === "" && dot) int = "0";
  return { neg: rules.allowNegative && parts.neg, int, dot, frac };
}

/** The plain text of the parts, including a trailing "." and a lone "-" (for comparing). */
export function toPlain(parts: MoneyParts): string {
  return (parts.neg ? "-" : "") + parts.int + (parts.dot ? "." + parts.frac : "");
}

/** What `onChange` emits: "" while there are no digits, no trailing ".", never "-0.00". */
export function toValue(parts: MoneyParts): string {
  if (parts.int === "") return "";
  const zero = /^0*$/.test(parts.int + parts.frac);
  return (parts.neg && !zero ? "-" : "") + parts.int + (parts.frac ? "." + parts.frac : "");
}

/** Grouped text in the locale's style. */
export function formatParts(parts: MoneyParts, seps: MoneySeparators): string {
  const int = parts.int.replace(/\B(?=(\d{3})+(?!\d))/g, seps.group);
  return (parts.neg ? "-" : "") + int + (parts.dot ? seps.decimal + parts.frac : "");
}

/** Adds one to a string of digits ("199" becomes "200", "99" becomes "100"). */
function increment(digits: string): string {
  const chars = digits.split("");
  let i = chars.length - 1;
  while (i >= 0) {
    if (chars[i] === "9") {
      chars[i] = "0";
      i--;
    } else {
      chars[i] = String(Number(chars[i]) + 1);
      return chars.join("");
    }
  }
  return "1" + chars.join("");
}

/**
 * Rounds half up to `decimals` and pads with zeros (the blur step). No digits gives no digits.
 * Rounding only happens to a value that came in with more decimals than allowed; typing
 * cannot produce one.
 */
export function toFixedParts(parts: MoneyParts, decimals: number): MoneyParts {
  if (parts.int === "" && parts.frac === "") return EMPTY;
  let int = parts.int.replace(/^0+(?=\d)/, "") || "0";
  let frac = parts.frac;
  if (frac.length > decimals) {
    const roundUp = frac.charAt(decimals) >= "5";
    frac = frac.slice(0, decimals);
    if (roundUp) {
      const sum = increment(int + frac);
      int = sum.slice(0, sum.length - decimals) || "0";
      frac = sum.slice(sum.length - decimals);
    }
  }
  frac = frac.padEnd(decimals, "0");
  const zero = /^0*$/.test(int + frac);
  return { neg: parts.neg && !zero, int, dot: decimals > 0, frac };
}

/**
 * Compares two plain values as amounts, after rounding to `decimals`: "1234.5" and "1234.50"
 * are the same, "" and a lone "-" are the same. Used to tell an echo of our own `onChange`
 * from a real change of the `value` prop.
 */
export function sameAmount(
  a: string | null | undefined,
  b: string | null | undefined,
  decimals: number,
): boolean {
  return amountKey(a, decimals) === amountKey(b, decimals);
}

function amountKey(value: string | null | undefined, decimals: number): string {
  const fixed = toFixedParts(parsePlain(value ?? ""), decimals);
  if (fixed.int === "") return "";
  const frac = fixed.frac.replace(/0+$/, "");
  return (fixed.neg ? "-" : "") + fixed.int + (frac ? "." + frac : "");
}

/** Characters that count when placing the caret: digits, the decimal separator and "-". */
function isSignificant(ch: string, seps: MoneySeparators): boolean {
  return (ch >= "0" && ch <= "9") || ch === seps.decimal || ch === "-";
}

/** How many significant characters of `text` come before index `caret`. */
export function significantBefore(text: string, caret: number, seps: MoneySeparators): number {
  let n = 0;
  for (let i = 0; i < Math.min(caret, text.length); i++) if (isSignificant(text[i], seps)) n++;
  return n;
}

/** The index in `text` right after its `count`-th significant character (the end if fewer). */
export function caretAfter(text: string, count: number, seps: MoneySeparators): number {
  if (count <= 0) return 0;
  let n = 0;
  for (let i = 0; i < text.length; i++) {
    if (isSignificant(text[i], seps)) n++;
    if (n === count) return i + 1;
  }
  return text.length;
}
