type Props = {
  name: string | undefined;
  loading: boolean;
  label: string;
};

export function AiyoJoinProfileName({ name, loading, label }: Props) {
  const preview = (name ?? "").trim().slice(0, 24);
  return (
    <div
      className="rounded-2xl border border-[var(--as-line)] bg-[var(--as-pink-soft)]/25 px-4 py-3"
      data-testid="aiyoquiz-join-profile-name"
    >
      <p className="text-xs font-bold tracking-wide text-[var(--as-muted)] uppercase">
        {label}
      </p>
      <p className="mt-1 truncate text-base font-extrabold text-[var(--as-ink)]">
        {loading ? "…" : preview || "Set your name in Student profile"}
      </p>
    </div>
  );
}
