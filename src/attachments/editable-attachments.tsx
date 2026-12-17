"use client";

// The editable twin of the attachments bookshelf (`AttachmentsCard`): drop or browse files, see
// each one stand on the shelf, pick its kind under the cover, and open it in the same preview
// panel. Presentational: the caller keeps the files and passes every text; nothing is uploaded
// (a file picked here is a local object URL until the page's own save sends it).

import { ArrowUpTrayIcon, DocumentTextIcon, XMarkIcon } from "@heroicons/react/20/solid";
import { DocCard, SelectField, useUi } from "@zerpto/ui";
import clsx from "clsx";
import { useCallback, useEffect, useState } from "react";
import {
  AttachmentPreview,
  PdfThumb,
  type AttachmentNeed,
  type AttachmentRule,
  type Attachment,
} from "./attachments";

/** The cover is 112 x 158, A4 proportions. */
const COVER_W = 112;
/** As long as the preview takes to slide out. */
const CLOSE_MS = 300;

/**
 * One file on the shelf. `kind` is `""` until someone picks one. `local` marks a file picked on
 * this device and not uploaded yet.
 */
export type EditableAttachment = Omit<
  Attachment,
  "kindLabel" | "kindShort" | "version" | "poster" | "duration"
> & {
  local: boolean;
};

export type EditableAttachmentsLabels = {
  /** The words for "required", "recommended", "optional"; default: the provider's messages. */
  need?: Record<AttachmentNeed, string>;
  /** The kind of a file that has none yet. */
  noKind: string;
  kind: string;
  choose: string;
  notUploaded: string;
  dropOrBrowse: string;
  dropHere: string;
  limits: string;
  add: string;
  /** The name of the button that opens a file; default: the provider's `attachmentOpen`. */
  open?: (name: string) => string;
  remove: (name: string) => string;
  /** "Missing: Delivery note"; default: the provider's `attachmentsMissing`. */
  missing?: (kind: string) => string;
};

export type EditableAttachmentsProps = {
  title: string;
  subtitle: string;
  files: EditableAttachment[];
  rules: AttachmentRule[];
  /** `kind` is "" when the files were not added for a particular one. */
  onAdd: (files: File[], kind: string) => void;
  onRemove: (id: string) => void;
  onKindChange: (id: string, kind: string) => void;
  /** Files turned away for their type or size. */
  onReject: (names: string[]) => void;
  /** Media types taken, and the largest size in bytes. */
  accept: string[];
  maxBytes: number;
  /** What is wrong with a file, by its id. */
  errors?: Record<string, string>;
  /** Why no file can be added now; without it, files can be added. */
  closedNote?: string;
  formatSize: (bytes: number) => string;
  formatDay: (day: string) => string;
  labels: EditableAttachmentsLabels;
};

/**
 * Like `useAttachments`: `card` goes in the page's main column, `preview` after the page
 * (`DocumentPage`'s `overlay`).
 */
export function useEditableAttachments(props: EditableAttachmentsProps) {
  const { files, rules, labels } = props;
  const [previewId, setPreviewId] = useState<string | null>(null);
  const [closing, setClosing] = useState(false);
  const previewing = files.some((file) => file.id === previewId) ? previewId : null;
  const open = useCallback((id: string | null) => {
    setClosing(id === null);
    if (id !== null) setPreviewId(id);
  }, []);
  useEffect(() => {
    if (!closing) return;
    const timer = window.setTimeout(() => {
      setPreviewId(null);
      setClosing(false);
    }, CLOSE_MS);
    return () => window.clearTimeout(timer);
  }, [closing]);

  const kindLabel = (kind: string) => rules.find((r) => r.kind === kind)?.label ?? labels.noKind;

  return {
    card: <EditableShelf {...props} previewId={previewing} onPreview={open} />,
    preview: previewing && (
      <AttachmentPreview
        files={files.map((file) => ({
          ...file,
          kindLabel: kindLabel(file.kind),
          kindShort: kindLabel(file.kind),
        }))}
        id={previewing}
        onSelect={open}
        onClose={() => open(null)}
        closing={closing}
      />
    ),
  };
}

const draggingFiles = (event: DragEvent | React.DragEvent) =>
  Boolean(event.dataTransfer?.types.includes("Files"));

/** A file dropped beside the shelf would otherwise replace the page with the file. */
function useNoStrayDrop() {
  useEffect(() => {
    const block = (event: DragEvent) => {
      if (event.defaultPrevented || !draggingFiles(event)) return;
      event.preventDefault();
      if (event.dataTransfer) event.dataTransfer.dropEffect = "none";
    };
    window.addEventListener("dragover", block);
    window.addEventListener("drop", block);
    return () => {
      window.removeEventListener("dragover", block);
      window.removeEventListener("drop", block);
    };
  }, []);
}

