import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";

interface RoleChoiceCardProps {
  icon: ReactNode;
  title: string;
  subtitle: string;
  createLabel: string;
  signInLabel: string;
  createTo: "/select-grade" | "/create-account/parent";
  signInTo: "/login/student" | "/login/parent";
  createTestId: string;
  signInTestId: string;
  signInSearch?: { redirect?: string };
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
  emphasize = false,
}: RoleChoiceCardProps) {
  return (
    <div
      className={`flex min-h-28 flex-col gap-3 rounded-3xl border border-[var(--sn-border)] p-5 ${
        emphasize
          ? "bg-[var(--sn-olive)]/50"
          : "bg-[var(--sn-surface)]"
      }`}
    >
      <div className="flex flex-col gap-2 text-left">
        {icon}
        <span className="text-lg font-extrabold text-[var(--sn-text-main)]">
          {title}
        </span>
        <span className="text-sm text-[var(--sn-text-secondary)]">
          {subtitle}
        </span>
      </div>
      <div className="mt-auto flex flex-col gap-2">
        <Link
          to={createTo}
          data-testid={createTestId}
          className="inline-flex min-h-11 items-center justify-center rounded-2xl bg-[var(--sn-primary)] px-4 text-sm font-bold text-white hover:bg-[var(--sn-primary-hover)]"
        >
          {createLabel}
        </Link>
        <Link
          to={signInTo}
          search={signInSearch}
          data-testid={signInTestId}
          className="inline-flex min-h-11 items-center justify-center rounded-2xl border border-[var(--sn-border)] bg-white px-4 text-sm font-bold text-[var(--sn-primary)] hover:border-[var(--sn-primary)]"
        >
          {signInLabel}
        </Link>
      </div>
    </div>
  );
}
