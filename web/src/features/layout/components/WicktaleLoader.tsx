import { Flame } from "lucide-react";

export type LoaderVariant = "inline" | "section" | "fullscreen";

interface WicktaleLoaderProps {
  readonly label?: string;
  readonly variant?: LoaderVariant;
}

export function WicktaleLoader({
  label = "Đang thắp đèn...",
  variant = "section",
}: WicktaleLoaderProps) {
  if (variant === "inline") {
    return (
      <span
        role="status"
        aria-live="polite"
        className="inline-flex items-center gap-2 text-sm font-medium text-ink-secondary"
      >
        <span className="relative flex h-5 w-5 items-center justify-center">
          <span
            aria-hidden="true"
            className="animate-lantern-halo absolute inset-0 rounded-full bg-lantern-soft"
          />
          <Flame
            aria-hidden="true"
            className="animate-lantern-breathe relative h-4 w-4 text-lantern"
          />
        </span>
        <span>{label}</span>
      </span>
    );
  }

  const content = (
    <div
      role="status"
      aria-live="polite"
      className="flex flex-col items-center justify-center gap-3 text-center"
    >
      <div className="relative flex h-14 w-14 items-center justify-center">
        <span
          aria-hidden="true"
          className="animate-lantern-halo absolute inset-0 rounded-full bg-lantern-soft"
        />
        <span className="relative flex h-11 w-11 items-center justify-center rounded-full border border-line bg-surface shadow-[var(--shadow-soft)]">
          <Flame
            aria-hidden="true"
            className="animate-lantern-breathe h-5 w-5 text-lantern"
          />
        </span>
      </div>
      <p className="text-sm font-medium text-ink-secondary">{label}</p>
    </div>
  );

  if (variant === "fullscreen") {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-glass backdrop-blur-sm">
        {content}
      </div>
    );
  }

  return (
    <div className="flex min-h-[16rem] w-full items-center justify-center py-10">
      {content}
    </div>
  );
}