function EditableShelf({
  title,
  subtitle,
  files,
  rules,
  onAdd,
  onRemove,
  onKindChange,
  onReject,
  accept,
  maxBytes,
  errors,
  closedNote,
  formatSize,
  formatDay,
  labels,
  previewId,
  onPreview,
}: EditableAttachmentsProps & { previewId: string | null; onPreview: (id: string) => void }) {
  const { messages } = useUi();
  const needLabels = labels.need ?? {
    required: messages.attachmentRequired,
    recommended: messages.attachmentRecommended,
    optional: messages.attachmentOptional,
  };
  const [over, setOver] = useState(false);
  useNoStrayDrop();
  const open = !closedNote;
  const missing = rules.filter(
    (rule) => rule.need !== "optional" && !files.some((f) => f.kind === rule.kind),
  );

  function take(picked: FileList | null, kind = "") {
    const all = Array.from(picked ?? []);
    const fits = (file: File) => accept.includes(file.type) && file.size <= maxBytes;
    const good = all.filter(fits);
    if (good.length > 0) onAdd(good, kind);
    if (good.length < all.length) onReject(all.filter((f) => !fits(f)).map((f) => f.name));
  }

  const input = (kind: string) => (
    <input
      type="file"
      multiple
      accept={accept.join(",")}
      className="sr-only"
      onChange={(event) => {
        take(event.target.files, kind);
        event.target.value = "";
      }}
    />
  );

  return (
    <div
      className={clsx("relative rounded-xl", over && "ring-brand-500 ring-2")}
      onDragOver={(event) => {
        if (!open || !draggingFiles(event)) return;
        event.preventDefault();
        event.dataTransfer.dropEffect = "copy";
        setOver(true);
      }}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOver(false);
      }}
      onDrop={(event) => {
        if (!open || !draggingFiles(event)) return;
        event.preventDefault();
        setOver(false);
        take(event.dataTransfer.files);
      }}
    >
      <DocCard title={title} subtitle={subtitle} bodyClassName="">
        {closedNote && (
          <p className="px-5 pb-3 text-sm text-zinc-500 dark:text-zinc-400">{closedNote}</p>
        )}
        {/* The shelves of the attachments card: one per row, drawn behind the list, with rows tall
            enough for the kind's dropdown under each cover. */}
        <ul className="grid auto-rows-[288px] grid-cols-[repeat(auto-fill,minmax(9.5rem,1fr))] gap-y-6 bg-[linear-gradient(to_bottom,transparent_0,var(--well)_183px,var(--plank)_183px,var(--plank)_188px,var(--shade)_188px,transparent_197px)] bg-[length:100%_312px] bg-clip-content bg-repeat-y bg-origin-content px-5 pt-2 pb-5 [--plank:var(--color-zinc-300)] [--shade:rgb(0_0_0/0.07)] [--well:rgb(244_244_245/0.85)] dark:[--plank:var(--color-zinc-600)] dark:[--shade:rgb(0_0_0/0.3)] dark:[--well:rgb(255_255_255/0.04)]">
          {files.map((file) => (
            <ShelfTile
              key={file.id}
              file={file}
              rules={rules}
              active={file.id === previewId}
              error={errors?.[file.id]}
              onPreview={() => onPreview(file.id)}
              onRemove={() => onRemove(file.id)}
              onKindChange={(kind) => onKindChange(file.id, kind)}
              size={formatSize(file.size)}
              day={formatDay(file.at)}
              labels={labels}
            />
          ))}
          {open && (
            <li className="flex flex-col">
              <label className="group/add flex cursor-pointer flex-col">
                <span className="flex h-[188px] items-end justify-center px-3 pb-[5px]">
                  <span className="group-hover/add:border-brand-500 group-hover/add:text-brand-700 group-has-focus-visible/add:outline-brand-600 dark:group-hover/add:text-brand-300 flex h-[158px] w-[112px] flex-col items-center justify-center gap-2 rounded-t-sm border-2 border-dashed border-zinc-300 bg-white/60 px-2 text-center text-xs font-medium text-zinc-500 group-has-focus-visible/add:outline-2 group-has-focus-visible/add:outline-offset-2 dark:border-white/20 dark:bg-white/5 dark:text-zinc-400">
                    <ArrowUpTrayIcon aria-hidden="true" className="size-6" />
                    {labels.dropOrBrowse}
                  </span>
                </span>
                <span className="mt-2 px-2 text-center text-[11px] text-zinc-500 dark:text-zinc-400">
                  {labels.limits}
                </span>
                {input("")}
              </label>
            </li>
          )}
        </ul>

        {missing.length > 0 && (
          <ul className="space-y-1 border-t border-zinc-200 px-5 py-2.5 text-[13px] dark:border-white/10">
            {missing.map((rule) => (
              <li key={rule.kind} className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className={clsx(
                    "size-2 shrink-0 rounded-full border-[1.5px]",
                    rule.need === "required"
                      ? "border-danger-500"
                      : "border-zinc-400 dark:border-zinc-500",
                  )}
                />
                <span className="min-w-0 text-zinc-600 dark:text-zinc-300">
                  {(labels.missing ?? messages.attachmentsMissing)(rule.label)} (
                  <span
                    className={clsx(
                      "font-medium",
                      rule.need === "required"
                        ? "text-danger-700 dark:text-danger-400"
                        : "text-zinc-500",
                    )}
                  >
                    {needLabels[rule.need]}
                  </span>
                  )
                </span>
                {open && (
                  <label className="hover:text-brand-700 dark:hover:text-brand-400 has-focus-visible:outline-brand-600 ml-auto shrink-0 cursor-pointer rounded font-medium text-zinc-700 has-focus-visible:outline-2 dark:text-zinc-300">
                    {labels.add}
                    <span className="sr-only">{rule.label}</span>
                    {input(rule.kind)}
                  </label>
                )}
              </li>
            ))}
          </ul>
        )}
      </DocCard>
      {over && (
        <div className="bg-brand-50/80 text-brand-700 dark:bg-brand-950/70 dark:text-brand-200 pointer-events-none absolute inset-0 z-10 grid place-items-center rounded-xl text-sm font-semibold">
          {labels.dropHere}
        </div>
      )}
    </div>
  );
}

