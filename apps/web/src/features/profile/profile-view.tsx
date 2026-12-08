import { Link } from "@tanstack/react-router";
import {
  BookOpen,
  ChevronRight,
  Globe,
  GraduationCap,
  HelpCircle,
  KeyRound,
  LogOut,
  UserRound,
} from "lucide-react";
import type { ProfileStrings } from "./strings.types";

interface ProfileViewProps {
  strings: ProfileStrings;
  displayName: string;
  email?: string;
  avatarInitials: string;
  currentGrade: string;
  medium: string;
  subjectsSummary: string;
  nameLocked?: boolean;
  /** Google social students have no password — hide the row. */
  showPasswordSetting?: boolean;
  onOpenNameDialog?: () => void;
  onOpenGradeDialog: () => void;
  onOpenMediumDialog: () => void;
  onOpenSubjectsDialog: () => void;
  onOpenPasswordDialog?: () => void;
  onLogout: () => void;
}

const MEDIUM_LABEL: Record<string, string> = {
  en: "English",
  si: "Sinhala",
  ta: "Tamil",
};

export function ProfileView({
  strings,
  displayName,
  email,
  avatarInitials,
  currentGrade,
  medium,
  subjectsSummary,
  nameLocked = false,
  showPasswordSetting = true,
  onOpenNameDialog,
  onOpenGradeDialog,
  onOpenMediumDialog,
  onOpenSubjectsDialog,
  onOpenPasswordDialog,
  onLogout,
}: ProfileViewProps) {
  const t = {
    settingsTitle: "Account settings",
    settingsSub: "Your account and preferences",
    helpSub: "Go to help centre",
    logout: "Log out",
  };

  return (
    <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
      <section className="rounded-2xl border border-[var(--nl-border)] bg-[var(--nl-surface)] p-5 sm:p-6">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-[var(--nl-border)] bg-[var(--nl-olive)] text-lg font-bold text-[var(--nl-primary)]">
            {avatarInitials.slice(0, 2).toUpperCase()}
          </div>

          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="truncate text-xl font-bold text-[var(--nl-text-main)]">
                {displayName}
              </h2>
              <span className="inline-flex items-center gap-1 rounded-full bg-[var(--nl-olive)] px-2.5 py-0.5 text-xs font-bold text-[var(--nl-primary)]">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--nl-primary)]" />
                {strings.activeStatus}
              </span>
            </div>
            {email ? (
              <p className="truncate text-sm text-[var(--nl-text-muted)]">
                {email}
              </p>
            ) : null}
            <p className="text-sm font-medium text-[var(--nl-text-secondary)]">
              {strings.studentBadge}
            </p>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-2 border-t border-[var(--nl-border)] pt-4">
          <span className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--nl-surface-muted)] px-3 py-1.5 text-xs font-bold text-[var(--nl-text-main)]">
            <GraduationCap className="h-3.5 w-3.5 text-[var(--nl-primary)]" />
            Grade {currentGrade}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--nl-surface-muted)] px-3 py-1.5 text-xs font-bold text-[var(--nl-text-main)]">
            <Globe className="h-3.5 w-3.5 text-[var(--nl-primary)]" />
            {MEDIUM_LABEL[medium] ?? medium}
          </span>
        </div>
      </section>

      <section
        className="overflow-hidden rounded-2xl border border-[var(--nl-border)] bg-[var(--nl-surface)]"
        data-testid="profile-settings"
      >
        <div className="border-b border-[var(--nl-border)] px-4 py-3">
          <h3 className="text-sm font-bold text-[var(--nl-text-main)]">
            {t.settingsTitle}
          </h3>
          <p className="text-xs text-[var(--nl-text-muted)]">{t.settingsSub}</p>
        </div>

        <div className="divide-y divide-[var(--nl-border)]">
          {nameLocked ? (
            <div
              className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left"
              data-testid="profile-name-locked"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--nl-surface-selected)] text-[var(--nl-primary)]">
                  <UserRound className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[var(--nl-text-main)]">
                    {displayName}
                  </p>
                  <p className="truncate text-xs text-[var(--nl-text-muted)]">
                    {strings.settingNameLockedSub}
                  </p>
                </div>
              </div>
            </div>
          ) : onOpenNameDialog ? (
            <button
              type="button"
              onClick={onOpenNameDialog}
              data-testid="profile-set-name"
              className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition hover:bg-[var(--nl-surface-muted)]"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--nl-surface-selected)] text-[var(--nl-primary)]">
                  <UserRound className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[var(--nl-text-main)]">
                    {strings.settingNameTitle}
                  </p>
                  <p className="truncate text-xs text-[var(--nl-text-muted)]">
                    {displayName || strings.settingNameSub}
                  </p>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 shrink-0 text-[var(--nl-text-muted)]" />
            </button>
          ) : null}

          <button
            type="button"
            onClick={onOpenGradeDialog}
            data-testid="profile-change-grade"
            className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition hover:bg-[var(--nl-surface-muted)]"
          >
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--nl-surface-selected)] text-[var(--nl-primary)]">
                <GraduationCap className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-bold text-[var(--nl-text-main)]">
                  {strings.settingGradeTitle}
                </p>
                <p className="truncate text-xs text-[var(--nl-text-muted)]">
                  Grade {currentGrade}
                </p>
              </div>
            </div>
            <ChevronRight className="h-4 w-4 shrink-0 text-[var(--nl-text-muted)]" />
          </button>

          <button
            type="button"
            onClick={onOpenMediumDialog}
            data-testid="profile-change-medium"
            className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition hover:bg-[var(--nl-surface-muted)]"
          >
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--nl-surface-selected)] text-[var(--nl-primary)]">
                <Globe className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-bold text-[var(--nl-text-main)]">
                  {strings.settingMediumTitle}
                </p>
                <p className="truncate text-xs text-[var(--nl-text-muted)]">
                  {MEDIUM_LABEL[medium] ?? medium}
                </p>
              </div>
            </div>
            <ChevronRight className="h-4 w-4 shrink-0 text-[var(--nl-text-muted)]" />
          </button>

          <button
            type="button"
            onClick={onOpenSubjectsDialog}
            data-testid="profile-change-subjects"
            className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition hover:bg-[var(--nl-surface-muted)]"
          >
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--nl-surface-selected)] text-[var(--nl-primary)]">
                <BookOpen className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-bold text-[var(--nl-text-main)]">
                  {strings.settingSubjectsTitle}
                </p>
                <p className="truncate text-xs text-[var(--nl-text-muted)]">
                  {subjectsSummary}
                </p>
              </div>
            </div>
            <ChevronRight className="h-4 w-4 shrink-0 text-[var(--nl-text-muted)]" />
          </button>

          {showPasswordSetting && onOpenPasswordDialog ? (
            <button
              type="button"
              onClick={onOpenPasswordDialog}
              className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition hover:bg-[var(--nl-surface-muted)]"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--nl-surface-selected)] text-[var(--nl-primary)]">
                  <KeyRound className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[var(--nl-text-main)]">
                    {strings.settingPasswordTitle}
                  </p>
                  <p className="truncate text-xs text-[var(--nl-text-muted)]">
                    {strings.settingPasswordSub}
                  </p>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 shrink-0 text-[var(--nl-text-muted)]" />
            </button>
          ) : null}

          <Link
            to="/student/help"
            className="flex items-center justify-between gap-3 px-4 py-3 transition hover:bg-[var(--nl-surface-muted)]"
          >
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                <HelpCircle className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-bold text-[var(--nl-text-main)]">
                  {strings.settingHelpTitle}
                </p>
                <p className="truncate text-xs text-[var(--nl-text-muted)]">
                  {t.helpSub}
                </p>
              </div>
            </div>
            <ChevronRight className="h-4 w-4 shrink-0 text-[var(--nl-text-muted)]" />
          </Link>
        </div>

        <div className="border-t border-[var(--nl-border)] p-3">
          <button
            type="button"
            onClick={onLogout}
            data-testid="profile-logout"
            className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-[var(--nl-border)] px-3 text-sm font-bold text-[var(--nl-text-main)] transition hover:bg-[var(--nl-surface-muted)]"
          >
            <LogOut className="h-4 w-4" />
            {t.logout}
          </button>
        </div>
      </section>
    </div>
  );
}
