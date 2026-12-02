import { useMemo, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import {
  requestCourseAccess,
  resolveActiveStudentId,
  TeacherMutationError,
  useCoursesStore,
} from "@/data/courses";
import type { AppLanguage } from "@/lib/language";
import { CATALOG_EXTRA_COPY } from "./catalog-copy";
import { filterAndSortCatalogCourses } from "./catalog-filtering";
import { buildCatalogCourses } from "./courses-adapter";
import type { AccessFilter, CourseItem, SortOption } from "./mock-data";
import { COURSES_STRINGS } from "./strings";

function getInitialGradeFilter(): string {
  if (typeof window === "undefined") return "all";
  try {
    const saved = window.localStorage.getItem("sipnena_student_grade");
    return saved && ["6", "7", "8", "9", "10", "11"].includes(saved)
      ? saved
      : "all";
  } catch {
    return "all";
  }
}

export function useCoursesCatalog(
  lang: AppLanguage,
  showToast: (msg: string) => void,
) {
  const navigate = useNavigate();
  const { store } = useCoursesStore();
  const [selectedGrade, setSelectedGrade] = useState(getInitialGradeFilter);
  const [selectedMedium, setSelectedMedium] = useState("all");
  const [accessFilter, setAccessFilter] = useState<AccessFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("popular");
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [activeCourseModal, setActiveCourseModal] = useState<CourseItem | null>(
    null,
  );

  const t = COURSES_STRINGS[lang];
  const extra = CATALOG_EXTRA_COPY[lang];
  const studentId = resolveActiveStudentId(store.activeStudentId);

  const catalogCourses = useMemo(
    () => buildCatalogCourses(store, lang),
    [store, lang],
  );
  const unlockedCount = useMemo(
    () => catalogCourses.filter((c) => c.hasAccess).length,
    [catalogCourses],
  );
  const pendingCount = useMemo(
    () =>
      catalogCourses.filter(
        (c) => !c.hasAccess && c.requestStatus === "pending",
      ).length,
    [catalogCourses],
  );
  const filteredCourses = useMemo(
    () =>
      filterAndSortCatalogCourses(catalogCourses, {
        searchQuery,
        selectedGrade,
        selectedMedium,
        accessFilter,
        sortBy,
      }),
    [
      catalogCourses,
      searchQuery,
      selectedGrade,
      selectedMedium,
      accessFilter,
      sortBy,
    ],
  );

  const handleRequestAccess = (course: CourseItem) => {
    if (!studentId) {
      setActiveCourseModal(null);
      void navigate({ to: "/login", search: { redirect: "/courses" } });
      return;
    }
    try {
      requestCourseAccess(course.id);
      setActiveCourseModal(null);
      showToast(`${extra.requestSentToast} ${course.title ?? ""}`.trim());
    } catch (err) {
      showToast(
        err instanceof TeacherMutationError
          ? err.message
          : "Sign in as a student to request course access.",
      );
    }
  };

  const handlePrimaryAction = (course: CourseItem) => {
    if (course.isPublic && !studentId) {
      setActiveCourseModal(null);
      void navigate({
        to: "/signup",
        search: { redirect: `/courses/${course.id}` },
      });
      return;
    }
    if (
      !course.hasAccess &&
      course.requestStatus !== "pending" &&
      course.requestStatus !== "rejected"
    ) {
      handleRequestAccess(course);
      return;
    }
    void navigate({
      to: "/courses/$courseId",
      params: { courseId: course.id },
    });
  };

  const toggleSaveCourse = (courseId: string, courseTitle: string) => {
    setSavedIds((prev) => {
      const exists = prev.includes(courseId);
      if (exists) {
        showToast(`${t.removedCourseBanner} ${courseTitle}`);
        return prev.filter((id) => id !== courseId);
      }
      showToast(`${t.savedCourseBanner} ${courseTitle}`);
      return [...prev, courseId];
    });
  };

  const resetAllFilters = () => {
    setSelectedGrade("all");
    setSelectedMedium("all");
    setAccessFilter("all");
    setSearchQuery("");
    showToast(t.filtersResetBanner);
  };

  return {
    t,
    studentId,
    selectedGrade,
    setSelectedGrade,
    selectedMedium,
    setSelectedMedium,
    accessFilter,
    setAccessFilter,
    searchQuery,
    setSearchQuery,
    sortBy,
    setSortBy,
    savedIds,
    activeCourseModal,
    setActiveCourseModal,
    catalogCourses,
    unlockedCount,
    pendingCount,
    filteredCourses,
    handleRequestAccess,
    handlePrimaryAction,
    toggleSaveCourse,
    resetAllFilters,
    openCourse: (courseId: string) => {
      void navigate({ to: "/courses/$courseId", params: { courseId } });
    },
  };
}
