"use client";

import { Dialog, DialogBackdrop, DialogPanel, DialogTitle } from "@headlessui/react";
import { ArrowRightIcon, ChevronDownIcon, Cog6ToothIcon } from "@heroicons/react/16/solid";
import { XMarkIcon } from "@heroicons/react/24/outline";
import clsx from "clsx";
import { useState } from "react";
import { useUi } from "../provider";
import { Button } from "./button";
import { DocCard } from "./document";
import { SegmentedControl } from "./segmented-control";

/** What kind of event: an edit (grey), a workflow step (purple), a linked document (green). */
export type ActivityGroup = "edits" | "workflow" | "documents";

/** One changed field of an edit, its values formatted. */
export type ActivityChange = { key: string; label: React.ReactNode; from: string; to: string };

/** One event of a document's history, ready to show. */
export type ActivityEvent = {
  id: string;
  /** ISO timestamp. */
  at: string;
  /** Who did it; left out for what the system did on its own. */
  actor?: string;
  group: ActivityGroup;
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
  /** What happened, after the actor's name: "approved the order", "posted GR-2026-0187". */
  sentence: React.ReactNode;
  changes?: ActivityChange[];
};

const BADGE: Record<ActivityGroup, string> = {
  edits: "bg-zinc-500 text-white dark:bg-zinc-400 dark:text-zinc-900",
  workflow: "bg-brand-600 text-white dark:bg-brand-400 dark:text-zinc-900",
  documents: "bg-accent-600 text-white dark:bg-accent-400 dark:text-zinc-900",
};

/** Runs of at least this many linked-document events fold into one row in the full log. */
const FOLD = 3;

const newestFirst = (events: ActivityEvent[]) =>
  [...events].sort((a, b) => b.at.localeCompare(a.at));

type Filter = "all" | ActivityGroup;

/**
 * A document's activity: the latest events on the page, and the full log in a panel from the
 * right (with a filter). Both use one compact list: a line per event, grouped by day. Read only.
 * Times are shown in `timeZone` (the workspace's).
 */
export function ActivityCard({
  events,
  timeZone,
  recent = 8,
}: {
  events: ActivityEvent[];
  timeZone: string;
  /** How many events the card shows; the rest are in the full log. */
  recent?: number;
}) {
  const { messages } = useUi();
  const [open, setOpen] = useState(false);
  const clock = useClock(timeZone);
  const items = logItems(newestFirst(events).slice(0, recent), clock, false);

  return (
    <DocCard
      title={messages.activityRecent}
      subtitle={messages.activityTimesIn(clock.zone)}
      actions={
        events.length > 0 && (
          <Button variant="ghost" size="sm" onClick={() => setOpen(true)}>
            {messages.activityViewAll(events.length)}
            <ArrowRightIcon aria-hidden="true" className="size-4" />
          </Button>
        )
      }
    >
      {items.length === 0 ? (
        <p className="py-4 text-sm text-zinc-500 dark:text-zinc-400">{messages.activityEmpty}</p>
      ) : (
        <Timeline items={items} clock={clock} />
      )}
      <ActivityDrawer events={events} clock={clock} open={open} onClose={() => setOpen(false)} />
    </DocCard>
  );
}

function ActivityDrawer({
  events,
  clock,
  open,
  onClose,
}: {
  events: ActivityEvent[];
  clock: Clock;
  open: boolean;
  onClose: () => void;
}) {
  const { messages } = useUi();
  const [filter, setFilter] = useState<Filter>("all");
  const items = logItems(
    newestFirst(events).filter((event) => filter === "all" || event.group === filter),
    clock,
    true,
  );
  const labels: Record<Filter, string> = {
    all: messages.activityAll,
    edits: messages.activityEdits,
    workflow: messages.activityWorkflow,
    documents: messages.activityDocuments,
  };

  return (
    <Dialog open={open} onClose={onClose} className="relative z-50">
      <DialogBackdrop
        transition
        className="fixed inset-0 bg-zinc-950/25 transition-opacity duration-200 data-closed:opacity-0 dark:bg-black/50"
      />
      <div className="fixed inset-y-0 right-0 flex max-w-full">
        <DialogPanel
          transition
          className="flex h-full w-screen max-w-lg flex-col bg-white shadow-xl transition-transform duration-200 data-closed:translate-x-full dark:bg-zinc-900"
        >
          <div className="flex items-start justify-between gap-4 border-b border-zinc-200 px-5 py-4 dark:border-white/10">
            <div>
              <DialogTitle className="text-base font-semibold text-zinc-900 dark:text-white">
                {messages.activityTitle}
              </DialogTitle>
              <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                {messages.activityCount(events.length)} · {messages.activityTimesIn(clock.zone)}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="data-focus:outline-brand-600 rounded-md p-1 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 focus-visible:outline-2 dark:hover:bg-white/10 dark:hover:text-white"
            >
              <XMarkIcon aria-hidden="true" className="size-5" />
              <span className="sr-only">{messages.close}</span>
            </button>
          </div>

          <div className="border-b border-zinc-200 px-5 py-3 dark:border-white/10">
            <SegmentedControl<Filter>
              size="sm"
              label={messages.activityFilterLabel}
              value={filter}
              onChange={setFilter}
              options={(["all", "edits", "workflow", "documents"] as const).map((value) => ({
                value,
                label: labels[value],
              }))}
            />
          </div>

          <div className="flex-1 overflow-y-auto px-5 pb-4">
            {items.length === 0 ? (
              <p className="py-10 text-center text-sm text-zinc-500 dark:text-zinc-400">
                {messages.activityEmpty}
              </p>
            ) : (
              <Timeline items={items} clock={clock} stickyDays />
            )}
          </div>
        </DialogPanel>
      </div>
    </Dialog>
  );
}

