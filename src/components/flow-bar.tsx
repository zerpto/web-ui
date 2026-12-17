"use client";

import { CloseButton, Popover, PopoverButton, PopoverPanel } from "@headlessui/react";
import { ArrowRightIcon, CheckCircleIcon, ChevronDownIcon } from "@heroicons/react/16/solid";
import clsx from "clsx";
import { useUi } from "../provider";

/** How far a stage has got: all done, part of the way, not started, or no document yet. */
export type FlowState = "done" | "partial" | "open" | "none";

/** One document of a stage, ready to show (texts formatted by the caller). */
export type FlowDocument = {
  id: string;
  /** The document number. */
  number: string;
  /** Its status, usually a `Badge`. */
  status?: React.ReactNode;
  date?: string;
  amount?: string;
  /** Its page; left out for a kind with no page (yet). */
  href?: string;
};

/** One stage of the flow (quotation, order, receipt, bill, payment), in flow order. */
export type FlowStage = {
  key: string;
  label: string;
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
  state: FlowState;
  documents: FlowDocument[];
  /**
   * The page cannot show this step: it has no way to read it, or the read was refused or failed.
   * The segment is dimmed and goes nowhere, with no count and no progress word, so it never
   * claims there is nothing. For a step that is known to be empty, use `state: "none"`.
   */
  unavailable?: boolean;
  /**
   * Where a stage with one document goes (usually that document's page), or its list. A stage
   * with several documents opens a menu instead, ending with `listHref` when there is one.
   */
  href?: string;
  /** The stage's list page for this chain (an order's receipts). */
  listHref?: string;
};

/** Background and text of an unselected segment, by the stage's progress. */
const SEGMENT_TONE: Record<FlowState, string> = {
  done: "bg-accent-50 text-accent-900 hover:bg-accent-100 dark:bg-accent-500/15 dark:text-accent-100 dark:hover:bg-accent-500/25",
  partial:
    "bg-brand-50 text-brand-900 hover:bg-brand-100 dark:bg-brand-500/15 dark:text-brand-100 dark:hover:bg-brand-500/25",
  open: "bg-zinc-100 text-zinc-800 hover:bg-zinc-200 dark:bg-white/10 dark:text-zinc-100 dark:hover:bg-white/15",
  none: "bg-zinc-50 text-zinc-400 hover:bg-zinc-100 dark:bg-white/5 dark:text-zinc-500 dark:hover:bg-white/10",
};

/** The same on a document page (`compact`): on the page background, where those greys would not show. */
const PAGE_TONE: Record<FlowState, string> = {
  done: "bg-accent-100 text-accent-900 hover:bg-accent-200 dark:bg-accent-500/15 dark:text-accent-100 dark:hover:bg-accent-500/25",
  partial:
    "bg-brand-100 text-brand-900 hover:bg-brand-200 dark:bg-brand-500/15 dark:text-brand-100 dark:hover:bg-brand-500/25",
  open: "bg-white text-zinc-800 hover:bg-zinc-50 dark:bg-white/10 dark:text-zinc-100 dark:hover:bg-white/15",
  none: "bg-white text-zinc-400 hover:bg-zinc-50 dark:bg-white/5 dark:text-zinc-500 dark:hover:bg-white/10",
};

/** A tone without its hover colours, for a segment that is not a link. */
const withoutHover = (classes: string) =>
  classes
    .split(" ")
    .filter((c) => !c.includes("hover:"))
    .join(" ");

/*
 * Arrow segments: each points right, and every one but the first has a notch on its left that the
 * previous arrow's tip sits in. They overlap by the tip depth less a 3px gap, so a thin chevron of
 * the section's background separates them.
 */
const ARROW_FIRST =
  "[clip-path:polygon(0_0,calc(100%_-_14px)_0,100%_50%,calc(100%_-_14px)_100%,0_100%)]";
const ARROW_CLIP =
  "[clip-path:polygon(0_0,calc(100%_-_14px)_0,100%_50%,calc(100%_-_14px)_100%,0_100%,14px_50%)]";

