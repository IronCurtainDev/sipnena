import type { Course } from "@repo/contracts";
import { CoursesLibraryEmpty } from "./courses-library-empty";
import type { TeacherCourseCopy } from "./course-strings";
import { TeacherCourseCard } from "./teacher-course-card";

type Props = {
  copy: TeacherCourseCopy;
  loading: boolean;
  errorMessage?: string;
  filtered: Course[];
  emptyKind: "none" | "nomatch";
  onCreate: () => void;
  onClearFilters: () => void;
  onDuplicate: (course: Course, medium: Course["medium"]) => void;
  onDelete: (course: Course) => void;
};

export function CoursesLibraryList({
  copy,
  loading,
  errorMessage,
  filtered,
  emptyKind,
  onCreate,
  onClearFilters,
  onDuplicate,
  onDelete,
}: Props) {
  if (loading) {
    return (
      <p className="text-sm text-[var(--nl-text-secondary)]">
        Loading courses…
      </p>
    );
  }
  if (errorMessage) {
    return (
      <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
        {errorMessage}
      </p>
    );
  }
  if (filtered.length === 0) {
    return (
      <CoursesLibraryEmpty
        copy={copy}
        kind={emptyKind}
        onCreate={onCreate}
        onClearFilters={onClearFilters}
      />
    );
  }
  return (
    <div
      className="grid grid-cols-1 gap-4 md:grid-cols-2 2xl:grid-cols-3"
      data-testid="teacher-course-list"
    >
      {filtered.map((course) => (
        <TeacherCourseCard
          key={course.id}
          copy={copy}
          course={course}
          onDuplicate={onDuplicate}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}
