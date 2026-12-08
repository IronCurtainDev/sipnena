import type { ChangeEvent } from "react";
import { FileText, Trash2, Upload } from "lucide-react";

interface AssignmentPdfPickerProps {
  label: string;
  hint: string;
  removeLabel: string;
  pdfName: string;
  onSelect: (name: string, dataUrl: string) => void;
  onClear: () => void;
}

export function AssignmentPdfPicker({
  label,
  hint,
  removeLabel,
  pdfName,
  onSelect,
  onClear,
}: AssignmentPdfPickerProps) {
  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        onSelect(file.name, reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-2">
      <span className="block text-sm font-bold">{label}</span>
      {pdfName ? (
        <div className="flex items-center justify-between gap-2 rounded-xl border border-[var(--nl-border)] bg-[var(--nl-cream)] px-3 py-2 text-sm">
          <span className="inline-flex min-w-0 items-center gap-2 font-semibold text-[var(--nl-primary)]">
            <FileText className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="truncate">{pdfName}</span>
          </span>
          <button
            type="button"
            onClick={onClear}
            aria-label={removeLabel}
            className="inline-flex min-h-9 items-center gap-1 rounded-lg px-2 text-xs font-bold text-red-700 hover:bg-red-50"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{removeLabel}</span>
          </button>
        </div>
      ) : (
        <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-dashed border-[var(--nl-border)] px-4 text-sm font-bold text-[var(--nl-primary)] hover:bg-[var(--nl-cream)]">
          <Upload className="h-4 w-4" aria-hidden="true" />
          <span>{hint}</span>
          <input
            type="file"
            accept=".pdf,application/pdf"
            onChange={handleFileChange}
            className="sr-only"
          />
        </label>
      )}
    </div>
  );
}
