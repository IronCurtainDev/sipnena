import { Link } from "@tanstack/react-router";
import type { CourseAccessRequest, StudentAccount } from "@/data/courses";
import type { AppLanguage } from "@/lib/language";

interface TeacherHomeAlertsProps {
  lang: AppLanguage;
  pendingAccessRequests: CourseAccessRequest[];
  atRiskStudents: StudentAccount[];
}

export function TeacherHomeAlerts({
  lang,
  pendingAccessRequests,
  atRiskStudents,
}: TeacherHomeAlertsProps) {
  return (
    <>
      {pendingAccessRequests.length > 0 ? (
        <section className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-teal-200 bg-teal-50 p-4">
          <div>
            <h3 className="text-sm font-extrabold text-[#0B3B3C]">
              {pendingAccessRequests.length} Pending Course Access Request(s)
            </h3>
            <p className="text-xs text-[var(--sn-text-secondary)]">
              Students are waiting for permission to access your courses.
            </p>
          </div>
          <Link
            to="/teacher/students"
            className="inline-flex min-h-10 items-center rounded-xl bg-[#0B3B3C] px-4 text-xs font-bold text-white"
          >
            Review Requests
          </Link>
        </section>
      ) : null}

      {atRiskStudents.length > 0 ? (
        <section className="rounded-3xl border border-amber-200 bg-amber-50/70 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-extrabold text-amber-950">
              {lang === "si"
                ? `උදව් අවශ්‍ය සිසුන් (${atRiskStudents.length})`
                : lang === "ta"
                  ? `உதவி தேவைப்படும் மாணவர்கள் (${atRiskStudents.length})`
                  : `Needs help (${atRiskStudents.length})`}
            </h3>
            <Link
              to="/teacher/students"
              className="text-xs font-bold text-[#0B3B3C] hover:underline"
            >
              {lang === "si"
                ? "සියලු සිසුන් බලන්න"
                : lang === "ta"
                  ? "அனைத்து மாணவர்களையும் காண்க"
                  : "View students"}
            </Link>
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            {atRiskStudents.map((stu) => (
              <Link
                key={stu.id}
                to="/teacher/students"
                className="rounded-full border border-amber-300 bg-white px-3 py-1.5 text-xs font-bold text-amber-950 hover:bg-amber-100"
              >
                {stu.name} (G{stu.grade})
              </Link>
            ))}
          </div>
        </section>
      ) : null}
    </>
  );
}
