import { SipNenaPortalShell } from "@/features/portal-shell/portal-shell";
import { useToastMessage } from "@/features/portal-shell/use-toast";
import { QuizWorkspace } from "./quiz-workspace";

export function TeacherQuizzesScreen() {
  const lang = "en" as const;
  const setLang = () => {};
  const { toast, showToast } = useToastMessage();

  return (
    <SipNenaPortalShell
      lang={lang}
      onLanguageChange={setLang}
      title="Quizzes"
      roleOverride="teacher"
      toastMessage={toast}
    >
      <div className="space-y-5" data-testid="teacher-quizzes">
        <QuizWorkspace lang={lang} showToast={showToast} />
      </div>
    </SipNenaPortalShell>
  );
}
