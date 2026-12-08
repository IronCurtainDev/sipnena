import { useState } from "react";
import type { LessonFileItem } from "./course-lesson-model";
import { LessonMaterialsList } from "./lesson-material-card";
import { PdfPreviewModal } from "./pdf-preview-modal";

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
        <p className="text-base text-[var(--nl-text-secondary)]">
          Free handouts for homework and term tests. Download or open a preview.
        </p>
      )}
      {files.length === 0 ? (
        <p className="text-base text-[var(--nl-text-secondary)]">
          {emptyLabel}
        </p>
      ) : (
        <LessonMaterialsList
          items={files}
          onPreview={setPreview}
          onToast={onToast}
        />
      )}
      {preview ? (
        <PdfPreviewModal item={preview} onClose={() => setPreview(null)} />
      ) : null}
    </div>
  );
}
