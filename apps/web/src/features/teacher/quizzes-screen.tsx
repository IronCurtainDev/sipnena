import { NenaLokaPortalShell } from "@/features/portal-shell/portal-shell";
import { useToastMessage } from "@/features/portal-shell/use-toast";
import { QuizWorkspace } from "./quiz-workspace";

export function TeacherQuizzesScreen() {
  const { toast, showToast } = useToastMessage();

  return (
    <NenaLokaPortalShell
      title="Quizzes"
      roleOverride="teacher"
      toastMessage={toast}
    >
      <div className="space-y-5" data-testid="teacher-quizzes">
        <QuizWorkspace showToast={showToast} />
      </div>
    </NenaLokaPortalShell>
  );
}