/** Done (check), part of the way (half-filled), open (empty ring), none (dashed ring), in the text colour. */
export function StageMark({ state }: { state: FlowState }) {
  if (state === "done") return <CheckCircleIcon aria-hidden="true" className="size-3.5" />;
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" className="size-3.5">
      <circle
        cx="8"
        cy="8"
        r="6"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeDasharray={state === "none" ? "2.5 2" : undefined}
      />
      {state === "partial" && <path d="M8 2a6 6 0 0 1 0 12Z" fill="currentColor" />}
    </svg>
  );
}

/**
 * A chain of documents as one row of joined arrow segments, one per stage, in flow order. The
 * current page's stage is solid brand (`aria-current`); the others are coloured by progress, with
 * a mark and a word so colour is never the only cue. The anchor's stage says "This document".
 *
 * Each segment counts its documents, except the current one when it has at most one (that is the
 * document being looked at); an unavailable stage has no count either.
 *
 * A segment with one document (or none) is a link (or plain, with nowhere to go). A segment with
 * several opens a menu under it listing them, ending with the stage's list page where one exists.
 */
export function FlowBar({
  stages,
  current,
  anchor,
  compact = false,
  pending,
}: {
  stages: FlowStage[];
  /** The stage of the page being shown. */
  current: string;
  /** The stage of the document the chain was read from; says "This document". */
  anchor?: string;
  /** On a document page (`DocumentPage`'s flow): on the page background, no padding. */
  compact?: boolean;
  /**
   * The stage of a document being created and not saved yet (a "new" page): it is shown as the
   * current step, with no document and no link, whatever `stages` say for it and whatever `current`
   * is. The stages before it link as usual; the page leaves out what comes after.
   */
  pending?: string;
}) {
  const tones = compact ? PAGE_TONE : SEGMENT_TONE;
  const { messages, Link } = useUi();
  const active = pending ?? current;
  return (
    <nav aria-label={messages.flowLabel} className="overflow-x-auto">
      <ol
        className={clsx(
          "flex",
          !compact &&
            "border-b border-zinc-200 py-3 pr-(--gutter) pl-(--row-start) dark:border-white/10",
        )}
      >
        {stages.map((given, i) => {
          const stage: FlowStage =
            given.key === pending
              ? {
                  ...given,
                  state: "none",
                  documents: [],
                  unavailable: false,
                  href: undefined,
                  listHref: undefined,
                }
              : given;
          const isCurrent = stage.key === active;
          const many = !stage.unavailable && stage.documents.length > 1;
          const href = many || stage.unavailable ? undefined : stage.href;
          const tone =
            href || many
              ? tones[stage.state]
              : withoutHover(tones[stage.unavailable ? "none" : stage.state]);
          const segment = clsx(
            "group flex w-full flex-col justify-center gap-0.5 py-2 text-left transition-colors focus:outline-none",
            i === 0 ? ["rounded-l-lg pr-7 pl-4", ARROW_FIRST] : ["pr-7 pl-8", ARROW_CLIP],
            isCurrent ? "bg-brand-600 dark:bg-brand-500 text-white" : tone,
          );
          const body = (
            <SegmentBody
              stage={stage}
              isCurrent={isCurrent}
              isAnchor={stage.key === anchor}
              menu={many}
            />
          );
          return (
            <li key={stage.key} className={clsx("flex min-w-fit flex-1", i > 0 && "-ml-[11px]")}>
              {many ? (
                <Popover className="flex w-full">
                  <PopoverButton aria-current={isCurrent ? "page" : undefined} className={segment}>
                    {body}
                  </PopoverButton>
                  <StageMenu stage={stage} />
                </Popover>
              ) : href ? (
                <Link href={href} aria-current={isCurrent ? "page" : undefined} className={segment}>
                  {body}
                </Link>
              ) : (
                <div
                  aria-current={isCurrent ? "page" : undefined}
                  aria-disabled={stage.unavailable || undefined}
                  className={clsx(segment, "cursor-default")}
                >
                  {body}
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/** A segment's two lines: icon, stage and count (where one is shown); then the anchor marker or the progress mark. */
function SegmentBody({
  stage,
  isCurrent,
  isAnchor,
  menu,
}: {
  stage: FlowStage;
  isCurrent: boolean;
  isAnchor: boolean;
  menu: boolean;
}) {
  const { messages } = useUi();
  const Icon = stage.icon;
  // The current stage's one document (or none yet) is the page itself: nothing to count.
  const count = !stage.unavailable && !(isCurrent && stage.documents.length <= 1);
  const mark = {
    done: messages.flowDone,
    partial: messages.flowPartial,
    open: messages.flowOpen,
    none: messages.flowNone,
  }[stage.state];
  return (
    <>
      {/* The clip hides an outline on the segment itself, so keyboard focus rings the label. */}
      <span className="flex items-center gap-2 rounded text-sm font-semibold whitespace-nowrap outline-offset-2 outline-current group-focus-visible:outline-2">
        <Icon aria-hidden="true" className="size-4 shrink-0" />
        {stage.label}
        {count && (
          <span
            className={clsx(
              "rounded-full px-1.5 text-[11px] leading-4 tabular-nums",
              isCurrent ? "bg-white/25" : "bg-black/5 dark:bg-white/10",
            )}
          >
            {stage.documents.length}
          </span>
        )}
        {menu && (
          <ChevronDownIcon
            aria-hidden="true"
            className="-ml-1 size-4 shrink-0 opacity-70 transition-transform group-data-open:rotate-180"
          />
        )}
      </span>
      <span
        className={clsx(
          "flex items-center gap-1.5 text-xs whitespace-nowrap",
          !isCurrent && "opacity-80",
        )}
      >
        {stage.unavailable ? (
          <span aria-hidden="true">—</span>
        ) : isAnchor ? (
          <>
            <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
            <span className="font-medium">{messages.flowThisDocument}</span>
          </>
        ) : (
          <>
            <StageMark state={stage.state} />
            {mark}
          </>
        )}
      </span>
    </>
  );
}

/**
 * The documents of one stage, under its segment: number and status, then date and amount. Each
 * row opens the document; the footer opens the stage's list page, where there is one.
 */
function StageMenu({ stage }: { stage: FlowStage }) {
  const { messages, Link } = useUi();
  const row = "block px-4 py-2";

  return (
    <PopoverPanel
      anchor={{ to: "bottom start", gap: 6 }}
      className="z-50 w-80 overflow-hidden rounded-xl bg-white text-sm shadow-lg ring-1 ring-zinc-950/10 dark:bg-zinc-900 dark:ring-white/10"
    >
      <p className="border-b border-zinc-200 px-4 py-2.5 text-xs font-medium text-zinc-500 dark:border-white/10 dark:text-zinc-400">
        {messages.flowMenuHeading(stage.label, stage.documents.length)}
      </p>
      <ul className="max-h-80 overflow-y-auto py-1">
        {stage.documents.map((doc) => {
          const content = (
            <>
              <span className="flex items-center justify-between gap-3">
                <span className="font-mono text-[13px] font-semibold text-zinc-900 dark:text-white">
                  {doc.number}
                </span>
                {doc.status}
              </span>
              <span className="mt-0.5 flex items-center justify-between gap-3 text-xs text-zinc-500 tabular-nums dark:text-zinc-400">
                <span>{doc.date}</span>
                <span>{doc.amount}</span>
              </span>
            </>
          );
          return (
            <li key={doc.id}>
              {doc.href ? (
                <CloseButton
                  as={Link}
                  href={doc.href}
                  className={clsx(
                    row,
                    "hover:bg-zinc-50 focus:outline-none data-focus:bg-zinc-50 dark:hover:bg-white/5 dark:data-focus:bg-white/5",
                  )}
                >
                  {content}
                </CloseButton>
              ) : (
                <div className={row}>{content}</div>
              )}
            </li>
          );
        })}
      </ul>
      {stage.listHref && (
        <CloseButton
          as={Link}
          href={stage.listHref}
          className="text-brand-700 dark:text-brand-300 flex items-center justify-between border-t border-zinc-200 px-4 py-2.5 text-[13px] font-medium hover:bg-zinc-50 focus:outline-none data-focus:bg-zinc-50 dark:border-white/10 dark:hover:bg-white/5 dark:data-focus:bg-white/5"
        >
          {messages.flowOpenList}
          <ArrowRightIcon aria-hidden="true" className="size-4" />
        </CloseButton>
      )}
    </PopoverPanel>
  );
}
