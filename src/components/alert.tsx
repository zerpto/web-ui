import {
  CheckCircleIcon,
  ExclamationTriangleIcon,
  InformationCircleIcon,
} from "@heroicons/react/20/solid";
import clsx from "clsx";

const tones = {
  error: {
    icon: ExclamationTriangleIcon,
    className:
      "bg-danger-50 text-danger-800 ring-danger-200 dark:bg-danger-500/10 dark:text-danger-300 dark:ring-danger-500/20",
    iconClassName: "text-danger-600 dark:text-danger-400",
  },
  // Brand-tinted: information, distinct from both errors (red) and success (green).
  info: {
    icon: InformationCircleIcon,
    className:
      "bg-brand-50 text-brand-900 ring-brand-200 dark:bg-brand-500/10 dark:text-brand-100 dark:ring-brand-500/25",
    iconClassName: "text-brand-600 dark:text-brand-400",
  },
  // Something the user did worked (saved, created). Prefer a toast for short confirmations.
  success: {
    icon: CheckCircleIcon,
    className:
      "bg-accent-50 text-accent-900 ring-accent-200 dark:bg-accent-500/10 dark:text-accent-100 dark:ring-accent-500/25",
    iconClassName: "text-accent-600 dark:text-accent-400",
  },
};

export function Alert({
  tone = "error",
  children,
  className,
}: {
  tone?: keyof typeof tones;
  children: React.ReactNode;
  className?: string;
}) {
  const { icon: Icon, className: toneClass, iconClassName } = tones[tone];

  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={clsx(
        "motion-safe:animate-fade-up flex gap-2.5 rounded-lg px-3.5 py-3 text-sm ring-1 ring-inset",
        toneClass,
        className,
      )}
    >
      <Icon aria-hidden="true" className={clsx("mt-0.5 size-4 shrink-0", iconClassName)} />
      <div>{children}</div>
    </div>
  );
}
