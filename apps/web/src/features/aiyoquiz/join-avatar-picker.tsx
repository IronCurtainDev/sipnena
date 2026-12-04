import { ChevronDown } from "lucide-react";
import { AIYO_AVATARS, type AiyoAvatar } from "./avatars";

interface AiyoJoinAvatarPickerProps {
  avatar: AiyoAvatar;
  open: boolean;
  onToggle: () => void;
  onSelect: (avatar: AiyoAvatar) => void;
}

export function AiyoJoinAvatarPicker({
  avatar,
  open,
  onToggle,
  onSelect,
}: AiyoJoinAvatarPickerProps) {
  return (
    <div className="rounded-2xl border border-[var(--as-line)] bg-[var(--as-stage)]/60 p-4">
      <div className="flex items-center gap-3.5">
        <span className="flex size-16 shrink-0 items-center justify-center rounded-2xl bg-white text-4xl shadow-sm ring-1 ring-[var(--as-line)]">
          <span aria-hidden>{avatar}</span>
          <span className="sr-only">Selected avatar</span>
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold text-[var(--as-ink)]">Your player</p>
          <p className="text-xs leading-relaxed text-[var(--as-muted)]">
            Pick an emoji — we choose a name for you.
          </p>
        </div>
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          className="inline-flex min-h-11 shrink-0 items-center gap-1 rounded-xl border border-[var(--as-line)] bg-white px-3 text-xs font-bold text-[var(--as-ink)] transition-colors hover:border-[var(--as-pink)]/40 hover:text-[var(--as-pink)]"
        >
          Change
          <ChevronDown
            className={`size-3.5 transition-transform ${open ? "rotate-180" : ""}`}
            aria-hidden
          />
        </button>
      </div>

      {open ? (
        <ul className="mt-4 grid grid-cols-6 gap-2 sm:grid-cols-8 lg:grid-cols-6">
          {AIYO_AVATARS.map((item) => (
            <li key={item}>
              <button
                type="button"
                aria-label={`Use ${item} as avatar`}
                aria-pressed={item === avatar}
                className={`flex aspect-square w-full items-center justify-center rounded-xl border-2 text-2xl transition-transform active:scale-95 ${
                  item === avatar
                    ? "border-[var(--as-pink)] bg-[var(--as-pink-soft)]"
                    : "border-[var(--as-line)] bg-white hover:border-[var(--as-pink)]/40"
                }`}
                onClick={() => onSelect(item)}
              >
                {item}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
