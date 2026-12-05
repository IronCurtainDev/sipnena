import { Link } from "@tanstack/react-router";
import { Megaphone } from "lucide-react";
import {
  announcementsForStudent,
  pickLocalized,
  resolveActiveStudentId,
  useCoursesStore,
} from "@/data/courses";

export function HomeAnnouncementsStrip() {
  const { store } = useCoursesStore();
  const studentId = resolveActiveStudentId(store.activeStudentId);
  const items = announcementsForStudent(store, studentId).slice(0, 3);
  if (items.length === 0) return null;

  const title = "From your teachers";

  return (
    <section
      aria-label={title}
      className="space-y-2 rounded-2xl border border-[var(--sn-border)] bg-[var(--sn-surface)] p-4"
    >
      <h2 className="flex items-center gap-2 text-sm font-extrabold text-[var(--sn-text-main)]">
        <Megaphone className="h-4 w-4 text-[var(--sn-primary)]" />
        {title}
      </h2>
      <ul className="space-y-2">
        {items.map((item) => {
          const course = item.courseId
            ? store.courses.find((c) => c.id === item.courseId)
            : undefined;
          const body = (
            <>
              <p className="text-sm font-bold text-[var(--sn-text-main)]">
                {pickLocalized(item.message)}
              </p>
              {course ? (
                <p className="mt-0.5 text-xs text-[var(--sn-text-muted)]">
                  {pickLocalized(course.title)}
                </p>
              ) : null}
            </>
          );
          const className =
            "block rounded-xl border border-[var(--sn-border)] bg-[var(--sn-surface-muted)] px-3 py-2.5 hover:bg-[var(--sn-surface-selected)]";
          return (
            <li key={item.id}>
              {item.courseId ? (
                <Link
                  to="/student/courses/$courseId"
                  params={{ courseId: item.courseId }}
                  className={className}
                >
                  {body}
                </Link>
              ) : (
                <Link to="/student/notifications" className={className}>
                  {body}
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
