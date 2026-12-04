import { useCallback, useEffect, useMemo, useState } from "react";
import type { AiyoGrade, AiyoQuiz } from "@repo/contracts";
import { listAiyoQuizzes } from "./api";
import type { AudienceFilter } from "./catalogue";
import type { AiyoSubject } from "./types";

/** Owns the studio library list, its filters, and pagination. */
export function useAiyoQuizList(
  sessionUserId: string | undefined,
  errorMessage: string,
) {
  const [quizzes, setQuizzes] = useState<AiyoQuiz[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");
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
      setError(err instanceof Error ? err.message : errorMessage);
    } finally {
      setRefreshing(false);
      setLoaded(true);
    }
  }, [errorMessage, listQuery]);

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
      setError(err instanceof Error ? err.message : errorMessage);
    } finally {
      setLoadingMore(false);
    }
  }, [nextCursor, loadingMore, errorMessage, listQuery]);

  useEffect(() => {
    if (!sessionUserId) return;
    let cancelled = false;
    void listAiyoQuizzes(listQuery)
      .then((result) => {
        if (cancelled) return;
        setQuizzes(result.data);
        setNextCursor(result.meta.nextCursor ?? null);
        setError("");
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : errorMessage);
        }
      })
      .finally(() => {
        if (!cancelled) setLoaded(true);
      });
    return () => {
      cancelled = true;
    };
  }, [sessionUserId, errorMessage, listQuery]);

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

  return {
    quizzes,
    setQuizzes,
    nextCursor,
    refreshing,
    loadingMore,
    error,
    setError,
    loaded,
    audience,
    gradeFilter,
    subjectFilter,
    setSubjectFilter,
    refresh,
    loadMore,
    handleAudience,
    handleGradeFilter,
  };
}
