/**
 * A one-shot notice carried across a navigation (after saving, the list shows "saved"). It lives
 * in memory only: the host keeps the extension mounted while moving between its pages, and a
 * reload simply drops it. Each extension has its own (this module is not shared).
 */
let pending: string | null = null;

export function setFlash(message: string) {
  pending = message;
}

/** The notice set before the last navigation, once. */
export function takeFlash(): string | null {
  const message = pending;
  pending = null;
  return message;
}

/**
 * Tells the user something worked: as a toast when the host offers one (`notify`), otherwise as a
 * flash the next page shows in a banner.
 */
export function announce(notify: ((message: string) => void) | undefined, message: string) {
  if (notify) notify(message);
  else setFlash(message);
}
