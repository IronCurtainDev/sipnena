import { useState } from "react";
import { NenaLokaPortalShell } from "@/features/portal-shell/portal-shell";
import { useSignOut } from "@/features/auth/use-sign-out";
import { syncLocalStudentProfile } from "@/features/student/sync-local-student-profile";
import {
  useStudentMe,
  useUpdateStudentMeMutation,
} from "@/features/student/use-student-me";
import { authClient } from "@/lib/auth/client";
import type { StudyMedium } from "@/lib/language-types";
import { GradeDialog } from "./grade-dialog";
import { MediumDialog } from "./medium-dialog";
import { NameDialog } from "./name-dialog";
import { ProfileView } from "./profile-view";
import { PROFILE_STRINGS } from "./strings";
import {
  formatSubjectsSummary,
  SubjectsDialog,
} from "./subjects-dialog";

export function NenaLokaProfileScreen() {
  const { data: session } = authClient.useSession();
  const { data: me, isPending } = useStudentMe();
  const updateMe = useUpdateStudentMeMutation();
  const { signOut, pending: signingOut } = useSignOut("/login/student");
  const [isGradeOpen, setIsGradeOpen] = useState(false);
  const [isMediumOpen, setIsMediumOpen] = useState(false);
  const [isSubjectsOpen, setIsSubjectsOpen] = useState(false);
  const [isNameOpen, setIsNameOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const t = PROFILE_STRINGS;

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const gradeLabel = isPending
    ? "…"
    : me?.grade != null
      ? String(me.grade)
      : "—";
  const nameLocked = Boolean(me?.nameLocked);
  const subjectsSummary = isPending
    ? "…"
    : formatSubjectsSummary(me?.subjects ?? []);

  return (
    <NenaLokaPortalShell
      title={t.pageTitle}
      roleOverride="student"
      toastMessage={toastMsg}
    >
      <ProfileView
        strings={t}
        displayName={me?.name ?? (isPending ? "…" : t.studentName)}
        email={session?.user?.email ?? undefined}
        avatarInitials={me?.avatarInitials ?? (isPending ? "…" : "ST")}
        currentGrade={gradeLabel}
        medium={me?.medium ?? (isPending ? "…" : "en")}
        subjectsSummary={subjectsSummary}
        nameLocked={nameLocked}
        showPasswordSetting={false}
        onOpenNameDialog={
          nameLocked || isPending ? undefined : () => setIsNameOpen(true)
        }
        onOpenGradeDialog={() => setIsGradeOpen(true)}
        onOpenMediumDialog={() => setIsMediumOpen(true)}
        onOpenSubjectsDialog={() => setIsSubjectsOpen(true)}
        onLogout={() => {
          if (!signingOut) signOut();
        }}
      />

      <NameDialog
        isOpen={isNameOpen}
        onClose={() => setIsNameOpen(false)}
        currentName={me?.name ?? ""}
        saving={updateMe.isPending}
        strings={t}
        onSave={(name) => {
          void updateMe
            .mutateAsync({ name })
            .then(() => {
              setIsNameOpen(false);
              showToast("Name saved. Only an admin can change it now.");
            })
            .catch((err: unknown) =>
              showToast(err instanceof Error ? err.message : "Update failed"),
            );
        }}
      />

      <GradeDialog
        isOpen={isGradeOpen}
        onClose={() => setIsGradeOpen(false)}
        currentGrade={me?.grade != null ? String(me.grade) : ""}
        onSelectGrade={(g) => {
          void updateMe
            .mutateAsync({ grade: Number(g) as 6 | 7 | 8 | 9 | 10 | 11 })
            .then((profile) => {
              syncLocalStudentProfile({
                grade: profile.grade,
                medium: profile.medium,
                subjects: profile.subjects,
              });
              showToast(`Grade updated to Grade ${g}`);
            })
            .catch((err: unknown) =>
              showToast(err instanceof Error ? err.message : "Update failed"),
            );
        }}
        strings={t}
      />

      <MediumDialog
        isOpen={isMediumOpen}
        onClose={() => setIsMediumOpen(false)}
        currentMedium={(me?.medium ?? "en") as StudyMedium}
        onSelectMedium={(medium) => {
          void updateMe
            .mutateAsync({ medium })
            .then((profile) => {
              syncLocalStudentProfile({
                grade: profile.grade,
                medium: profile.medium,
                subjects: profile.subjects,
              });
              showToast("Study medium updated");
            })
            .catch((err: unknown) =>
              showToast(err instanceof Error ? err.message : "Update failed"),
            );
        }}
        strings={t}
      />

      <SubjectsDialog
        isOpen={isSubjectsOpen}
        onClose={() => setIsSubjectsOpen(false)}
        grade={me?.grade ?? 10}
        currentSubjects={me?.subjects ?? []}
        saving={updateMe.isPending}
        strings={t}
        onSave={(subjects) => {
          void updateMe
            .mutateAsync({ subjects })
            .then((profile) => {
              syncLocalStudentProfile({
                grade: profile.grade,
                medium: profile.medium,
                subjects: profile.subjects,
              });
              setIsSubjectsOpen(false);
              showToast("Subjects updated");
            })
            .catch((err: unknown) =>
              showToast(err instanceof Error ? err.message : "Update failed"),
            );
        }}
      />
    </NenaLokaPortalShell>
  );
}
