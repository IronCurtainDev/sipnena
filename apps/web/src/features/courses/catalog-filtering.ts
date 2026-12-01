import type { AccessFilter, CourseItem, SortOption } from "./mock-data";

export function filterAndSortCatalogCourses(
  catalogCourses: CourseItem[],
  options: {
    searchQuery: string;
    selectedGrade: string;
    selectedMedium: string;
    accessFilter: AccessFilter;
    sortBy: SortOption;
  },
): CourseItem[] {
  const q = options.searchQuery.trim().toLowerCase();
  const list = catalogCourses.filter((course) => {
    if (
      options.selectedGrade !== "all" &&
      course.grade !== options.selectedGrade
    ) {
      return false;
    }
    if (
      options.selectedMedium !== "all" &&
      course.medium !== options.selectedMedium
    ) {
      return false;
    }
    if (options.accessFilter === "unlocked" && !course.hasAccess) return false;
    if (
      options.accessFilter === "pending" &&
      (course.hasAccess || course.requestStatus !== "pending")
    ) {
      return false;
    }
    if (
      options.accessFilter === "locked" &&
      (course.hasAccess || course.requestStatus === "pending")
    ) {
      return false;
    }
    if (!q) return true;
    const textToSearch = [
      course.title,
      course.desc,
      course.unitLabel,
      course.teacher,
      course.searchBlob,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    return textToSearch.includes(q);
  });

  return [...list].sort((a, b) => {
    if (options.sortBy === "lessons") return b.lessonsCount - a.lessonsCount;
    return a.popularRank - b.popularRank;
  });
}
