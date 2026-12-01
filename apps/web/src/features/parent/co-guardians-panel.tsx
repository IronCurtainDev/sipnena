import { User } from "lucide-react";
import {
  getCoGuardiansForChild,
  type GuardianRelationship,
  type ParentGuardianAccount,
  type ParentGuardianLink,
} from "@/data/parent-guardian-links";
import type { ParentCopy } from "./strings";

interface CoGuardiansPanelProps {
  studentId: string;
  guardianId: string;
  guardians: ParentGuardianAccount[];
  links: ParentGuardianLink[];
  copy: ParentCopy;
  /** When true, render as an inner block under identity (no outer card). */
  embedded?: boolean;
}

export function ParentCoGuardiansPanel({
  studentId,
  guardianId,
  guardians,
  links,
  copy,
  embedded = false,
}: CoGuardiansPanelProps) {
  const others = getCoGuardiansForChild(
    guardians,
    links,
    studentId,
    guardianId,
  );
  if (others.length === 0) return null;

  const body = (
    <>
      <p className="mb-2 text-xs font-bold uppercase tracking-wide text-[var(--sn-text-secondary)]">
        {copy.alsoLinkedHeading}
      </p>
      <ul className="flex flex-wrap gap-2">
        {others.map(({ guardian, relationship }) => (
          <li key={guardian.id}>
            <span className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--sn-border)] bg-[var(--sn-surface-muted)] px-3 py-1.5">
              <User
                className="h-4 w-4 text-[var(--sn-text-secondary)]"
                aria-hidden
              />
              <span className="text-sm font-bold text-[var(--sn-text-main)]">
                {guardian.name}
              </span>
              <span className="text-xs font-medium text-[var(--sn-text-secondary)]">
                · {copy.relationship[relationship as GuardianRelationship]}
              </span>
            </span>
          </li>
        ))}
      </ul>
    </>
  );

  if (embedded) {
    return (
      <div
        className="mt-2 border-t border-[var(--sn-border)] pt-4"
        data-testid="parent-co-guardians"
      >
        {body}
      </div>
    );
  }

  return (
    <section
      className="rounded-3xl border border-[var(--sn-border)] bg-[var(--sn-surface)] p-5 shadow-xs"
      data-testid="parent-co-guardians"
    >
      {body}
    </section>
  );
}