/** Dates and times in the workspace's zone, in the reader's language. */
type Clock = {
  zone: string;
  day: (date: Date) => string;
  time: (date: Date) => string;
  full: (date: Date) => string;
  dayLabel: (date: Date) => string;
};

function useClock(timeZone: string): Clock {
  const { locale, messages } = useUi();
  const dayKey = new Intl.DateTimeFormat("en-CA", { timeZone });
  // When the page opened: "today" and "yesterday" are read from it.
  const [now] = useState(() => Date.now());
  const today = dayKey.format(now);
  const yesterday = dayKey.format(now - 86_400_000);
  const zone =
    new Intl.DateTimeFormat(locale, { timeZone, timeZoneName: "short" })
      .formatToParts(now)
      .find((part) => part.type === "timeZoneName")?.value ?? timeZone;
  return {
    zone,
    day: (date) => dayKey.format(date),
    time: (date) => new Intl.DateTimeFormat(locale, { timeStyle: "short", timeZone }).format(date),
    full: (date) =>
      new Intl.DateTimeFormat(locale, { dateStyle: "full", timeStyle: "short", timeZone }).format(
        date,
      ),
    dayLabel: (date) => {
      const key = dayKey.format(date);
      if (key === today) return messages.activityToday;
      if (key === yesterday) return messages.activityYesterday;
      return new Intl.DateTimeFormat(locale, { dateStyle: "full", timeZone }).format(date);
    },
  };
}

type Item =
  | { type: "day"; key: string; label: string }
  | { type: "event"; event: ActivityEvent }
  | { type: "fold"; key: string; events: ActivityEvent[] };

/**
 * Day headings ("Today", "Yesterday", then the date) between the events, and (with `fold`) runs
 * of linked documents folded into one row, so edits and approvals stay in view.
 */
function logItems(events: ActivityEvent[], clock: Clock, fold: boolean): Item[] {
  const items: Item[] = [];
  let lastDay = "";
  for (let i = 0; i < events.length;) {
    let end = i;
    while (end < events.length && events[end].group === "documents") end++;
    const run = fold && end - i >= FOLD ? events.slice(i, end) : [events[i]];
    const date = new Date(run[0].at);
    const day = clock.day(date);
    if (day !== lastDay) {
      lastDay = day;
      items.push({ type: "day", key: `day-${day}`, label: clock.dayLabel(date) });
    }
    items.push(
      run.length > 1
        ? { type: "fold", key: run[0].id, events: run }
        : { type: "event", event: run[0] },
    );
    i += run.length;
  }
  return items;
}

/**
 * The log as one line per event: the time, a small mark on a continuous line saying what kind of
 * event it is, then who did what. Changed fields follow on a second, smaller line. Day headings
 * sit on the same line; in the full log they stay at the top while their day scrolls.
 */
function Timeline({
  items,
  clock,
  stickyDays = false,
}: {
  items: Item[];
  clock: Clock;
  stickyDays?: boolean;
}) {
  return (
    <ol className="text-[13px]">
      {items.map((item, i) => (
        <Row
          key={item.type === "event" ? item.event.id : item.key}
          first={i === 0}
          last={i === items.length - 1}
          sticky={stickyDays && item.type === "day"}
        >
          {item.type === "day" ? (
            <DayRow label={item.label} />
          ) : item.type === "fold" ? (
            <FoldRow events={item.events} clock={clock} />
          ) : (
            <EventRow event={item.event} clock={clock} />
          )}
        </Row>
      ))}
    </ol>
  );
}

