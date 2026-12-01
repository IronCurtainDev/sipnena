import { EmptyQuizView } from "./empty-quiz-view";
import { DesktopQuizView } from "./desktop-quiz-view";
import { MobileQuizView } from "./mobile-quiz-view";
import { useQuizPlay } from "./use-quiz-play";

export function SipNenaQuizScreen() {
  const play = useQuizPlay();

  if (!play.question) {
    return <EmptyQuizView lang={play.lang} title={play.t.quizHeaderTitle} />;
  }

  return (
    <div className="sipnena-onboarding flex min-h-svh flex-col bg-slate-50 font-sans text-slate-900 antialiased">
      <div className="block lg:hidden">
        <MobileQuizView
          t={play.t}
          lang={play.lang}
          onLanguageChange={play.handleLanguageChange}
          isStarted={play.isStarted}
          onStart={play.handleStart}
          onReviewNotes={() => void play.navigate(play.lessonPath)}
          question={play.question}
          selectedOption={play.selectedOption}
          onSelectOption={play.handleSelectOption}
          isChecked={play.isChecked}
          onCheck={play.handleCheck}
          onNext={play.handleNext}
          onBack={() => {
            if (play.isStarted) play.handleExitQuestions();
            else void play.navigate({ to: "/courses" });
          }}
          onNavTab={play.handleNavTab}
        />
      </div>

      <DesktopQuizView
        t={play.t}
        lang={play.lang}
        onLanguageChange={play.handleLanguageChange}
        activeNav={play.activeNav}
        onNavTab={play.handleNavTab}
        isStarted={play.isStarted}
        onStart={play.handleStart}
        onReviewNotes={() => void play.navigate(play.lessonPath)}
        question={play.question}
        selectedOption={play.selectedOption}
        onSelectOption={play.handleSelectOption}
        isChecked={play.isChecked}
        onCheck={play.handleCheck}
        onNext={play.handleNext}
        onBackToCourse={() => void play.navigate({ to: "/courses" })}
      />

      {play.toastMsg ? (
        <aside
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-xs font-semibold text-white shadow-2xl"
        >
          {play.toastMsg}
        </aside>
      ) : null}
    </div>
  );
}
