/*
 * For a container that adds the dark `white/5` tint. It tells a table inside what colour lies under
 * it (`--table-base`), so the opaque frozen cells match the translucent ones beside them.
 */
export const tintedSurface =
  "dark:bg-white/5 dark:[--table-base:color-mix(in_oklab,var(--color-zinc-950),white_5%)]";
