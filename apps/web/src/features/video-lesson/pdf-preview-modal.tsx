import { X } from "lucide-react";
import type { LessonFileItem } from "./course-lesson-model";

export function canPreviewLessonFile(item: LessonFileItem) {
  const url = item.url ?? "";
  return (
    url.startsWith("data:") ||
    url.startsWith("http://") ||
    url.startsWith("https://") ||
    url.startsWith("blob:")
  );
}

export function PdfPreviewModal({
  item,
  onClose,
}: {
  item: LessonFileItem;
  onClose: () => void;
}) {
  if (!item.url) return null;
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Preview ${item.title}`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs"
    >
      <div className="flex h-[82vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-[var(--nl-border)] bg-[var(--nl-surface)] shadow-2xl">
        <div className="flex items-center justify-between gap-2 border-b border-[var(--nl-border)] px-4 py-3">
          <p className="truncate text-sm font-bold text-[var(--nl-text-main)]">
            {item.title}
          </p>
          <div className="flex items-center gap-2">
            <a
              href={item.url}
              download={item.fileName ?? item.title}
              className="inline-flex min-h-10 items-center rounded-xl bg-[var(--nl-primary)] px-3 text-xs font-bold text-white"
            >
              Download
            </a>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close preview"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--nl-border)]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
        <div className="flex-1 bg-slate-100 p-2">
          {item.url.startsWith("data:image/") ? (
            <img
              src={item.url}
              alt={item.title}
              className="mx-auto max-h-full object-contain"
            />
          ) : (
            <iframe
              title={item.title}
              src={item.url}
              className="h-full w-full rounded-xl bg-white"
            />
          )}
        </div>
      </div>
    </div>
  );
}
