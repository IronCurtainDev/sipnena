import { useState } from "react";
import type {
  AiyoQuiz,
  AiyoQuizDetail,
  CreateAiyoQuizRequest,
} from "@repo/contracts";
import {
  createAiyoQuiz,
  deleteAiyoQuiz,
  getAiyoQuiz,
  startAiyoSession,
  updateAiyoQuiz,
} from "./api";
import { AiyoPresenterStage } from "./presenter-stage";
import { AiyoJsonImportPanel } from "./json-import-panel";
import { AiyoQuizEditor, type QuizDraft } from "./quiz-editor";
import { AiyoQuizLibrary } from "./quiz-library";
import type { AiyoCopy } from "./strings";

type Mode =
  | { kind: "list" }
  | { kind: "create" }
  | { kind: "import" }
  | { kind: "edit"; id: string }
  | {
      kind: "host";
      joinCode: string;
      sessionId: string;
      quizTitle: string;
    };

type TeacherWorkspaceProps = {
  copy: AiyoCopy;
  quizzes: AiyoQuiz[];
  onRefresh: () => Promise<void>;
  onError: (message: string) => void;
};

export function AiyoTeacherWorkspace({
  copy,
  quizzes,
  onRefresh,
  onError,
}: TeacherWorkspaceProps) {
  const [mode, setMode] = useState<Mode>({ kind: "list" });
  const [editing, setEditing] = useState<AiyoQuizDetail | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [editorError, setEditorError] = useState("");

  const saveQuiz = async (input: QuizDraft, present: boolean) => {
    if (mode.kind !== "create" && mode.kind !== "edit") return;
    setBusyId("save");
    setEditorError("");
    try {
      const saved =
        mode.kind === "edit"
          ? await updateAiyoQuiz(mode.id, input)
          : await createAiyoQuiz(input);
      await onRefresh();
      if (!present) {
        setMode({ kind: "list" });
        return;
      }
      const sessionRow = await startAiyoSession(saved.id);
      setEditing(saved);
      setMode({
        kind: "host",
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

  return (
    <>
      {mode.kind === "list" ? (
        <AiyoQuizLibrary
          copy={copy}
          quizzes={quizzes}
          busyId={busyId}
          onCreate={() => {
            setEditing(null);
            setMode({ kind: "create" });
          }}
          onImportJson={() => setMode({ kind: "import" })}
          onEdit={(id) => {
            void (async () => {
              setBusyId(id);
              try {
                setEditing(await getAiyoQuiz(id));
                setMode({ kind: "edit", id });
              } catch (err) {
                onError(err instanceof Error ? err.message : copy.error);
              } finally {
                setBusyId(null);
              }
            })();
          }}
          onHost={(id) => {
            void (async () => {
              setBusyId(id);
              try {
                const sessionRow = await startAiyoSession(id);
                setMode({
                  kind: "host",
                  joinCode: sessionRow.joinCode,
                  sessionId: sessionRow.id,
                  quizTitle: sessionRow.quizTitle,
                });
              } catch (err) {
                onError(err instanceof Error ? err.message : copy.error);
              } finally {
                setBusyId(null);
              }
            })();
          }}
          onDelete={(id) => {
            void (async () => {
              setBusyId(id);
              try {
                await deleteAiyoQuiz(id);
                await onRefresh();
              } catch (err) {
                onError(err instanceof Error ? err.message : copy.error);
              } finally {
                setBusyId(null);
              }
            })();
          }}
        />
      ) : null}

      {mode.kind === "import" ? (
        <AiyoJsonImportPanel
          copy={copy}
          busy={busyId === "import"}
          onCancel={() => setMode({ kind: "list" })}
          onImport={(items: CreateAiyoQuizRequest[]) => {
            void (async () => {
              setBusyId("import");
              try {
                for (const item of items) await createAiyoQuiz(item);
                await onRefresh();
                setMode({ kind: "list" });
              } catch (err) {
                onError(err instanceof Error ? err.message : copy.error);
              } finally {
                setBusyId(null);
              }
            })();
          }}
        />
      ) : null}

      {mode.kind === "create" || mode.kind === "edit" ? (
        <AiyoQuizEditor
          copy={copy}
          initial={mode.kind === "edit" ? editing : null}
          busy={busyId === "save"}
          error={editorError}
          onCancel={() => {
            setEditorError("");
            setMode({ kind: "list" });
          }}
          onSave={(input) => {
            void saveQuiz(input, false);
          }}
          onPresent={(input) => {
            void saveQuiz(input, true);
          }}
        />
      ) : null}

      {mode.kind === "host" ? (
        <AiyoPresenterStage
          copy={copy}
          joinCode={mode.joinCode}
          sessionId={mode.sessionId}
          quizTitle={mode.quizTitle}
          onExit={() => setMode({ kind: "list" })}
        />
      ) : null}
    </>
  );
}
