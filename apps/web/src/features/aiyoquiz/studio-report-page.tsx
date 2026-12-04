import { useEffect, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { getAiyoQuiz } from "./api";
import { AiyoQuizReportScreen } from "./report-screen";
import { StudioRouteError, StudioRouteLoading } from "./studio-route-status";
import { AiyoStudioShell } from "./studio-shell";
import { useAiyoCopy } from "./use-aiyo-copy";

export function AiyoQuizReportPage({
  quizId,
  initialSessionId,
}: {
  quizId: string;
  initialSessionId?: string;
}) {
  const { copy, studio } = useAiyoCopy();
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    void getAiyoQuiz(quizId)
      .then((quiz) => {
        if (!cancelled) setTitle(quiz.title);
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : copy.error);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [quizId, copy.error]);

  return (
    <AiyoStudioShell copy={copy}>
      {loading ? (
        <StudioRouteLoading />
      ) : error ? (
        <StudioRouteError message={error} />
      ) : (
        <AiyoQuizReportScreen
          quizId={quizId}
          quizTitle={title || studio.reportTitle}
          initialSessionId={initialSessionId}
          studio={studio}
          onBack={() => void navigate({ to: "/aiyoquiz/studio" })}
        />
      )}
    </AiyoStudioShell>
  );
}
