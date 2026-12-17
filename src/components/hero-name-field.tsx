"use client";

// A record's name as the page's headline: very large type with room around it, edited in place. A
// long name wraps onto more lines instead of scrolling.

import { ExclamationCircleIcon } from "@heroicons/react/16/solid";
import clsx from "clsx";
import { useId } from "react";

export type HeroNameFieldProps = Omit<
  React.ComponentProps<"textarea">,
  "className" | "rows" | "onKeyDown"
> & {
  /** Read by screen readers; sighted people see the placeholder. */
  label: string;
  error?: string;
};

export function HeroNameField({ label, error, ...props }: HeroNameFieldProps) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <textarea
        id={id}
        rows={1}
        autoComplete="off"
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        // A name is one line of text, however many rows it wraps to.
        onKeyDown={(event) => event.key === "Enter" && event.preventDefault()}
        {...props}
        className={clsx(
          "block field-sizing-content w-full resize-none border-0 border-b-2 bg-transparent px-0 py-2 text-4xl leading-tight font-bold tracking-tight text-balance text-zinc-950 transition-colors placeholder:text-zinc-300 focus:ring-0 focus:outline-none sm:text-5xl dark:text-white dark:placeholder:text-zinc-600",
          error
            ? "border-danger-500"
            : "focus:border-brand-600 dark:focus:border-brand-400 border-zinc-200 hover:border-zinc-300 dark:border-white/10 dark:hover:border-white/25",
        )}
      />
      {error && (
        <p
          id={`${id}-error`}
          role="alert"
          className="text-danger-700 dark:text-danger-400 mt-2 flex items-center gap-1.5 text-sm"
        >
          <ExclamationCircleIcon aria-hidden="true" className="size-4 shrink-0" />
          {error}
        </p>
      )}
    </div>
  );
}
