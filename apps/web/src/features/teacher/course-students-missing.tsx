import { Link } from "@tanstack/react-router";
import { SipNenaPortalShell } from "@/features/portal-shell/portal-shell";

export function CourseStudentsMissing({ toast }: { toast?: string | null }) {
  return (
    <SipNenaPortalShell
      lang="en"
      onLanguageChange={() => {}}
      title="Students"
      roleOverride="teacher"
      toastMessage={toast}
    >
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm font-semibold text-amber-950">
        <p>This course is not in your library. Pick a course from Students.</p>
        <Link
          to="/teacher/students"
          className="mt-3 inline-flex min-h-11 items-center rounded-xl bg-amber-900 px-4 text-xs font-bold text-white"
        >
          Back to Students
        </Link>
      </div>
    </SipNenaPortalShell>
  );
}
