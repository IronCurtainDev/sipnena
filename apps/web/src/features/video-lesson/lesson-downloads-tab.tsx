import { useState } from "react";
import { X } from "lucide-react";
import type { LessonFileItem } from "./course-lesson-model";

interface LessonDownloadsTabProps {
  onToast: (msg: string) => void;
  items?: LessonFileItem[];
  emptyLabel?: string;
}

const DOWNLOAD_ITEMS: LessonFileItem[] = [
  {
    id: "dl-1",
    title: "Lesson summary (Sinhala & English)",
    meta: "PDF · 1.4 MB",
  },
  {
    id: "dl-2",
    title: "Ray tracing practice worksheet",
    meta: "PDF · 820 KB",
  },
  {
    id: "dl-3",
    title: "Term 1 checkpoint prep guide",
    meta: "PDF · 2.8 MB",
  },
];

export function LessonDownloadsTab({
  onToast,
  items,
  emptyLabel,
}: LessonDownloadsTabProps) {
  const files = items ?? DOWNLOAD_ITEMS;
  const [preview, setPreview] = useState<LessonFileItem | null>(null);

  return (
    <div className="space-y-4">
      {items ? null : (
        <p className="text-base text-[var(--sn-text-secondary)]">
          Free handouts for homework and term tests. Download or open a preview.
        </p>
      )}
      {files.length === 0 ? (
        <p className="text-base text-[var(--sn-text-secondary)]">
          {emptyLabel}
        </p>
      ) : null}
      <ul className="space-y-1">
        {files.map((item) => {
          const hasDataUrl = Boolean(item.url && item.url.startsWith("data:"));
          return (
            <li
              key={item.id}
              className="flex flex-col gap-2 border-t border-[var(--sn-border)] py-4 first:border-t-0 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <p className="text-base font-bold text-[var(--sn-text-main)]">
                  {item.title}
                </p>
                <p className="text-sm text-[var(--sn-text-muted)]">
                  {item.meta}
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (hasDataUrl) setPreview(item);
                    else onToast(`Opening preview: ${item.title}`);
                  }}
                  className="inline-flex min-h-[48px] items-center rounded-2xl border border-[var(--sn-border)] px-4 text-sm font-bold text-[var(--sn-text-main)]"
                >
                  Preview
                </button>
                {hasDataUrl ? (
                  <a
                    href={item.url}
                    download={item.fileName ?? item.title}
                    onClick={() => onToast(`Downloading ${item.title}…`)}
                    className="inline-flex min-h-[48px] items-center rounded-2xl bg-[var(--sn-primary)] px-4 text-sm font-bold text-[var(--sn-cream)]"
                  >
                    Download
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() => onToast(`Downloading ${item.title}…`)}
                    className="inline-flex min-h-[48px] items-center rounded-2xl bg-[var(--sn-primary)] px-4 text-sm font-bold text-[var(--sn-cream)]"
                  >
                    Download
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ul>

      {preview && preview.url ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Preview ${preview.title}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs"
        >
          <div className="flex h-[82vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-[var(--sn-border)] bg-[var(--sn-surface)] shadow-2xl">
            <div className="flex items-center justify-between gap-2 border-b border-[var(--sn-border)] px-4 py-3">
              <p className="truncate text-sm font-bold text-[var(--sn-text-main)]">
                {preview.title}
              </p>
              <div className="flex items-center gap-2">
                <a
                  href={preview.url}
                  download={preview.fileName ?? preview.title}
                  className="inline-flex min-h-10 items-center rounded-xl bg-[var(--sn-primary)] px-3 text-xs font-bold text-white"
                >
                  Download
                </a>
                <button
                  type="button"
                  onClick={() => setPreview(null)}
                  aria-label="Close preview"
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--sn-border)]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
            <div className="flex-1 bg-slate-100 p-2">
              {preview.url.startsWith("data:image/") ? (
                <img
                  src={preview.url}
                  alt={preview.title}
                  className="mx-auto max-h-full object-contain"
                />
              ) : (
                <iframe
                  title={preview.title}
                  src={preview.url}
                  className="h-full w-full rounded-xl bg-white"
                />
              )}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
