import { useMemo } from "react";
import type { TeacherDirectoryCard } from "@repo/contracts";
import { normalizeSubject } from "@/lib/subjects";
import type {
  TeacherSortOption,
  TeacherTrackFilter,
} from "./teacher-filter-bar";

export function useVisibleTeachers(
  teachers: TeacherDirectoryCard[],
  options: {
    search: string;
    selectedTrack: TeacherTrackFilter;
    selectedSubject: string;
    selectedMedium: string;
    sortBy: TeacherSortOption;
  },
) {
  const query = options.search.trim().toLowerCase();
  return useMemo(() => {
    const list = teachers.filter((teacher) => {
      if (options.selectedSubject !== "all") {
        const wanted = options.selectedSubject.toLowerCase();
        if (
          !teacher.subjects.some(
            (subject) => normalizeSubject(subject).toLowerCase() === wanted,
          )
        ) {
          return false;
        }
      }
      if (options.selectedTrack !== "all") {
        void options.selectedTrack;
      }
      if (options.selectedMedium !== "all") {
        void options.selectedMedium;
      }
      if (!query) return true;
      if (teacher.name.toLowerCase().includes(query)) return true;
      return teacher.subjects.some((subject) =>
        subject.toLowerCase().includes(query),
      );
    });
    return [...list].sort((a, b) => {
      if (options.sortBy === "name") return a.name.localeCompare(b.name);
      return b.publishedCourseCount - a.publishedCourseCount;
    });
  }, [options, query, teachers]);
}
