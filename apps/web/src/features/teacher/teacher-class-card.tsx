import { Link } from "@tanstack/react-router";
import { Copy, MessageCircle } from "lucide-react";
import {
  addClassAnnouncement,
  pickLocalized,
  type Class,
  type ClassAnnouncement,
  type StudentAccount,
} from "@/data/courses";
import { formatGrade, formatMedium } from "@/lib/i18n-common";
import type { AppLanguage } from "@/lib/language";
import type { BuilderExtraCopy } from "./course-builder-strings";

interface TeacherClassCardProps {
  lang: AppLanguage;
  extra: BuilderExtraCopy;
  cls: Class;
  members: StudentAccount[];
  notices: ClassAnnouncement[];
  noticeDraft: string;
  onNoticeDraftChange: (value: string) => void;
  onCopyText: (text: string) => void;
  onToast: (msg: string) => void;
}

export function TeacherClassCard({
  lang,
  extra,
  cls,
  members,
  notices,
  noticeDraft,
  onNoticeDraftChange,
  onCopyText,
  onToast,
}: TeacherClassCardProps) {
  return (
    <article className="flex flex-col justify-between space-y-4 rounded-2xl border border-[var(--sn-border)] bg-[var(--sn-surface)] p-5 shadow-xs">
      <div className="space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h2 className="text-lg font-extrabold text-[var(--sn-primary)]">
              {cls.name}
            </h2>
            <p className="mt-0.5 text-sm text-[var(--sn-text-muted)]">
              {formatGrade(lang, cls.grade)} · {formatMedium(lang, cls.medium)}{" "}
              · {cls.year}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onCopyText(cls.inviteCode ?? cls.id)}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-[var(--sn-border)] bg-[var(--sn-olive)] px-3 text-xs font-bold text-[var(--sn-primary)] hover:bg-[var(--sn-sage)]/50"
          >
            <Copy className="h-3.5 w-3.5" />
            <span>
              {extra.inviteCodeLabel}: {cls.inviteCode ?? cls.id}
            </span>
          </button>
        </div>

        {members.length > 0 ? (
          <div className="flex flex-wrap gap-1.5">
            {members.map((stu) => (
              <span
                key={stu.id}
                className="rounded-lg bg-[var(--sn-surface-muted)] px-2.5 py-1 text-xs font-semibold text-[var(--sn-text-main)]"
              >
                {stu.name}
              </span>
            ))}
          </div>
        ) : (
          <p className="rounded-xl bg-[var(--sn-surface-muted)] px-3 py-2 text-xs text-[var(--sn-text-secondary)]">
            Students request course permissions individually.{" "}
            <Link
              to="/teacher/students"
              className="font-bold text-[var(--sn-primary)] hover:underline"
            >
              Review requests
            </Link>
          </p>
        )}
      </div>

      <div className="space-y-2.5 border-t border-[var(--sn-border)] pt-3">
        <p className="text-sm font-bold text-[var(--sn-text-main)]">
          {extra.postAnnouncementLabel}
        </p>
        <div className="flex gap-2">
          <input
            type="text"
            value={noticeDraft}
            onChange={(e) => onNoticeDraftChange(e.target.value)}
            placeholder={extra.announcementPlaceholder}
            className="min-h-11 flex-1 rounded-xl border border-[var(--sn-border)] px-3 text-sm"
          />
          <button
            type="button"
            onClick={() => {
              const msg = noticeDraft.trim();
              if (!msg) return;
              addClassAnnouncement(cls.id, msg, "Teacher");
              onNoticeDraftChange("");
              onToast(extra.postAnnouncementBtn);
            }}
            className="min-h-11 shrink-0 rounded-xl border border-[var(--sn-border)] bg-[var(--sn-olive)] px-3.5 text-xs font-bold text-[var(--sn-primary)] hover:bg-[var(--sn-sage)]/60"
          >
            {extra.postAnnouncementBtn}
          </button>
        </div>

        {notices.length === 0 ? (
          <p className="text-xs text-[var(--sn-text-muted)]">
            No notices posted yet.
          </p>
        ) : (
          notices.slice(0, 3).map((n) => {
            const messageText = pickLocalized(n.message, lang);
            return (
              <div
                key={n.id}
                className="flex items-center justify-between gap-2 rounded-xl bg-[var(--sn-surface-muted)] px-3 py-2 text-sm"
              >
                <span className="truncate text-[var(--sn-text-main)]">
                  {messageText}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onCopyText(`[SipNena ${cls.name}] ${messageText}`)
                  }
                  className="inline-flex min-h-10 shrink-0 items-center gap-1 rounded-lg px-2.5 text-xs font-bold text-[var(--sn-primary)] hover:bg-[var(--sn-surface)]"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  <span>Copy</span>
                </button>
              </div>
            );
          })
        )}
      </div>
    </article>
  );
}
