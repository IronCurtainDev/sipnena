import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import type { CreateAiyoQuizRequest } from "@repo/contracts";
import { AlertCircle } from "lucide-react";
import { createAiyoQuiz } from "./api";
import { AiyoJsonImportPanel } from "./json-import-panel";
import { AiyoStudioShell } from "./studio-shell";
import { setStudioNotice } from "./studio-notice";
import { useAiyoCopy } from "./use-aiyo-copy";

export function AiyoQuizImportScreen() {
  const { copy, studio } = useAiyoCopy();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const runImport = async (items: CreateAiyoQuizRequest[]) => {
    setBusy(true);
    setError("");
    try {
      for (const item of items) await createAiyoQuiz(item);
      setStudioNotice(studio.savedNotice);
      await navigate({ to: "/aiyoquiz/studio" });
    } catch (err) {
      setError(err instanceof Error ? err.message : copy.error);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AiyoStudioShell copy={copy}>
      {error ? (
        <div
          role="alert"
          className="mb-4 flex items-center gap-2 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800 shadow-xs"
        >
          <AlertCircle className="size-4 shrink-0" aria-hidden />
          {error}
        </div>
      ) : null}
      <AiyoJsonImportPanel
        copy={copy}
        studio={studio}
        busy={busy}
        onImport={(items) => void runImport(items)}
        onCancel={() => void navigate({ to: "/aiyoquiz/studio" })}
      />
    </AiyoStudioShell>
  );
}
