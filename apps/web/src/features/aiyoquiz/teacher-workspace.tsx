import { useEffect, useState } from "react";
import type { AiyoQuizDetail, CreateAiyoQuizRequest } from "@repo/contracts";
import {
  createAiyoQuiz,
  deleteAiyoQuiz,
  endAiyoSession,
  getAiyoQuiz,
  startAiyoSession,
  updateAiyoQuiz,
} from "./api";
import { AiyoJsonImportPanel } from "./json-import-panel";
import { AiyoPresenterStage } from "./presenter-stage";
import { AiyoQuizEditor, type QuizDraft } from "./quiz-editor";
import { AiyoQuizLibrary } from "./quiz-library";
import { syncQuizUrl, toDuplicateQuizRequest } from "./workspace-helpers";
import type {
  TeacherWorkspaceProps,
  WorkspaceMode,
} from "./workspace-types";

export function AiyoTeacherWorkspace({
  copy,
  studio,
  quizzes,
  audience,
  gradeFilter,
  subjectFilter,
  onAudience,
  onGradeFilter,
  onSubjectFilter,
  refreshing,
  hasMore,
  loadingMore,
  onLoadMore,
  onRefresh,
  onQuizzesChange,
  onError,
  onNotice,
}: TeacherWorkspaceProps) {
  const [mode, setMode] = useState<WorkspaceMode>({ kind: "list" });
  const [editing, setEditing] = useState<AiyoQuizDetail | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [statusBusyId, setStatusBusyId] = useState<string | null>(null);
  const [editorError, setEditorError] = useState("");

  useEffect(() => {
    const initialQuizId = new URLSearchParams(window.location.search).get(
      "quiz",
    );
    if (!initialQuizId) return;
    let cancelled = false;
    void getAiyoQuiz(initialQuizId)
      .then((detail) => {
        if (cancelled) return;
        setEditing(detail);
        setMode({ kind: "edit", id: initialQuizId });
      })
      .catch(() => {
        if (!cancelled) syncQuizUrl();
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const runBusy = async (
    id: string,
    work: () => Promise<void>,
    setLoader: (next: string | null) => void = setBusyId,
  ) => {
    setLoader(id);
    onError("");
    try {
      await work();
      return true;
    } catch (err) {
      onError(err instanceof Error ? err.message : copy.error);
      return false;
    } finally {
      setLoader(null);
    }
  };

  const saveQuiz = async (input: QuizDraft, present: boolean) => {
    if (mode.kind !== "create" && mode.kind !== "edit") return;
    setBusyId("save");
    setEditorError("");
    onError("");
    try {
      const saved =
        mode.kind === "edit"
          ? await updateAiyoQuiz(mode.id, input)
          : await createAiyoQuiz(input);
      await onRefresh();
      if (!present) {
        syncQuizUrl();
        setMode({ kind: "list" });
        onNotice(studio.savedNotice);
        return;
      }
      syncQuizUrl();
      const sessionRow = await startAiyoSession(saved.id);
      setEditing(saved);
      setMode({
        kind: "host",
        quizId: saved.id,
        joinCode: sessionRow.joinCode,
        sessionId: sessionRow.id,
        quizTitle: sessionRow.quizTitle,
      });
    } catch (err) {
      setEditorError(err instanceof Error ? err.message : copy.error);
    } finally {
      setBusyId(null);
    }
  };

  const launchHost = (quizId: string) =>
    runBusy(quizId, async () => {
      syncQuizUrl();
      const sessionRow = await startAiyoSession(quizId);
      setMode({
        kind: "host",
        quizId,
        joinCode: sessionRow.joinCode,
        sessionId: sessionRow.id,
        quizTitle: sessionRow.quizTitle,
      });
    });

  return (
    <>
      {mode.kind === "list" ? (
        <AiyoQuizLibrary
          copy={copy}
          studio={studio}
          quizzes={quizzes}
          audience={audience}
          gradeFilter={gradeFilter}
          subjectFilter={subjectFilter}
          onAudience={onAudience}
          onGradeFilter={onGradeFilter}
          onSubjectFilter={onSubjectFilter}
          busyId={busyId}
          statusBusyId={statusBusyId}
          refreshing={refreshing}
          hasMore={hasMore}
          loadingMore={loadingMore}
          onRefresh={() => void onRefresh()}
          onLoadMore={onLoadMore}
          onCreate={() => {
            setEditing(null);
            setEditorError("");
            setMode({ kind: "create" });
          }}
          onImportJson={() => {
            onError("");
            setMode({ kind: "import" });
          }}
          onStatusChange={(id, status) => {
            onNotice("");
            void runBusy(
              id,
              async () => {
                const updated = await updateAiyoQuiz(id, { status });
                onQuizzesChange((prev) =>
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
                onNotice(
                  status === "ready"
                    ? studio.statusUpdatedReady
                    : studio.statusUpdatedDraft,
                );
              },
              setStatusBusyId,
            );
          }}
          onEdit={(id) =>
            void runBusy(id, async () => {
              setEditing(await getAiyoQuiz(id));
              setEditorError("");
              syncQuizUrl(id);
              setMode({ kind: "edit", id });
            })
          }
          onHost={(id) => void launchHost(id)}
          onEndSession={(quizId, sessionId) => {
            onNotice("");
            void runBusy(quizId, async () => {
              await endAiyoSession(sessionId);
              await onRefresh();
              onNotice(studio.sessionEndedNotice);
            });
          }}
          onDuplicate={(id) => {
            onNotice("");
            void runBusy(id, async () => {
              const detail = await getAiyoQuiz(id);
              await createAiyoQuiz(toDuplicateQuizRequest(detail));
              await onRefresh();
              onNotice(studio.duplicated);
            });
          }}
          onDelete={(id) => {
            onNotice("");
            return runBusy(id, async () => {
              await deleteAiyoQuiz(id);
              await onRefresh();
              onNotice(studio.deletedNotice);
            });
          }}
        />
      ) : null}

      {mode.kind === "import" ? (
        <AiyoJsonImportPanel
          copy={copy}
          studio={studio}
          busy={busyId === "import"}
          onCancel={() => setMode({ kind: "list" })}
          onImport={(items: CreateAiyoQuizRequest[]) =>
            void runBusy("import", async () => {
              for (const item of items) await createAiyoQuiz(item);
              await onRefresh();
              setMode({ kind: "list" });
              onNotice(studio.savedNotice);
            })
          }
        />
      ) : null}

      {mode.kind === "create" || mode.kind === "edit" ? (
        <AiyoQuizEditor
          copy={copy}
          studio={studio}
          initial={mode.kind === "edit" ? editing : null}
          busy={busyId === "save"}
          error={editorError}
          onCancel={() => {
            setEditorError("");
            syncQuizUrl();
            setMode({ kind: "list" });
          }}
          onSave={(input) => void saveQuiz(input, false)}
          onPresent={(input) => void saveQuiz(input, true)}
        />
      ) : null}

      {mode.kind === "host" ? (
        <AiyoPresenterStage
          key={mode.sessionId}
          copy={copy}
          joinCode={mode.joinCode}
          sessionId={mode.sessionId}
          quizTitle={mode.quizTitle}
          onExit={() => {
            syncQuizUrl();
            setMode({ kind: "list" });
            void onRefresh();
          }}
          onReset={() => void launchHost(mode.quizId)}
        />
      ) : null}
    </>
  );
}
