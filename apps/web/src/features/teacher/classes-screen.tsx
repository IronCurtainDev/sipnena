import { useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { Calendar, Plus, ShieldCheck, Users } from "lucide-react";
import {
  createTeacherClass,
  useCoursesStore,
  type Grade,
  type Medium,
} from "@/data/courses";
import { SipNenaPortalShell } from "@/features/portal-shell/portal-shell";
import { useToastMessage } from "@/features/portal-shell/use-toast";
import { formatGrade, formatMedium } from "@/lib/i18n-common";
import { BUILDER_EXTRA_COPY } from "./course-builder-strings";
import { TeacherClassCard } from "./teacher-class-card";

export function TeacherClassesScreen() {
  const lang = "en" as const;
  const setLang = () => {};
  const extra = BUILDER_EXTRA_COPY[lang];
  const { store } = useCoursesStore();
  const { toast, showToast } = useToastMessage();
  const [className, setClassName] = useState("");
  const [grade, setGrade] = useState<Grade>(8);
  const [medium, setMedium] = useState<Medium>("si");
  const [noticeText, setNoticeText] = useState<Record<string, string>>({});

  const activeTeacherId = store.activeTeacherId;
  const myClasses = store.classes.filter(
    (cls) => Boolean(activeTeacherId) && cls.teacherId === activeTeacherId,
  );

  const handleCreateClass = (e: FormEvent) => {
    e.preventDefault();
    if (!className.trim() || !activeTeacherId) return;
    try {
      createTeacherClass({
        name: className.trim(),
        grade,
        medium,
        year: 2026,
      });
      setClassName("");
      showToast("Class batch created.");
    } catch {
      showToast("Select or sign in as a teacher first.");
    }
  };

  const handleCopyText = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Clipboard fallback handled cleanly by toast.
    }
    showToast(extra.copiedToast);
  };

  return (
    <SipNenaPortalShell
      lang={lang}
      onLanguageChange={setLang}
      title={extra.classesPageTitle}
      roleOverride="teacher"
      toastMessage={toast}
    >
      <section className="flex flex-col gap-4 rounded-2xl border border-[var(--sn-border)] bg-[var(--sn-cream)] p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-[var(--sn-primary)]">
            {extra.classesPageTitle}
          </h1>
          <p className="mt-1 text-sm text-[var(--sn-text-secondary)] sm:text-base">
            {extra.classesSubtitle}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[var(--sn-border)] bg-[var(--sn-surface)] px-3.5 text-sm font-bold text-[var(--sn-primary)]">
            <Users className="h-4 w-4" />
            <span>
              {myClasses.length} {myClasses.length === 1 ? "class" : "classes"}
            </span>
          </span>
          <Link
            to="/teacher/students"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-[var(--sn-border)] bg-[var(--sn-surface)] px-3.5 text-xs font-bold text-[var(--sn-primary)] hover:bg-[var(--sn-olive)]"
          >
            <ShieldCheck className="h-4 w-4" />
            <span>Students &amp; Access</span>
          </Link>
        </div>
      </section>

      {!activeTeacherId ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-950">
          <span>
            Sign in with your teacher account to create class batches.
          </span>
          <Link
            to="/login"
            className="inline-flex min-h-10 items-center rounded-xl bg-amber-900 px-3.5 text-xs font-bold text-white"
          >
            Teacher Sign In
          </Link>
        </div>
      ) : null}

      <form
        onSubmit={handleCreateClass}
        className="space-y-3 rounded-2xl border border-[var(--sn-border)] bg-[var(--sn-surface)] p-5"
      >
        <h2 className="text-base font-extrabold text-[var(--sn-primary)]">
          {extra.createClassTitle}
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-end">
          <label className="space-y-1 text-sm font-bold sm:col-span-5">
            <span>{extra.classNameLabel}</span>
            <input
              type="text"
              value={className}
              onChange={(e) => setClassName(e.target.value)}
              placeholder="8A Sinhala 2026"
              className="min-h-12 w-full rounded-xl border border-[var(--sn-border)] px-3 text-base"
            />
          </label>
          <label className="space-y-1 text-sm font-bold sm:col-span-2">
            <span>Grade</span>
            <select
              value={grade}
              onChange={(e) => setGrade(Number(e.target.value) as Grade)}
              className="min-h-12 w-full rounded-xl border border-[var(--sn-border)] bg-[var(--sn-surface)] px-3 text-base"
            >
              {[6, 7, 8, 9, 10, 11].map((g) => (
                <option key={g} value={g}>
                  {formatGrade(lang, g)}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1 text-sm font-bold sm:col-span-2">
            <span>Medium</span>
            <select
              value={medium}
              onChange={(e) => setMedium(e.target.value as Medium)}
              className="min-h-12 w-full rounded-xl border border-[var(--sn-border)] bg-[var(--sn-surface)] px-3 text-base"
            >
              {(["si", "ta", "en"] as const).map((m) => (
                <option key={m} value={m}>
                  {formatMedium(lang, m)}
                </option>
              ))}
            </select>
          </label>
          <button
            type="submit"
            disabled={!activeTeacherId || !className.trim()}
            className="inline-flex min-h-12 items-center justify-center gap-1.5 rounded-xl bg-[var(--sn-primary)] px-4 text-sm font-bold text-white hover:bg-[var(--sn-primary-hover)] disabled:opacity-50 sm:col-span-3"
          >
            <Plus className="h-4 w-4" />
            <span>{extra.createClassBtn}</span>
          </button>
        </div>
      </form>

      {myClasses.length === 0 ? (
        <div className="rounded-2xl border-2 border-dashed border-[var(--sn-border)] bg-[var(--sn-surface)] p-10 text-center">
          <Calendar className="mx-auto h-9 w-9 text-[var(--sn-primary)] opacity-45" />
          <h2 className="mt-3 text-lg font-extrabold text-[var(--sn-primary)]">
            No class batches created yet
          </h2>
          <p className="mx-auto mt-1 max-w-xl text-sm text-[var(--sn-text-secondary)]">
            Create a tuition batch above to post class reminders and copy
            WhatsApp announcements. Individual course access permissions are
            approved under Students &amp; Access.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 2xl:grid-cols-3">
          {myClasses.map((cls) => {
            const members = store.students.filter((s) =>
              cls.studentIds.includes(s.id),
            );
            const notices = store.announcements.filter(
              (a) => a.classId === cls.id,
            );
            return (
              <TeacherClassCard
                key={cls.id}
                lang={lang}
                extra={extra}
                cls={cls}
                members={members}
                notices={notices}
                noticeDraft={noticeText[cls.id] ?? ""}
                onNoticeDraftChange={(value) =>
                  setNoticeText((p) => ({ ...p, [cls.id]: value }))
                }
                onCopyText={(text) => void handleCopyText(text)}
                onToast={showToast}
              />
            );
          })}
        </div>
      )}
    </SipNenaPortalShell>
  );
}
