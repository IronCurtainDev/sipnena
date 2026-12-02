import { useState, type FormEvent } from "react";
import {
  pickLocalized,
  type Course,
  type CourseVisibility,
  type Grade,
  type Medium,
} from "@/data/courses";
import {
  formatGrade,
  formatMedium,
  formatSubject,
  TERM_NAME_MAP,
} from "@/lib/i18n-common";
import type { AppLanguage } from "@/lib/language";
import { CourseCoverField } from "./course-cover-field";
import type { TeacherCourseCopy } from "./course-strings";
import { TEACHER_COPY } from "./strings";

const SUBJECTS = ["Science", "Mathematics", "ICT", "History"] as const;
const MEDIUMS: Medium[] = ["si", "ta", "en"];

interface CourseInfoPanelProps {
  lang: AppLanguage;
  copy: TeacherCourseCopy;
  course: Course;
  onSave: (patch: Partial<Course>) => void;
}

export function CourseInfoPanel({
  lang,
  copy,
  course,
  onSave,
}: CourseInfoPanelProps) {
  const shared = TEACHER_COPY[lang];
  const [editLang, setEditLang] = useState<AppLanguage>(lang);
  const [title, setTitle] = useState(pickLocalized(course.title, editLang));
  const [description, setDescription] = useState(
    pickLocalized(course.description, editLang),
  );
  const [subject, setSubject] = useState(course.subject);
  const [grade, setGrade] = useState<Grade>(course.grade);
  const [medium, setMedium] = useState<Medium>(course.medium);
  const [term, setTerm] = useState<1 | 2 | 3>(course.term);
  const [visibility, setVisibility] = useState<CourseVisibility>(
    course.visibility,
  );
  const [coverImageUrl, setCoverImageUrl] = useState(course.coverImageUrl);

  const switchLang = (next: AppLanguage) => {
    setEditLang(next);
    setTitle(course.title[next] ?? "");
    setDescription(course.description[next] ?? "");
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSave({
      title: { ...course.title, [editLang]: title.trim() },
      description: { ...course.description, [editLang]: description.trim() },
      subject,
      grade,
      medium,
      term,
      visibility,
      isFree: true,
      priceLkr: null,
      coverImageUrl,
    });
  };

  return (
    <form
      key={course.id}
      onSubmit={handleSubmit}
      className="space-y-4 rounded-2xl border border-[var(--sn-border)] bg-[var(--sn-surface)] p-5"
      data-testid="teacher-course-info"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-bold text-[var(--sn-text-secondary)]">
          Language tab
        </span>
        <div className="flex rounded-xl border border-[var(--sn-border)] p-0.5">
          {(["si", "ta", "en"] as const).map((code) => (
            <button
              key={code}
              type="button"
              onClick={() => switchLang(code)}
              className={`min-h-10 rounded-lg px-3 text-xs font-bold uppercase ${
                editLang === code
                  ? "bg-[var(--sn-primary)] text-white"
                  : "text-[var(--sn-text-muted)]"
              }`}
            >
              {code}
            </button>
          ))}
        </div>
      </div>

      <label className="block space-y-1 text-sm font-bold">
        <span>
          {copy.titleField} ({editLang.toUpperCase()})
        </span>
        <input
          type="text"
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="min-h-12 w-full rounded-xl border border-[var(--sn-border)] px-3 text-base"
        />
      </label>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <label className="space-y-1 text-sm font-bold">
          <span>{shared.subjectField}</span>
          <select
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="min-h-12 w-full rounded-xl border border-[var(--sn-border)] bg-[var(--sn-surface)] px-2 text-base"
          >
            {SUBJECTS.map((sub) => (
              <option key={sub} value={sub}>
                {formatSubject(lang, sub)}
              </option>
            ))}
          </select>
        </label>
        <label className="space-y-1 text-sm font-bold">
          <span>{shared.gradeField}</span>
          <select
            value={grade}
            onChange={(e) => setGrade(Number(e.target.value) as Grade)}
            className="min-h-12 w-full rounded-xl border border-[var(--sn-border)] bg-[var(--sn-surface)] px-2 text-base"
          >
            {[6, 7, 8, 9, 10, 11].map((g) => (
              <option key={g} value={g}>
                {formatGrade(lang, g)}
              </option>
            ))}
          </select>
        </label>
        <label className="space-y-1 text-sm font-bold">
          <span>{copy.mediumField}</span>
          <select
            value={medium}
            onChange={(e) => setMedium(e.target.value as Medium)}
            className="min-h-12 w-full rounded-xl border border-[var(--sn-border)] bg-[var(--sn-surface)] px-2 text-base"
          >
            {MEDIUMS.map((m) => (
              <option key={m} value={m}>
                {formatMedium(lang, m)}
              </option>
            ))}
          </select>
        </label>
        <label className="space-y-1 text-sm font-bold">
          <span>Term</span>
          <select
            value={term}
            onChange={(e) => setTerm(Number(e.target.value) as 1 | 2 | 3)}
            className="min-h-12 w-full rounded-xl border border-[var(--sn-border)] bg-[var(--sn-surface)] px-2 text-base"
          >
            <option value={1}>{TERM_NAME_MAP["Term 1"][lang]}</option>
            <option value={2}>{TERM_NAME_MAP["Term 2"][lang]}</option>
            <option value={3}>{TERM_NAME_MAP["Term 3"][lang]}</option>
          </select>
        </label>
      </div>

      <label className="block space-y-1 text-sm font-bold">
        <span>Who can see this course?</span>
        <select
          value={visibility}
          onChange={(e) => setVisibility(e.target.value as CourseVisibility)}
          className="min-h-12 w-full rounded-xl border border-[var(--sn-border)] bg-[var(--sn-surface)] px-2 text-base"
        >
          <option value="public">
            Public — anyone can find it and start after creating an account
          </option>
          <option value="assigned">
            Assigned only — visible only to students you add
          </option>
        </select>
        <span className="block text-xs font-medium text-[var(--sn-text-muted)]">
          {visibility === "public"
            ? "This course appears in every student's catalogue."
            : "This course stays hidden until you add a student to it."}
        </span>
      </label>

      <label className="block space-y-1 text-sm font-bold">
        <span>
          {copy.descriptionField} ({editLang.toUpperCase()})
        </span>
        <textarea
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full rounded-xl border border-[var(--sn-border)] p-3 text-base"
        />
      </label>

      <CourseCoverField
        label={copy.coverImageField}
        hint={copy.coverImageHint}
        clearLabel={copy.coverImageClear}
        value={coverImageUrl}
        onChange={setCoverImageUrl}
      />

      <button
        type="submit"
        className="min-h-12 rounded-xl bg-[var(--sn-primary)] px-5 text-sm font-bold text-white"
      >
        {copy.saveCourseInfoBtn}
      </button>
    </form>
  );
}
