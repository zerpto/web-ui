/** Height of a single-line field: `sm` (filter bars), `md` (forms, the default), `lg` (prominent). */
export type FieldSize = "sm" | "md" | "lg";

/** Vertical padding and text size of a boxed field; each component sets its own side padding. */
export const fieldSizes: Record<FieldSize, string> = {
  sm: "py-1 text-xs",
  md: "loose:py-2.5 py-1.5 text-sm",
  lg: "loose:py-3 py-2.5 text-base",
};
