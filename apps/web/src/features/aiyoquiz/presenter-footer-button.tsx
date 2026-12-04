export function PresenterFooterButton({
  children,
  onClick,
  testId,
  dark,
}: {
  children: string;
  onClick: () => void;
  testId?: string;
  dark?: boolean;
}) {
  return (
    <button
      type="button"
      data-testid={testId}
      className={`min-h-10 rounded-lg px-3 text-sm font-semibold transition-colors ${
        dark
          ? "text-white/60 hover:bg-white/10 hover:text-white"
          : "text-[var(--as-ink)]"
      }`}
      onClick={onClick}
    >
      {children}
    </button>
  );
}
