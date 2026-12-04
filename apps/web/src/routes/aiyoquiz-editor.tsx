import { AiyoQuizEditorScreen } from "@/features/aiyoquiz/studio-editor-screen";

/** `/aiyoquiz/studio/<quizId>/edit` → quizId. */
function quizIdFromPath() {
  const parts = window.location.pathname.split("/").filter(Boolean);
  return parts.at(-2) ?? "";
}

export function AiyoQuizStudioNewPage() {
  return <AiyoQuizEditorScreen />;
}

export function AiyoQuizStudioEditPage() {
  return <AiyoQuizEditorScreen quizId={quizIdFromPath()} />;
}
