import { Link } from "@tanstack/react-router";

const SHORTCUTS: { to: string; label: string }[] = [
  { to: "/student/notes", label: "Tutes & Notes" },
  { to: "/student/live", label: "Live Classes" },
  { to: "/student/doubts", label: "Ask Doubts" },
  { to: "/student/progress", label: "Progress" },
];

export function HomeShortcuts() {
  return (
    <section
      aria-label="Study Shortcuts"
      className="grid grid-cols-2 gap-2.5 sm:grid-cols-4"
    >
      {SHORTCUTS.map((item) => (
        <Link
          key={item.to}
          to={item.to}
          className="flex min-h-12 items-center justify-center rounded-2xl border border-[var(--sn-border)] bg-[var(--sn-surface)] px-3 py-2 text-center text-sm font-extrabold text-[var(--sn-primary)] shadow-2xs transition duration-200 hover:bg-[var(--sn-olive)] active:scale-[0.99] motion-reduce:transition-none motion-reduce:active:scale-100"
        >
          {item.label}
        </Link>
      ))}
    </section>
  );
}
