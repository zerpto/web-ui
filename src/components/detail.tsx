import clsx from "clsx";
import { tintedSurface } from "./table-base";

/**
 * Compact spacing for detail pages (invoice, order, payment, journal…). Use these instead of
 * hand-picking paddings, so every detail page has the same density (CLAUDE.md rule 11).
 */
export const detailStyles = {
  /** Gap between the blocks of a detail page. */
  stack: "",
  /** Page title: smaller than a list page's, since the facts below it matter more. */
  title: "text-xl font-semibold tracking-tight text-zinc-900 dark:text-white",
  subtitle: "mt-0.5 text-sm text-zinc-600 dark:text-zinc-400",
  /**
   * Padding inside a section (facts grid, totals, notes). Sections run to the right edge of the
   * content area and, on the left, under the frosted sidebar (`bleed`), so the left edge pads with
   * `--row-start` and the right with `--gutter`: text lines up with the page title.
   */
  block: "pr-(--gutter) pl-(--row-start) py-3",
  /** Facts laid out in columns inside a block. */
  grid: "grid gap-x-6 gap-y-3 pr-(--gutter) pl-(--row-start) py-3",
  /** Table cells inside a section: the first cell pads with `--row-start`, the last with the gutter. */
  th: "px-3 py-2 text-xs font-medium last:pr-(--gutter)",
  td: "px-3 py-2 tabular-nums last:pr-(--gutter)",
  /**
   * Cell of an editable table inside a section (line items, deliveries): borderless fields fill it
   * edge to edge, and the first cell's text starts at `--row-start`, in line with the section title.
   */
  editCell:
    "border-b border-zinc-200 p-0 align-top first:pl-(--row-start) dark:border-white/10 [&:first-child_[data-seamless]]:pl-0",
  /** Rows of a list inside a section. */
  row: "pr-(--gutter) pl-(--row-start) py-2.5",
  /** Alert-like banners. */
  banner: "rounded-xl p-3 text-sm ring-1 ring-inset",
} as const;

/**
 * Full-bleed section frame: top and bottom rules heavier than row dividers (`border-zinc-300` vs
 * `divide-zinc-200`), so stacked sections are clearly separated when scanning down the page. Runs
 * under the frosted sidebar — pad content with `--row-start` / `--gutter`.
 */
function SectionContent({
  children,
  className,
}: {
  children?: React.ReactNode;
  className?: string;
}) {
  return <div className={clsx(detailStyles.block, className)}>{children}</div>;
}
SectionContent.className = detailStyles.block;

/**
 * The two section designs. `bleed` (default): full width, running on under the frosted sidebar,
 * heavy top and bottom rules. `card`: a rounded card inside the content area (it stops beside the
 * sidebar), with the padding variables reset inside so its content lines up without changes.
 */
export type SectionVariant = "bleed" | "card";

const bleedFrame = clsx(
  "bleed border-t border-b border-t-zinc-300 border-b-zinc-300",
  "[&+&]:-mt-px",
  "dark:border-t-white/20 dark:border-b-white/10 dark:last:border-b-white/20",
);

const cardFrame =
  "my-3 overflow-hidden rounded-xl shadow-xs ring-1 ring-zinc-200 [--gutter:1rem] [--rail-offset:0px] [--row-start:1rem] dark:ring-white/10";

/**
 * `cardFrame` for a section without its own `variant` inside `<Section.Wrapper variant="card">`
 * (which sets `data-sections="card"`). Written out in CSS variants, not a React context, so a
 * server component can still use `Section`. It also undoes the bleed: margins, rules, variables.
 */
const cardFrameInWrapper =
  "in-data-[sections=card]:mx-0 in-data-[sections=card]:my-0 in-data-[sections=card]:[&+&]:mt-0 in-data-[sections=card]:overflow-hidden in-data-[sections=card]:rounded-xl in-data-[sections=card]:border-0 in-data-[sections=card]:shadow-xs in-data-[sections=card]:ring-1 in-data-[sections=card]:ring-zinc-200 in-data-[sections=card]:[--gutter:1rem] in-data-[sections=card]:[--rail-offset:0px] in-data-[sections=card]:[--row-start:1rem] dark:in-data-[sections=card]:ring-white/10";

