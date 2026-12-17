"use client";

import { createContext, useContext, useMemo } from "react";
import type { ExtensionLinkProps, ExtensionLocale } from "./extension";
import { uiMessages, type UiMessages } from "./messages";

/**
 * What the shared components may ask of the app shell they run in. All optional: without it the
 * components still work, they just don't reach the shell.
 */
export type UiShell = {
  /**
   * Folds the menu to its icon rail until the returned function is called (the attachment
   * preview takes the room while it is open). Holds stack; the menu comes back as it was when the
   * last one is released.
   */
  holdSidebarCollapsed?: () => () => void;
};

type UiContextValue = {
  messages: UiMessages;
  /** The language the texts are in; also used to format numbers and dates. */
  locale: ExtensionLocale;
  Link: React.ComponentType<ExtensionLinkProps>;
  /** Shown by `QueryError` for a 403, instead of the built-in message. */
  NoAccess?: React.ComponentType;
  /** The icon `PageHeader` shows when it isn't given one: the page's menu icon. */
  pageIcon?: React.ComponentType<React.SVGProps<SVGSVGElement>>;
  /**
   * Formats a day (`YYYY-MM-DD`, or a timestamp) the app's way. Without it the components use
   * `Intl` in `locale` (`6 Dec 2026`).
   */
  formatDay?: (value: string | Date) => string;
  shell: UiShell;
};

/** A plain link: a full page load. Hosts inject their router's link. */
function AnchorLink({ replace, onClick, ...props }: ExtensionLinkProps) {
  return (
    <a
      {...props}
      onClick={(event) => {
        onClick?.(event);
        const modified = event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
        if (!replace || event.defaultPrevented || event.button !== 0 || modified) return;
        event.preventDefault();
        window.location.replace(props.href);
      }}
    />
  );
}

const UiContext = createContext<UiContextValue>({
  messages: uiMessages.en,
  locale: "en",
  Link: AnchorLink,
  shell: {},
});

/**
 * Injects what the shared components can't know: texts, the router's link, the "no access"
 * screen, how the app writes dates and what its shell can do. Anything left out comes from the surrounding provider, or the English defaults. The host
 * sets it once; extensions rendered inside the host inherit it because `@zerpto/ui` is shared.
 */
export function UiProvider({
  locale,
  messages,
  Link,
  NoAccess,
  pageIcon,
  formatDay,
  shell,
  children,
}: {
  /** Picks the built-in texts. */
  locale?: ExtensionLocale;
  /** Overrides single texts. */
  messages?: Partial<UiMessages>;
  Link?: React.ComponentType<ExtensionLinkProps>;
  NoAccess?: React.ComponentType;
  pageIcon?: UiContextValue["pageIcon"];
  formatDay?: UiContextValue["formatDay"];
  shell?: UiShell;
  children: React.ReactNode;
}) {
  const parent = useContext(UiContext);
  const value = useMemo<UiContextValue>(
    () => ({
      messages: { ...(locale ? uiMessages[locale] : parent.messages), ...messages },
      locale: locale ?? parent.locale,
      Link: Link ?? parent.Link,
      NoAccess: NoAccess ?? parent.NoAccess,
      pageIcon: pageIcon ?? parent.pageIcon,
      formatDay: formatDay ?? parent.formatDay,
      shell: { ...parent.shell, ...shell },
    }),
    [parent, locale, messages, Link, NoAccess, pageIcon, formatDay, shell],
  );
  return <UiContext.Provider value={value}>{children}</UiContext.Provider>;
}

export function useUi() {
  return useContext(UiContext);
}
