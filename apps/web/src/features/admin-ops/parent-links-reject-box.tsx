import type { AdminParentLinksCopy } from "./parent-links-strings";

interface Props {
  requestId: string;
  reason: string;
  pending: boolean;
  copy: AdminParentLinksCopy;
  onReasonChange: (reason: string) => void;
  onConfirm: () => void;
  onCancel: () => void;
}

export function AdminParentLinkRejectBox({
  requestId,
  reason,
  pending,
  copy,
  onReasonChange,
  onConfirm,
  onCancel,
}: Props) {
  return (
    <div className="space-y-2.5 rounded-xl border border-rose-200 bg-rose-50/70 p-3">
      <div className="flex flex-wrap gap-1.5">
        {copy.rejectPresets.map((preset) => (
          <button
            key={preset}
            type="button"
            onClick={() => onReasonChange(preset)}
            className="min-h-11 rounded-full border border-rose-200 bg-white px-3 text-xs font-semibold text-rose-900 hover:bg-rose-100"
          >
            {preset}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        <input
          type="text"
          value={reason}
          onChange={(e) => onReasonChange(e.target.value)}
          placeholder={copy.rejectReasonPlaceholder}
          data-testid={`admin-reject-reason-${requestId}`}
          className="h-11 min-w-[240px] flex-1 rounded-xl border border-rose-200 bg-white px-3 text-xs text-[var(--nl-text-main)]"
        />
        <button
          type="button"
          disabled={pending}
          data-testid={`admin-confirm-reject-${requestId}`}
          onClick={onConfirm}
          className="inline-flex min-h-11 items-center rounded-xl bg-rose-700 px-4 text-xs font-bold text-white hover:bg-rose-800 disabled:opacity-50"
        >
          {pending ? "Rejecting…" : copy.confirmRejectBtn}
        </button>
        <button
          type="button"
          disabled={pending}
          onClick={onCancel}
          className="inline-flex min-h-11 items-center rounded-xl border border-[var(--nl-border)] bg-white px-3.5 text-xs font-bold text-[var(--nl-text-main)]"
        >
          {copy.cancelBtn}
        </button>
      </div>
    </div>
  );
}