/** The title row's divider in a card (not in a bleed section, where the rules already frame it). */
const cardHeader = "border-b border-zinc-200 pb-3 dark:border-white/10";
const cardHeaderInWrapper =
  "in-data-[sections=card]:border-b in-data-[sections=card]:border-zinc-200 in-data-[sections=card]:pb-3 dark:in-data-[sections=card]:border-white/10";

export function Section({
  children,
  className,
  title,
  subtitle,
  actions,
  footer,
  variant,
  background = true,
}: {
  children?: React.ReactNode;
  className?: string;
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  /** Controls on the right of the title row (a view switch, a small button). */
  actions?: React.ReactNode;
  /** A band at the bottom, right-aligned: totals, a "View all" link, form buttons. */
  footer?: React.ReactNode;
  /**
   * The design (see `SectionVariant`). Left out, it follows the surrounding
   * `<Section.Wrapper variant>`, else `bleed`.
   */
  variant?: SectionVariant;
  /** Set false for a section that sits on the page background instead of a white block. */
  background?: boolean;
}) {
  const card = variant === "card";
  const followsWrapper = variant === undefined;
  return (
    <div
      className={clsx(
        card ? cardFrame : bleedFrame,
        followsWrapper && cardFrameInWrapper,
        background && ["bg-white", tintedSurface],
        className,
      )}
    >
      {(title || subtitle || actions) && (
        <div
          className={clsx(
            "pt-3 pr-(--gutter) pb-2 pl-(--row-start)",
            card && cardHeader,
            followsWrapper && cardHeaderInWrapper,
            actions && "flex flex-wrap items-center justify-between gap-x-4 gap-y-2",
          )}
        >
          <div className="min-w-0">
            {title && (
              <p className="text-sm font-semibold text-zinc-900 dark:text-white">{title}</p>
            )}
            {subtitle && (
              <p className="mt-0.5 text-xs text-zinc-600 dark:text-zinc-400">{subtitle}</p>
            )}
          </div>
          {actions && <div className="shrink-0">{actions}</div>}
        </div>
      )}
      {children}
      {footer && (
        <div className="flex flex-wrap items-center justify-end gap-2 border-t border-zinc-200 bg-zinc-50 py-2.5 pr-(--gutter) pl-(--row-start) text-sm dark:border-white/10 dark:bg-white/[0.03]">
          {footer}
        </div>
      )}
    </div>
  );
}

Section.Content = SectionContent;

function SectionWrapper({
  children,
  className,
  variant = "bleed",
}: {
  children?: React.ReactNode;
  className?: string;
  /** The design of the sections inside that don't set their own `variant`. */
  variant?: SectionVariant;
}) {
  return (
    <div
      data-sections={variant === "card" ? "card" : undefined}
      // Cards stand 12px apart; bleed sections keep the stacked spacing they always had.
      className={clsx(variant === "card" ? "flex flex-col gap-3" : "space-y-3", className)}
    >
      {children}
    </div>
  );
}
Section.Wrapper = SectionWrapper;

/**
 * A block of a detail page: full width of the content area with rules above and below, no card
 * frame and no side margin. Put `detailStyles.block`/`grid`/`row` inside for padding.
 */
export function DetailSection({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={clsx(
        "bleed border-y border-zinc-300 bg-white dark:border-white/20",
        tintedSurface,
        className,
      )}
    >
      {children}
    </section>
  );
}

/** One fact: small label over its value. Put several in a `<dl className={detailStyles.grid}>`. */
export function DetailMeta({
  label,
  children,
  className,
}: {
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={clsx("min-w-0", className)}>
      <dt className="text-xs text-zinc-600 dark:text-zinc-400">{label}</dt>
      <dd className="mt-0.5 text-sm text-zinc-900 tabular-nums dark:text-white">{children}</dd>
    </div>
  );
}

/** Two or more panels side by side inside one bleed section; they stack on small screens. */
export function DetailSplit({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    // The section runs on under the sidebar; padding by `--rail-offset` keeps the columns equal in the
    // visible area, and each panel pads with the plain gutter.
    <DetailSection
      className={clsx(
        "grid divide-y divide-zinc-200 pl-(--rail-offset) *:[--row-start:var(--gutter)] lg:grid-cols-2 lg:divide-x lg:divide-y-0 dark:divide-white/10",
        className,
      )}
    >
      {children}
    </DetailSection>
  );
}

