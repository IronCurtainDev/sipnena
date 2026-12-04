import { useEffect, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import type { AiyoQuizDetail } from "@repo/contracts";
import {
  createAiyoQuiz,
  getAiyoQuiz,
  startAiyoSession,
  updateAiyoQuiz,
} from "./api";
import { AiyoQuizEditor, type QuizDraft } from "./quiz-editor";
import { StudioRouteError, StudioRouteLoading } from "./studio-route-status";
import { AiyoStudioShell } from "./studio-shell";
import { setStudioNotice } from "./studio-notice";
import { useAiyoCopy } from "./use-aiyo-copy";

export function AiyoQuizEditorScreen({ quizId }: { quizId?: string }) {
  const { copy, studio } = useAiyoCopy();
  const navigate = useNavigate();
  const [initial, setInitial] = useState<AiyoQuizDetail | null>(null);
  const [loading, setLoading] = useState(Boolean(quizId));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!quizId) return;
    let cancelled = false;
    void getAiyoQuiz(quizId)
      .then((detail) => {
        if (!cancelled) setInitial(detail);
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

  const save = async (input: QuizDraft, present: boolean) => {
    setBusy(true);
    setError("");
    try {
      const saved = quizId
        ? await updateAiyoQuiz(quizId, input)
        : await createAiyoQuiz(input);
      if (!present) {
        setStudioNotice(studio.savedNotice);
        await navigate({ to: "/aiyoquiz/studio" });
        return;
      }
      const row = await startAiyoSession(saved.id);
      await navigate({
        to: "/aiyoquiz/host/$sessionId",
        params: { sessionId: row.id },
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : copy.error);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AiyoStudioShell copy={copy}>
      {loading ? (
        <StudioRouteLoading />
      ) : error && !initial ? (
        <StudioRouteError message={error} />
      ) : (
        <AiyoQuizEditor
          copy={copy}
          studio={studio}
          initial={initial}
          busy={busy}
          error={error}
          onCancel={() => void navigate({ to: "/aiyoquiz/studio" })}
          onSave={(input) => void save(input, false)}
          onPresent={(input) => void save(input, true)}
        />
      )}
    </AiyoStudioShell>
  );
}
