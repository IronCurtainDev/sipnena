import { Link } from "@tanstack/react-router";
import {
  ChevronRight,
  Globe,
  GraduationCap,
  HelpCircle,
  KeyRound,
  LogOut,
} from "lucide-react";
import { getActiveStudent } from "@/data/courses";
import type { AppLanguage } from "@/lib/language";
import { AvatarIcon } from "./avatar-icon";
import type { ProfileStrings } from "./strings.types";

interface ProfileViewProps {
  lang: AppLanguage;
  onLanguageChange: (lang: AppLanguage) => void;
  strings: ProfileStrings;
  avatarId: string;
  currentGrade: string;
  onOpenGradeDialog: () => void;
  onOpenPasswordDialog: () => void;
  onLogout: () => void;
}

export function ProfileView({
  lang,
  onLanguageChange,
  strings,
  avatarId,
  currentGrade,
  onOpenGradeDialog,
  onOpenPasswordDialog,
  onLogout,
}: ProfileViewProps) {
  const activeStudent = getActiveStudent();
  const displayName = activeStudent?.name || strings.studentName;
  const email = activeStudent?.email;

  const t =
    lang === "si"
      ? {
          settingsTitle: "ගිණුම් සැකසුම්",
          settingsSub: "ඔබේ ගිණුම සහ මනාප",
          helpSub: "උදව් මධ්‍යස්ථානයට යන්න",
          logout: "ලොග් වීමෙන් ඉවත් වන්න",
        }
      : lang === "ta"
        ? {
            settingsTitle: "கணக்கு அமைப்புகள்",
            settingsSub: "உங்கள் கணக்கு மற்றும் விருப்பங்கள்",
            helpSub: "உதவி மையத்திற்குச் செல்",
            logout: "வெளியேறு",
          }
        : {
            settingsTitle: "Account settings",
            settingsSub: "Your account and preferences",
            helpSub: "Go to help centre",
            logout: "Log out",
          };

  return (
    <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
      <section className="rounded-2xl border border-[var(--sn-border)] bg-[var(--sn-surface)] p-5 sm:p-6">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-[var(--sn-border)] bg-[var(--sn-olive)]">
            <AvatarIcon id={avatarId} size={64} className="h-full w-full" />
          </div>

          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="truncate text-xl font-bold text-[var(--sn-text-main)]">
                {displayName}
              </h2>
              <span className="inline-flex items-center gap-1 rounded-full bg-[var(--sn-olive)] px-2.5 py-0.5 text-xs font-bold text-[var(--sn-primary)]">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--sn-primary)]" />
                {strings.activeStatus}
              </span>
            </div>
            {email ? (
              <p className="truncate text-sm text-[var(--sn-text-muted)]">
                {email}
              </p>
            ) : null}
            <p className="text-sm font-medium text-[var(--sn-text-secondary)]">
              {strings.studentBadge}
            </p>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-2 border-t border-[var(--sn-border)] pt-4">
          <span className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--sn-surface-muted)] px-3 py-1.5 text-xs font-bold text-[var(--sn-text-main)]">
            <GraduationCap className="h-3.5 w-3.5 text-[var(--sn-primary)]" />
            Grade {currentGrade}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--sn-surface-muted)] px-3 py-1.5 text-xs font-bold text-[var(--sn-text-main)]">
            <Globe className="h-3.5 w-3.5 text-[var(--sn-primary)]" />
            {lang === "si" ? "සිංහල" : lang === "ta" ? "தமிழ்" : "English"}
          </span>
        </div>
      </section>

      <section
        className="overflow-hidden rounded-2xl border border-[var(--sn-border)] bg-[var(--sn-surface)]"
        data-testid="profile-settings"
      >
        <div className="border-b border-[var(--sn-border)] px-4 py-3">
          <h3 className="text-sm font-bold text-[var(--sn-text-main)]">
            {t.settingsTitle}
          </h3>
          <p className="text-xs text-[var(--sn-text-muted)]">{t.settingsSub}</p>
        </div>

        <div className="divide-y divide-[var(--sn-border)]">
          <div className="flex items-center justify-between gap-3 px-4 py-3">
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--sn-surface-selected)] text-[var(--sn-primary)]">
                <Globe className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-bold text-[var(--sn-text-main)]">
                  {strings.settingLanguageTitle}
                </p>
                <p className="truncate text-xs text-[var(--sn-text-muted)]">
                  {strings.settingLanguageSub}
                </p>
              </div>
            </div>
            <select
              aria-label="Language selector"
              value={lang}
              onChange={(e) => onLanguageChange(e.target.value as AppLanguage)}
              className="shrink-0 rounded-xl border border-[var(--sn-border)] bg-[var(--sn-surface-muted)] px-2.5 py-2 text-xs font-bold text-[var(--sn-text-main)] focus:outline-none"
            >
              <option value="si">සිං (SI)</option>
              <option value="ta">த (TA)</option>
              <option value="en">EN</option>
            </select>
          </div>

          <button
            type="button"
            onClick={onOpenGradeDialog}
            className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition hover:bg-[var(--sn-surface-muted)]"
          >
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--sn-surface-selected)] text-[var(--sn-primary)]">
                <GraduationCap className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-bold text-[var(--sn-text-main)]">
                  {strings.settingGradeTitle}
                </p>
                <p className="truncate text-xs text-[var(--sn-text-muted)]">
                  Grade {currentGrade}
                </p>
              </div>
            </div>
            <ChevronRight className="h-4 w-4 shrink-0 text-[var(--sn-text-muted)]" />
          </button>

          <button
            type="button"
            onClick={onOpenPasswordDialog}
            className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition hover:bg-[var(--sn-surface-muted)]"
          >
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--sn-surface-selected)] text-[var(--sn-primary)]">
                <KeyRound className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-bold text-[var(--sn-text-main)]">
                  {strings.settingPasswordTitle}
                </p>
                <p className="truncate text-xs text-[var(--sn-text-muted)]">
                  {strings.settingPasswordSub}
                </p>
              </div>
            </div>
            <ChevronRight className="h-4 w-4 shrink-0 text-[var(--sn-text-muted)]" />
          </button>

          <Link
            to="/help"
            className="flex items-center justify-between gap-3 px-4 py-3 transition hover:bg-[var(--sn-surface-muted)]"
          >
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                <HelpCircle className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-bold text-[var(--sn-text-main)]">
                  {strings.settingHelpTitle}
                </p>
                <p className="truncate text-xs text-[var(--sn-text-muted)]">
                  {t.helpSub}
                </p>
              </div>
            </div>
            <ChevronRight className="h-4 w-4 shrink-0 text-[var(--sn-text-muted)]" />
          </Link>
        </div>

        <div className="border-t border-[var(--sn-border)] p-3">
          <button
            type="button"
            onClick={onLogout}
            data-testid="profile-logout"
            className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-[var(--sn-border)] px-3 text-sm font-bold text-[var(--sn-text-main)] transition hover:bg-[var(--sn-surface-muted)]"
          >
            <LogOut className="h-4 w-4" />
            {t.logout}
          </button>
        </div>
      </section>
    </div>
  );
}
