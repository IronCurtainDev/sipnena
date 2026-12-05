import { brand } from "@/lib/brand";
import { useEffect, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { ArrowRight, Check, CheckCircle2, Loader2 } from "lucide-react";
import { PREPARING_STEPS } from "./preparing-data";
import { PreparingCardSidebar } from "./preparing-card-sidebar";

interface Props {
  targetRoute?: string;
  onComplete?: () => void;
}

function getInitialChosenSubjects(): string[] {
  try {
    const stored = localStorage.getItem("sipnena_chosen_subjects");
    if (stored) {
      const parsed = JSON.parse(stored) as string[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // fallback
  }
  return ["maths", "science", "ict"];
}

export function PreparingCoursesLoadingScreen({
  targetRoute = "/home",
  onComplete,
}: Props) {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(0);
  const [progress, setProgress] = useState(12);
  const [isReady, setIsReady] = useState(false);
  const [chosenSubjectIds] = useState<string[]>(getInitialChosenSubjects);

  useEffect(() => {
    // A realistic 9-second pacing across all 4 stages:
    // Step 0: 0s - 2.5s (progress 25%)
    // Step 1: 2.5s - 5.2s (progress 50%)
    // Step 2: 5.2s - 7.6s (progress 75%)
    // Step 3: 7.6s - 9.0s (progress 100% -> ready state)
    const intervals = [2500, 2700, 2400, 1400];
    let totalElapsed = 0;

    const timers = intervals.map((duration, index) => {
      totalElapsed += duration;
      return setTimeout(() => {
        setCurrentStep(index);
        setProgress(Math.min(25 * (index + 1), 100));

        if (index === intervals.length - 1) {
          setIsReady(true);
        }
      }, totalElapsed);
    });

    return () => {
      timers.forEach((t) => clearTimeout(t));
    };
  }, []);

  const handleFinish = () => {
    if (onComplete) {
      onComplete();
    } else {
      void navigate({ to: targetRoute });
    }
  };

  const progressBucket =
    progress >= 100 ? 100 : progress >= 75 ? 75 : progress >= 50 ? 50 : 25;

  return (
    <div className="sipnena-onboarding min-h-screen flex flex-col justify-between bg-[var(--sn-auth-bg)]">
      {/* Header */}
      <header className="w-full bg-white/95 backdrop-blur border-b border-[var(--sn-border)] px-4 sm:px-8 h-14 sm:h-16 flex items-center justify-between">
        <div>
          <span className="text-sm sm:text-base font-black text-[var(--sn-text-main)] tracking-tight block">
            {brand.name}
          </span>
          <span className="text-xs text-[var(--sn-text-muted)] font-medium hidden min-[480px]:block">
            School Learning App
          </span>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 w-full max-w-4xl mx-auto px-4 py-6 sm:py-10 flex items-center justify-center">
        <div className="w-full grid grid-cols-1 md:grid-cols-12 gap-6 bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden p-6 sm:p-8 animate-page-enter">
          <PreparingCardSidebar chosenSubjectIds={chosenSubjectIds} />

          <div className="md:col-span-7 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="space-y-2">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--sn-sage)] text-[var(--sn-primary)] text-xs font-semibold">
                  <Check className="w-3.5 h-3.5 text-amber-500" />
                  <span>
                    {isReady ? "Setup Complete!" : "Preparing your study space"}
                  </span>
                </div>

                <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight leading-snug">
                  {isReady
                    ? "Your lessons are ready!"
                    : "Getting your lessons ready..."}
                </h1>
                <p className="text-xs sm:text-sm text-slate-500">
                  {isReady
                    ? "Short notes and practice exercises are ready."
                    : "Please wait a few seconds..."}
                </p>
              </div>

              {/* Progress Bar */}
              <div className="space-y-1.5">
                <div
                  className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden"
                  role="progressbar"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={progress}
                  aria-label="Preparation progress"
                >
                  <div
                    className="sn-progress bg-[var(--sn-primary)] h-full rounded-full transition-all duration-700 ease-out"
                    data-progress={progressBucket}
                  />
                </div>
                <div className="flex justify-between items-center text-xs text-slate-500 font-semibold">
                  <span>{brand.name} Learning Engine</span>
                  <span className="text-[var(--sn-primary)]">{progress}%</span>
                </div>
              </div>

              {/* Steps */}
              <div className="space-y-3 pt-2">
                {PREPARING_STEPS.map((step, idx) => {
                  const isDone = idx < currentStep || isReady;
                  const isCurrent = idx === currentStep && !isReady;
                  return (
                    <div
                      key={step}
                      className={`flex items-start gap-3 p-2.5 rounded-xl transition-all duration-300 ${
                        isDone
                          ? "bg-emerald-50/70 text-emerald-900 border border-emerald-100"
                          : isCurrent
                            ? "bg-[var(--sn-olive)]/70 text-[var(--sn-text-main)] border border-[var(--sn-border)]"
                            : "text-slate-400 opacity-60"
                      }`}
                    >
                      {isDone ? (
                        <span className="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0 mt-0.5">
                          <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                        </span>
                      ) : isCurrent ? (
                        <span className="w-5 h-5 rounded-full bg-[var(--sn-primary)] text-[var(--sn-cream)] flex items-center justify-center shrink-0 mt-0.5">
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        </span>
                      ) : (
                        <span className="w-5 h-5 rounded-full bg-slate-200 text-slate-500 flex items-center justify-center shrink-0 mt-0.5 text-xs font-bold">
                          {idx + 1}
                        </span>
                      )}
                      <div className="min-w-0 flex-1">
                        <span className="text-xs sm:text-sm font-semibold leading-snug block">
                          {step}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Action CTA */}
            <div className="pt-2">
              {isReady ? (
                <button
                  type="button"
                  onClick={handleFinish}
                  className="w-full min-h-[48px] rounded-xl font-bold flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white transition-all shadow-sm active:scale-[0.99] cursor-pointer animate-page-enter"
                >
                  <CheckCircle2 className="w-5 h-5" />
                  <span>Start Learning Now!</span>
                  <ArrowRight className="w-4 h-4 ml-1" />
                </button>
              ) : (
                <div className="space-y-2">
                  <div className="flex items-center justify-center gap-2 py-1.5 text-xs font-medium text-slate-500">
                    <Loader2 className="w-4 h-4 animate-spin text-[var(--sn-primary)]" />
                    <span>Finalizing short notes & exercises...</span>
                  </div>
                  <div className="text-center">
                    <button
                      type="button"
                      onClick={handleFinish}
                      className="text-xs font-semibold text-[var(--sn-primary)] hover:underline"
                    >
                      Skip setup & go to Home
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="py-4 text-center text-xs text-slate-500">
        Made for School Students, A/L & Adult Learners • Easy & Focused
        Learning
      </footer>
    </div>
  );
}
