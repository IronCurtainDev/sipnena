interface TestTeacherHintProps {
  onFill: () => void;
  onFillStudent: () => void;
}

export function TestTeacherHint({
  onFill,
  onFillStudent,
}: TestTeacherHintProps) {
  return (
    <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3">
      <div className="flex items-center justify-between gap-2.5">
        <div className="text-xs leading-snug text-slate-600">
          <span className="font-semibold text-slate-800">Test Teacher:</span>{" "}
          <code>teacher@sipnena.test</code> / <code>password123</code>
          <span className="block text-slate-500">
            Studio portal + AiyoQuiz live host
          </span>
        </div>
        <button
          type="button"
          data-testid="fill-test-teacher"
          onClick={onFill}
          className="min-h-8 shrink-0 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
        >
          Fill
        </button>
      </div>
      <div className="flex items-center justify-between gap-2.5 border-t border-slate-200 pt-2">
        <div className="text-xs leading-snug text-slate-600">
          <span className="font-semibold text-slate-800">Test Student:</span>{" "}
          <code>student@sipnena.test</code> / <code>password123</code>
        </div>
        <button
          type="button"
          data-testid="fill-test-student"
          onClick={onFillStudent}
          className="min-h-8 shrink-0 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
        >
          Fill
        </button>
      </div>
    </div>
  );
}
