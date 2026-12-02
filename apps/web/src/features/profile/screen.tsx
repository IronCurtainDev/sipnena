import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { SipNenaPortalShell } from "@/features/portal-shell/portal-shell";
import { useSipNenaLanguage } from "@/features/portal-shell/use-sipnena-lang";
import { GradeDialog } from "./grade-dialog";
import { PasswordDialog } from "./password-dialog";
import { ProfileView } from "./profile-view";
import { PROFILE_STRINGS } from "./strings";

function getSavedStorageItem(key: string, fallback: string): string {
  if (typeof window === "undefined") return fallback;
  try {
    return window.localStorage.getItem(key) || fallback;
  } catch {
    return fallback;
  }
}

export function SipNenaProfileScreen() {
  const navigate = useNavigate();
  const [lang, handleLanguageChange] = useSipNenaLanguage();
  const [avatarId] = useState<string>(() =>
    getSavedStorageItem("sipnena_avatar_id", "student"),
  );
  const [currentGrade, setCurrentGrade] = useState<string>(() =>
    getSavedStorageItem("sipnena_student_grade", "8"),
  );

  const [isGradeOpen, setIsGradeOpen] = useState(false);
  const [isPasswordOpen, setIsPasswordOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const t = PROFILE_STRINGS[lang];

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const handleLogout = () => {
    showToast("Signed out. Returning to home...");
    setTimeout(() => {
      void navigate({ to: "/home" });
    }, 1000);
  };

  return (
    <SipNenaPortalShell
      lang={lang}
      onLanguageChange={handleLanguageChange}
      title={t.pageTitle}
      roleOverride="student"
      toastMessage={toastMsg}
    >
      <ProfileView
        lang={lang}
        onLanguageChange={handleLanguageChange}
        strings={t}
        avatarId={avatarId}
        currentGrade={currentGrade}
        onOpenGradeDialog={() => setIsGradeOpen(true)}
        onOpenPasswordDialog={() => setIsPasswordOpen(true)}
        onLogout={handleLogout}
      />

      <GradeDialog
        isOpen={isGradeOpen}
        onClose={() => setIsGradeOpen(false)}
        currentGrade={currentGrade}
        onSelectGrade={(g) => {
          setCurrentGrade(g);
          try {
            window.localStorage.setItem("sipnena_student_grade", g);
          } catch {
            // ignore storage errors
          }
          showToast(`Grade updated to Grade ${g}`);
        }}
        strings={t}
      />

      <PasswordDialog
        isOpen={isPasswordOpen}
        onClose={() => setIsPasswordOpen(false)}
        strings={t}
        onSuccessToast={showToast}
      />
    </SipNenaPortalShell>
  );
}
