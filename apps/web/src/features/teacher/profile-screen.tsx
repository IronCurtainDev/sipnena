import { Link } from "@tanstack/react-router";
import { LogOut } from "lucide-react";
import { logoutTeacher, useCoursesStore } from "@/data/courses";
import { SipNenaPortalShell } from "@/features/portal-shell/portal-shell";
import { useToastMessage } from "@/features/portal-shell/use-toast";
import { updatePrototypeState } from "@/lib/prototype-state";
import { TeacherPasswordForm } from "./teacher-password-form";
import { TeacherProfileDetails } from "./teacher-profile-details";
import { TEACHER_PROFILE_COPY } from "./profile-strings";

export function TeacherProfileScreen() {
  const lang = "en" as const;
  const setLang = () => {};
  const { store } = useCoursesStore();
  const { toast, showToast } = useToastMessage();
  const copy = TEACHER_PROFILE_COPY[lang];
  const teacher = store.teachers.find((t) => t.id === store.activeTeacherId);

  const handleLogout = () => {
    logoutTeacher();
    updatePrototypeState((prev) => ({ ...prev, role: "student" }));
    window.location.assign("/login");
  };

  return (
    <SipNenaPortalShell
      lang={lang}
      onLanguageChange={setLang}
      title={copy.pageTitle}
      roleOverride="teacher"
      toastMessage={toast}
    >
      {!teacher ? (
        <section className="rounded-3xl border border-dashed border-slate-300 bg-white p-8 text-center">
          <h2 className="text-lg font-extrabold">{copy.noTeacherTitle}</h2>
          <p className="mt-2 text-sm text-[var(--sn-text-secondary)]">
            {copy.noTeacherDesc}
          </p>
          <Link
            to="/admin/teachers"
            className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-teal-700 px-4 text-sm font-bold text-white"
          >
            Admin teachers
          </Link>
        </section>
      ) : teacher.status !== "active" ? (
        <section className="rounded-3xl border border-slate-300 bg-white p-8 text-center">
          <h2 className="text-lg font-extrabold">{copy.disabledTitle}</h2>
          <p className="mt-2 text-sm text-[var(--sn-text-secondary)]">
            {copy.disabledDesc}
          </p>
        </section>
      ) : (
        <div className="w-full space-y-4">
          <section className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-slate-300 bg-white p-5 shadow-xs sm:p-6">
            <div>
              <h1 className="text-2xl font-extrabold text-[var(--sn-primary)]">
                {copy.heading}
              </h1>
              <p className="mt-1 max-w-2xl text-sm text-[var(--sn-text-secondary)]">
                {copy.sub}
              </p>
            </div>
            <button
              type="button"
              data-testid="teacher-profile-logout"
              onClick={handleLogout}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-300 px-4 text-sm font-bold text-slate-800 hover:bg-slate-50"
            >
              <LogOut className="h-4 w-4" />
              <span>{copy.logoutBtn}</span>
            </button>
          </section>

          <div className="grid gap-4 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
            <TeacherProfileDetails teacher={teacher} copy={copy} />
            <TeacherPasswordForm
              teacher={teacher}
              copy={copy}
              onToast={showToast}
            />
          </div>
        </div>
      )}
    </SipNenaPortalShell>
  );
}
