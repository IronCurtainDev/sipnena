import { useMemo, useState } from "react";
import { Search, SearchX, Users } from "lucide-react";
import { useCoursesStore } from "@/data/courses";
import { SipNenaPortalShell } from "@/features/portal-shell/portal-shell";
import { useSipNenaLanguage } from "@/features/portal-shell/use-sipnena-lang";
import { usePrototypeState } from "@/lib/prototype-state";
import { STUDENT_TEACHERS_COPY } from "./strings";
import { TeacherCard } from "./teacher-card";

export function StudentTeachersScreen() {
  const [lang, setLang] = useSipNenaLanguage();
  const { store } = useCoursesStore();
  const { state } = usePrototypeState();
  const copy = STUDENT_TEACHERS_COPY[lang];
  const [search, setSearch] = useState("");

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

  const query = search.trim().toLowerCase();
  const visible = teachers.filter((teacher) => {
    if (!query) return true;
    if (teacher.name.toLowerCase().includes(query)) return true;
    return teacher.subjects.some((subject) =>
      subject.toLowerCase().includes(query),
    );
  });

  const filtering = query.length > 0;

  return (
    <SipNenaPortalShell
      lang={lang}
      onLanguageChange={setLang}
      title={copy.pageTitle}
    >
      <section className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-[var(--sn-primary)] sm:text-3xl">
            {copy.heading}
          </h2>
          <p className="mt-1 max-w-2xl text-sm text-[var(--sn-text-secondary)] sm:text-base">
            {copy.sub}
          </p>
        </div>
      </section>

      <section className="mt-5">
        <label
          className="relative block max-w-2xl"
          htmlFor="student-teacher-search"
        >
          <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[var(--sn-text-muted)]" />
          <input
            id="student-teacher-search"
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={copy.searchPlaceholder}
            data-testid="student-teacher-search"
            className="h-14 w-full rounded-2xl border border-[var(--sn-border)] bg-white pl-12 pr-4 text-base shadow-xs outline-none focus:ring-2 focus:ring-[var(--sn-primary)]"
          />
        </label>
      </section>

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
