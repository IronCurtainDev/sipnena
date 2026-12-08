import { useState } from "react";
import { Check, Clock, Lock } from "lucide-react";
import {
  grantStudentCourseAccess,
  pickLocalized,
  revokeStudentCourseAccess,
  studentHasCourseAccess,
  TeacherMutationError,
  type Course,
  type CourseStoreState,
} from "@/data/courses";

interface CourseAccessCellProps {
  store: CourseStoreState;
  studentId: string;
  course: Course;
  isPending?: boolean;
  onToast: (msg: string) => void;
}

export function CourseAccessCell({
  store,
  studentId,
  course,
  isPending = false,
  onToast,
}: CourseAccessCellProps) {
  const [confirmRevoke, setConfirmRevoke] = useState(false);
  const hasAccess = studentHasCourseAccess(store, course.id, studentId);
  const title = pickLocalized(course.title);

  const applyGrant = () => {
    try {
      grantStudentCourseAccess(course.id, studentId);
      onToast(`Granted access to ${title}`);
    } catch (err) {
      onToast(
        err instanceof TeacherMutationError
          ? err.message
          : "Could not update course access.",
      );
    }
  };

  const applyRevoke = () => {
    try {
      revokeStudentCourseAccess(course.id, studentId);
      onToast(`Revoked access to ${title}`);
      setConfirmRevoke(false);
    } catch (err) {
      onToast(
        err instanceof TeacherMutationError
          ? err.message
          : "Could not update course access.",
      );
    }
  };

  if (confirmRevoke) {
    return (
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-xs font-bold text-red-800">Remove access?</span>
        <button
          type="button"
          onClick={applyRevoke}
          className="inline-flex min-h-10 items-center rounded-xl bg-red-700 px-3 text-xs font-bold text-white hover:bg-red-800"
        >
          Revoke
        </button>
        <button
          type="button"
          onClick={() => setConfirmRevoke(false)}
          className="inline-flex min-h-10 items-center rounded-xl border border-[var(--nl-border)] px-3 text-xs font-bold text-[var(--nl-text-secondary)]"
        >
          Cancel
        </button>
      </div>
    );
  }

  if (hasAccess) {
    return (
      <button
        type="button"
        onClick={() => setConfirmRevoke(true)}
        title={`Revoke access to ${title}`}
        className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 px-3 text-xs font-bold text-emerald-800 hover:bg-emerald-100"
      >
        <Check className="h-3.5 w-3.5 shrink-0" />
        Has access · Revoke
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={applyGrant}
      title={
        isPending
          ? `Approve pending request for ${title}`
          : `Grant access to ${title}`
      }
      className={`inline-flex min-h-10 items-center gap-1.5 rounded-xl border px-3 text-xs font-bold transition ${
        isPending
          ? "border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100"
          : "border-[var(--nl-border)] bg-[var(--nl-surface)] text-[var(--nl-text-secondary)] hover:bg-[var(--nl-olive)] hover:text-[var(--nl-primary)]"
      }`}
    >
      {isPending ? (
        <Clock className="h-3.5 w-3.5 shrink-0" />
      ) : (
        <Lock className="h-3.5 w-3.5 shrink-0" />
      )}
      {isPending ? "Approve" : "Grant access"}
    </button>
  );
}
