import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, BookOpenCheck, Check, Languages } from "lucide-react";
import { NenaLokaOnboardingShell } from "@/components/layout/nenaloka-auth-shell";
import { updateStudentMe } from "@/features/student/api-student-me";
import { syncLocalStudentProfile } from "@/features/student/sync-local-student-profile";
import { formatGrade } from "@/lib/i18n-common";
import type { StudyMedium } from "@/lib/language-types";
import { usePrototypeState } from "@/lib/prototype-state";

interface MediumCard {
  id: StudyMedium;
  badge: string;
  title: string;
  subtitle: string;
  desc: string;
  sampleSubjects: string;
}

const MEDIUMS: MediumCard[] = [
  {
    id: "si",
    badge: "සි",
    title: "Sinhala Medium",
    subtitle: "සිංහල මාධ්‍යය",
    desc: "Video lessons, tutes, and past papers in Sinhala.",
    sampleSubjects: "Mathematics • Science • History",
  },
  {
    id: "ta",
    badge: "த",
    title: "Tamil Medium",
    subtitle: "தமிழ் மொழி மூலம்",
    desc: "Video lessons, tutes, and past papers in Tamil.",
    sampleSubjects: "Mathematics • Science • History",
  },
  {
    id: "en",
    badge: "En",
    title: "English Medium",
    subtitle: "National / Bilingual",
    desc: "Lessons, bilingual glossary, and past papers in English.",
    sampleSubjects: "Mathematics • Science • ICT",
  },
];

const MEDIUM_COPY = {
  brandSubtitle: "School Learning App",
  topBadgeSuffix: "Medium Selection",
  footer: "You can switch study medium anytime from Profile settings.",
  stepPill: "Step 3 of 4 • Study Medium",
  olSuffix: "(G.C.E. O/L)",
  title: "Choose your classroom study medium",
  subtitle:
    "All lessons include glossary terms so you can revise clearly before term tests and O/L exams.",
  profileLink: "Or create student profile first",
  continueBtn: "Pick Subjects",
  langAria: "Change language",
} as const;

export function SelectMediumScreen() {
  const navigate = useNavigate();
  const { state, setMedium } = usePrototypeState();
  const copy = MEDIUM_COPY;
  const gradeLabel = formatGrade("en", state.grade);

  const persistMedium = (medium: StudyMedium) => {
    setMedium(medium);
    void updateStudentMe({ medium })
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
      topBadge={`${gradeLabel} • ${copy.topBadgeSuffix}`}
      footer={copy.footer}
      onBack={() => void navigate({ to: "/select-grade" })}
    >
      <div className="w-full max-w-3xl rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 animate-page-enter">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-2 rounded-full bg-[var(--nl-sage)] px-3 py-1 text-xs font-bold text-[var(--nl-primary)]">
            <Languages className="h-4 w-4" />
            <span>{copy.stepPill}</span>
          </span>
          <span className="rounded-full bg-[var(--nl-olive)] px-3 py-1 text-xs font-bold text-[var(--nl-primary)]">
            {gradeLabel} {state.grade >= 10 ? copy.olSuffix : ""}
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
          className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3"
        >
          {MEDIUMS.map((m) => {
            const active = state.medium === m.id;
            return (
              <button
                key={m.id}
                type="button"
                role="radio"
                aria-checked={active}
                data-testid={`medium-card-${m.id}`}
                onClick={() => persistMedium(m.id)}
                className={`relative flex flex-col justify-between rounded-2xl border p-4 text-left transition ${
                  active
                    ? "border-2 border-[var(--nl-primary)] bg-[var(--nl-olive)]/70 shadow-xs"
                    : "border-slate-200 bg-white hover:border-[var(--nl-moss)]"
                }`}
              >
                <div className="flex items-start justify-between">
                  <span
                    className={`flex h-11 w-11 items-center justify-center rounded-2xl text-base font-extrabold ${
                      active
                        ? "bg-[var(--nl-primary)] text-white"
                        : "bg-[var(--nl-surface-muted)] text-[var(--nl-primary)]"
                    }`}
                  >
                    {m.badge}
                  </span>
                  {active && (
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--nl-primary)] text-white">
                      <Check className="h-3.5 w-3.5 stroke-[3]" />
                    </span>
                  )}
                </div>

                <div className="mt-4 space-y-1">
                  <p className="text-base font-extrabold text-[var(--nl-text-main)]">
                    {m.title}
                  </p>
                  <p className="text-xs font-semibold text-[var(--nl-primary)]">
                    {m.subtitle}
                  </p>
                  <p className="text-xs leading-relaxed text-[var(--nl-text-muted)]">
                    {m.desc}
                  </p>
                </div>

                <div className="mt-3 rounded-xl bg-white/80 px-2.5 py-1.5 text-xs font-semibold text-[var(--nl-text-secondary)]">
                  {m.sampleSubjects}
                </div>
              </button>
            );
          })}
        </div>

        <div className="mt-6 flex flex-col items-center justify-between gap-3 border-t border-slate-200 pt-5 sm:flex-row">
          <Link
            to="/create-account"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--nl-primary)] hover:underline"
          >
            <BookOpenCheck className="h-4 w-4" />
            <span>{copy.profileLink}</span>
          </Link>

          <button
            type="button"
            onClick={() => {
              persistMedium(state.medium);
              void navigate({ to: "/pick-subjects" });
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
