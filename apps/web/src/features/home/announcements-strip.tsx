import { Link } from "@tanstack/react-router";
import { Megaphone } from "lucide-react";
import { useStudentAnnouncements } from "@/features/student/use-student-courses";

export function HomeAnnouncementsStrip() {
  const query = useStudentAnnouncements();
  const items = (query.data?.data ?? []).slice(0, 3);
  if (items.length === 0) return null;

  const title = "From your teachers";

  return (
    <section
      aria-label={title}
      className="space-y-2 rounded-2xl border border-[var(--nl-border)] bg-[var(--nl-surface)] p-4"
    >
      <h2 className="flex items-center gap-2 text-sm font-extrabold text-[var(--nl-text-main)]">
        <Megaphone className="h-4 w-4 text-[var(--nl-primary)]" />
        {title}
      </h2>
      <ul className="space-y-2">
        {items.map((item) => {
          const body = (
            <p className="text-sm font-bold text-[var(--nl-text-main)]">
              {item.message}
            </p>
          );
          const className =
            "block rounded-xl border border-[var(--nl-border)] bg-[var(--nl-surface-muted)] px-3 py-2.5 hover:bg-[var(--nl-surface-selected)]";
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