/** One file on the shelf: the cover opens the preview; the kind sits where a caption would. */
function ShelfTile({
  file,
  rules,
  active,
  error,
  onPreview,
  onRemove,
  onKindChange,
  size,
  day,
  labels,
}: {
  file: EditableAttachment;
  rules: AttachmentRule[];
  active: boolean;
  error?: string;
  onPreview: () => void;
  onRemove: () => void;
  onKindChange: (kind: string) => void;
  size: string;
  day: string;
  labels: EditableAttachmentsLabels;
}) {
  const { messages } = useUi();
  return (
    <li className="group/tile relative flex min-h-0 min-w-0 flex-col">
      <button
        type="button"
        onClick={onPreview}
        aria-current={active ? "true" : undefined}
        aria-label={(labels.open ?? messages.attachmentOpen)(file.name)}
        title={file.name}
        className="group/open flex min-w-0 flex-col focus:outline-none"
      >
        <span className="flex h-[188px] items-end justify-center px-3 pb-[5px]">
          <span
            aria-hidden="true"
            className={clsx(
              "relative grid h-[158px] w-[112px] place-items-center overflow-hidden rounded-t-sm bg-white shadow-[0_6px_14px_-6px_rgb(0_0_0/0.35)] ring-1 transition duration-150 group-hover/tile:-translate-y-1 group-hover/tile:shadow-[0_12px_20px_-8px_rgb(0_0_0/0.4)] dark:bg-zinc-800",
              active
                ? "ring-brand-500 dark:ring-brand-400 -translate-y-1 ring-2"
                : "group-focus-visible/open:ring-brand-500 ring-zinc-950/10 group-focus-visible/open:ring-2 dark:ring-white/10",
            )}
          >
            {file.mime === "application/pdf" ? (
              <PdfThumb url={file.url} width={COVER_W} />
            ) : file.mime.startsWith("image/") ? (
              <img src={file.url} alt="" className="absolute inset-0 size-full object-contain" />
            ) : (
              <DocumentTextIcon className="size-8 text-zinc-400" />
            )}
            {file.local && (
              <span className="absolute inset-x-0 bottom-0 z-10 bg-amber-100/95 py-0.5 text-center text-[10px] font-semibold text-amber-800 dark:bg-amber-900/90 dark:text-amber-200">
                {labels.notUploaded}
              </span>
            )}
          </span>
        </span>
        <span
          className={clsx(
            "mt-2 w-full truncate px-2 text-left text-[13px] font-medium",
            active
              ? "text-brand-700 dark:text-brand-300"
              : "group-hover/tile:text-brand-700 dark:group-hover/tile:text-brand-300 text-zinc-900 dark:text-white",
          )}
        >
          {file.name}
        </span>
      </button>
      <div className="mt-1 px-2">
        <SelectField
          size="sm"
          label={labels.kind}
          value={file.kind || undefined}
          placeholder={labels.choose}
          onChange={onKindChange}
          options={rules.map((rule) => ({ value: rule.kind, label: rule.label }))}
        />
      </div>
      <p className="mt-1 truncate px-2 text-[11px] text-zinc-500 tabular-nums dark:text-zinc-400">
        {size} · {day}
      </p>
      {error && (
        <p role="alert" className="text-danger-700 dark:text-danger-400 px-2 text-[11px]">
          {error}
        </p>
      )}
      <button
        type="button"
        onClick={onRemove}
        aria-label={labels.remove(file.name)}
        title={labels.remove(file.name)}
        className="focus-visible:ring-brand-500 hover:text-danger-700 absolute top-2 right-2 grid size-7 place-items-center rounded-md bg-white/90 text-zinc-600 shadow ring-1 ring-zinc-950/10 transition focus:outline-none focus-visible:ring-2 lg:opacity-0 lg:group-hover/tile:opacity-100 lg:focus:opacity-100 dark:bg-zinc-800/90 dark:text-zinc-300 dark:ring-white/10"
      >
        <XMarkIcon aria-hidden="true" className="size-4" />
      </button>
    </li>
  );
}
