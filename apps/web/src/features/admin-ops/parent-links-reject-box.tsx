import { adminRejectLinkRequest } from "@/data/parent-guardian-mutations";
import type { AdminParentLinksCopy } from "./parent-links-strings";

interface Props {
  requestId: string;
  reason: string;
  copy: AdminParentLinksCopy;
  onReasonChange: (reason: string) => void;
  onConfirm: () => void;
  onCancel: () => void;
}

export function AdminParentLinkRejectBox({
  requestId,
  reason,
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
          className="h-11 min-w-[240px] flex-1 rounded-xl border border-rose-200 bg-white px-3 text-xs text-[var(--sn-text-main)]"
        />
        <button
          type="button"
          data-testid={`admin-confirm-reject-${requestId}`}
          onClick={() => {
            adminRejectLinkRequest(requestId, reason);
            onConfirm();
          }}
          className="inline-flex min-h-11 items-center rounded-xl bg-rose-700 px-4 text-xs font-bold text-white hover:bg-rose-800"
        >
          {copy.confirmRejectBtn}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex min-h-11 items-center rounded-xl border border-[var(--sn-border)] bg-white px-3.5 text-xs font-bold text-[var(--sn-text-main)]"
        >
          {copy.cancelBtn}
        </button>
      </div>
    </div>
  );
}
