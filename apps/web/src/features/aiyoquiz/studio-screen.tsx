import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import type { AiyoGrade, AiyoQuiz } from "@repo/contracts";
import { AlertCircle, CheckCircle2, X } from "lucide-react";
import { authClient } from "@/lib/auth/client";
import { listAiyoQuizzes } from "./api";
import type { AudienceFilter } from "./catalogue";
import { AiyoStudioShell } from "./studio-shell";
import { AiyoTeacherWorkspace } from "./teacher-workspace";
import type { AiyoSubject } from "./types";
import { useAiyoCopy } from "./use-aiyo-copy";

export function AiyoQuizStudioScreen() {
  const { copy, studio } = useAiyoCopy();
  const { data: session, isPending } = authClient.useSession();
  const [quizzes, setQuizzes] = useState<AiyoQuiz[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [audience, setAudience] = useState<AudienceFilter>("all");
  const [gradeFilter, setGradeFilter] = useState<"all" | AiyoGrade>("all");
  const [subjectFilter, setSubjectFilter] = useState<"all" | AiyoSubject>(
    "all",
  );

  const listQuery = useMemo(() => {
    const query: {
      grade?: string;
      learnerGroup?: "school" | "adult";
      subject?: AiyoSubject;
    } = {};
    if (audience !== "all") query.learnerGroup = audience;
    if (audience === "school" && gradeFilter !== "all") {
      query.grade = String(gradeFilter);
    }
    if (audience !== "all" && subjectFilter !== "all") {
      query.subject = subjectFilter;
    }
    return query;
  }, [audience, gradeFilter, subjectFilter]);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    setError("");
    try {
      const result = await listAiyoQuizzes(listQuery);
      setQuizzes(result.data);
      setNextCursor(result.meta.nextCursor ?? null);
    } catch (err) {
      setError(err instanceof Error ? err.message : copy.error);
    } finally {
      setRefreshing(false);
      setLoaded(true);
    }
  }, [copy.error, listQuery]);

  const loadMore = useCallback(async () => {
    if (!nextCursor || loadingMore) return;
    setLoadingMore(true);
    setError("");
    try {
      const result = await listAiyoQuizzes({
        ...listQuery,
        cursor: nextCursor,
      });
      setQuizzes((prev) => {
        const seen = new Set(prev.map((q) => q.id));
        return [...prev, ...result.data.filter((q) => !seen.has(q.id))];
      });
      setNextCursor(result.meta.nextCursor ?? null);
    } catch (err) {
      setError(err instanceof Error ? err.message : copy.error);
    } finally {
      setLoadingMore(false);
    }
  }, [nextCursor, loadingMore, copy.error, listQuery]);

  const sessionUserId = session?.user.id;

  useEffect(() => {
    if (!sessionUserId) return;
    let cancelled = false;
    // Keep workspace mounted after first load so host/edit mode survives
    // tab focus and session object refreshes.
    void listAiyoQuizzes(listQuery)
      .then((result) => {
        if (cancelled) return;
        setQuizzes(result.data);
        setNextCursor(result.meta.nextCursor ?? null);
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
  }, [sessionUserId, copy.error, listQuery]);

  useEffect(() => {
    if (!sessionUserId) return;
    const onVisible = () => {
      if (document.visibilityState === "visible") void refresh();
    };
    const onFocus = () => void refresh();
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [sessionUserId, refresh]);

  const handleAudience = (value: AudienceFilter) => {
    setAudience(value);
    setGradeFilter("all");
    setSubjectFilter("all");
  };

  const handleGradeFilter = (value: "all" | AiyoGrade) => {
    setGradeFilter(value);
    setSubjectFilter("all");
  };

  if (isPending || (session && !loaded)) {
    return (
      <AiyoStudioShell copy={copy}>
        <div className="space-y-6" aria-busy="true">
          <div className="h-12 w-64 animate-pulse rounded-xl bg-white" />
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
            {[1, 2, 3, 4].map((item) => (
              <div
                key={item}
                className="h-56 animate-pulse rounded-2xl border border-[var(--as-line)] bg-white"
              />
            ))}
          </div>
        </div>
      </AiyoStudioShell>
    );
  }

  if (!session) {
    return (
      <AiyoStudioShell copy={copy}>
        <div className="max-w-lg rounded-2xl border border-[var(--as-line)] bg-white p-6">
          <p className="text-base font-medium">{copy.needAuth}</p>
          <Link
            to="/login"
            search={{ redirect: "/aiyoquiz/studio" }}
            className="mt-4 inline-flex min-h-12 items-center rounded-xl bg-[var(--as-pink)] px-5 text-sm font-bold text-white transition-transform active:scale-[0.98]"
          >
            {copy.signIn}
          </Link>
        </div>
      </AiyoStudioShell>
    );
  }

  return (
    <AiyoStudioShell copy={copy}>
      {error ? (
        <div
          role="alert"
          className="mb-4 flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800"
        >
          <span className="flex items-center gap-2">
            <AlertCircle className="size-4 shrink-0" aria-hidden />
            {error}
          </span>
          <button
            type="button"
            className="rounded-lg p-1 text-red-700 hover:bg-red-100"
            aria-label="Dismiss error"
            onClick={() => setError("")}
          >
            <X className="size-4" aria-hidden />
          </button>
        </div>
      ) : null}
      {notice ? (
        <div
          role="status"
          className="mb-4 flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-900"
        >
          <span className="flex items-center gap-2">
            <CheckCircle2
              className="size-4 shrink-0 text-emerald-600"
              aria-hidden
            />
            {notice}
          </span>
          <button
            type="button"
            className="rounded-lg p-1 text-emerald-700 hover:bg-emerald-100"
            aria-label="Dismiss message"
            onClick={() => setNotice("")}
          >
            <X className="size-4" aria-hidden />
          </button>
        </div>
      ) : null}
      <AiyoTeacherWorkspace
        copy={copy}
        studio={studio}
        quizzes={quizzes}
        audience={audience}
        gradeFilter={gradeFilter}
        subjectFilter={subjectFilter}
        onAudience={handleAudience}
        onGradeFilter={handleGradeFilter}
        onSubjectFilter={setSubjectFilter}
        refreshing={refreshing}
        hasMore={Boolean(nextCursor)}
        loadingMore={loadingMore}
        onLoadMore={() => void loadMore()}
        onRefresh={refresh}
        onQuizzesChange={setQuizzes}
        onError={setError}
        onNotice={setNotice}
      />
    </AiyoStudioShell>
  );
}
