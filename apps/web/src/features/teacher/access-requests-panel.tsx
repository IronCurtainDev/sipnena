import { useState } from "react";
import { Check, Clock, X } from "lucide-react";
import {
  approveCourseAccessRequest,
  pickLocalized,
  rejectCourseAccessRequest,
  TeacherMutationError,
  type Course,
  type CourseAccessRequest,
  type CourseAccessRequestStatus,
  type StudentAccount,
} from "@/data/courses";
import { formatGrade, formatMedium } from "@/lib/i18n-common";
import type { AppLanguage } from "@/lib/language";

interface AccessRequestsPanelProps {
  lang: AppLanguage;
  requests: CourseAccessRequest[];
  ownedCourses: Course[];
  students: StudentAccount[];
  onSelectCourse?: (courseId: string) => void;
  onToast: (msg: string) => void;
}

type RequestTab = "pending" | "approved" | "rejected" | "all";

function initialsFor(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0]![0] ?? ""}${parts[1]![0] ?? ""}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase() || "ST";
}

function formatRequestTime(iso: string): string {
  const ms = Date.parse(iso);
  if (!Number.isFinite(ms)) return "";
  return new Date(ms).toLocaleDateString("en-LK", {
    month: "short",
    day: "numeric",
  });
}

function statusPillClass(status: CourseAccessRequestStatus): string {
  if (status === "approved") {
    return "border-emerald-200 bg-emerald-50 text-emerald-800";
  }
  if (status === "rejected") {
    return "border-red-200 bg-red-50 text-red-700";
  }
  return "border-amber-300 bg-amber-50 text-amber-900";
}

