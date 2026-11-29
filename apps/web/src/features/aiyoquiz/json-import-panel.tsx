import { useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Copy,
  FileJson,
  Upload,
} from "lucide-react";
import type { CreateAiyoQuizRequest } from "@repo/contracts";
import { AIYO_SAMPLE_QUIZ_JSON, parseAiyoQuizJson } from "./json-import";
import type { AiyoCopy } from "./strings";
import type { AiyoStudioCopy } from "./studio-strings";

type StatusOverride = "file" | "ready" | "draft";

type JsonImportPanelProps = {
  copy: AiyoCopy;
  studio: AiyoStudioCopy;
  busy?: boolean;
  onImport: (quizzes: CreateAiyoQuizRequest[]) => void;
  onCancel: () => void;
};

export function AiyoJsonImportPanel({
  copy,
  studio,
  busy,
  onImport,
  onCancel,
}: JsonImportPanelProps) {
  const [rawJson, setRawJson] = useState(AIYO_SAMPLE_QUIZ_JSON);
  const [statusOverride, setStatusOverride] = useState<StatusOverride>("file");
  const [copied, setCopied] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const parsed = useMemo(() => parseAiyoQuizJson(rawJson), [rawJson]);

  const effectiveQuizzes = useMemo(() => {
    if (!parsed.ok) return [];
    if (statusOverride === "file") return parsed.quizzes;
    return parsed.quizzes.map((quiz) => ({ ...quiz, status: statusOverride }));
  }, [parsed, statusOverride]);

  const handleFileUpload = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setRawJson(reader.result);
    };
    reader.readAsText(file);
  };

  const copySample = () => {
    void navigator.clipboard?.writeText(AIYO_SAMPLE_QUIZ_JSON);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <section
      className="w-full space-y-4 rounded-2xl border border-[var(--as-line)] bg-white p-5"
      data-testid="aiyoquiz-json-import"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-extrabold text-[var(--as-ink)]">
            <FileJson className="h-5 w-5 text-[var(--as-pink)]" aria-hidden />
            {copy.importJson}
          </h2>
          <p className="mt-1 text-sm text-[var(--as-muted)]">
            {copy.importHint}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            className="hidden"
            onChange={(e) => handleFileUpload(e.target.files?.[0])}
          />
          <button
            type="button"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-[var(--as-line)] px-3.5 text-xs font-bold hover:bg-[var(--as-track)]"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload className="h-3.5 w-3.5" aria-hidden />
            {copy.uploadJson}
          </button>
          <button
            type="button"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-[var(--as-line)] px-3.5 text-xs font-bold hover:bg-[var(--as-track)]"
            onClick={() => setRawJson(AIYO_SAMPLE_QUIZ_JSON)}
          >
            {copy.loadSample}
          </button>
          <button
            type="button"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-[var(--as-line)] px-3.5 text-xs font-bold hover:bg-[var(--as-track)]"
            onClick={copySample}
          >
            <Copy className="h-3.5 w-3.5" aria-hidden />
            {copied ? copy.copied : copy.copySample}
          </button>
        </div>
      </div>

      <textarea
        className="min-h-64 w-full rounded-xl border border-[var(--as-line)] bg-white px-3 py-3 font-mono text-sm outline-none focus:border-[var(--as-pink)]"
        value={rawJson}
        spellCheck={false}
        onChange={(e) => setRawJson(e.target.value)}
        data-testid="aiyoquiz-json-textarea"
      />

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--as-line)] bg-[var(--as-stage)] px-3.5 py-2.5">
        <span className="text-xs font-bold text-[var(--as-muted)]">
          {studio.importDefaultStatus}
        </span>
        <div
          role="group"
          aria-label={studio.importDefaultStatus}
          className="inline-flex flex-wrap gap-1 rounded-lg bg-white p-0.5 ring-1 ring-[var(--as-line)]"
        >
          {(
            [
              ["file", studio.importKeepFile],
              ["ready", studio.statusReady],
              ["draft", studio.statusDraft],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              aria-pressed={statusOverride === value}
              onClick={() => setStatusOverride(value)}
              className={`min-h-8 rounded-md px-3 text-xs font-bold transition-colors ${
                statusOverride === value
                  ? "bg-[var(--as-ink)] text-white"
                  : "text-[var(--as-muted)] hover:text-[var(--as-ink)]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {parsed.ok ? (
        <div className="space-y-2 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3.5 py-3 text-sm">
          <div className="flex items-center gap-2 font-semibold text-emerald-950">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            <span>
              {copy.importReady.replace(
                "{count}",
                String(effectiveQuizzes.length),
              )}
            </span>
          </div>
          <ul className="flex flex-wrap gap-2">
            {effectiveQuizzes.map((quiz, idx) => (
              <li
                key={`${quiz.title}-${idx}`}
                className="inline-flex items-center gap-2 rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-[var(--as-ink)] ring-1 ring-emerald-200"
              >
                <span>{quiz.title}</span>
                <span className="text-[var(--as-muted)]">
                  · {quiz.questions.length}Q
                </span>
                <span
                  className={`rounded px-1.5 py-0.5 text-xs font-bold ${
                    quiz.status === "ready"
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-amber-100 text-amber-900"
                  }`}
                >
                  {quiz.status === "ready"
                    ? studio.statusReady
                    : studio.statusDraft}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <p>{parsed.error}</p>
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          disabled={!parsed.ok || busy}
          className="min-h-11 rounded-xl bg-[var(--as-pink)] px-5 text-sm font-bold text-white transition-transform active:scale-[0.98] disabled:opacity-50"
          data-testid="aiyoquiz-json-import-submit"
          onClick={() => {
            if (parsed.ok) onImport(effectiveQuizzes);
          }}
        >
          {copy.importCta}
        </button>
        <button
          type="button"
          className="min-h-11 rounded-xl px-4 text-sm font-semibold text-[var(--as-muted)] hover:bg-[var(--as-track)]"
          onClick={onCancel}
        >
          {copy.back}
        </button>
      </div>
    </section>
  );
}
