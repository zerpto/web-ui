"use client";

import { Checkbox } from "@headlessui/react";
import {
  ArrowDownIcon,
  ArrowUpIcon,
  ArrowsUpDownIcon,
  CheckIcon,
  MinusIcon,
} from "@heroicons/react/16/solid";
import clsx from "clsx";
import { useState } from "react";
import {
  frozenBody,
  frozenEdge,
  frozenHead as frozenHeadAttr,
  useScrolledMarker,
} from "./frozen-column";
import { useUi } from "../provider";
import { Button } from "./button";
import { QueryError, TableSkeleton } from "./page";
import type { FieldSize } from "./field-size";
import { SearchField } from "./search-field";

export type Column<T> = {
  id: string;
  header: string;
  cell: (row: T) => React.ReactNode;
  align?: "right";
  /** Hidden below this breakpoint; put the essentials in the first column for phones. */
  hideBelow?: "sm" | "md" | "lg" | "xl";
  /** Header is visually hidden (e.g. an actions column). */
  srOnly?: boolean;
  /** Allow this column to be sorted. */
  sortable?: boolean;
  /** Shrinks the column to its content (e.g. a checkbox) instead of an even share of the row. */
  narrow?: boolean;
  /**
   * Pins the column just right of the sidebar (from `sm` up) while the others scroll sideways under
   * it, and on under the frosted sidebar. Only the first column can be frozen; the selection
   * checkbox, when there is one, is pinned with it. A frozen cell has an opaque background, so a
   * `rowClassName` background does not show in it.
   */
  frozen?: boolean;
};

/** One column's sort state. */
export type SortItem = { id: string; direction: "asc" | "desc" };

/** A paginated list: its loaded rows, request state and "load more". */
export type TableList<T> = {
  rows: T[];
  isPending: boolean;
  isError: boolean;
  error: unknown;
  refetch: () => unknown;
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  fetchNextPage: () => unknown;
};

/**
 * Shared look of every list table: compact rows, and the first/last cell padded with the page
 * gutter so their text lines up with the page title while the row rules run edge to edge.
 */
export const tableStyles = {
  table: "min-w-full divide-y divide-zinc-200 text-[13px] dark:divide-white/10",
  thead:
    "bg-zinc-50 text-left text-xs font-medium text-zinc-600 dark:bg-white/5 dark:text-zinc-400",
  tbody: "divide-y-0 [&>tr:nth-child(odd)]:bg-zinc-50 dark:[&>tr:nth-child(odd)]:bg-white/[0.02]",
  row: "hover:!bg-zinc-100 dark:hover:!bg-white/[0.06]",
  th: "px-3 py-2 whitespace-nowrap first:pl-(--row-start) last:pr-(--gutter)",
  td: "px-3 py-1 whitespace-nowrap tabular-nums first:pl-(--row-start) last:pr-(--gutter)",
};

/**
 * Full-bleed container for a list table. No border of its own — wrap in `Section` when a bold
 * section frame is needed. On the left it runs under the frosted sidebar (`bleed`); cells pad
 * with `--row-start` so text lines up with the page title.
 */
export function TableFrame({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={clsx("rounded-b-[inherit] bg-white dark:bg-white/5", className)}>
      {children}
    </div>
  );
}

const hide = {
  sm: "hidden sm:table-cell",
  md: "hidden md:table-cell",
  lg: "hidden lg:table-cell",
  xl: "hidden xl:table-cell",
};

/** Opt-in row selection: the ids of the selected rows, and how to change them. */
export type TableSelection = {
  selected: ReadonlySet<string>;
  onChange: (selected: Set<string>) => void;
};

function SelectBox({
  checked,
  indeterminate,
  onChange,
  label,
}: {
  checked: boolean;
  indeterminate?: boolean;
  onChange: (checked: boolean) => void;
  label: string;
}) {
  return (
    <Checkbox
      checked={checked}
      indeterminate={indeterminate}
      onChange={onChange}
      aria-label={label}
      className="group data-checked:bg-brand-600 data-checked:ring-brand-600 data-indeterminate:bg-brand-600 data-indeterminate:ring-brand-600 data-focus:outline-brand-600 grid size-4 cursor-pointer place-items-center rounded-[5px] bg-white ring-1 ring-zinc-300 ring-inset data-focus:outline-2 data-focus:outline-offset-2 dark:bg-white/5 dark:ring-white/20"
    >
      <CheckIcon
        aria-hidden="true"
        className="col-start-1 row-start-1 size-3.5 text-white opacity-0 group-data-checked:opacity-100"
      />
      <MinusIcon
        aria-hidden="true"
        className="col-start-1 row-start-1 size-3.5 text-white opacity-0 group-data-indeterminate:opacity-100"
      />
    </Checkbox>
  );
}

