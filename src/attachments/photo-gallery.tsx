"use client";

// A record's photos, read only: each stands on a shelf and opens in the file preview. The view
// page's twin of the editable shelf (`useEditableAttachments`).

import { DocCard } from "@zerpto/ui";
import clsx from "clsx";
import { useState } from "react";
import { AttachmentPreview } from "./attachments";
import type { EditableAttachment } from "./editable-attachments";

/** `card` goes in the page's main column, `preview` after the page (`overlay`). */
export function usePhotoGallery({
  files,
  title,
  subtitle,
  emptyText,
  kindLabel,
  openLabel,
}: {
  files: EditableAttachment[];
  title: string;
  subtitle: string;
  emptyText: string;
  kindLabel: (kind: string) => string;
  openLabel: (name: string) => string;
}) {
  const [previewId, setPreviewId] = useState<string | null>(null);
  const previewing = files.some((file) => file.id === previewId) ? previewId : null;

  const card = (
    <DocCard title={title} subtitle={subtitle}>
      {files.length === 0 ? (
        <p className="text-sm text-zinc-500 dark:text-zinc-400">{emptyText}</p>
      ) : (
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(8rem,1fr))] gap-4">
          {files.map((file) => (
            <li key={file.id} className="min-w-0">
              <button
                type="button"
                onClick={() => setPreviewId(file.id)}
                aria-label={openLabel(file.name)}
                aria-current={file.id === previewing ? "true" : undefined}
                className={clsx(
                  "focus-visible:ring-brand-500 relative block aspect-square w-full overflow-hidden rounded-lg bg-zinc-50 ring-1 transition focus:outline-none focus-visible:ring-2 dark:bg-white/5",
                  file.id === previewing
                    ? "ring-brand-500 ring-2"
                    : "ring-zinc-950/10 hover:ring-zinc-400 dark:ring-white/10",
                )}
              >
                <img
                  src={file.url}
                  alt=""
                  className="absolute inset-0 size-full object-contain p-2"
                />
              </button>
              <p className="mt-1 truncate text-xs text-zinc-500 dark:text-zinc-400">
                {kindLabel(file.kind)}
              </p>
            </li>
          ))}
        </ul>
      )}
    </DocCard>
  );

  return {
    card,
    preview: previewing && (
      <AttachmentPreview
        files={files.map((file) => ({
          ...file,
          kindLabel: kindLabel(file.kind),
          kindShort: kindLabel(file.kind),
        }))}
        id={previewing}
        onSelect={setPreviewId}
        onClose={() => setPreviewId(null)}
      />
    ),
  };
}
