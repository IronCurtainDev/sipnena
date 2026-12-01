import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Search, ShieldCheck, X } from "lucide-react";
import {
  assignCourseToClasses,
  enrolledStudentIdsForCourse,
  pickLocalized,
  setCourseStudentPermissions,
  useCoursesStore,
  type Unit,
} from "@/data/courses";
import { formatGrade } from "@/lib/i18n-common";
import type { AppLanguage } from "@/lib/language";
import { BUILDER_EXTRA_COPY } from "./course-builder-strings";

interface AssignCourseDialogProps {
  lang: AppLanguage;
  courseId: string;
  units: Unit[];
  open: boolean;
  onClose: () => void;
  onAssigned: (msg: string) => void;
}

export function AssignCourseDialog({
  lang,
  courseId,
  units,
  open,
  onClose,
  onAssigned,
}: AssignCourseDialogProps) {
  const extra = BUILDER_EXTRA_COPY[lang];
  const { store } = useCoursesStore();
  const [selectedClassIds, setSelectedClassIds] = useState<string[]>([]);
  const [selectedStudentIds, setSelectedStudentIds] = useState<string[]>(() =>
    enrolledStudentIdsForCourse(store, courseId),
  );
  const [studentQuery, setStudentQuery] = useState("");
  const [startAt, setStartAt] = useState(() =>
    new Date().toISOString().slice(0, 10),
  );
  const [dueDates, setDueDates] = useState<Record<string, string>>({});

  if (!open) return null;

  const toggleClass = (id: string) => {
    const cls = store.classes.find((c) => c.id === id);
    const adding = !selectedClassIds.includes(id);
    setSelectedClassIds((prev) =>
      adding ? [...prev, id] : prev.filter((x) => x !== id),
    );
    if (cls && adding) {
      setSelectedStudentIds((prev) =>
        Array.from(new Set([...prev, ...cls.studentIds])),
      );
    }
  };

  const toggleStudent = (id: string) => {
    setSelectedStudentIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const filteredStudents = store.students.filter((s) => {
    const q = studentQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      s.name.toLowerCase().includes(q) || s.email.toLowerCase().includes(q)
    );
  });

  const targetCourse = store.courses.find((c) => c.id === courseId);
  const targetCourseTitle = targetCourse
    ? pickLocalized(targetCourse.title, lang)
    : "this course";

  const handleSave = () => {
    if (selectedClassIds.length > 0) {
      assignCourseToClasses({
        courseId,
        classIds: selectedClassIds,
        startAt,
        unitDueDates: dueDates,
      });
    }
    setCourseStudentPermissions(courseId, selectedStudentIds);
    onAssigned(extra.assignedToast);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="assign-course-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-4 backdrop-blur-xs sm:items-center"
    >
      <div className="max-h-[90svh] w-full max-w-lg space-y-4 overflow-y-auto rounded-2xl border border-[var(--sn-border)] bg-[var(--sn-surface)] p-6 shadow-xl">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2
              id="assign-course-title"
              className="flex items-center gap-2 text-xl font-bold text-[var(--sn-text-main)]"
            >
              <ShieldCheck className="h-5 w-5 text-[var(--sn-primary)]" />
              <span>{extra.assignDialogTitle}</span>
            </h2>
            <p className="mt-0.5 text-xs font-semibold text-[var(--sn-primary)]">
              Course: {targetCourseTitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--sn-border)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-bold text-[var(--sn-text-main)]">
              Students with access ({selectedStudentIds.length}/
              {store.students.length})
            </p>
            {store.students.length > 0 ? (
              <div className="flex gap-2 text-xs font-bold">
                <button
                  type="button"
                  onClick={() =>
                    setSelectedStudentIds(store.students.map((s) => s.id))
                  }
                  className="text-[var(--sn-primary)] hover:underline"
                >
                  Allow all
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedStudentIds([])}
                  className="text-[var(--sn-text-muted)] hover:underline"
                >
                  Revoke all
                </button>
              </div>
            ) : null}
          </div>

          {store.students.length === 0 ? (
            <div className="space-y-2 rounded-xl border border-dashed border-[var(--sn-border)] p-3 text-sm text-[var(--sn-text-secondary)]">
              <p>
                No student accounts signed up yet. Once students sign up and
                request access to this course, you can approve or manage them
                here or in Students &amp; Access.
              </p>
              <Link
                to="/teacher/courses/$courseId/students"
                params={{ courseId }}
                onClick={onClose}
                className="inline-flex min-h-10 items-center rounded-xl bg-[var(--sn-primary)] px-3 text-xs font-bold text-white"
              >
                Open Students &amp; Access
              </Link>
            </div>
          ) : (
            <div className="space-y-2">
              <label className="relative flex items-center">
                <Search className="pointer-events-none absolute left-3 h-4 w-4 text-[var(--sn-text-muted)]" />
                <input
                  type="search"
                  value={studentQuery}
                  onChange={(e) => setStudentQuery(e.target.value)}
                  placeholder="Filter students by name or email..."
                  className="min-h-10 w-full rounded-xl border border-[var(--sn-border)] pl-9 pr-3 text-sm"
                />
              </label>
              <div className="max-h-48 space-y-1.5 overflow-y-auto pr-1">
                {filteredStudents.map((stu) => (
                  <label
                    key={stu.id}
                    className="flex min-h-11 cursor-pointer items-center justify-between gap-2 rounded-xl border border-[var(--sn-border)] px-3 py-2 text-sm font-semibold hover:bg-[var(--sn-olive)]/40"
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      <input
                        type="checkbox"
                        checked={selectedStudentIds.includes(stu.id)}
                        onChange={() => toggleStudent(stu.id)}
                        className="h-4 w-4 shrink-0"
                      />
                      <span className="truncate">{stu.name}</span>
                    </span>
                    <span className="shrink-0 text-xs text-[var(--sn-text-muted)]">
                      {formatGrade(lang, stu.grade)}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="space-y-2 border-t border-[var(--sn-border)] pt-3">
          <p className="text-sm font-bold text-[var(--sn-text-main)]">
            Or grant by class
          </p>
          {store.classes.length === 0 ? (
            <p className="text-xs text-[var(--sn-text-muted)]">
              {extra.noClassesYet}
            </p>
          ) : (
            <div className="space-y-2">
              {store.classes.map((cls) => (
                <label
                  key={cls.id}
                  className="flex min-h-11 cursor-pointer items-center justify-between gap-2 rounded-xl border border-[var(--sn-border)] px-3 py-2 text-sm font-bold"
                >
                  <span className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={selectedClassIds.includes(cls.id)}
                      onChange={() => toggleClass(cls.id)}
                      className="h-4 w-4"
                    />
                    <span>{cls.name}</span>
                  </span>
                  <span className="text-xs font-medium text-[var(--sn-text-muted)]">
                    {cls.studentIds.length} students
                  </span>
                </label>
              ))}
            </div>
          )}
        </div>

        <label className="block space-y-1 text-sm font-bold">
          <span>{extra.startDateLabel}</span>
          <input
            type="date"
            value={startAt}
            onChange={(e) => setStartAt(e.target.value)}
            className="min-h-11 w-full rounded-xl border border-[var(--sn-border)] px-3 text-sm"
          />
        </label>

        {units.length > 0 && selectedClassIds.length > 0 ? (
          <div className="space-y-2">
            <p className="text-sm font-bold">{extra.unitDueDatesLabel}</p>
            {units.map((u) => (
              <label
                key={u.id}
                className="flex flex-col gap-1 text-sm sm:flex-row sm:items-center sm:justify-between"
              >
                <span className="truncate font-semibold">
                  {pickLocalized(u.title, lang)}
                </span>
                <input
                  type="date"
                  value={dueDates[u.id] ?? ""}
                  onChange={(e) =>
                    setDueDates((p) => ({ ...p, [u.id]: e.target.value }))
                  }
                  className="min-h-11 rounded-xl border border-[var(--sn-border)] px-2 text-sm"
                />
              </label>
            ))}
          </div>
        ) : null}

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="min-h-12 rounded-xl border border-[var(--sn-border)] px-4 text-sm font-bold"
          >
            {extra.stepBack}
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="min-h-12 rounded-xl bg-[var(--sn-primary)] px-4 text-sm font-bold text-white"
          >
            {extra.assignSaveBtn}
          </button>
        </div>
      </div>
    </div>
  );
}
