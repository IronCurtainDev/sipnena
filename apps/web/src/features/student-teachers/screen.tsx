import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { BookOpen, SearchX, Users } from "lucide-react";
import { useCoursesStore } from "@/data/courses";
import { SipNenaPortalShell } from "@/features/portal-shell/portal-shell";
import { usePrototypeState } from "@/lib/prototype-state";
import { normalizeSubject, normalizeSubjectsList } from "@/lib/subjects";
import { STUDENT_TEACHERS_COPY } from "./strings";
import { TeacherCard } from "./teacher-card";
import {
  TeacherFilterBar,
  type TeacherSortOption,
  type TeacherTrackFilter,
} from "./teacher-filter-bar";

function getInitialTeacherTrack(): TeacherTrackFilter {
  if (typeof window === "undefined") return "all";
  const track = new URLSearchParams(window.location.search).get("track");
  if (track === "student" || track === "adult") return track;
  return "all";
}

export function StudentTeachersScreen() {
  const { store } = useCoursesStore();
  const { state } = usePrototypeState();
  const copy = STUDENT_TEACHERS_COPY;
  const [search, setSearch] = useState("");
  const [selectedTrack, setSelectedTrack] = useState<TeacherTrackFilter>(
    getInitialTeacherTrack,
  );
  const [selectedSubject, setSelectedSubject] = useState("all");
  const [selectedMedium, setSelectedMedium] = useState("all");
  const [sortBy, setSortBy] = useState<TeacherSortOption>("courses");

  const teachers = useMemo(
    () => store.teachers.filter((teacher) => teacher.status === "active"),
    [store.teachers],
  );

  const courseCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const course of store.courses) {
      map.set(course.teacherId, (map.get(course.teacherId) ?? 0) + 1);
    }
    return map;
  }, [store.courses]);

  const sessionCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const session of state.teacherLiveSessions) {
      map.set(session.teacherId, (map.get(session.teacherId) ?? 0) + 1);
    }
    return map;
  }, [state.teacherLiveSessions]);

  const availableSubjects = useMemo(() => {
    return normalizeSubjectsList(teachers.flatMap((t) => t.subjects)).sort();
  }, [teachers]);

  const teacherMeta = useMemo(() => {
    const mediums = new Map<string, Set<string>>();
    const audiences = new Map<string, Set<"student" | "adult">>();
    for (const course of store.courses) {
      if (course.status !== "published" || course.visibility === "assigned") {
        continue;
      }
      if (!mediums.has(course.teacherId))
        mediums.set(course.teacherId, new Set());
      mediums.get(course.teacherId)!.add(course.medium);
      if (!audiences.has(course.teacherId)) {
        audiences.set(course.teacherId, new Set());
      }
      audiences.get(course.teacherId)!.add(course.audience ?? "student");
    }
    return { mediums, audiences };
  }, [store.courses]);

  const query = search.trim().toLowerCase();
  const visible = useMemo(() => {
    const list = teachers.filter((teacher) => {
      if (selectedTrack !== "all") {
        const tracks = teacherMeta.audiences.get(teacher.id);
        if (!tracks || !tracks.has(selectedTrack)) return false;
      }
      if (
        selectedSubject !== "all" &&
        !teacher.subjects.some(
          (subject) =>
            normalizeSubject(subject).toLowerCase() ===
            selectedSubject.toLowerCase(),
        )
      ) {
        return false;
      }
      if (selectedMedium !== "all") {
        const meds = teacherMeta.mediums.get(teacher.id);
        if (!meds || !meds.has(selectedMedium)) return false;
      }
      if (!query) return true;
      if (teacher.name.toLowerCase().includes(query)) return true;
      return teacher.subjects.some((subject) =>
        subject.toLowerCase().includes(query),
      );
    });
    return [...list].sort((a, b) => {
      if (sortBy === "name") return a.name.localeCompare(b.name);
      return (courseCounts.get(b.id) ?? 0) - (courseCounts.get(a.id) ?? 0);
    });
  }, [
    teachers,
    selectedTrack,
    selectedSubject,
    selectedMedium,
    query,
    sortBy,
    teacherMeta,
    courseCounts,
  ]);

  const filtering =
    query.length > 0 ||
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
    <SipNenaPortalShell title={copy.pageTitle} roleOverride="student">
      <section className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-[var(--sn-primary)] sm:text-3xl">
            {copy.heading}
          </h2>
          <p className="mt-1 max-w-2xl text-sm text-[var(--sn-text-secondary)] sm:text-base">
            {copy.sub}
          </p>
        </div>
        <Link
          to="/student/courses"
          className="inline-flex min-h-11 items-center gap-2 self-start rounded-xl border border-[var(--sn-border)] bg-[var(--sn-surface)] px-4 text-sm font-bold text-[var(--sn-text-main)] transition hover:bg-[var(--sn-olive)]"
        >
          <BookOpen className="h-4 w-4 text-[var(--sn-primary)]" />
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

      <section className="mt-6 rounded-t-[1.5rem] bg-[var(--sn-olive)]/40 px-0 py-6 sm:py-8">
        {teachers.length === 0 ? (
          <div className="rounded-[2rem] border-2 border-dashed border-[var(--sn-border)] bg-white/70 p-10 text-center">
            <Users className="mx-auto h-10 w-10 text-[var(--sn-primary)] opacity-40" />
            <h3 className="mt-4 text-xl font-extrabold text-[var(--sn-primary)]">
              {copy.emptyTitle}
            </h3>
            <p className="mt-2 text-base text-[var(--sn-text-secondary)]">
              {copy.emptyBody}
            </p>
          </div>
        ) : visible.length === 0 ? (
          <div className="rounded-[2rem] border-2 border-dashed border-[var(--sn-border)] bg-white/70 p-10 text-center">
            <SearchX className="mx-auto h-10 w-10 text-[var(--sn-primary)] opacity-40" />
            <h3 className="mt-4 text-xl font-extrabold text-[var(--sn-primary)]">
              {copy.noResultsTitle}
            </h3>
            <p className="mt-2 text-base text-[var(--sn-text-secondary)]">
              {copy.noResultsBody}
            </p>
          </div>
        ) : (
          <div
            className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3"
            data-testid="student-teachers-grid"
          >
            {visible.map((teacher) => (
              <TeacherCard
                key={teacher.id}
                teacher={teacher}
                copy={copy}
                courseCount={courseCounts.get(teacher.id) ?? 0}
                sessionCount={sessionCounts.get(teacher.id) ?? 0}
              />
            ))}
          </div>
        )}
        {filtering && visible.length > 0 ? (
          <p className="mt-4 text-sm font-semibold text-[var(--sn-text-secondary)]">
            {visible.length} / {teachers.length}
          </p>
        ) : null}
      </section>
    </SipNenaPortalShell>
  );
}
