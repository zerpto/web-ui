"use client";

// The document page kit: the parts every business document's view page (an order, a goods
// receipt, a bill, a payment) is built from, so each service's page looks and behaves the same.
// Cards on the page background, not full-bleed sections: a document reads as a sheet, with its
// reference facts beside it. Lists of documents use `DataTable` instead (CLAUDE.md rule 8).

import { Popover, PopoverButton, PopoverPanel } from "@headlessui/react";
import { CheckBadgeIcon, PrinterIcon } from "@heroicons/react/20/solid";
import {
  ChevronDownIcon,
  EnvelopeIcon,
  ExclamationTriangleIcon,
  PhoneIcon,
  UserIcon,
} from "@heroicons/react/16/solid";
import clsx from "clsx";
import { useEffect, useRef, useState } from "react";
import { useUi } from "../provider";
import { Button } from "./button";
import { PageContainer } from "./page";
import { RowMenu, type RowMenuItem } from "./row-menu";
import { tintedSurface } from "./table-base";
import { TextLink } from "./text-link";

type IconType = React.ComponentType<React.SVGProps<SVGSVGElement>>;

// ---------------------------------------------------------------------------------------------
// Small parts
// ---------------------------------------------------------------------------------------------

/**
 * A rounded white card on the page background, with an optional heading row. It does not clip
 * its content, so a table head inside can stick under the floating header (`StickyDocBar`).
 */
export function DocCard({
  title,
  subtitle,
  actions,
  children,
  className,
  bodyClassName,
}: {
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  actions?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  /** Padding of the body; default `px-5 pb-5` (`pt-5` when there is no heading). */
  bodyClassName?: string;
}) {
  const heading = title || subtitle || actions;
  return (
    <section
      className={clsx(
        "rounded-xl bg-white shadow-xs ring-1 ring-zinc-950/5 dark:ring-white/10",
        tintedSurface,
        className,
      )}
    >
      {heading && (
        <div className="flex items-start justify-between gap-4 px-5 pt-4 pb-3">
          <div className="min-w-0">
            {title && (
              <h2 className="text-sm font-semibold text-zinc-900 dark:text-white">{title}</h2>
            )}
            {subtitle && (
              <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">{subtitle}</p>
            )}
          </div>
          {actions && <div className="shrink-0">{actions}</div>}
        </div>
      )}
      <div
        className={clsx("rounded-b-[inherit]", bodyClassName ?? ["px-5 pb-5", !heading && "pt-5"])}
      >
        {children}
      </div>
    </section>
  );
}

type BarTone = "brand" | "success" | "danger";

const BAR_TONE: Record<BarTone, string> = {
  brand: "bg-brand-600 dark:bg-brand-400",
  success: "bg-accent-600 dark:bg-accent-400",
  danger: "bg-danger-600 dark:bg-danger-400",
};

/** A thin bar for a share from 0 to 1. Green when full, else the given tone. */
export function ProgressBar({
  value,
  tone = "brand",
  label,
  className,
}: {
  value: number;
  tone?: BarTone;
  /** Accessible name, e.g. "Received". */
  label: string;
  className?: string;
}) {
  const share = Math.max(0, Math.min(1, value));
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(share * 100)}
      className={clsx("h-1.5 overflow-hidden rounded-full bg-zinc-200 dark:bg-white/10", className)}
    >
      <div
        className={clsx("h-full rounded-full", BAR_TONE[share >= 1 ? "success" : tone])}
        style={{ width: `${share * 100}%` }}
      />
    </div>
  );
}

