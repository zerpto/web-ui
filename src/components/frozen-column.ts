"use client";

import { useEffect, useRef } from "react";

/*
 * Shared by the tables that can pin one column at the left edge while the rest scrolls sideways
 * (`DataTable`, `EditableTable`). Internal: not exported from the package root.
 */

/*
 * Opaque cell backgrounds, so the columns scrolling under a frozen cell are hidden. A frozen cell
 * carries `data-frozen` and no colour class: the host's stylesheet (`styles/base.css`) sets its
 * `--frozen-bg` per state and theme. An extension's CSS never holds these colours, so one built
 * against an older `@zerpto/ui` cannot override a newer host's.
 */
export const frozenHead = { "data-frozen": "head" } as const;
export const frozenBody = (selected = false) =>
  ({ "data-frozen": selected ? "selected" : "body" }) as const;

/**
 * Right edge of the frozen cells, shown only once the scroll container (`group/scroll`, see
 * `useScrolledMarker`) is scrolled sideways.
 */
export const frozenEdge =
  "sm:group-data-[scrolled]/scroll:shadow-[inset_-1px_0_0_var(--color-zinc-200),6px_0_8px_-6px_rgb(0_0_0/0.18)] dark:sm:group-data-[scrolled]/scroll:shadow-[inset_-1px_0_0_rgb(255_255_255/0.1),6px_0_8px_-6px_rgb(0_0_0/0.6)]";

/**
 * Sets `data-scrolled` on the returned element while it is scrolled sideways, so the frozen cells
 * get their edge. One write per frame, and only when the state changes: no layout reads besides
 * scrollLeft. Pass `enabled: false` to skip the listener (no frozen column).
 */
export function useScrolledMarker<T extends HTMLElement>(enabled = true) {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !enabled) return;
    let frame = 0;
    const sync = () => {
      frame = 0;
      const scrolled = el.scrollLeft > 0;
      if (scrolled !== el.hasAttribute("data-scrolled"))
        el.toggleAttribute("data-scrolled", scrolled);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(sync);
    };
    sync();
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      el.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [enabled]);
  return ref;
}