/** Headline figures in a row (cost, book value…), separated by rules instead of cards. */
export function DetailStats({
  items,
  columns = 3,
  nested = false,
}: {
  items: { label: string; value: React.ReactNode; note?: React.ReactNode }[];
  columns?: 3 | 4;
  /** Inside another `DetailSection`: no frame of its own (a second bleed would overshoot). */
  nested?: boolean;
}) {
  const Frame = nested ? "div" : DetailSection;
  return (
    <Frame
      className={clsx(
        // Columns sit in the visible area (see `DetailSplit`), not under the sidebar.
        "grid divide-y divide-zinc-200 pl-(--rail-offset) *:[--row-start:var(--gutter)] sm:divide-x sm:divide-y-0 dark:divide-white/10",
        columns === 3 ? "sm:grid-cols-3" : "grid-cols-2 sm:grid-cols-4",
      )}
    >
      {items.map((item) => (
        <div
          key={item.label}
          className="py-3 pr-(--gutter) pl-(--row-start) sm:px-4 sm:first:pl-(--row-start)"
        >
          <p className="text-xs text-zinc-500 dark:text-zinc-400">{item.label}</p>
          <p className="mt-0.5 text-lg font-semibold tracking-tight text-zinc-900 tabular-nums dark:text-white">
            {item.value}
          </p>
          {item.note && (
            <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">{item.note}</p>
          )}
        </div>
      ))}
    </Frame>
  );
}

type SectionSideProps = {
  children?: React.ReactNode;
  className?: string;
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  /** Set false for a panel that sits on the page background instead of a white block. */
  background?: boolean;
  /** `SectionRight` only: bleed on both sides (e.g. when it isn't actually beside a left panel). */
  fullBleed?: boolean;
};

function SectionLeft({
  children,
  className,
  title,
  subtitle,
  background = true,
}: SectionSideProps) {
  return (
    <div
      className={clsx(
        "bleed-left",
        background && ["bg-white", tintedSurface],
        "border-t border-r border-b border-t-zinc-300 border-r-zinc-300 border-b-zinc-300",
        "[&+&]:-mt-px",
        "dark:border-t-white/20 dark:border-r-white/20 dark:border-b-white/10 dark:last:border-b-white/20",
        className,
      )}
    >
      {(title || subtitle) && (
        <div className="pt-3 pr-(--gutter) pb-2 pl-(--row-start)">
          {title && <p className="text-sm font-semibold text-zinc-900 dark:text-white">{title}</p>}
          {subtitle && (
            <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">{subtitle}</p>
          )}
        </div>
      )}
      {children}
    </div>
  );
}

function SectionLeftContent({
  children,
  className,
}: {
  children?: React.ReactNode;
  className?: string;
}) {
  return <div className={clsx("py-3 pr-(--gutter) pl-(--row-start)", className)}>{children}</div>;
}
SectionLeft.Content = SectionLeftContent;
Section.Left = SectionLeft;

function SectionRight({
  children,
  className,
  title,
  subtitle,
  background = true,
  fullBleed = false,
}: SectionSideProps) {
  return (
    <div
      className={clsx(
        fullBleed ? "bleed" : "bleed-right",
        background && ["bg-white", tintedSurface],
        "border-t border-b border-l border-t-zinc-300 border-b-zinc-300 border-l-zinc-300",
        "[&+&]:-mt-px",
        "dark:border-t-white/20 dark:border-b-white/10 dark:border-l-white/20 dark:last:border-b-white/20",
        className,
      )}
    >
      {(title || subtitle) && (
        <div
          className={clsx(
            fullBleed ? "pr-(--gutter) pl-(--row-start)" : "px-(--gutter)",
            "pt-3 pb-2",
          )}
        >
          {title && <p className="text-sm font-semibold text-zinc-900 dark:text-white">{title}</p>}
          {subtitle && (
            <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">{subtitle}</p>
          )}
        </div>
      )}
      {children}
    </div>
  );
}

function SectionRightContent({
  children,
  className,
  fullBleed = false,
}: {
  children?: React.ReactNode;
  className?: string;
  fullBleed?: boolean;
}) {
  return (
    <div
      className={clsx(
        "py-3",
        fullBleed ? "pr-(--gutter) pl-(--row-start)" : "px-(--gutter)",
        className,
      )}
    >
      {children}
    </div>
  );
}
SectionRight.Content = SectionRightContent;
Section.Right = SectionRight;
