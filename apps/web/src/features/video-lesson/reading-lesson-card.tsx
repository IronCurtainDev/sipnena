import { useState } from "react";
import { BookOpen } from "lucide-react";
import type { AuthoredLessonView, LessonFileItem } from "./course-lesson-model";
import { LessonMaterialsList } from "./lesson-material-card";
import { PdfPreviewModal } from "./pdf-preview-modal";

export function ReadingLessonCard({
  authored,
  onToast,
}: {
  authored: AuthoredLessonView;
  onToast?: (msg: string) => void;
}) {
  const files = authored.files ?? [];
  const hasFiles = files.length > 0;
  const [preview, setPreview] = useState<LessonFileItem | null>(null);
  const toast = onToast ?? (() => undefined);

  return (
    <article className="space-y-5 rounded-2xl border border-[var(--nl-border)] bg-[var(--nl-surface)] p-6 sm:p-7">
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--nl-olive)] px-3 py-1 text-xs font-bold text-[var(--nl-primary)]">
          <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
          {hasFiles ? "Study materials" : "Reading Guide"}
        </span>
        {authored.durationMin ? (
          <span className="text-xs font-semibold text-[var(--nl-text-muted)]">
            ~{authored.durationMin} min
          </span>
        ) : null}
      </div>

      <div className="space-y-2">
        <h2 className="text-xl font-bold text-[var(--nl-text-main)] sm:text-2xl">
          {authored.overviewTitle || authored.title}
        </h2>
      </div>

      {hasFiles ? (
        <div className="space-y-3">
          <h3 className="text-sm font-extrabold tracking-wide text-[var(--nl-primary)] uppercase">
            Materials
          </h3>
          <LessonMaterialsList
            items={files}
            onPreview={setPreview}
            onToast={toast}
          />
        </div>
      ) : null}

      {authored.overviewBody ? (
        <div className="space-y-2 border-t border-[var(--nl-border)] pt-5">
          <h3 className="text-sm font-extrabold tracking-wide text-[var(--nl-primary)] uppercase">
            Study notes
          </h3>
          <p className="w-full whitespace-pre-wrap text-base leading-relaxed text-[var(--nl-text-secondary)]">
            {authored.overviewBody}
          </p>
        </div>
      ) : null}

      {authored.formula ? (
        <p className="rounded-xl bg-[var(--nl-olive)] px-4 py-3 text-sm font-bold text-[var(--nl-text-main)]">
          {authored.formula}
        </p>
      ) : null}

      {authored.rules.length > 0 ? (
        <ol className="space-y-3 border-t border-[var(--nl-border)] pt-4">
          {authored.rules.map((rule, idx) => (
            <li key={`${rule.title}-${idx}`} className="space-y-1">
              <p className="text-sm font-bold text-[var(--nl-primary)]">
                {idx + 1}. {rule.title}
              </p>
              <p className="w-full whitespace-pre-wrap text-sm leading-relaxed text-[var(--nl-text-secondary)]">
                {rule.body}
              </p>
            </li>
          ))}
        </ol>
      ) : null}

      {preview ? (
        <PdfPreviewModal item={preview} onClose={() => setPreview(null)} />
      ) : null}
    </article>
  );
}
