import clsx from "clsx";

const tones = {
  neutral:
    "bg-zinc-100 text-zinc-800 ring-zinc-300 dark:bg-white/10 dark:text-zinc-200 dark:ring-white/20",
  brand:
    "bg-brand-50 text-brand-800 ring-brand-200 dark:bg-brand-500/15 dark:text-brand-200 dark:ring-brand-500/30",
  success:
    "bg-accent-50 text-accent-800 ring-accent-200 dark:bg-accent-500/15 dark:text-accent-200 dark:ring-accent-500/30",
  warning:
    "bg-danger-50 text-danger-800 ring-danger-200 dark:bg-danger-500/15 dark:text-danger-200 dark:ring-danger-500/30",
};

/** The dot in front of the text: the tone's colour, so a status reads even at a glance. */
const dots: Record<keyof typeof tones, string> = {
  neutral: "bg-zinc-500 dark:bg-zinc-400",
  brand: "bg-brand-600 dark:bg-brand-400",
  success: "bg-accent-600 dark:bg-accent-400",
  warning: "bg-danger-600 dark:bg-danger-400",
};

export function Badge({
  tone = "neutral",
  dot = false,
  children,
  className,
}: {
  tone?: keyof typeof tones;
  /** Show a coloured dot before the text. Use it for statuses (draft, paid, overdue), not for plain labels. */
  dot?: boolean;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={clsx(
        "inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-xs font-medium whitespace-nowrap ring-1 ring-inset",
        tones[tone],
        className,
      )}
    >
      {dot && (
        <span aria-hidden="true" className={clsx("size-1.5 shrink-0 rounded-full", dots[tone])} />
      )}
      {children}
    </span>
  );
}
