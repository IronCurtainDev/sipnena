import { Link } from "@tanstack/react-router";
import { LogOut } from "lucide-react";
import type { TeacherMeProfile } from "@repo/contracts";
import type { TeacherAccount } from "@/data/courses";
import { NenaLokaPortalShell } from "@/features/portal-shell/portal-shell";
import { useToastMessage } from "@/features/portal-shell/use-toast";
import { authClient } from "@/lib/auth/client";
import { ProfileEditForm } from "./profile-edit-form";
import { TEACHER_PROFILE_COPY } from "./profile-strings";
import { TeacherProfileDetails } from "./teacher-profile-details";
import { useTeacherMe } from "./use-teacher-me";

function toTeacherAccount(profile: TeacherMeProfile): TeacherAccount {
  return {
    id: profile.id,
    name: profile.name,
    email: profile.email,
    subjects: profile.subjects,
    bio: profile.bio ?? undefined,
    phone: profile.phone ?? undefined,
    avatarInitials: profile.avatarInitials,
    avatarUrl: profile.avatarUrl ?? undefined,
    status: profile.status,
    createdAt: profile.createdAt,
    updatedAt: profile.updatedAt,
  };
}

export function TeacherProfileScreen() {
  const { toast, showToast } = useToastMessage();
  const copy = TEACHER_PROFILE_COPY;
  const me = useTeacherMe();
  const teacher = me.data ? toTeacherAccount(me.data) : undefined;

  const handleLogout = () => {
    void authClient.signOut().finally(() => {
      window.location.assign("/login");
    });
  };

  return (
    <NenaLokaPortalShell
      title={copy.pageTitle}
      roleOverride="teacher"
      toastMessage={toast}
    >
      {me.isLoading ? (
        <p className="text-sm text-[var(--nl-text-secondary)]">
          Loading profile…
        </p>
      ) : !teacher || !me.data ? (
        <section className="rounded-3xl border border-dashed border-slate-300 bg-white p-8 text-center">
          <h2 className="text-lg font-extrabold">{copy.noTeacherTitle}</h2>
          <p className="mt-2 text-sm text-[var(--nl-text-secondary)]">
            {copy.noTeacherDesc}
          </p>
          <Link
            to="/login/teacher"
            className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-teal-700 px-4 text-sm font-bold text-white"
          >
            Sign in
          </Link>
        </section>
      ) : teacher.status !== "active" ? (
        <section className="rounded-3xl border border-slate-300 bg-white p-8 text-center">
          <h2 className="text-lg font-extrabold">{copy.disabledTitle}</h2>
          <p className="mt-2 text-sm text-[var(--nl-text-secondary)]">
            {copy.disabledDesc}
          </p>
        </section>
      ) : (
        <div className="w-full space-y-4">
          <section className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-slate-300 bg-white p-5 shadow-xs sm:p-6">
            <div>
              <h1 className="text-2xl font-extrabold text-[var(--nl-primary)]">
                {copy.heading}
              </h1>
              <p className="mt-1 max-w-2xl text-sm text-[var(--nl-text-secondary)]">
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
            <div className="space-y-4">
              <ProfileEditForm
                teacher={me.data}
                copy={copy}
                onSaved={showToast}
              />
              <section className="rounded-3xl border border-slate-300 bg-white p-5 text-sm text-[var(--nl-text-secondary)] sm:p-6">
                <h2 className="text-lg font-extrabold text-[var(--nl-text-main)]">
                  {copy.passwordHeading}
                </h2>
                <p className="mt-2 leading-relaxed">
                  Teachers sign in with Google. Password resets for credential
                  accounts are handled through Better Auth on the login pages.
                </p>
              </section>
            </div>
          </div>
        </div>
      )}
    </NenaLokaPortalShell>
  );
}