/** Colors an identity badge can take. Written in full so Tailwind finds the classes. */
const INITIALS_COLORS = [
  "bg-red-50 text-red-700 ring-red-200 dark:bg-red-500/15 dark:text-red-200 dark:ring-red-500/30",
  "bg-orange-50 text-orange-800 ring-orange-200 dark:bg-orange-500/15 dark:text-orange-200 dark:ring-orange-500/30",
  "bg-amber-50 text-amber-800 ring-amber-200 dark:bg-amber-500/15 dark:text-amber-200 dark:ring-amber-500/30",
  "bg-lime-50 text-lime-800 ring-lime-200 dark:bg-lime-500/15 dark:text-lime-200 dark:ring-lime-500/30",
  "bg-emerald-50 text-emerald-800 ring-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-200 dark:ring-emerald-500/30",
  "bg-teal-50 text-teal-800 ring-teal-200 dark:bg-teal-500/15 dark:text-teal-200 dark:ring-teal-500/30",
  "bg-sky-50 text-sky-800 ring-sky-200 dark:bg-sky-500/15 dark:text-sky-200 dark:ring-sky-500/30",
  "bg-blue-50 text-blue-700 ring-blue-200 dark:bg-blue-500/15 dark:text-blue-200 dark:ring-blue-500/30",
  "bg-violet-50 text-violet-700 ring-violet-200 dark:bg-violet-500/15 dark:text-violet-200 dark:ring-violet-500/30",
  "bg-pink-50 text-pink-700 ring-pink-200 dark:bg-pink-500/15 dark:text-pink-200 dark:ring-pink-500/30",
];

/** The same initials always give the same color, in every app and on every page. */
function initialsColor(initials: string): string {
  let hash = 0;
  for (const char of initials.toUpperCase()) {
    hash = (hash * 31 + (char.codePointAt(0) ?? 0)) >>> 0;
  }
  return INITIALS_COLORS[hash % INITIALS_COLORS.length]!;
}

/**
 * Small round initials badge for a person or a company ("PT" left out). Its color follows the
 * initials; `neutral` and `success` fix it instead, for badges that show a state. `brand`, the
 * identity badge of earlier callers, is the same as leaving `tone` out.
 */
export function Initials({
  name,
  tone = "brand",
  className,
}: {
  name: string;
  tone?: "neutral" | "brand" | "success";
  className?: string;
}) {
  const initials = name
    .trim()
    .replace(/^PT\s+/i, "")
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join("");
  return (
    <span
      aria-hidden="true"
      className={clsx(
        "grid shrink-0 place-items-center rounded-full font-semibold ring-1 ring-inset",
        tone === "neutral" &&
          "bg-zinc-100 text-zinc-700 ring-zinc-200 dark:bg-white/10 dark:text-zinc-200 dark:ring-white/10",
        tone === "brand" && initialsColor(initials),
        tone === "success" &&
          "bg-accent-50 text-accent-800 ring-accent-200 dark:bg-accent-500/15 dark:text-accent-200 dark:ring-accent-500/30",
        className,
      )}
    >
      {initials}
    </span>
  );
}

/**
 * A big figure with a label over it and a note under it, and optional thin bars (label, bar,
 * percent) for how far the document has got on that figure.
 */
