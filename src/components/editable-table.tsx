"use client";

import { PlusIcon, TrashIcon } from "@heroicons/react/20/solid";
import clsx from "clsx";
import { type ReactNode } from "react";
import { useUi } from "../provider";
import { Button } from "./button";
import { TableFrame, tableStyles } from "./data-table";
import { detailStyles } from "./detail";
import { frozenBody, frozenEdge as edge, frozenHead, useScrolledMarker } from "./frozen-column";

export type EditableColumn<Row> = {
  id: string;
  header: ReactNode;
  align?: "right";
  className?: string;
  /** Header text is read by screen readers only (the column has no visible title). */
  srOnlyHeader?: boolean;
  /** Pins the column at the left edge of the content area while the rest scrolls sideways. */
  frozen?: boolean;
  cell(ctx: { row: Row; index: number; disabled: boolean }): ReactNode;
};

export type EditableTableProps<Row> = {
  columns: EditableColumn<Row>[];
  rows: Row[];
  rowKey(row: Row, index: number): string;
  onAddRow?: () => void;
  onRemoveRow?: (index: number) => void;
  /** The remove button is disabled when this many rows are left. Default 1. */
  minRows?: number;
  disabled?: boolean;
  /** Table-level error: a line below the rows and a ring on the frame. */
  error?: string;
  /** Under the scroll area (totals). */
  footer?: ReactNode;
  /** CSS length, default `56rem`. */
  minWidth?: string;
  /** CSS length of the frozen column, default `14rem`. */
  frozenWidth?: string;
  /** Overrides the "Add line" label. */
  addLabel?: string;
};

const rule = "border-b border-zinc-200 dark:border-white/10";

/**
 * Controlled table of editable lines (invoice and order lines, journal lines). Cells hold the
 * caller's own fields; pass `seamless` fields so they fill the cell. Full-bleed like `DataTable`:
 * put it directly in a `Section` (which bleeds), not in `Section.Content`. It does not bleed by
 * itself. A spacer column the width of the sidebar (`--shell-rail`) comes first, and one column is
 * sticky at `left: var(--shell-rail)`, so it stays at the left edge of the content area while the
 * others scroll under it and under the sidebar. Both only line up when the scroll container starts
 * at the window edge, which is what the surrounding `Section` gives it.
 */
