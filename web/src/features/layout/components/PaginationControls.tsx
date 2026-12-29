import { ChevronLeft, ChevronRight } from "lucide-react";

const control =
  "inline-flex min-h-[var(--touch-min)] cursor-pointer items-center gap-1.5 rounded-pill border border-line bg-surface px-3 text-xs font-semibold text-ink hover:bg-sage-soft disabled:cursor-not-allowed disabled:opacity-50";

export function PaginationControls({
  page,
  hasMore,
  onChange,
  disabled = false,
}: {
  page: number;
  hasMore: boolean;
  onChange: (page: number) => void;
  disabled?: boolean;
}) {
  if (page === 0 && !hasMore) return null;
  return (
    <nav
      aria-label="Phân trang"
      className="flex flex-wrap items-center justify-center gap-2 sm:gap-4"
    >
      <button
        type="button"
        className={control}
        disabled={disabled || page === 0}
        onClick={() => onChange(page - 1)}
      >
        <ChevronLeft className="size-4" aria-hidden="true" />
        Trang trước
      </button>
      <span
        className="text-xs tabular-nums text-ink-secondary"
        aria-live="polite"
      >
        Trang {page + 1}
      </span>
      <button
        type="button"
        className={control}
        disabled={disabled || !hasMore}
        onClick={() => onChange(page + 1)}
      >
        Trang sau
        <ChevronRight className="size-4" aria-hidden="true" />
      </button>
    </nav>
  );
}