/**
 * Full-bleed table that handles loading, error, empty, "no matches" and "load more" for a
 * cursor-paginated list.
 */
export function DataTable<T>({
  list,
  columns,
  rowKey,
  empty,
  filtered = false,
  rowClassName,
  selection,
  bulkAction,
  canSelect,
  toolbar,
  search,
  isSearchable = false,
  searchValue,
  onSearchChange,
  searchPlaceholder,
  searchSize = "md",
  searchDisabled,
  searchLabel,
  actions,
  filters,
  sort = [],
  onSortChange,
}: {
  list: TableList<T>;
  columns: Column<T>[];
  rowKey: (row: T) => string;
  /** Shown when the list is empty and no filter is active. */
  empty: React.ReactNode;
  /** True when a search or filter is active, so an empty list means "no matches". */
  filtered?: boolean;
  rowClassName?: (row: T) => string | undefined;
  /** Adds a checkbox column (and a select-all in the header), controlled by the caller. */
  selection?: TableSelection;
  /**
   * Adds a checkbox column with selection state managed internally, and a bar above the table
   * ("N selected · actions · Clear") once any row is checked. Receives the selected rows and a
   * `clear` callback to reset the selection once the action has run. Ignored if `selection` is
   * passed instead (the caller owns selection state in that case).
   */
  bulkAction?: (selectedRows: T[], clear: () => void) => React.ReactNode;
  /**
   * Restricts which rows show a checkbox, for `selection` or `bulkAction` (e.g. only draft rows,
   * or only rows matching an already-selected value). Rows it rejects are left out of "select all".
   */
  canSelect?: (row: T) => boolean;
  /** Search field, filters, or other controls rendered above the table inside the section frame. */
  toolbar?: React.ReactNode;
  /** Search input rendered on the left of the top bar. Use this to customize the search control. */
  search?: React.ReactNode;
  /**
   * Renders the standard `SearchField` as the search control, wired to `searchValue`/
   * `onSearchChange`, when `search` isn't passed. Ignored if `search` is passed instead.
   */
  isSearchable?: boolean;
  /** Current text of the built-in search field (ignored unless `isSearchable` is set). */
  searchValue?: string;
  /** Called as the user types in the built-in search field. */
  onSearchChange?: (value: string) => void;
  searchPlaceholder?: string;
  /** Size of the built-in search field; default `md`. */
  searchSize?: FieldSize;
  /** Draws the built-in search greyed out, for a list that cannot be searched yet. */
  searchDisabled?: boolean;
  /** Accessible label for the built-in search field; defaults to "Search". */
  searchLabel?: string;
  /** Action buttons rendered on the right of the top bar. */
  actions?: React.ReactNode;
  /** Filter controls rendered in the second row below the top bar. */
  filters?: React.ReactNode;
  /** Current multi-column sort state. */
  sort?: SortItem[];
  /** Called when the user clicks a sortable column header. */
  onSortChange?: (sort: SortItem[]) => void;
}) {
  const { messages } = useUi();
  const { rows } = list;
  const searchNode =
    search ??
    (isSearchable ? (
      <SearchField
        value={searchValue ?? ""}
        onChange={onSearchChange ?? (() => {})}
        placeholder={searchPlaceholder ?? messages.search}
        label={searchLabel ?? messages.search}
        size={searchSize}
        disabled={searchDisabled}
      />
    ) : undefined);
  const [internalSelected, setInternalSelected] = useState<Set<string>>(new Set());
  const activeSelection: TableSelection | undefined =
    selection ??
    (bulkAction ? { selected: internalSelected, onChange: setInternalSelected } : undefined);
  const selectableRows = canSelect ? rows.filter(canSelect) : rows;
  const selectedRows = activeSelection
    ? rows.filter((row) => activeSelection.selected.has(rowKey(row)))
    : [];
  const chosen = selectedRows.length;
  const clearSelection = () => activeSelection?.onChange(new Set());

  function handleSortClick(id: string) {
    if (!onSortChange) return;
    const existing = sort.find((s) => s.id === id);
    if (!existing) {
      onSortChange([...sort, { id, direction: "asc" }]);
    } else if (existing.direction === "asc") {
      onSortChange(sort.map((s) => (s.id === id ? { ...s, direction: "desc" } : s)));
    } else {
      onSortChange(sort.filter((s) => s.id !== id));
    }
  }

  function SortIcon({ id }: { id: string }) {
    const item = sort.find((s) => s.id === id);
    const orderIndex = sort.indexOf(item!);
    return (
      <span className="ml-1 inline-flex items-center gap-0.5">
        {item?.direction === "asc" ? (
          <ArrowUpIcon className="text-brand-600 dark:text-brand-400 size-3" />
        ) : item?.direction === "desc" ? (
          <ArrowDownIcon className="text-brand-600 dark:text-brand-400 size-3" />
        ) : (
          <ArrowsUpDownIcon className="size-3 text-zinc-400 opacity-0 group-hover:opacity-100" />
        )}
        {item && sort.length > 1 && (
          <span className="text-brand-600 dark:text-brand-400 text-[10px] font-semibold tabular-nums">
            {orderIndex + 1}
          </span>
        )}
      </span>
    );
  }
  const toggle = (id: string, on: boolean) => {
    if (!activeSelection) return;
    const next = new Set(activeSelection.selected);
    if (on) next.add(id);
    else next.delete(id);
    activeSelection.onChange(next);
  };

  // The search and filter bars always stay: a list opened on a default filter (drafts only) can be
  // empty while other filters have data, and the user needs the controls to change it.
  const hasBulkBar = Boolean(bulkAction && activeSelection && chosen > 0);

  // Only the first column can be frozen; the checkbox column before it is pinned with it. A spacer
  // column the width of the sidebar (`--shell-rail`) comes first, so the frozen cells stop at the
  // sidebar's edge and the rest of the row keeps scrolling on under the frosted sidebar. The first
  // real cell is then not `:first-child`, so it restates its padding.
  const frozen = columns[0]?.frozen === true;
  const showsTable = !list.isPending && !list.isError && rows.length > 0;
  const scrollRef = useScrolledMarker<HTMLDivElement>(frozen && showsTable);
  // `--shell-rail` is the floating sidebar plus the 0.75rem gap around it (see `--rail-offset`). The
  // spacer ends at the sidebar's visible edge, not after the gap, so the frozen cells start right
  // against the sidebar; they take the gap back as left padding, so their text stays at
  // `--row-start`. With no sidebar (`--shell-rail` 0) both terms are 0.
  const spacer =
    "w-[max(0px,calc(var(--shell-rail)_-_0.75rem))] min-w-[max(0px,calc(var(--shell-rail)_-_0.75rem))] p-0";
  const pin =
    "pl-[calc(var(--gutter)_+_min(var(--shell-rail),0.75rem))] sm:sticky sm:left-[max(0px,calc(var(--shell-rail)_-_0.75rem))]";
  // After the checkbox cell: the sidebar edge, the cell's padding and the 1rem box (no right padding).
  const pinAfterBox = "sm:sticky sm:left-[calc(var(--shell-rail)+var(--gutter)+1rem)]";
  const frozenHead = (i: number) =>
    frozen && i === 0 && [activeSelection ? pinAfterBox : pin, "sm:z-20", frozenEdge];
  const frozenCell = (i: number) =>
    frozen && i === 0 && [activeSelection ? pinAfterBox : pin, "sm:z-10", frozenEdge];
  // Background of a frozen cell (see `frozen-column.ts`).
  const headAttr = (on: boolean) => (on ? frozenHeadAttr : undefined);
  const bodyAttr = (on: boolean, selected: boolean) => (on ? frozenBody(selected) : undefined);

  return (
    <>
      {(searchNode || actions) && (
        <div
          className={clsx(
            "flex items-center gap-3 pr-(--gutter) pl-(--row-start)",
            filters || hasBulkBar
              ? "pt-2.5 pb-0"
              : "border-b border-zinc-200 py-2.5 dark:border-white/10",
          )}
        >
          {searchNode && <div className="min-w-0 flex-1">{searchNode}</div>}
          {actions && <div className="shrink-0">{actions}</div>}
        </div>
      )}
      {filters && (
        <div
          className={clsx(
            "flex flex-wrap items-center gap-2 pr-(--gutter) pl-(--row-start)",
            hasBulkBar ? "pt-2 pb-0" : "border-b border-zinc-200 py-2 dark:border-white/10",
          )}
        >
          {filters}
        </div>
      )}
      {bulkAction && activeSelection && chosen > 0 && (
        <div className="flex flex-wrap items-center gap-3 border-b border-zinc-200 py-2 pr-(--gutter) pl-(--row-start) dark:border-white/10">
          <span className="text-sm font-medium text-zinc-900 dark:text-white">
            {messages.selectedCount(chosen)}
          </span>
          <div className="flex flex-wrap items-center gap-2">
            {bulkAction(selectedRows, clearSelection)}
          </div>
          <Button variant="ghost" size="sm" className="ml-auto" onClick={clearSelection}>
            {messages.clearSelection}
          </Button>
        </div>
      )}
      <TableFrame>
        {toolbar && (
          <div className="flex flex-col gap-3 border-b border-zinc-200 py-3 pr-(--gutter) pl-(--row-start) sm:flex-row sm:items-center sm:justify-between dark:border-white/10">
            {toolbar}
          </div>
        )}
        {list.isPending ? (
          <TableSkeleton rows={4} />
        ) : list.isError ? (
          <QueryError error={list.error} onRetry={() => list.refetch()} />
        ) : rows.length === 0 ? (
          filtered ? (
            <div className="py-10 pr-(--gutter) pl-(--row-start) text-center">
              <h3 className="text-sm font-semibold text-zinc-900 dark:text-white">
                {messages.noResults}
              </h3>
              <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                {messages.noResultsBody}
              </p>
            </div>
          ) : (
            empty
          )
        ) : (
          // The bottom padding is the horizontal scrollbar's room, so it doesn't cover the last row.
          // It is always there, so rows don't move when the table starts to scroll. The table's bottom
          // rule keeps that space from reading as part of the last row.
          <div ref={scrollRef} className="group/scroll overflow-x-auto pb-3">
            <table
              className={clsx(tableStyles.table, "border-b border-zinc-200 dark:border-white/10")}
            >
              <thead className={tableStyles.thead}>
                <tr>
                  {frozen && <th aria-hidden="true" className={spacer} />}
                  {activeSelection && (
                    <th
                      scope="col"
                      className={clsx(tableStyles.th, "w-px pr-0!", frozen && [pin, "sm:z-20"])}
                      {...headAttr(frozen)}
                    >
                      <SelectBox
                        label={messages.selectAll}
                        checked={chosen > 0 && chosen === selectableRows.length}
                        indeterminate={chosen > 0 && chosen < selectableRows.length}
                        onChange={(on) =>
                          activeSelection.onChange(
                            on ? new Set(selectableRows.map(rowKey)) : new Set(),
                          )
                        }
                      />
                    </th>
                  )}
                  {columns.map((column, i) => (
                    <th
                      key={column.id}
                      scope="col"
                      className={clsx(
                        tableStyles.th,
                        column.align === "right" && "text-right",
                        column.hideBelow && hide[column.hideBelow],
                        column.narrow && "w-px pr-0!",
                        frozenHead(i),
                        column.sortable &&
                          onSortChange &&
                          "group cursor-pointer select-none hover:text-zinc-700 dark:hover:text-zinc-200",
                      )}
                      {...headAttr(frozen && i === 0)}
                      onClick={
                        column.sortable && onSortChange
                          ? () => handleSortClick(column.id)
                          : undefined
                      }
                    >
                      {column.srOnly ? (
                        <span className="sr-only">{column.header}</span>
                      ) : column.sortable && onSortChange ? (
                        <span className="inline-flex items-center">
                          {column.header}
                          <SortIcon id={column.id} />
                        </span>
                      ) : (
                        column.header
                      )}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className={tableStyles.tbody}>
                {rows.map((row) => (
                  <tr
                    key={rowKey(row)}
                    className={clsx(
                      "group/row",
                      activeSelection?.selected.has(rowKey(row))
                        ? "!bg-danger-50 hover:!bg-danger-100 dark:!bg-danger-500/10 dark:hover:!bg-danger-500/20"
                        : tableStyles.row,
                      rowClassName?.(row),
                    )}
                  >
                    {frozen && <td aria-hidden="true" className={spacer} />}
                    {activeSelection && (
                      <td
                        className={clsx(tableStyles.td, "w-px pr-0!", frozen && [pin, "sm:z-10"])}
                        {...bodyAttr(frozen, activeSelection.selected.has(rowKey(row)))}
                      >
                        {(!canSelect || canSelect(row)) && (
                          <SelectBox
                            label={messages.selectRow}
                            checked={activeSelection.selected.has(rowKey(row))}
                            onChange={(on) => toggle(rowKey(row), on)}
                          />
                        )}
                      </td>
                    )}
                    {columns.map((column, i) => (
                      <td
                        key={column.id}
                        className={clsx(
                          tableStyles.td,
                          column.align === "right" && "text-right tabular-nums",
                          column.hideBelow && hide[column.hideBelow],
                          column.narrow && "w-px pr-0!",
                          frozenCell(i),
                        )}
                        {...bodyAttr(
                          frozen && i === 0,
                          !!activeSelection?.selected.has(rowKey(row)),
                        )}
                      >
                        {column.cell(row)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {list.hasNextPage && (
          <div className="border-t border-zinc-200 py-2 pr-(--gutter) pl-(--row-start) text-center dark:border-white/10">
            <Button
              variant="ghost"
              size="sm"
              loading={list.isFetchingNextPage}
              onClick={() => list.fetchNextPage()}
            >
              {messages.loadMore}
            </Button>
          </div>
        )}
      </TableFrame>
    </>
  );
}