export function DocFigure({
  label,
  value,
  note,
  tone,
  size = "lg",
  bars,
}: {
  label: string;
  value: React.ReactNode;
  note?: React.ReactNode;
  tone?: "danger";
  size?: "md" | "lg";
  bars?: { label: string; value: number }[];
}) {
  return (
    <div className="min-w-0">
      <p className="text-xs text-zinc-500 dark:text-zinc-400">{label}</p>
      <p
        className={clsx(
          "mt-0.5 font-semibold tracking-tight tabular-nums",
          size === "lg" ? "text-2xl" : "text-lg",
          tone === "danger"
            ? "text-danger-700 dark:text-danger-400"
            : "text-zinc-900 dark:text-white",
        )}
      >
        {value}
      </p>
      {note && <p className="mt-0.5 truncate text-xs text-zinc-500 dark:text-zinc-400">{note}</p>}
      {bars && (
        <div className="mt-2 space-y-1.5">
          {bars.map((bar) => (
            <div key={bar.label} className="grid grid-cols-[4.5rem_1fr_2.5rem] items-center gap-2">
              <span className="truncate text-[11px] text-zinc-500 dark:text-zinc-400">
                {bar.label}
              </span>
              <ProgressBar value={bar.value} label={bar.label} />
              <span
                className={clsx(
                  "text-right text-[11px] font-semibold tabular-nums",
                  bar.value >= 1
                    ? "text-accent-700 dark:text-accent-400"
                    : "text-zinc-600 dark:text-zinc-300",
                )}
              >
                {Math.round(bar.value * 100)}%
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export type PersonStep = {
  /** What the person did: "Requested by". */
  label: string;
  name: string;
  title: string;
  /** A formatted date. */
  date?: string;
  done?: boolean;
};

/** People down a vertical line (requested, prepared, approved): initials, role and date. */
export function PeopleSteps({ steps }: { steps: PersonStep[] }) {
  const { messages } = useUi();
  return (
    <ol className="relative">
      {steps.map((step, i) => (
        <li key={step.label} className="relative flex gap-3 pb-5 last:pb-0">
          {i < steps.length - 1 && (
            <span
              aria-hidden="true"
              className="absolute top-8 bottom-0 left-4 w-px -translate-x-1/2 bg-zinc-200 dark:bg-white/10"
            />
          )}
          <Initials
            name={step.name}
            tone={step.done ? "success" : "neutral"}
            className="relative size-8 text-[11px]"
          />
          <div className="min-w-0 pt-0.5">
            <p className="text-xs text-zinc-500 dark:text-zinc-400">{step.label}</p>
            <p className="flex items-center gap-1 text-sm font-medium text-zinc-900 dark:text-white">
              {step.name}
              {step.done && (
                <CheckBadgeIcon
                  aria-label={messages.approved}
                  className="text-accent-600 dark:text-accent-400 size-4"
                />
              )}
            </p>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              {step.title}
              {step.date && <> · {step.date}</>}
            </p>
          </div>
        </li>
      ))}
    </ol>
  );
}

/**
 * The other party (vendor or customer) on one line: name (opens a profile card), code, contact,
 * phone and email, and an optional alert chip (overdue). The profile card shows `facts` and
 * `stats`, all given formatted.
 */
export function PartyLine({
  name,
  code,
  subtitle,
  contact,
  phone,
  email,
  facts = [],
  stats = [],
  alert,
  link,
}: {
  name: string;
  code?: string;
  /** Under the name in the profile card: "VND-0042 · Raw materials". */
  subtitle?: string;
  contact?: string;
  phone?: string;
  email?: string;
  facts?: { label: string; value: React.ReactNode; mono?: boolean }[];
  stats?: { label: string; value: React.ReactNode; tone?: "danger" }[];
  alert?: React.ReactNode;
  /** At the foot of the profile card: a link to the party's own page. */
  link?: React.ReactNode;
}) {
  const { messages } = useUi();
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
      <Popover className="relative">
        <PopoverButton className="group data-focus:outline-brand-600 flex items-center gap-2 rounded-lg py-0.5 pr-1.5 text-left focus:outline-none data-focus:outline-2 data-focus:outline-offset-2">
          <Initials name={name} tone="brand" className="size-7 text-[11px]" />
          <span className="group-hover:text-brand-700 dark:group-hover:text-brand-300 font-semibold text-zinc-900 dark:text-white">
            {name}
          </span>
          <ChevronDownIcon
            aria-hidden="true"
            className="size-4 text-zinc-400 transition-transform group-data-open:rotate-180"
          />
          <span className="sr-only">{messages.showProfile}</span>
        </PopoverButton>
        <PopoverPanel
          anchor={{ to: "bottom start", gap: 8 }}
          className="z-50 w-80 rounded-xl bg-white p-4 text-sm shadow-lg ring-1 ring-zinc-950/10 dark:bg-zinc-900 dark:ring-white/10"
        >
          <p className="font-semibold text-zinc-900 dark:text-white">{name}</p>
          {subtitle && <p className="text-xs text-zinc-500 dark:text-zinc-400">{subtitle}</p>}
          {facts.length > 0 && (
            <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5 text-[13px]">
              {facts.map((fact) => (
                <div key={fact.label} className="contents">
                  <dt className="text-zinc-500 dark:text-zinc-400">{fact.label}</dt>
                  <dd className={clsx(fact.mono && "font-mono")}>{fact.value}</dd>
                </div>
              ))}
            </dl>
          )}
          {stats.length > 0 && (
            <div className="mt-3 grid grid-cols-2 gap-2 border-t border-zinc-200 pt-3 dark:border-white/10">
              {stats.map((stat) => (
                <div key={stat.label}>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">{stat.label}</p>
                  <p
                    className={clsx(
                      "font-semibold tabular-nums",
                      stat.tone === "danger" && "text-danger-700 dark:text-danger-400",
                    )}
                  >
                    {stat.value}
                  </p>
                </div>
              ))}
            </div>
          )}
          {link && (
            <div className="mt-3 border-t border-zinc-200 pt-3 text-[13px] font-medium dark:border-white/10">
              {link}
            </div>
          )}
        </PopoverPanel>
      </Popover>

      {code && <span className="font-mono text-xs text-zinc-500 dark:text-zinc-400">{code}</span>}
      {contact && (
        <span className="flex items-center gap-1.5 text-zinc-600 dark:text-zinc-300">
          <UserIcon aria-hidden="true" className="size-4 text-zinc-400" />
          {contact}
        </span>
      )}
      {phone && (
        <span className="flex items-center gap-1.5">
          <PhoneIcon aria-hidden="true" className="size-4 text-zinc-400" />
          <TextLink
            href={`tel:${phone.replace(/\s+/g, "")}`}
            className="text-zinc-600 dark:text-zinc-300"
          >
            {phone}
          </TextLink>
        </span>
      )}
      {email && (
        <span className="flex min-w-0 items-center gap-1.5">
          <EnvelopeIcon aria-hidden="true" className="size-4 shrink-0 text-zinc-400" />
          <TextLink href={`mailto:${email}`} className="truncate text-zinc-600 dark:text-zinc-300">
            {email}
          </TextLink>
        </span>
      )}
      {alert && (
        <span className="bg-danger-50 text-danger-800 ring-danger-200 dark:bg-danger-500/15 dark:text-danger-200 dark:ring-danger-500/30 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset">
          <ExclamationTriangleIcon aria-hidden="true" className="size-3.5" />
          {alert}
        </span>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------------------------
// The header and the bar that follows the page
// ---------------------------------------------------------------------------------------------

/** True once `ref`'s element has scrolled up out of view (under a 64px band at the top). */
export function useScrolledPast<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [past, setPast] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setPast(!entry.isIntersecting), {
      rootMargin: "-64px 0px 0px 0px",
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return [ref, past] as const;
}

export type DocHeaderProps = {
  icon: IconType;
  /** The document type ("Purchase order"), or what a list page lists. */
  kind: React.ReactNode;
  /** The document number. */
  title: string;
  /** Status badges after the number; the floating bar repeats them. */
  pills?: React.ReactNode;
  /** A marker after the pills, in the header only ("Sample data", "Archived"). */
  tag?: React.ReactNode;
  /** The next step: the page's one primary button. */
  action?: React.ReactNode;
  /** Secondary buttons of this kind of document (Edit, Download PDF), before Print. */
  tools?: React.ReactNode;
  /** Shows Print, which calls this. */
  onPrint?: () => void;
  /** The "…" menu: rarely used or destructive actions (duplicate, cancel). */
  menu?: RowMenuItem[];
  /** The other party, usually a `PartyLine`. */
  party?: React.ReactNode;
  /** The flow bar (`FlowBar`): the same on every document of the chain. */
  flow?: React.ReactNode;
  /** `DocFigure`s: one card each, laid out by the header's width. */
  figures?: React.ReactNode;
};

/**
 * The document's header: a card with the kind, number, pills, actions and party; then, apart on
 * the page background, the flow bar and one card per figure (laid out by the header's width, so
 * they fit beside an open preview too). The flow comes
 * before the figures: it is the same on every document of the chain, so it stays put while the
 * figures below it change from one document to the next.
 */
export function DocHeader({
  icon: Icon,
  kind,
  title,
  pills,
  tag,
  action,
  tools,
  onPrint,
  menu,
  party,
  flow,
  figures,
}: DocHeaderProps) {
  const { messages } = useUi();
  return (
    <div className="@container flex flex-col gap-4">
      <DocCard bodyClassName="">
        <div className="flex flex-col gap-4 px-5 py-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex min-w-0 items-center gap-3">
              <span className="bg-brand-50 text-brand-700 ring-brand-200 dark:bg-brand-500/15 dark:text-brand-200 dark:ring-brand-500/30 grid size-10 shrink-0 place-items-center rounded-lg ring-1 ring-inset">
                <Icon aria-hidden="true" className="size-5" />
              </span>
              <div className="min-w-0">
                <p className="text-xs text-zinc-500 dark:text-zinc-400">{kind}</p>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-white">
                    {title}
                  </h1>
                  {pills}
                  {tag}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {action}
              {tools}
              {onPrint && (
                <Button variant="secondary" onClick={onPrint}>
                  <PrinterIcon aria-hidden="true" className="size-4" />
                  {messages.print}
                </Button>
              )}
              {menu && <RowMenu label={messages.moreActions} items={menu} />}
            </div>
          </div>
          {party}
        </div>
      </DocCard>
      {flow}
      {figures && (
        // Each figure is a card, and together they always fill the row, however many there are:
        // one per row when narrow, two when medium, all side by side when wide (wrapping only
        // when they would be under 11rem). A card left alone on a row takes all of it.
        <div className="flex flex-wrap gap-4 *:grow *:basis-full *:rounded-xl *:bg-white *:px-5 *:py-4 *:shadow-xs *:ring-1 *:ring-zinc-950/5 @lg:*:basis-[40%] @4xl:*:basis-44 dark:*:bg-white/5 dark:*:ring-white/10">
          {figures}
        </div>
      )}
    </div>
  );
}

/** A slim bar at the top once the header is out of view: what this is and the next step. */
export function StickyDocBar({
  visible,
  icon: Icon,
  title,
  pills,
  action,
}: {
  visible: boolean;
  icon: IconType;
  title: string;
  pills?: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    // Flush with the top of the window, a little wider than the cards below it (it reads as a
    // tab hanging from the top edge): square top, rounded bottom corners. A fixed h-14, so
    // table heads can stick right under it (`top-14`, see `lineTable`). Frosted glass like the
    // menu, blurred harder (the page scrolls text under it, not just bands) so its own title
    // stays easy to read.
    <div className="sticky top-0 z-30 -mx-2 h-0">
      <div
        aria-hidden={!visible}
        inert={!visible}
        className={clsx(
          "flex h-14 items-center gap-3 rounded-b-xl border-x border-b border-zinc-200 bg-zinc-50/50 px-6 shadow-lg backdrop-blur-xl backdrop-saturate-150 transition duration-200 dark:border-white/10 dark:bg-zinc-900/45",
          visible ? "translate-y-0 opacity-100" : "pointer-events-none -translate-y-full opacity-0",
        )}
      >
        <Icon aria-hidden="true" className="text-brand-600 dark:text-brand-400 size-5 shrink-0" />
        <span className="font-semibold text-zinc-900 dark:text-white">{title}</span>
        <span className="hidden items-center gap-2 sm:flex">{pills}</span>
        <span className="ml-auto">{action}</span>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------------------------
// The body: main cards, the About panel beside them, and what comes after
// ---------------------------------------------------------------------------------------------

/**
 * Moves elements from where they were to where they are now (FLIP), fading them in, when the
 * body switches between two columns and one. The switch itself is a CSS container query; this
 * only animates it. Skipped when the user prefers reduced motion.
 */
function useRelayoutAnimation(
  box: React.RefObject<HTMLElement | null>,
  movers: React.RefObject<HTMLElement | null>[],
  breakpointRem: number,
) {
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const rem = () => parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
    const rects = () => movers.map((m) => m.current?.getBoundingClientRect());
    let stacked: boolean | null = null;
    let last = rects();

    const observer = new ResizeObserver(([entry]) => {
      const now = entry.contentRect.width < breakpointRem * rem();
      const after = rects();
      if (stacked !== null && now !== stacked && !reduce.matches) {
        movers.forEach((mover, i) => {
          const from = last[i];
          const to = after[i];
          if (!mover.current || !from || !to) return;
          mover.current.animate(
            [
              {
                transform: `translate(${from.left - to.left}px, ${from.top - to.top}px)`,
                opacity: 0.35,
              },
              { transform: "none", opacity: 1 },
            ],
            {
              // As slow as the shell is moving (an opening preview), else brisk.
              duration:
                parseFloat(document.documentElement.style.getPropertyValue("--shell-motion")) ||
                380,
              easing: "cubic-bezier(0.2, 0.8, 0.2, 1)",
            },
          );
        });
      }
      stacked = now;
      last = after;
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [box, movers, breakpointRem]);
}

/** Width at which the body has room for the side column (Tailwind's `@5xl`). */
const TWO_COLUMNS_REM = 64;

/**
 * The body: the main cards, the About panel, and what comes after (activity). By its own width,
 * not the window's, so an open preview beside it is taken into account:
 * - 64rem and up: two columns; the About panel stays in view on the right.
 * - narrower: one column; the About panel moves under the main cards, before `after`, so the
 *   lines keep their width. The move is animated.
 */
export function DocBody({
  main,
  aside,
  after,
}: {
  main: React.ReactNode;
  aside?: React.ReactNode;
  after?: React.ReactNode;
}) {
  const box = useRef<HTMLDivElement>(null);
  const side = useRef<HTMLElement>(null);
  const rest = useRef<HTMLDivElement>(null);
  const [movers] = useState(() => [side, rest]);
  useRelayoutAnimation(box, movers, TWO_COLUMNS_REM);

  return (
    <div ref={box} className="@container mt-4">
      {/* One column: a flex column ordered main, side, after. Two columns: a grid whose second
      row is flexible, so a tall side panel never opens a gap between main and after. */}
      <div className="flex flex-col gap-4 @5xl:grid @5xl:grid-cols-[minmax(0,1fr)_22rem] @5xl:grid-rows-[auto_1fr]">
        <div className="order-1 flex min-w-0 flex-col gap-4 @5xl:col-start-1 @5xl:row-start-1">
          {main}
        </div>
        {aside && (
          <aside
            ref={side}
            className="order-2 min-w-0 @5xl:sticky @5xl:top-20 @5xl:col-start-2 @5xl:row-span-2 @5xl:row-start-1 @5xl:self-start"
          >
            {aside}
          </aside>
        )}
        {after && (
          <div
            ref={rest}
            className="order-3 flex min-w-0 flex-col gap-4 @5xl:col-start-1 @5xl:row-start-2 @5xl:self-start"
          >
            {after}
          </div>
        )}
      </div>
    </div>
  );
}

/** Small uppercase heading inside a card (notes) or the About panel. */
export const docLabel =
  "text-[11px] font-semibold tracking-wide text-zinc-500 uppercase dark:text-zinc-400";

export function BandHeading({ children }: { children: React.ReactNode }) {
  return <h3 className={docLabel}>{children}</h3>;
}

/**
 * The About panel: reference facts in calm sections split by thin dividers, or in two columns
 * when it is wide (under the main cards).
 */
export function DocAside({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <DocCard title={title} bodyClassName="@container/panel">
      <div className="divide-y divide-zinc-200 @xl/panel:grid @xl/panel:grid-cols-2 @xl/panel:gap-x-10 @xl/panel:gap-y-6 @xl/panel:divide-y-0 @xl/panel:pb-5 dark:divide-white/10">
        {children}
      </div>
    </DocCard>
  );
}

export function DocAsideSection({
  title,
  actions,
  children,
}: {
  title: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="px-5 py-4 first:pt-0 @xl/panel:py-0">
      <div className="flex items-center justify-between gap-3">
        <h3 className={docLabel}>{title}</h3>
        {actions}
      </div>
      <div className="mt-2">{children}</div>
    </section>
  );
}

/** Label on the left, value on the right, one per line. */
export function FactRows({ rows }: { rows: [string, React.ReactNode][] }) {
  return (
    <dl className="space-y-1.5 text-sm">
      {rows.map(([label, value]) => (
        <div key={label} className="flex justify-between gap-4">
          <dt className="text-zinc-500 dark:text-zinc-400">{label}</dt>
          <dd className="text-right font-medium text-zinc-900 dark:text-white">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export type DocTotalRow = {
  label: React.ReactNode;
  value: React.ReactNode;
  /**
   * `total`: a sum, set off by a rule above it. `grand`: the figure the document ends on (larger).
   * Left out: a plain row.
   */
  emphasis?: "total" | "grand";
  /** The label is a code (an order number): monospace. */
  mono?: boolean;
};

/**
 * The band under a card's lines, as on a printed document: notes and terms on the left, the
 * totals on the right, ending on the figure that matters (total, amount due, amount paid).
 */
export function DocFooter({
  notesTitle,
  notes,
  numbered = false,
  totals,
  totalsNote,
}: {
  notesTitle: string;
  notes: string[];
  /** Numbered notes (terms an order is bound by) rather than bullets. */
  numbered?: boolean;
  totals: DocTotalRow[];
  /** A line under the totals: "Before tax". */
  totalsNote?: string;
}) {
  const List = numbered ? "ol" : "ul";
  return (
    <div className="grid gap-6 border-t border-zinc-200 px-5 py-4 md:grid-cols-[minmax(0,1fr)_18rem] dark:border-white/10">
      <div>
        <BandHeading>{notesTitle}</BandHeading>
        <List
          className={clsx(
            "mt-2 space-y-1 pl-4 text-[13px] text-zinc-700 marker:text-zinc-400 dark:text-zinc-300",
            numbered ? "list-decimal" : "list-disc",
          )}
        >
          {notes.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </List>
      </div>
      <dl className="text-sm tabular-nums">
        {totals.map((row, i) => (
          <div
            key={i}
            className={clsx(
              "flex justify-between",
              row.emphasis ? "font-semibold text-zinc-900 dark:text-white" : "py-0.5",
              row.emphasis === "grand" && "text-base",
              row.emphasis && i > 0 && "mt-2 border-t border-zinc-200 pt-2 dark:border-white/10",
            )}
          >
            <dt
              className={clsx(
                !row.emphasis && "text-zinc-500 dark:text-zinc-400",
                row.mono && "font-mono text-xs",
              )}
            >
              {row.label}
            </dt>
            <dd>{row.value}</dd>
          </div>
        ))}
        {totalsNote && (
          <p className="mt-1 text-right text-xs text-zinc-500 dark:text-zinc-400">{totalsNote}</p>
        )}
      </dl>
    </div>
  );
}

// ---------------------------------------------------------------------------------------------
// Line tables
// ---------------------------------------------------------------------------------------------

/**
 * Line tables in a document card (order, receipt, bill and payment lines): one compact line per
 * row, every value in its own column (CLAUDE.md rule 15), heads that stay under the floating
 * header (`StickyDocBar`, h-14) while a long list scrolls. They follow the card's width, not the
 * window's: put `body` on the card's body, then show the table (`wrap`) when there is room and
 * the stacked list (`list`) when not. Cells use `table-fixed` widths, so long text is cut
 * (`truncate`), never wrapped.
 */
export const lineTable = {
  body: "@container/lines",
  /**
   * The table, shown from a card width: `2xl` for a few columns, `3xl` and `4xl` for more. Pair
   * it with the `list` of the same size.
   */
  wrap: {
    "2xl": "hidden overflow-x-clip @2xl/lines:block",
    "3xl": "hidden overflow-x-clip @3xl/lines:block",
    "4xl": "hidden overflow-x-clip @4xl/lines:block",
  },
  /** The stacked list, for cards narrower than the table's size. */
  list: {
    "2xl":
      "divide-y divide-zinc-100 border-t border-zinc-200 @2xl/lines:hidden dark:divide-white/5 dark:border-white/10",
    "3xl":
      "divide-y divide-zinc-100 border-t border-zinc-200 @3xl/lines:hidden dark:divide-white/5 dark:border-white/10",
    "4xl":
      "divide-y divide-zinc-100 border-t border-zinc-200 @4xl/lines:hidden dark:divide-white/5 dark:border-white/10",
  },
  table: "w-full table-fixed border-collapse text-[13px]",
  th: "sticky top-14 z-10 bg-zinc-50 py-2 pr-3 text-left text-[11px] font-semibold tracking-wide whitespace-nowrap text-zinc-500 uppercase shadow-[inset_0_-1px_0_var(--color-zinc-200)] dark:bg-zinc-900 dark:text-zinc-400 dark:shadow-[inset_0_-1px_0_rgb(255_255_255/0.1)]",
  /** The first column (#): the card's 1.25rem inset. */
  first: "w-12 pr-2 pl-5",
  /** The last column: the card's inset on the right. */
  last: "pr-5",
  td: "py-1.5 pr-3",
  row: "border-b border-zinc-100 last:border-b-0 hover:bg-zinc-50/70 dark:border-white/5 dark:hover:bg-white/[0.03]",
  /** A group's heading row (the order a group of receipt lines belongs to). */
  groupRow: "border-b border-zinc-200 bg-zinc-50/60 dark:border-white/10 dark:bg-white/[0.02]",
  /** One entry of the stacked list. */
  item: "px-5 py-2 text-[13px]",
  /** The figure to read in a row (this receipt, this payment): a small tinted chip, one line high. */
  chip: "bg-brand-50 text-brand-800 ring-brand-200 dark:bg-brand-500/15 dark:text-brand-100 dark:ring-brand-500/30 inline-block rounded px-1.5 leading-5 font-semibold whitespace-nowrap tabular-nums ring-1 ring-inset",
};

/**
 * The heads of the item's columns: the name, and the code when `code` is given (shown only when the
 * card is wide; see `LineItemCells`). Takes the heading texts.
 */
export function LineItemHeads({ item, code }: { item: string; code?: string }) {
  return (
    <>
      <th scope="col" className={lineTable.th}>
        {item}
      </th>
      {code && (
        <th scope="col" className={clsx(lineTable.th, "hidden w-32 @4xl/lines:table-cell")}>
          {code}
        </th>
      )}
    </>
  );
}

/**
 * An item on one line, cut with "…" when narrow (the full name on hover). When the card is wide
 * the code has its own column; narrower (or with `codeColumn` off, for tables with many columns),
 * it follows the name, muted. Pair with `LineItemHeads`, giving it `code` only with the column.
 */
export function LineItemCells({
  description,
  code,
  codeColumn = true,
}: {
  description: string;
  code: string;
  codeColumn?: boolean;
}) {
  return (
    <>
      <td className={clsx(lineTable.td, "truncate")} title={`${description} · ${code}`}>
        <span className="font-medium text-zinc-900 dark:text-white">{description}</span>
        <span
          className={clsx(
            "ml-2 font-mono text-[11px] text-zinc-500 dark:text-zinc-400",
            codeColumn && "@4xl/lines:hidden",
          )}
        >
          {code}
        </span>
      </td>
      {codeColumn && (
        <td
          className={clsx(
            lineTable.td,
            "hidden truncate font-mono text-[11px] text-zinc-500 @4xl/lines:table-cell dark:text-zinc-400",
          )}
        >
          {code}
        </td>
      )}
    </>
  );
}

// ---------------------------------------------------------------------------------------------
// The whole page
// ---------------------------------------------------------------------------------------------

/**
 * A document's view page: the header card (and the bar that follows the page once it scrolls
 * away), then the body. Read only: changes are made on the edit page. `overlay` is rendered after
 * the page, outside its padding (an open attachment preview).
 */
export function DocumentPage({
  main,
  aside,
  after,
  overlay,
  ...header
}: DocHeaderProps & {
  main: React.ReactNode;
  aside?: React.ReactNode;
  after?: React.ReactNode;
  overlay?: React.ReactNode;
}) {
  const [headerRef, headerGone] = useScrolledPast<HTMLDivElement>();
  return (
    <>
      <PageContainer className="mx-auto max-w-[90rem] pt-6 pb-10">
        <StickyDocBar
          visible={headerGone}
          icon={header.icon}
          title={header.title}
          pills={header.pills}
          action={header.action}
        />
        <div ref={headerRef}>
          <DocHeader {...header} />
        </div>
        <DocBody main={main} aside={aside} after={after} />
      </PageContainer>
      {overlay}
    </>
  );
}
