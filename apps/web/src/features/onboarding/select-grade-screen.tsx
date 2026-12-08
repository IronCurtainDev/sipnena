import { brand } from "@/lib/brand";
import { useNavigate } from "@tanstack/react-router";
import { ArrowRight, Check, GraduationCap, ShieldCheck } from "lucide-react";
import { NenaLokaOnboardingShell } from "@/components/layout/nenaloka-auth-shell";
import { updateStudentMe } from "@/features/student/api-student-me";
import { syncLocalStudentProfile } from "@/features/student/sync-local-student-profile";
import { formatGrade } from "@/lib/i18n-common";
import { usePrototypeState } from "@/lib/prototype-state";

interface GradeCardInfo {
  grade: number;
  sub: string;
  isOL: boolean;
}

const GRADES: GradeCardInfo[] = [
  {
    grade: 6,
    sub: "Junior Secondary Start",
    isOL: false,
  },
  {
    grade: 7,
    sub: "Core Foundations",
    isOL: false,
  },
  {
    grade: 8,
    sub: "Term Test & SBA Prep",
    isOL: false,
  },
  {
    grade: 9,
    sub: "Pre-O/L Bridge Year",
    isOL: false,
  },
  {
    grade: 10,
    sub: "G.C.E. O/L Part I Syllabus",
    isOL: true,
  },
  {
    grade: 11,
    sub: "G.C.E. O/L Exam Year",
    isOL: true,
  },
];

const GRADE_COPY = {
  brandSubtitle: "School Learning App",
  topBadge: "School & General Learning • Grades 6–11 & Beyond",
  footer: "Made for School Students, A/L & Adult Learners",
  stepPill: "Step 2 of 4 • School Grade",
  nieAligned: `${brand.name} 2026 Aligned`,
  olBadge: "G.C.E. O/L",
  title: "Select your school grade",
  subtitle:
    "We tailor your lessons, tutes, and past papers to the school syllabus.",
  olHint: "Grades 10–11 unlock Core + Basket 1, 2 & 3 O/L subjects.",
  regularHint: "Includes Sinhala, Tamil, and English medium school units.",
  continueBtn: "Continue to Medium",
  langAria: "Change language",
} as const;

export function SelectGradeScreen() {
  const navigate = useNavigate();
  const { state, setGrade } = usePrototypeState();
  const copy = GRADE_COPY;

  const persistGrade = (grade: number) => {
    setGrade(grade);
    void updateStudentMe({
      grade: grade as 6 | 7 | 8 | 9 | 10 | 11,
    })
      .then((profile) => {
        syncLocalStudentProfile({
          grade: profile.grade,
          medium: profile.medium,
        });
      })
      .catch(() => undefined);
  };

  return (
    <NenaLokaOnboardingShell
      brandSubtitle={copy.brandSubtitle}
      topBadge={copy.topBadge}
      footer={copy.footer}
      onBack={() => void navigate({ to: "/create-account" })}
    >
      <div className="w-full max-w-3xl rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 animate-page-enter">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-2 rounded-full bg-[var(--nl-sage)] px-3 py-1 text-xs font-bold text-[var(--nl-primary)]">
            <GraduationCap className="h-4 w-4" />
            <span>{copy.stepPill}</span>
          </span>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
            <ShieldCheck className="h-4 w-4" />
            <span>{copy.nieAligned}</span>
          </span>
        </div>

        <h1 className="mt-4 text-2xl font-extrabold text-[var(--nl-text-main)] sm:text-3xl">
          {copy.title}
        </h1>
        <p className="mt-1 text-sm text-[var(--nl-text-secondary)]">
          {copy.subtitle}
        </p>

        <div
          role="radiogroup"
          aria-label={copy.title}
          className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3"
        >
          {GRADES.map((item) => {
            const active = state.grade === item.grade;
            return (
              <button
                key={item.grade}
                type="button"
                role="radio"
                aria-checked={active}
                data-testid={`grade-card-${item.grade}`}
                onClick={() => persistGrade(item.grade)}
                className={`relative flex min-h-[124px] flex-col justify-between rounded-2xl border p-4 text-left transition ${
                  active
                    ? "border-2 border-[var(--nl-primary)] bg-[var(--nl-olive)]/70 shadow-xs"
                    : "border-slate-200 bg-white hover:border-[var(--nl-moss)]"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span
                    className={`flex h-10 w-10 items-center justify-center rounded-xl text-base font-black ${
                      active
                        ? "bg-[var(--nl-primary)] text-white"
                        : "bg-[var(--nl-surface-muted)] text-[var(--nl-primary)]"
                    }`}
                  >
                    {item.grade}
                  </span>
                  {item.isOL ? (
                    <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-extrabold text-amber-900">
                      {copy.olBadge}
                    </span>
                  ) : active ? (
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--nl-primary)] text-white">
                      <Check className="h-3.5 w-3.5 stroke-[3]" />
                    </span>
                  ) : null}
                </div>

                <div className="mt-3">
                  <p className="text-base font-extrabold text-[var(--nl-text-main)]">
                    {formatGrade("en", item.grade)}
                  </p>
                  <p className="mt-0.5 text-xs text-[var(--nl-text-muted)]">
                    {item.sub}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        <div className="mt-6 flex flex-col items-center justify-between gap-3 border-t border-slate-200 pt-5 sm:flex-row">
          <p className="text-xs font-medium text-[var(--nl-text-secondary)]">
            {state.grade >= 10 ? copy.olHint : copy.regularHint}
          </p>
          <button
            type="button"
            onClick={() => {
              persistGrade(state.grade);
              void navigate({ to: "/select-medium" });
            }}
            className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[var(--nl-primary)] px-6 text-sm font-bold text-white shadow-sm hover:bg-[var(--nl-primary-hover)] sm:w-auto"
          >
            <span>{copy.continueBtn}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </NenaLokaOnboardingShell>
  );
}