export function AccessRequestsPanel({
  lang,
  requests,
  ownedCourses,
  students,
  onSelectCourse,
  onToast,
}: AccessRequestsPanelProps) {
  const [selectedTab, setSelectedTab] = useState<RequestTab | null>(null);
  const courseById = new Map(ownedCourses.map((c) => [c.id, c]));
  const studentById = new Map(students.map((s) => [s.id, s]));

  const visible = [...requests]
    .filter((r) => courseById.has(r.courseId))
    .sort((a, b) => {
      if (a.status === "pending" && b.status !== "pending") return -1;
      if (a.status !== "pending" && b.status === "pending") return 1;
      return b.requestedAt.localeCompare(a.requestedAt);
    });

  const pendingCount = visible.filter((r) => r.status === "pending").length;
  const approvedCount = visible.filter((r) => r.status === "approved").length;
  const rejectedCount = visible.filter((r) => r.status === "rejected").length;
  const activeTab: RequestTab =
    selectedTab ?? (pendingCount > 0 ? "pending" : "all");

  const filteredRequests =
    activeTab === "all"
      ? visible
      : visible.filter((r) => r.status === activeTab);

  const handleApprove = (req: CourseAccessRequest) => {
    try {
      approveCourseAccessRequest(req.id);
      onToast(`Approved access for ${req.studentName}`);
    } catch (err) {
      onToast(
        err instanceof TeacherMutationError
          ? err.message
          : "Could not approve request.",
      );
    }
  };

  const handleReject = (req: CourseAccessRequest) => {
    try {
      rejectCourseAccessRequest(req.id);
      onToast(`Rejected access for ${req.studentName}`);
    } catch (err) {
      onToast(
        err instanceof TeacherMutationError
          ? err.message
          : "Could not reject request.",
      );
    }
  };

  const tabs: { id: RequestTab; label: string; count: number }[] = [
    { id: "pending", label: "Pending", count: pendingCount },
    { id: "approved", label: "Approved", count: approvedCount },
    { id: "rejected", label: "Rejected", count: rejectedCount },
    { id: "all", label: "All", count: visible.length },
  ];

  return (
    <section className="space-y-4 rounded-2xl border border-[var(--sn-border)] bg-[var(--sn-surface)] p-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-extrabold text-[var(--sn-primary)]">
            <Clock className="h-5 w-5" />
            <span>Student Access Requests</span>
            {pendingCount > 0 ? (
              <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-extrabold text-amber-950">
                {pendingCount} waiting
              </span>
            ) : null}
          </h2>
          <p className="mt-0.5 text-xs text-[var(--sn-text-muted)]">
            Students see published courses and ask for permission; approve here
            to unlock lessons.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSelectedTab(tab.id)}
              className={`min-h-10 rounded-full px-3.5 text-xs font-bold transition ${
                activeTab === tab.id
                  ? "bg-[var(--sn-primary)] text-white"
                  : "border border-[var(--sn-border)] bg-[var(--sn-surface)] text-[var(--sn-text-secondary)] hover:bg-[var(--sn-olive)]"
              }`}
            >
              {tab.label} ({tab.count})
            </button>
          ))}
        </div>
      </div>

      {filteredRequests.length === 0 ? (
        <p className="rounded-xl border border-dashed border-[var(--sn-border)] p-4 text-sm text-[var(--sn-text-secondary)]">
          {visible.length === 0
            ? "No course access requests from students yet."
            : `No ${activeTab} access requests.`}
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-3 xl:grid-cols-2">
          {filteredRequests.map((req) => {
            const course = courseById.get(req.courseId);
            const student = studentById.get(req.studentId);
            const courseTitle = course
              ? pickLocalized(course.title, lang)
              : req.courseId;
            const dateLabel = formatRequestTime(req.requestedAt);

            return (
              <article
                key={req.id}
                className="flex flex-col justify-between gap-3 rounded-xl border border-[var(--sn-border)] bg-[var(--sn-surface-muted)] p-4 sm:flex-row sm:items-center"
              >
                <div className="flex min-w-0 items-start gap-3">
                  <span
                    aria-hidden="true"
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--sn-sage)] text-xs font-extrabold text-[var(--sn-primary)]"
                  >
                    {initialsFor(req.studentName)}
                  </span>
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-extrabold text-[var(--sn-text-main)]">
                        {req.studentName}
                      </p>
                      <span
                        className={`rounded-full border px-2 py-0.5 text-xs font-bold ${statusPillClass(req.status)}`}
                      >
                        {req.status === "pending"
                          ? "Pending"
                          : req.status === "approved"
                            ? "Approved"
                            : "Rejected"}
                      </span>
                    </div>
                    {student ? (
                      <p className="truncate text-xs text-[var(--sn-text-muted)]">
                        {formatGrade(lang, student.grade)} ·{" "}
                        {formatMedium(lang, student.medium)}
                        {student.email ? ` · ${student.email}` : ""}
                      </p>
                    ) : null}
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--sn-text-secondary)]">
                      {onSelectCourse ? (
                        <button
                          type="button"
                          onClick={() => onSelectCourse(req.courseId)}
                          className="rounded-md border border-[var(--sn-border)] bg-[var(--sn-surface)] px-2 py-0.5 font-bold text-[var(--sn-primary)] hover:underline"
                        >
                          {courseTitle}
                        </button>
                      ) : (
                        <span className="font-semibold text-[var(--sn-primary)]">
                          {courseTitle}
                        </span>
                      )}
                      {dateLabel ? <span>· {dateLabel}</span> : null}
                    </div>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  {req.status !== "approved" ? (
                    <button
                      type="button"
                      onClick={() => handleApprove(req)}
                      className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-[var(--sn-primary)] px-4 text-xs font-bold text-white hover:bg-[var(--sn-primary-hover)]"
                    >
                      <Check className="h-4 w-4" />
                      <span>Approve</span>
                    </button>
                  ) : null}
                  {req.status !== "rejected" ? (
                    <button
                      type="button"
                      onClick={() => handleReject(req)}
                      className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-4 text-xs font-bold text-red-700 hover:bg-red-100"
                    >
                      <X className="h-4 w-4" />
                      <span>
                        {req.status === "approved" ? "Revoke" : "Reject"}
                      </span>
                    </button>
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
