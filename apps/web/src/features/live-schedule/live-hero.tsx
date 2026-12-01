import { ExternalLink, Play, Radio, Users } from "lucide-react";
import { formatGrade, formatSubject } from "@/lib/i18n-common";
import type { AppLanguage } from "@/lib/language";
import type { TimetableSession } from "./mock-data";
import type { LiveScheduleCopy } from "./strings";

export function LiveHero({
  lang,
  copy,
  liveSession,
  mins,
  secs,
  onJoin,
  onChannel,
}: {
  lang: AppLanguage;
  copy: LiveScheduleCopy;
  liveSession: TimetableSession;
  mins: number;
  secs: number;
  onJoin: () => void;
  onChannel: (kind: "meeting" | "youtube") => void;
}) {
  return (
    <section className="rounded-3xl bg-[var(--sn-primary)] p-5 text-[var(--sn-cream)] shadow-sm sm:p-6">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-500 px-3 py-1 text-xs font-extrabold text-white">
              <Radio className="h-3.5 w-3.5 animate-pulse" />
              <span>{copy.liveNowBadge}</span>
            </span>
            <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-bold">
              {copy.nextQaPrefix} {String(mins).padStart(2, "0")}:
              {String(secs).padStart(2, "0")}
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-200">
              <Users className="h-3.5 w-3.5" />
              <span>{copy.watchingCount}</span>
            </span>
          </div>
          <h2 className="text-xl font-extrabold sm:text-2xl">
            {formatGrade(lang, liveSession.grade)}{" "}
            {formatSubject(lang, liveSession.subject)}:{" "}
            {liveSession.localizedTopic[lang]}
          </h2>
          <p className="text-xs text-[var(--sn-cream)]/85 sm:text-sm">
            {liveSession.teacher} • {liveSession.localizedMedium[lang]} •{" "}
            {copy.lowDataSupported}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onJoin}
            className="inline-flex min-h-[46px] items-center gap-2 rounded-2xl bg-[var(--sn-cream)] px-5 text-xs font-extrabold text-[var(--sn-primary)] hover:bg-[var(--sn-olive)]"
          >
            <Play className="h-4 w-4 fill-current" />
            <span>{copy.joinMockPlayerBtn}</span>
          </button>
          <button
            type="button"
            onClick={() => onChannel("meeting")}
            className="inline-flex min-h-[46px] items-center gap-1.5 rounded-2xl border border-white/25 bg-white/10 px-4 text-xs font-bold text-white hover:bg-white/20"
          >
            <span>{copy.zoomBtn}</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onChannel("youtube")}
            className="inline-flex min-h-[46px] items-center gap-1.5 rounded-2xl border border-white/25 bg-white/10 px-4 text-xs font-bold text-white hover:bg-white/20"
          >
            <span>{copy.youtubeBtn}</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </section>
  );
}
