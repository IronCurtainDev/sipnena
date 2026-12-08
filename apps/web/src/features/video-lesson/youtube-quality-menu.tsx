import { useState } from "react";
import { Settings } from "lucide-react";

const QUALITY_LABELS: Record<string, string> = {
  highres: "4K+",
  hd2160: "2160p",
  hd1440: "1440p",
  hd1080: "1080p",
  hd720: "720p",
  large: "480p",
  medium: "360p",
  small: "240p",
  tiny: "144p",
  auto: "Auto",
};

export function formatYoutubeQuality(level: string): string {
  return QUALITY_LABELS[level] ?? level;
}

interface YoutubeQualityMenuProps {
  levels: string[];
  currentQuality: string;
  onSelectQuality: (level: string) => void;
}

export function YoutubeQualityMenu({
  levels,
  currentQuality,
  onSelectQuality,
}: YoutubeQualityMenuProps) {
  const [open, setOpen] = useState(false);

  if (levels.length === 0) return null;

  return (
    <div className="relative">
      {open ? (
        <div
          role="menu"
          aria-label="Video quality"
          className="absolute bottom-12 right-0 z-30 min-w-32 overflow-hidden rounded-xl border border-white/15 bg-slate-950/95 p-1 shadow-2xl backdrop-blur"
        >
          {levels.map((level) => {
            const active = level === currentQuality;
            return (
              <button
                key={level}
                type="button"
                role="menuitemradio"
                aria-checked={active}
                onClick={() => {
                  onSelectQuality(level);
                  setOpen(false);
                }}
                className={`flex min-h-10 w-full items-center justify-between rounded-lg px-3 text-left text-xs font-semibold transition-colors ${
                  active
                    ? "bg-[var(--nl-primary)] text-[var(--nl-cream)]"
                    : "text-slate-200 hover:bg-white/10"
                }`}
              >
                <span>{formatYoutubeQuality(level)}</span>
                {active ? <span aria-hidden="true">✓</span> : null}
              </button>
            );
          })}
        </div>
      ) : null}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={`Video quality: ${formatYoutubeQuality(currentQuality)}`}
        className="flex h-11 items-center gap-1.5 rounded-xl px-2.5 text-xs font-semibold text-white hover:bg-white/10"
      >
        <Settings className="h-4 w-4" aria-hidden="true" />
        <span>{formatYoutubeQuality(currentQuality)}</span>
      </button>
    </div>
  );
}
