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

type JsonImportPanelProps = {
  copy: AiyoCopy;
  busy?: boolean;
  onImport: (quizzes: CreateAiyoQuizRequest[]) => void;
  onCancel: () => void;
};

export function AiyoJsonImportPanel({
  copy,
  busy,
  onImport,
  onCancel,
}: JsonImportPanelProps) {
  const [rawJson, setRawJson] = useState(AIYO_SAMPLE_QUIZ_JSON);
  const [copied, setCopied] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const parsed = useMemo(() => parseAiyoQuizJson(rawJson), [rawJson]);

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
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-[var(--as-line)] px-3 text-xs font-bold"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload className="h-3.5 w-3.5" aria-hidden />
            {copy.uploadJson}
          </button>
          <button
            type="button"
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-[var(--as-line)] px-3 text-xs font-bold"
            onClick={() => setRawJson(AIYO_SAMPLE_QUIZ_JSON)}
          >
            {copy.loadSample}
          </button>
          <button
            type="button"
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-[var(--as-line)] px-3 text-xs font-bold"
            onClick={copySample}
          >
            <Copy className="h-3.5 w-3.5" aria-hidden />
            {copied ? copy.copied : copy.copySample}
          </button>
        </div>
      </div>

      <textarea
        className="min-h-64 w-full rounded-xl border border-[var(--as-line)] bg-white px-3 py-3 font-mono text-sm"
        value={rawJson}
        spellCheck={false}
        onChange={(e) => setRawJson(e.target.value)}
        data-testid="aiyoquiz-json-textarea"
      />

      {parsed.ok ? (
        <div className="flex items-start gap-2 rounded-xl bg-[var(--as-pink-soft)] px-3 py-2 text-sm">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--as-pink)]" />
          <p>
            {copy.importReady.replace("{count}", String(parsed.quizzes.length))}{" "}
            (
            {parsed.quizzes
              .map((quiz) => `${quiz.title} · ${quiz.questions.length}Q`)
              .join("; ")}
            )
          </p>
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
          className="rounded-xl bg-[var(--as-pink)] px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50"
          data-testid="aiyoquiz-json-import-submit"
          onClick={() => {
            if (parsed.ok) onImport(parsed.quizzes);
          }}
        >
          {copy.importCta}
        </button>
        <button
          type="button"
          className="rounded-xl px-4 py-2.5 text-sm font-semibold text-[var(--as-muted)]"
          onClick={onCancel}
        >
          {copy.back}
        </button>
      </div>
    </section>
  );
}
