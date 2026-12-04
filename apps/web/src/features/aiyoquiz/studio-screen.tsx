import { useEffect, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { AlertCircle, CheckCircle2, LockKeyhole, X } from "lucide-react";
import { authClient } from "@/lib/auth/client";
import {
  createAiyoQuiz,
  deleteAiyoQuiz,
  endAiyoSession,
  getAiyoQuiz,
  startAiyoSession,
  updateAiyoQuiz,
} from "./api";
import { AiyoQuizLibrary } from "./quiz-library";
import { AiyoStudioShell } from "./studio-shell";
import { consumeStudioNotice } from "./studio-notice";
import { useAiyoCopy } from "./use-aiyo-copy";
import { useAiyoQuizList } from "./use-aiyo-quiz-list";
import { toDuplicateQuizRequest } from "./workspace-helpers";

export function AiyoQuizStudioScreen() {
  const { copy, studio } = useAiyoCopy();
  const navigate = useNavigate();
  const { data: session, isPending } = authClient.useSession();
  const sessionUserId = session?.user.id;
  const list = useAiyoQuizList(sessionUserId, copy.error);
  const [notice, setNotice] = useState(consumeStudioNotice);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [statusBusyId, setStatusBusyId] = useState<string | null>(null);

  // Older `?quiz=<id>` links now point at the dedicated edit route.
  useEffect(() => {
    const quizId = new URLSearchParams(window.location.search).get("quiz");
    if (quizId) {
      void navigate({
        to: "/aiyoquiz/studio/$quizId/edit",
        params: { quizId },
        replace: true,
      });
    }
  }, [navigate]);

  const runBusy = async (
    id: string,
    work: () => Promise<void>,
    setLoader: (next: string | null) => void = setBusyId,
  ) => {
    setLoader(id);
    list.setError("");
    try {
      await work();
      return true;
    } catch (err) {
      list.setError(err instanceof Error ? err.message : copy.error);
      return false;
    } finally {
      setLoader(null);
    }
  };

  if (isPending || (session && !list.loaded)) {
    return (
      <AiyoStudioShell copy={copy}>
        <div className="space-y-5" aria-busy="true">
          <div className="h-64 animate-pulse rounded-3xl bg-[var(--as-ink)]/90 sm:h-56" />
          <div className="h-28 animate-pulse rounded-2xl border border-[var(--as-line)] bg-white" />
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
            {[1, 2, 3, 4].map((item) => (
              <div
                key={item}
                className="h-72 animate-pulse rounded-2xl border border-[var(--as-line)] bg-white"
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
        <div className="flex min-h-[60vh] items-center justify-center py-8">
          <div className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-[var(--as-line)] bg-white p-8 text-center shadow-[0_24px_50px_-32px_rgba(26,26,26,0.45)] sm:p-10">
            <div
              aria-hidden
              className="pointer-events-none absolute -top-24 left-1/2 size-56 -translate-x-1/2 rounded-full bg-[var(--as-pink-soft)]/50 blur-3xl"
            />
            <div className="relative">
              <span className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-[var(--as-pink-soft)]/60 text-[var(--as-pink)] ring-1 ring-[var(--as-pink)]/10">
                <LockKeyhole className="size-7" aria-hidden />
              </span>
              <p className="mx-auto mt-5 max-w-sm text-base leading-relaxed font-semibold text-[var(--as-ink)]">
                {copy.needAuth}
              </p>
              <Link
                to="/login"
                search={{ redirect: "/aiyoquiz/studio" }}
                className="mt-6 inline-flex min-h-12 items-center justify-center rounded-xl bg-[var(--as-pink)] px-6 text-sm font-bold text-white shadow-[0_14px_28px_-14px_rgba(255,45,120,0.95)] transition-transform hover:bg-[#e62068] active:scale-[0.98]"
              >
                {copy.signIn}
              </Link>
            </div>
          </div>
        </div>
      </AiyoStudioShell>
    );
  }

  return (
    <AiyoStudioShell copy={copy}>
      {list.error ? (
        <div
          role="alert"
          className="mb-4 flex items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800 shadow-xs"
        >
          <span className="flex items-center gap-2">
            <AlertCircle className="size-4 shrink-0" aria-hidden />
            {list.error}
          </span>
          <button
            type="button"
            className="rounded-lg p-1 text-red-700 hover:bg-red-100"
            aria-label="Dismiss error"
            onClick={() => list.setError("")}
          >
            <X className="size-4" aria-hidden />
          </button>
        </div>
      ) : null}
      {notice ? (
        <div
          role="status"
          className="mb-4 flex items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-900 shadow-xs"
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
      <AiyoQuizLibrary
        copy={copy}
        studio={studio}
        quizzes={list.quizzes}
        audience={list.audience}
        gradeFilter={list.gradeFilter}
        subjectFilter={list.subjectFilter}
        onAudience={list.handleAudience}
        onGradeFilter={list.handleGradeFilter}
        onSubjectFilter={list.setSubjectFilter}
        busyId={busyId}
        statusBusyId={statusBusyId}
        refreshing={list.refreshing}
        hasMore={Boolean(list.nextCursor)}
        loadingMore={list.loadingMore}
        onRefresh={() => void list.refresh()}
        onLoadMore={() => void list.loadMore()}
        onCreate={() => void navigate({ to: "/aiyoquiz/studio/new" })}
        onImportJson={() => void navigate({ to: "/aiyoquiz/studio/import" })}
        onStatusChange={(id, status) => {
          setNotice("");
          void runBusy(
            id,
            async () => {
              const updated = await updateAiyoQuiz(id, { status });
              list.setQuizzes((prev) =>
                prev.map((item) =>
                  item.id === id
                    ? {
                        ...item,
                        status: updated.status,
                        updatedAt: updated.updatedAt,
                      }
                    : item,
                ),
              );
              setNotice(
                status === "ready"
                  ? studio.statusUpdatedReady
                  : studio.statusUpdatedDraft,
              );
            },
            setStatusBusyId,
          );
        }}
        onEdit={(id) =>
          void navigate({
            to: "/aiyoquiz/studio/$quizId/edit",
            params: { quizId: id },
          })
        }
        onHost={(id) =>
          void runBusy(id, async () => {
            const row = await startAiyoSession(id);
            await navigate({
              to: "/aiyoquiz/host/$sessionId",
              params: { sessionId: row.id },
            });
          })
        }
        onReport={(id) =>
          void navigate({
            to: "/aiyoquiz/studio/$quizId/reports",
            params: { quizId: id },
          })
        }
        onEndSession={(quizId, sessionId) => {
          setNotice("");
          void runBusy(quizId, async () => {
            await endAiyoSession(sessionId);
            await list.refresh();
            setNotice(studio.sessionEndedNotice);
          });
        }}
        onDuplicate={(id) => {
          setNotice("");
          void runBusy(id, async () => {
            const detail = await getAiyoQuiz(id);
            await createAiyoQuiz(toDuplicateQuizRequest(detail));
            await list.refresh();
            setNotice(studio.duplicated);
          });
        }}
        onDelete={(id) => {
          setNotice("");
          return runBusy(id, async () => {
            await deleteAiyoQuiz(id);
            await list.refresh();
            setNotice(studio.deletedNotice);
          });
        }}
      />
    </AiyoStudioShell>
  );
}
