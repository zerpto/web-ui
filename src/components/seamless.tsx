/*
 * A `seamless` field is a field in a table cell. It is drawn as a box at rest, so an editable cell
 * is told apart from a read-only one: a filled background and no border. A brand-coloured border
 * marks focus, a red one an error.
 */

/**
 * Around a seamless control. Other fields are left unwrapped, so their spacing is untouched.
 * The 1px right gap is a hairline between boxes in next-door cells, so they read as a grid
 * rather than one band. `data-seamless` lets the first column of a table drop any left padding.
 */
export function SeamlessWrap({ on, children }: { on?: boolean; children: React.ReactNode }) {
  if (!on) return children;
  return (
    <div className="pr-px" data-seamless>
      {children}
    </div>
  );
}

/** The control itself; each field adds its right padding. */
export const seamlessBox =
  "block w-full bg-zinc-900/5 hover:bg-zinc-900/10 py-2 pl-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none data-disabled:cursor-not-allowed data-disabled:bg-transparent data-disabled:hover:bg-transparent data-disabled:opacity-60 dark:bg-white/10 dark:hover:bg-white/15 dark:text-white dark:data-disabled:bg-transparent dark:data-disabled:hover:bg-transparent data-focus:ring-2 data-focus:ring-inset data-focus:ring-brand-600 dark:data-focus:ring-brand-400 data-invalid:ring-2 data-invalid:ring-inset data-invalid:ring-danger-500 data-invalid:data-focus:ring-danger-500 aria-invalid:ring-2 aria-invalid:ring-inset aria-invalid:ring-danger-500 aria-invalid:data-focus:ring-danger-500 dark:data-invalid:ring-danger-400 dark:aria-invalid:ring-danger-400";
