import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { AiyoMark } from "./aiyo-mark";
import type { AiyoCopy } from "./strings";

export function AiyoStudioShell({
  copy,
  children,
}: {
  copy: AiyoCopy;
  children: ReactNode;
}) {
  return (
    <div className="aiyo-slide flex min-h-svh w-full flex-col bg-[var(--as-stage)] text-[var(--as-ink)]">
      <header className="flex w-full flex-wrap items-center justify-between gap-3 border-b border-[var(--as-line)] bg-white px-4 py-3 sm:px-6 xl:px-8">
        <AiyoMark />
        <Link
          to="/teacher"
          className="min-h-12 rounded-xl px-3 py-2 text-sm font-semibold text-[var(--as-muted)]"
        >
          {copy.teacherHome}
        </Link>
      </header>
      <main className="w-full flex-1 px-4 py-6 sm:px-6 xl:px-8">
        {children}
      </main>
    </div>
  );
}
