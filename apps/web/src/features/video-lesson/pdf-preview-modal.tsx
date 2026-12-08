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
    let revoked: string | null = null;
    let cancelled = false;

    async function prepare() {
      if (!rawUrl) {
        setStatus("failed");
        setPreviewUrl(null);
        return;
      }
      setStatus("loading");
      setPreviewUrl(null);

      if (!rawUrl.startsWith("data:")) {
        if (!cancelled) {
          setPreviewUrl(rawUrl);
          setStatus("ready");
        }
        return;
      }

      try {
        // Chrome blocks data: PDF iframes; CSP allows blob: frame-src.
        const res = await fetch(rawUrl);
        const blob = await res.blob();
        const typed =
          blob.type && blob.type !== "application/octet-stream"
            ? blob
            : new Blob([await blob.arrayBuffer()], {
                type: rawUrl.startsWith("data:image/")
                  ? "image/png"
                  : "application/pdf",
              });
        const objectUrl = URL.createObjectURL(typed);
        revoked = objectUrl;
        if (cancelled) {
          URL.revokeObjectURL(objectUrl);
          return;
        }
        setPreviewUrl(objectUrl);
        setStatus("ready");
      } catch {
        if (!cancelled) {
          setPreviewUrl(null);
          setStatus("failed");
        }
      }
    }

    void prepare();
    return () => {
      cancelled = true;
      if (revoked) URL.revokeObjectURL(revoked);
    };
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