export function EditableTable<Row>({
  columns,
  rows,
  rowKey,
  onAddRow,
  onRemoveRow,
  minRows = 1,
  disabled = false,
  error,
  footer,
  minWidth = "56rem",
  frozenWidth = "14rem",
  addLabel,
}: EditableTableProps<Row>) {
  const { messages } = useUi();
  const scrollRef = useScrolledMarker<HTMLDivElement>();

  const marked = columns.findIndex((column) => column.frozen);
  const frozenIndex = marked >= 0 ? marked : 0;
  const frozenSize = { width: frozenWidth, minWidth: frozenWidth, maxWidth: frozenWidth };
  const canRemove = !!onRemoveRow && !disabled && rows.length > minRows;

  return (
    <TableFrame className={clsx(error && "ring-danger-500 ring-1 ring-inset")}>
      {/* The bottom padding is the horizontal scrollbar's room, as in `DataTable`. */}
      <div ref={scrollRef} className="group/scroll overflow-x-auto pb-3">
        <table className="w-full border-separate border-spacing-0 text-[13px]" style={{ minWidth }}>
          <thead className={tableStyles.thead}>
            <tr>
              {/* Spacer the width of the sidebar: the frozen column starts right after it. */}
              <th
                aria-hidden="true"
                className={clsx(rule, "w-(--shell-rail) min-w-(--shell-rail) p-0")}
                {...frozenHead}
              />
              {columns.map((column, i) => {
                const frozen = i === frozenIndex;
                return (
                  <th
                    key={column.id}
                    scope="col"
                    style={frozen ? frozenSize : undefined}
                    className={clsx(
                      detailStyles.th,
                      rule,
                      "whitespace-nowrap",
                      column.align === "right" && "text-right",
                      frozen && ["pl-(--gutter)", "sm:sticky sm:left-(--shell-rail) sm:z-30", edge],
                      column.className,
                    )}
                    {...(frozen ? frozenHead : undefined)}
                  >
                    {column.srOnlyHeader ? (
                      <span className="sr-only">{column.header}</span>
                    ) : (
                      column.header
                    )}
                  </th>
                );
              })}
              {onRemoveRow && (
                <th scope="col" className={clsx(detailStyles.th, rule, "w-px pr-(--gutter)")}>
                  <span className="sr-only">{messages.removeLine}</span>
                </th>
              )}
            </tr>
          </thead>
          <tbody className={tableStyles.tbody}>
            {rows.map((row, index) => (
              <tr key={rowKey(row, index)} className={clsx("group/row", tableStyles.row)}>
                <td
                  aria-hidden="true"
                  className={clsx(rule, "w-(--shell-rail) min-w-(--shell-rail) p-0")}
                />
                {columns.map((column, i) => {
                  const frozen = i === frozenIndex;
                  return (
                    <td
                      key={column.id}
                      style={frozen ? frozenSize : undefined}
                      className={clsx(
                        detailStyles.editCell,
                        // One line per row, as in `DataTable`: the table scrolls sideways instead.
                        "whitespace-nowrap",
                        // Read-only text is grey; fields set their own colour. The first column
                        // stays dark so a row is easy to find.
                        !frozen && "text-zinc-500 dark:text-zinc-400",
                        // The first real cell is not `:first-child` (the spacer is), so restate it.
                        frozen && [
                          "pl-(--gutter) [&_[data-seamless]]:pl-0",
                          "sm:sticky sm:left-(--shell-rail) sm:z-10",
                          edge,
                        ],
                        column.align === "right" && "text-right tabular-nums",
                        column.className,
                      )}
                      {...(frozen ? frozenBody() : undefined)}
                    >
                      {column.cell({ row, index, disabled })}
                    </td>
                  );
                })}
                {onRemoveRow && (
                  <td className={clsx(detailStyles.editCell, "w-px pr-(--gutter) pl-1")}>
                    {/* On the first line, as tall as a field (h-9), like every other cell: a
                        hint under a field makes the row taller but does not move the rest. */}
                    <div className="flex h-9 items-center">
                      <Button
                        variant="ghost"
                        size="sm"
                        aria-label={messages.removeLine}
                        title={messages.removeLine}
                        disabled={!canRemove}
                        onClick={() => onRemoveRow(index)}
                        className="px-1.5!"
                      >
                        <TrashIcon className="size-4" aria-hidden="true" />
                      </Button>
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {(onAddRow || error) && (
        <div className="py-2 pr-(--gutter) pl-(--row-start)">
          {onAddRow && (
            <Button variant="ghost" size="sm" disabled={disabled} onClick={onAddRow}>
              <PlusIcon className="size-4" aria-hidden="true" />
              {addLabel ?? messages.addLine}
            </Button>
          )}
          {error && (
            <p role="alert" className="text-danger-600 dark:text-danger-400 mt-1 text-sm">
              {error}
            </p>
          )}
        </div>
      )}
      {footer}
    </TableFrame>
  );
}

/**
 * Subtotal / tax / total block under an `EditableTable` (put it in `footer`). Values are already
 * formatted by the caller; this holds no money logic.
 */
export function TableTotals({
  rows,
  note,
}: {
  rows: { label: ReactNode; value: ReactNode; strong?: boolean }[];
  note?: ReactNode;
}) {
  return (
    <div className="border-t border-zinc-200 py-3 pr-(--gutter) pl-(--row-start) dark:border-white/10">
      <dl className="ml-auto w-full max-w-xs space-y-1 tabular-nums">
        {rows.map((row, i) => (
          <div
            key={i}
            className={clsx(
              "flex items-baseline justify-between gap-6",
              row.strong
                ? "pt-1 text-base font-semibold text-zinc-900 dark:text-white"
                : "text-sm text-zinc-600 dark:text-zinc-400",
            )}
          >
            <dt>{row.label}</dt>
            <dd className="text-right">{row.value}</dd>
          </div>
        ))}
      </dl>
      {note && (
        <div className="mt-2 text-right text-xs text-zinc-500 dark:text-zinc-400">{note}</div>
      )}
    </div>
  );
}
