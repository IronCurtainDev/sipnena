import { useTeacherMe } from "@/features/teacher/use-teacher-me";

const LABELS = {
  loading: "Loading…",
  none: "Teacher profile missing",
  askAdmin: "Ask admin to register you as a teacher",
} as const;

export function ActiveTeacherChip() {
  const { data: teacher, isLoading, isError } = useTeacherMe();
  const copy = LABELS;

  if (isLoading) {
    return (
      <span className="rounded-full border border-teal-200 bg-teal-50 px-2.5 py-1 text-xs font-bold text-teal-950">
        {copy.loading}
      </span>
    );
  }

  if (isError || !teacher || teacher.status !== "active") {
    return (
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-950">
          {copy.none}
        </span>
        <span className="text-xs font-medium text-amber-900">
          {copy.askAdmin}
        </span>
      </div>
    );
  }

  return (
    <span className="rounded-full border border-teal-200 bg-teal-50 px-2.5 py-1 text-xs font-bold text-teal-950">
      {teacher.name}
    </span>
  );
}
