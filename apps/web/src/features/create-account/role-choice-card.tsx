import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";

interface RoleChoiceCardProps {
  icon: ReactNode;
  title: string;
  subtitle: string;
  createLabel?: string;
  signInLabel: string;
  createTo?: "/create-account/student" | "/create-account/parent";
  signInTo: "/login/student" | "/login/parent" | "/login/teacher";
  createTestId?: string;
  signInTestId: string;
  signInSearch?: { redirect?: string };
  note?: string;
  emphasize?: boolean;
}

export function RoleChoiceCard({
  icon,
  title,
  subtitle,
  createLabel,
  signInLabel,
  createTo,
  signInTo,
  createTestId,
  signInTestId,
  signInSearch,
  note,
  emphasize = false,
}: RoleChoiceCardProps) {
  const hasCreate = Boolean(createTo && createLabel);

  return (
    <div
      className={`flex min-h-28 flex-col gap-3 rounded-3xl border border-[var(--nl-border)] p-5 ${
        emphasize ? "bg-[var(--nl-olive)]/50" : "bg-[var(--nl-surface)]"
      }`}
    >
      <div className="flex flex-col gap-2 text-left">
        {icon}
        <span className="text-lg font-extrabold text-[var(--nl-text-main)]">
          {title}
        </span>
        <span className="text-sm text-[var(--nl-text-secondary)]">
          {subtitle}
        </span>
      </div>
      <div className="mt-auto flex flex-col gap-2">
        {hasCreate && createTo ? (
          <Link
            to={createTo}
            data-testid={createTestId}
            className="inline-flex min-h-11 items-center justify-center rounded-2xl bg-[var(--nl-primary)] px-4 text-sm font-bold text-white hover:bg-[var(--nl-primary-hover)]"
          >
            {createLabel}
          </Link>
        ) : null}
        <Link
          to={signInTo}
          search={signInSearch}
          data-testid={signInTestId}
          className={
            hasCreate
              ? "inline-flex min-h-11 items-center justify-center rounded-2xl border border-[var(--nl-border)] bg-white px-4 text-sm font-bold text-[var(--nl-primary)] hover:border-[var(--nl-primary)]"
              : "inline-flex min-h-11 items-center justify-center rounded-2xl bg-[var(--nl-primary)] px-4 text-sm font-bold text-white hover:bg-[var(--nl-primary-hover)]"
          }
        >
          {signInLabel}
        </Link>
        {note ? (
          <p className="text-center text-xs font-medium text-[var(--nl-text-muted)]">
            {note}
          </p>
        ) : null}
      </div>
    </div>
  );
}
