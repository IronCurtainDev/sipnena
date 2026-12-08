import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { BookOpen, SearchX, Users } from "lucide-react";
import { NenaLokaPortalShell } from "@/features/portal-shell/portal-shell";
import { useStudentTeachers } from "@/features/student/use-student-teachers";
import { normalizeSubjectsList } from "@/lib/subjects";
import { STUDENT_TEACHERS_COPY } from "./strings";
import { TeacherCard } from "./teacher-card";
import {
  TeacherFilterBar,
  type TeacherSortOption,
  type TeacherTrackFilter,
} from "./teacher-filter-bar";
import { useVisibleTeachers } from "./use-visible-teachers";

function getInitialTeacherTrack(): TeacherTrackFilter {
  if (typeof window === "undefined") return "all";
  const track = new URLSearchParams(window.location.search).get("track");
  if (track === "student" || track === "adult") return track;
  return "all";
}

export function StudentTeachersScreen() {
  const teachersQuery = useStudentTeachers();
  const copy = STUDENT_TEACHERS_COPY;
  const [search, setSearch] = useState("");
  const [selectedTrack, setSelectedTrack] = useState<TeacherTrackFilter>(
    getInitialTeacherTrack,
  );
  const [selectedSubject, setSelectedSubject] = useState("all");
  const [selectedMedium, setSelectedMedium] = useState("all");
  const [sortBy, setSortBy] = useState<TeacherSortOption>("courses");

  const teachers = useMemo(
    () => teachersQuery.data?.data ?? [],
    [teachersQuery.data?.data],
  );
  const availableSubjects = useMemo(
    () => normalizeSubjectsList(teachers.flatMap((t) => t.subjects)).sort(),
    [teachers],
  );

  const visible = useVisibleTeachers(teachers, {
    search,
    selectedTrack,
    selectedSubject,
    selectedMedium,
    sortBy,
  });

  const filtering =
    search.trim().length > 0 ||
    selectedTrack !== "all" ||
    selectedSubject !== "all" ||
    selectedMedium !== "all";

  const resetFilters = () => {
    setSearch("");
    setSelectedTrack("all");
    setSelectedSubject("all");
    setSelectedMedium("all");
  };

  return (
    <NenaLokaPortalShell title={copy.pageTitle} roleOverride="student">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-[var(--nl-primary)] sm:text-3xl">
            {copy.heading}
          </h2>
          <p className="mt-1 max-w-2xl text-base text-[var(--nl-text-secondary)]">
            {copy.sub}
          </p>
        </div>
        <Link
          to="/student/courses"
          className="inline-flex min-h-12 items-center gap-2 self-start rounded-xl border border-[var(--nl-border)] bg-[var(--nl-surface)] px-4 text-sm font-bold text-[var(--nl-text-main)] transition hover:bg-[var(--nl-olive)]"
        >
          <BookOpen className="h-4 w-4 text-[var(--nl-primary)]" />
          <span>Browse Courses</span>
        </Link>
      </section>

      <TeacherFilterBar
        search={search}
        onSearchChange={setSearch}
        selectedTrack={selectedTrack}
        onTrackChange={setSelectedTrack}
        selectedSubject={selectedSubject}
        onSubjectChange={setSelectedSubject}
        availableSubjects={availableSubjects}
        selectedMedium={selectedMedium}
        onMediumChange={setSelectedMedium}
        sortBy={sortBy}
        onSortToggle={() =>
          setSortBy((prev) => (prev === "courses" ? "name" : "courses"))
        }
        resultCount={visible.length}
        hasActiveFilters={filtering}
        onResetFilters={resetFilters}
        searchPlaceholder={copy.searchPlaceholder}
      />

      <section className="mt-6 rounded-t-[1.5rem] bg-[var(--nl-olive)]/40 px-0 py-6 sm:py-8">
        {teachersQuery.isLoading ? (
          <p className="text-center text-sm text-[var(--nl-text-secondary)]">
            Loading teachers…
          </p>
        ) : teachers.length === 0 ? (
          <div className="rounded-[2rem] border-2 border-dashed border-[var(--nl-border)] bg-white/70 p-10 text-center">
            <Users className="mx-auto h-10 w-10 text-[var(--nl-primary)] opacity-40" />
            <h3 className="mt-4 text-xl font-extrabold text-[var(--nl-primary)]">
              {copy.emptyTitle}
            </h3>
            <p className="mt-2 text-base text-[var(--nl-text-secondary)]">
              {copy.emptyBody}
            </p>
          </div>
        ) : visible.length === 0 ? (
          <div className="rounded-[2rem] border-2 border-dashed border-[var(--nl-border)] bg-white/70 p-10 text-center">
            <SearchX className="mx-auto h-10 w-10 text-[var(--nl-primary)] opacity-40" />
            <h3 className="mt-4 text-xl font-extrabold text-[var(--nl-primary)]">
              {copy.noResultsTitle}
            </h3>
            <p className="mt-2 text-base text-[var(--nl-text-secondary)]">
              {copy.noResultsBody}
            </p>
          </div>
        ) : (
          <div
            className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3"
            data-testid="student-teachers-grid"
          >
            {visible.map((teacher) => (
              <TeacherCard
                key={teacher.id}
                teacher={teacher}
                copy={copy}
                courseCount={teacher.publishedCourseCount}
              />
            ))}
          </div>
        )}
        {filtering && visible.length > 0 ? (
          <p className="mt-4 text-sm font-semibold text-[var(--nl-text-secondary)]">
            {visible.length} / {teachers.length}
          </p>
        ) : null}
      </section>
    </NenaLokaPortalShell>
  );
}
