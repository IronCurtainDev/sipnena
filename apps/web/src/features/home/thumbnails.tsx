interface Props {
  courseId: string;
  coverImageUrl?: string;
  badgeText?: string;
  tagBg?: string;
  tagColor?: string;
  compact?: boolean;
}

export function CourseThumbnail({
  courseId,
  coverImageUrl,
  badgeText,
  tagBg,
  tagColor,
  compact = false,
}: Props) {
  return (
    <div
      className={`relative overflow-hidden rounded-xl border border-slate-200 bg-slate-50 ${
        compact ? "h-24 w-24 shrink-0" : "h-36 w-full"
      }`}
    >
      {coverImageUrl ? (
        <img
          src={coverImageUrl}
          alt=""
          className="block h-full w-full object-cover"
        />
      ) : null}
      {!coverImageUrl && courseId === "geometry" && (
        <svg
          viewBox="0 0 240 140"
          className="w-full h-full block"
          aria-hidden="true"
        >
          <rect width="240" height="140" fill="#EFF6FF" />
          <polygon
            points="48,112 135,112 95,42"
            fill="#DBEAFE"
            stroke="#0D5BD7"
            strokeWidth="2"
          />
          <path
            d="M115 112 A20 20 0 0 1 124 94"
            fill="none"
            stroke="#D97706"
            strokeWidth="2"
          />
          <path
            d="M140 105 A42 42 0 0 1 215 105 Z"
            fill="#FFFFFF"
            stroke="#64748B"
            strokeWidth="1.5"
          />
          <line
            x1="177"
            y1="105"
            x2="177"
            y2="66"
            stroke="#94A3B8"
            strokeWidth="1.2"
          />
          <line
            x1="177"
            y1="105"
            x2="202"
            y2="78"
            stroke="#0D5BD7"
            strokeWidth="1.5"
          />
        </svg>
      )}

      {!coverImageUrl && courseId === "python" && (
        <svg
          viewBox="0 0 240 140"
          className="w-full h-full block"
          aria-hidden="true"
        >
          <rect width="240" height="140" fill="#EEF2FF" />
          <rect x="34" y="24" width="76" height="24" rx="12" fill="#4F46E5" />
          <rect x="52" y="33" width="40" height="6" rx="3" fill="#FFFFFF" />
          <line
            x1="72"
            y1="48"
            x2="72"
            y2="64"
            stroke="#6366F1"
            strokeWidth="2"
          />
          <polygon
            points="72,64 114,84 72,104 30,84"
            fill="#FEF3C7"
            stroke="#D97706"
            strokeWidth="2"
          />
          <rect x="132" y="72" width="78" height="26" rx="6" fill="#10B981" />
          <rect x="144" y="82" width="54" height="6" rx="3" fill="#FFFFFF" />
          <line
            x1="114"
            y1="84"
            x2="132"
            y2="84"
            stroke="#059669"
            strokeWidth="2"
          />
        </svg>
      )}

      {!coverImageUrl && courseId === "history" && (
        <svg
          viewBox="0 0 240 140"
          className="w-full h-full block"
          aria-hidden="true"
        >
          <rect width="240" height="140" fill="#FEF3C7" />
          <circle cx="188" cy="36" r="16" fill="#FDE68A" />
          <rect x="56" y="102" width="128" height="14" rx="2" fill="#E2E8F0" />
          <path
            d="M72 102 A48 48 0 0 1 168 102 Z"
            fill="#FFFFFF"
            stroke="#CBD5E1"
            strokeWidth="1.5"
          />
          <rect x="114" y="42" width="12" height="14" fill="#F59E0B" />
          <polygon points="120,22 114,42 126,42" fill="#D97706" />
          <rect
            x="36"
            y="116"
            width="168"
            height="24"
            fill="#D97706"
            opacity="0.25"
          />
        </svg>
      )}

      {compact && badgeText && tagBg && tagColor ? (
        <span
          className={`absolute top-1.5 left-1.5 px-2 py-0.5 rounded-md text-xs font-bold ${tagBg} ${tagColor}`}
        >
          {badgeText}
        </span>
      ) : null}
    </div>
  );
}
