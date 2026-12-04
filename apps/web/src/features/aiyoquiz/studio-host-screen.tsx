import { useEffect, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import type { AiyoLiveSession } from "@repo/contracts";
import { getAiyoSession, startAiyoSession } from "./api";
import { AiyoPresenterStage } from "./presenter-stage";
import { StudioRouteError, StudioRouteLoading } from "./studio-route-status";
import { AiyoStudioShell } from "./studio-shell";
import { useAiyoCopy } from "./use-aiyo-copy";

export function AiyoQuizHostScreen({ sessionId }: { sessionId: string }) {
  const { copy, studio } = useAiyoCopy();
  const navigate = useNavigate();
  const [session, setSession] = useState<AiyoLiveSession | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    void getAiyoSession(sessionId)
      .then((row) => {
        if (!cancelled) setSession(row);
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
  }, [sessionId, copy.error]);

  const reset = async (quizId: string) => {
    try {
      const row = await startAiyoSession(quizId);
      await navigate({
        to: "/aiyoquiz/host/$sessionId",
        params: { sessionId: row.id },
        replace: true,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : copy.error);
    }
  };

  return (
    <AiyoStudioShell copy={copy}>
      {loading ? (
        <StudioRouteLoading />
      ) : error || !session ? (
        <StudioRouteError message={error || copy.error} />
      ) : (
        <AiyoPresenterStage
          key={session.id}
          copy={copy}
          joinCode={session.joinCode}
          sessionId={session.id}
          quizTitle={session.quizTitle}
          onExit={() => void navigate({ to: "/aiyoquiz/studio" })}
          onReport={(id) =>
            void navigate({
              to: "/aiyoquiz/studio/$quizId/reports",
              params: { quizId: session.quizId },
              search: { session: id },
            })
          }
          reportLabel={studio.report}
          onReset={() => void reset(session.quizId)}
        />
      )}
    </AiyoStudioShell>
  );
}
