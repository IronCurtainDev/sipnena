import { useEffect, useState } from "react";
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

function dataUrlToObjectUrl(dataUrl: string): string | null {
  const comma = dataUrl.indexOf(",");
  if (comma < 0) return null;
  const header = dataUrl.slice(0, comma);
  const payload = dataUrl.slice(comma + 1).replace(/\s/g, "");
  const mimeMatch = /^data:([^;,]+)/i.exec(header);
  const mime = mimeMatch?.[1] || "application/pdf";
  try {
    const binary = header.toLowerCase().includes(";base64")
      ? atob(payload)
      : decodeURIComponent(payload);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
    return URL.createObjectURL(new Blob([bytes], { type: mime }));
  } catch {
    return null;
  }
}

export function PdfPreviewModal({
  item,
  onClose,
}: {
  item: LessonFileItem;
  onClose: () => void;
}) {
  const rawUrl = item.url;
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "failed">(
    "loading",
  );

  useEffect(() => {
    if (!rawUrl) {
      setPreviewUrl(null);
      setStatus("failed");
      return;
    }

    if (!rawUrl.startsWith("data:")) {
      setPreviewUrl(rawUrl);
      setStatus("ready");
      return;
    }

    // Avoid fetch(data:) — CSP connect-src blocks it. Decode locally to blob:
    // (frame-src allows blob: so Chrome can render the PDF iframe).
    const objectUrl = dataUrlToObjectUrl(rawUrl);
    if (!objectUrl) {
      setPreviewUrl(null);
      setStatus("failed");
      return;
    }
    setPreviewUrl(objectUrl);
    setStatus("ready");
    return () => URL.revokeObjectURL(objectUrl);
  }, [rawUrl]);

  if (!rawUrl) return null;
  const isImage = rawUrl.startsWith("data:image/");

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
              href={rawUrl}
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
        <div className="flex flex-1 items-center justify-center bg-slate-100 p-2">
          {status === "loading" ? (
            <p className="text-sm font-semibold text-[var(--nl-text-muted)]">
              Opening preview…
            </p>
          ) : status === "failed" || !previewUrl ? (
            <div className="space-y-3 px-6 text-center">
              <p className="text-base font-semibold text-[var(--nl-text-main)]">
                Preview could not open in the browser.
              </p>
              <a
                href={rawUrl}
                download={item.fileName ?? item.title}
                className="inline-flex min-h-11 items-center rounded-xl bg-[var(--nl-primary)] px-4 text-sm font-bold text-white"
              >
                Download PDF instead
              </a>
            </div>
          ) : isImage ? (
            <img
              src={previewUrl}
              alt={item.title}
              className="mx-auto max-h-full object-contain"
            />
          ) : (
            <iframe
              title={item.title}
              src={previewUrl}
              className="h-full w-full rounded-xl bg-white"
            />
          )}
        </div>
      </div>
    </div>
  );
}
