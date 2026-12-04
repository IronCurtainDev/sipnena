import { AiyoQuizReportPage } from "@/features/aiyoquiz/studio-report-page";

/** `/aiyoquiz/studio/<quizId>/reports?session=<sessionId>`. */
function reportParamsFromLocation() {
  const parts = window.location.pathname.split("/").filter(Boolean);
  return {
    quizId: parts.at(-2) ?? "",
    session:
      new URLSearchParams(window.location.search).get("session") ?? undefined,
  };
}

export function AiyoQuizStudioReportPage() {
  const { quizId, session } = reportParamsFromLocation();
  return <AiyoQuizReportPage quizId={quizId} initialSessionId={session} />;
}
