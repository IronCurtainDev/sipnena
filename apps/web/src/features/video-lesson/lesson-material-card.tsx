import { FileText } from "lucide-react";
import type { LessonFileItem } from "./course-lesson-model";
import { canPreviewLessonFile } from "./pdf-preview-modal";

export function LessonMaterialCard({
  item,
  onPreview,
  onToast,
}: {
  item: LessonFileItem;
  onPreview: (item: LessonFileItem) => void;
  onToast: (msg: string) => void;
}) {
  const previewable = canPreviewLessonFile(item);
  return (
    <li className="flex flex-col gap-3 rounded-2xl border border-[var(--nl-border)] bg-[var(--nl-cream)]/50 p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 items-start gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--nl-olive)] text-[var(--nl-primary)]">
          <FileText className="h-5 w-5" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="truncate text-base font-bold text-[var(--nl-text-main)]">
            {item.title}
          </p>
          <p className="text-sm text-[var(--nl-text-muted)]">
            {item.meta || item.fileName || "PDF"}
          </p>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => {
            if (previewable) onPreview(item);
            else onToast(`Opening preview: ${item.title}`);
          }}
          className="inline-flex min-h-11 items-center rounded-xl border border-[var(--nl-border)] bg-[var(--nl-surface)] px-4 text-sm font-bold text-[var(--nl-text-main)]"
        >
          Preview
        </button>
        {previewable && item.url ? (
          <a
            href={item.url}
            download={item.fileName ?? item.title}
            onClick={() => onToast(`Downloading ${item.title}…`)}
            className="inline-flex min-h-11 items-center rounded-xl bg-[var(--nl-primary)] px-4 text-sm font-bold text-[var(--nl-cream)]"
          >
            Download
          </a>
        ) : (
          <button
            type="button"
            onClick={() => onToast(`Downloading ${item.title}…`)}
            className="inline-flex min-h-11 items-center rounded-xl bg-[var(--nl-primary)] px-4 text-sm font-bold text-[var(--nl-cream)]"
          >
            Download
          </button>
        )}
      </div>
    </li>
  );
}

export function LessonMaterialsList({
  items,
  onPreview,
  onToast,
}: {
  items: LessonFileItem[];
  onPreview: (item: LessonFileItem) => void;
  onToast: (msg: string) => void;
}) {
  if (items.length === 0) return null;
  return (
    <ul className="grid gap-3 sm:grid-cols-1 xl:grid-cols-2">
      {items.map((item) => (
        <LessonMaterialCard
          key={item.id}
          item={item}
          onPreview={onPreview}
          onToast={onToast}
        />
      ))}
    </ul>
  );
}