// Columns: the time (3.75rem, room for "12:30 PM"), the mark (1.25rem), the sentence; 0.5rem apart. The line runs
// through the middle of the mark column: 3.75 + 0.5 + 0.625 = 4.875rem from the left.
const rowGrid = "relative grid grid-cols-[3.75rem_1.25rem_minmax(0,1fr)] gap-x-2";

/** A row with its piece of the line (from the first mark down, to the last mark). */
function Row({
  first,
  last,
  sticky,
  children,
}: {
  first: boolean;
  last: boolean;
  sticky: boolean;
  children: React.ReactNode;
}) {
  return (
    <li className={clsx("relative", sticky && "sticky top-0 z-10 bg-white dark:bg-zinc-900")}>
      {!(first && last) && (
        <span
          aria-hidden="true"
          className={clsx(
            "absolute left-[4.875rem] w-px -translate-x-1/2 bg-zinc-200 dark:bg-white/10",
            first ? "top-3.5 bottom-0" : last ? "top-0 h-3.5" : "inset-y-0",
          )}
        />
      )}
      {children}
    </li>
  );
}

function DayRow({ label }: { label: string }) {
  return (
    <div className={clsx(rowGrid, "items-center pt-2 pb-1")}>
      <span />
      <span className="grid place-items-center">
        <span className="size-1.5 rounded-full bg-zinc-400 ring-4 ring-white dark:bg-zinc-500 dark:ring-zinc-900" />
      </span>
      <h3 className="text-[11px] font-semibold tracking-wide text-zinc-500 uppercase dark:text-zinc-400">
        {label}
      </h3>
    </div>
  );
}

function FoldRow({ events, clock }: { events: ActivityEvent[]; clock: Clock }) {
  const { messages } = useUi();
  const [open, setOpen] = useState(false);
  if (open) {
    return (
      <ol>
        {events.map((event) => (
          <li key={event.id}>
            <EventRow event={event} clock={clock} />
          </li>
        ))}
      </ol>
    );
  }
  return (
    <div className={clsx(rowGrid, "items-center py-1")}>
      <span />
      <span className="grid size-5 place-items-center rounded-full bg-zinc-100 text-[9px] font-semibold text-zinc-500 ring-2 ring-white dark:bg-white/10 dark:text-zinc-400 dark:ring-zinc-900">
        +{events.length}
      </span>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="hover:text-brand-700 dark:hover:text-brand-300 flex items-center gap-1 text-left text-zinc-600 dark:text-zinc-300"
      >
        {messages.activityFolded(events.length)}
        <ChevronDownIcon aria-hidden="true" className="size-4" />
      </button>
    </div>
  );
}

/** The kind of event as a small coloured mark on the line; a cog when the system did it. */
function KindMark({ event }: { event: ActivityEvent }) {
  const Icon = event.actor ? event.icon : Cog6ToothIcon;
  return (
    <span
      aria-hidden="true"
      className={clsx(
        "relative grid size-5 place-items-center rounded-full ring-2 ring-white dark:ring-zinc-900",
        event.actor
          ? BADGE[event.group]
          : "bg-zinc-200 text-zinc-600 dark:bg-white/15 dark:text-zinc-300",
      )}
    >
      <Icon className="size-3" />
    </span>
  );
}

function EventRow({ event, clock }: { event: ActivityEvent; clock: Clock }) {
  const { messages } = useUi();
  const date = new Date(event.at);
  return (
    <div className={clsx(rowGrid, "py-1")}>
      <time
        dateTime={event.at}
        title={clock.full(date)}
        className="text-right text-xs leading-5 whitespace-nowrap text-zinc-500 tabular-nums dark:text-zinc-400"
      >
        {clock.time(date)}
      </time>
      <KindMark event={event} />
      <div className="min-w-0 leading-5">
        <p className="text-zinc-700 dark:text-zinc-300">
          <span className="font-medium text-zinc-900 dark:text-white">
            {event.actor ?? messages.activitySystem}
          </span>{" "}
          {event.sentence}
        </p>
        {event.changes && event.changes.length > 0 && (
          <ul className="flex flex-wrap gap-x-4 gap-y-0.5 text-xs leading-5">
            {event.changes.map((change) => (
              <li key={change.key} className="inline-flex items-center gap-1.5 whitespace-nowrap">
                <span className="text-zinc-500 dark:text-zinc-400">{change.label}</span>
                <del className="text-zinc-400 tabular-nums dark:text-zinc-500">{change.from}</del>
                <ArrowRightIcon aria-hidden="true" className="size-3 text-zinc-400" />
                <span className="sr-only">{messages.activityChangedTo}</span>
                <ins className="font-medium text-zinc-900 tabular-nums no-underline dark:text-white">
                  {change.to}
                </ins>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
