import { useState } from "react";
import {
  makeLocalized,
  pickLocalized,
  upsertQuestionInBank,
  useCoursesStore,
  type Grade,
} from "@/data/courses";
import { formatGrade, formatSubject } from "@/lib/i18n-common";
import type { AppLanguage } from "@/lib/language";

export function QuestionBankTab({
  lang,
  onToast,
}: {
  lang: AppLanguage;
  onToast: (msg: string) => void;
}) {
  const { store } = useCoursesStore();
  const [subjectFilter, setSubjectFilter] = useState("all");
  const [gradeFilter, setGradeFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [newPrompt, setNewPrompt] = useState("");
  const [newOptA, setNewOptA] = useState("");
  const [newOptB, setNewOptB] = useState("");

  const filtered = store.questions.filter((q) => {
    if (subjectFilter !== "all" && q.subject !== subjectFilter) return false;
    if (gradeFilter !== "all" && String(q.grade) !== gradeFilter) return false;
    const query = search.trim().toLowerCase();
    if (!query) return true;
    return [q.prompt.en, q.prompt.si, q.prompt.ta, q.subject]
      .filter(Boolean)
      .join(" ")
      .toLowerCase()
      .includes(query);
  });

  const handleQuickAdd = () => {
    if (!newPrompt.trim() || !newOptA.trim() || !newOptB.trim()) return;
    upsertQuestionInBank({
      id: `q-${Date.now()}`,
      prompt: makeLocalized(newPrompt.trim()),
      options: [makeLocalized(newOptA.trim()), makeLocalized(newOptB.trim())],
      correctIndex: 0,
      explanation: makeLocalized("Check textbook summary."),
      subject: "Science",
      grade: 8 as Grade,
      source: "teacher",
      difficulty: 2,
    });
    setNewPrompt("");
    setNewOptA("");
    setNewOptB("");
    onToast("Added question to bank");
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 rounded-2xl border border-[var(--sn-border)] bg-[var(--sn-surface)] p-4 sm:grid-cols-4">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search questions..."
          className="col-span-2 min-h-11 rounded-xl border border-[var(--sn-border)] px-3 text-sm"
        />
        <select
          value={subjectFilter}
          onChange={(e) => setSubjectFilter(e.target.value)}
          className="min-h-11 rounded-xl border border-[var(--sn-border)] bg-[var(--sn-surface)] px-2 text-sm"
        >
          <option value="all">All Subjects</option>
          <option value="Science">Science</option>
          <option value="Mathematics">Mathematics</option>
          <option value="ICT">ICT</option>
        </select>
        <select
          value={gradeFilter}
          onChange={(e) => setGradeFilter(e.target.value)}
          className="min-h-11 rounded-xl border border-[var(--sn-border)] bg-[var(--sn-surface)] px-2 text-sm"
        >
          <option value="all">All Grades</option>
          {[6, 7, 8, 9, 10, 11].map((g) => (
            <option key={g} value={g}>
              {formatGrade(lang, g)}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-[var(--sn-border)] bg-[var(--sn-cream)] p-4 sm:grid-cols-12">
        <input
          type="text"
          value={newPrompt}
          onChange={(e) => setNewPrompt(e.target.value)}
          placeholder="Quick-add question prompt..."
          className="min-h-11 rounded-xl border border-[var(--sn-border)] bg-white px-3 text-sm sm:col-span-6"
        />
        <input
          type="text"
          value={newOptA}
          onChange={(e) => setNewOptA(e.target.value)}
          placeholder="Correct option A"
          className="min-h-11 rounded-xl border border-[var(--sn-border)] bg-white px-3 text-sm sm:col-span-2"
        />
        <input
          type="text"
          value={newOptB}
          onChange={(e) => setNewOptB(e.target.value)}
          placeholder="Distractor B"
          className="min-h-11 rounded-xl border border-[var(--sn-border)] bg-white px-3 text-sm sm:col-span-2"
        />
        <button
          type="button"
          onClick={handleQuickAdd}
          className="min-h-11 rounded-xl bg-[var(--sn-primary)] px-3 text-xs font-bold text-white sm:col-span-2"
        >
          Add
        </button>
      </div>

      <ul className="space-y-2">
        {filtered.map((q) => (
          <li
            key={q.id}
            className="rounded-2xl border border-[var(--sn-border)] bg-[var(--sn-surface)] p-4"
          >
            <p className="text-xs font-bold text-[var(--sn-primary)]">
              {formatGrade(lang, q.grade)} · {formatSubject(lang, q.subject)}
            </p>
            <p className="mt-1.5 text-base font-bold text-[var(--sn-text-main)]">
              {pickLocalized(q.prompt, lang)}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}
