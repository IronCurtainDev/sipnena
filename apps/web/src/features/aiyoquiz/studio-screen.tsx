import { useCallback, useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import type { AiyoQuiz } from "@repo/contracts";
import { authClient } from "@/lib/auth/client";
import { listAiyoQuizzes } from "./api";
import { AiyoStudioShell } from "./studio-shell";
import { AIYO_COPY } from "./strings";
import { AiyoTeacherWorkspace } from "./teacher-workspace";

const copy = AIYO_COPY.en;

export function AiyoQuizStudioScreen() {
  const { data: session, isPending } = authClient.useSession();
  const [quizzes, setQuizzes] = useState<AiyoQuiz[]>([]);
  const [error, setError] = useState("");
  const [loaded, setLoaded] = useState(false);

  const refresh = useCallback(async () => {
    setError("");
    try {
      setQuizzes((await listAiyoQuizzes({})).data);
    } catch (err) {
      setError(err instanceof Error ? err.message : copy.error);
    } finally {
      setLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (!session) return;
    let cancelled = false;
    void listAiyoQuizzes({})
      .then((result) => {
        if (cancelled) return;
        setQuizzes(result.data);
        setError("");
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : copy.error);
        }
      })
      .finally(() => {
        if (!cancelled) setLoaded(true);
      });
    return () => {
      cancelled = true;
    };
  }, [session]);

  if (isPending || (session && !loaded)) {
    return (
      <AiyoStudioShell copy={copy}>
        <p className="text-[var(--as-muted)]">{copy.loading}</p>
      </AiyoStudioShell>
    );
  }

  if (!session) {
    return (
      <AiyoStudioShell copy={copy}>
        <div className="rounded-2xl border border-[var(--as-line)] bg-white p-6">
          <p>{copy.needAuth}</p>
          <Link
            to="/login"
            search={{ redirect: "/aiyoquiz/studio" }}
            className="mt-4 inline-flex min-h-12 items-center rounded-xl bg-[var(--as-pink)] px-4 text-sm font-bold text-white"
          >
            {copy.signIn}
          </Link>
        </div>
      </AiyoStudioShell>
    );
  }

  return (
    <AiyoStudioShell copy={copy}>
      {error ? <p className="mb-4 text-sm text-red-700">{error}</p> : null}
      <AiyoTeacherWorkspace
        copy={copy}
        quizzes={quizzes}
        onRefresh={refresh}
        onError={setError}
      />
    </AiyoStudioShell>
  );
}
