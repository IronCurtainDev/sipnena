export function AiyoMark({ className = "" }: { className?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-2 text-sm font-bold tracking-tight text-[var(--as-ink)] ${className}`}
    >
      <svg
        viewBox="0 0 24 24"
        className="size-6 text-[var(--as-pink)]"
        aria-hidden
      >
        <path
          fill="currentColor"
          d="M12 1.5c1.4 3.2 2.4 5.2 4.6 6.8C14.4 9.8 13.4 11.8 12 15c-1.4-3.2-2.4-5.2-4.6-6.7C9.6 6.7 10.6 4.7 12 1.5Z"
        />
        <path
          fill="currentColor"
          opacity="0.72"
          d="M12 9c1.4 3.2 2.4 5.2 4.6 6.8-2.2 1.5-3.2 3.5-4.6 6.7-1.4-3.2-2.4-5.2-4.6-6.7C9.6 14.2 10.6 12.2 12 9Z"
        />
      </svg>
      AiyoSlide
    </span>
  );
}
