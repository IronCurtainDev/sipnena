interface AdminListPagerProps {
  shown: number;
  hasNextPage: boolean;
  isLoadingMore: boolean;
  onLoadMore: () => void;
}

/** Calm “Showing N · Load more” footer for cursor-paged admin lists. */
export function AdminListPager({
  shown,
  hasNextPage,
  isLoadingMore,
  onLoadMore,
}: AdminListPagerProps) {
  if (shown === 0 && !hasNextPage) return null;

  return (
    <div className="flex flex-col items-center gap-2 pt-1">
      <p className="text-xs font-semibold text-[var(--nl-text-muted)]">
        Showing {shown}
        {hasNextPage ? "" : shown === 1 ? " item" : " items"}
      </p>
      {hasNextPage ? (
        <button
          type="button"
          disabled={isLoadingMore}
          onClick={onLoadMore}
          className="inline-flex min-h-11 w-full max-w-sm items-center justify-center rounded-2xl border border-[var(--nl-border)] bg-[var(--nl-surface)] px-5 text-sm font-bold text-[var(--nl-text-main)] hover:bg-[var(--nl-cream)] disabled:opacity-50"
        >
          {isLoadingMore ? "Loading…" : "Load more"}
        </button>
      ) : null}
    </div>
  );
}
