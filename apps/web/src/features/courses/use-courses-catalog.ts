import { useMemo, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { authClient } from "@/lib/auth/client";
import { CATALOG_EXTRA_COPY } from "./catalog-copy";
import { filterAndSortCatalogCourses } from "./catalog-filtering";
import type {
  AccessFilter,
  CourseItem,
  PriceFilter,
  SortOption,
  TrackFilter,
} from "./mock-data";
import { COURSES_STRINGS } from "./strings";
import { mapCatalogItemToCourseItem } from "@/features/student/catalog-api-mapper";
import {
  useAccessRequestMutation,
  useStudentCatalog,
} from "@/features/student/use-student-courses";

function getInitialGradeFilter(): string {
  if (typeof window === "undefined") return "all";
  try {
    const saved = window.localStorage.getItem("nenaloka_student_grade");
    return saved && ["6", "7", "8", "9", "10", "11"].includes(saved)
      ? saved
      : "all";
  } catch {
    return "all";
  }
}

function getInitialTrackFilter(): TrackFilter {
  if (typeof window === "undefined") return "all";
  const track = new URLSearchParams(window.location.search).get("track");
  if (track === "student" || track === "adult") return track;
  return "all";
}

export function useCoursesCatalog(showToast: (msg: string) => void) {
  const navigate = useNavigate();
  const { data: session } = authClient.useSession();
  const studentId = session?.user?.id ?? null;
  const signedIn = Boolean(studentId);
  const catalogQuery = useStudentCatalog({ limit: 50 });
  const accessRequest = useAccessRequestMutation();
  const [selectedTrack, setSelectedTrack] = useState<TrackFilter>(
    getInitialTrackFilter,
  );
  const [selectedSubject, setSelectedSubject] = useState("all");
  const [selectedGrade, setSelectedGrade] = useState(getInitialGradeFilter);
  const [selectedMedium, setSelectedMedium] = useState("all");
  const [priceFilter, setPriceFilter] = useState<PriceFilter>("all");
  const [accessFilter, setAccessFilter] = useState<AccessFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("popular");
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [activeCourseModal, setActiveCourseModal] = useState<CourseItem | null>(
    null,
  );

  const t = COURSES_STRINGS;
  const extra = CATALOG_EXTRA_COPY;

  const catalogCourses = useMemo(
    () =>
      (catalogQuery.data?.data ?? []).map((row, idx) =>
        mapCatalogItemToCourseItem(row, idx, signedIn),
      ),
    [catalogQuery.data?.data, signedIn],
  );
  const availableSubjects = useMemo(
    () =>
      Array.from(
        new Set(catalogCourses.map((c) => c.subject).filter(Boolean)),
      ).sort(),
    [catalogCourses],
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
        selectedTrack,
        selectedSubject,
        selectedGrade,
        selectedMedium,
        priceFilter,
        accessFilter,
        sortBy,
      }),
    [
      catalogCourses,
      searchQuery,
      selectedTrack,
      selectedSubject,
      selectedGrade,
      selectedMedium,
      priceFilter,
      accessFilter,
      sortBy,
    ],
  );

  const handleRequestAccess = (course: CourseItem) => {
    if (!studentId) {
      setActiveCourseModal(null);
      void navigate({ to: "/login", search: { redirect: "/student/courses" } });
      return;
    }
    void accessRequest
      .mutateAsync(course.id)
      .then(() => {
        setActiveCourseModal(null);
        showToast(`${extra.requestSentToast} ${course.title ?? ""}`.trim());
      })
      .catch((err: unknown) => {
        showToast(
          err instanceof Error
            ? err.message
            : "Sign in as a student to request course access.",
        );
      });
  };

  const handlePrimaryAction = (course: CourseItem) => {
    if (course.isPublic && !studentId) {
      setActiveCourseModal(null);
      void navigate({
        to: "/signup",
        search: { redirect: `/student/courses/${course.id}` },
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
      to: "/student/courses/$courseId",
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
    setSelectedTrack("all");
    setSelectedSubject("all");
    setSelectedGrade("all");
    setSelectedMedium("all");
    setPriceFilter("all");
    setAccessFilter("all");
    setSearchQuery("");
    showToast(t.filtersResetBanner);
  };

  return {
    t,
    studentId,
    selectedTrack,
    setSelectedTrack,
    selectedSubject,
    setSelectedSubject,
    availableSubjects,
    selectedGrade,
    setSelectedGrade,
    selectedMedium,
    setSelectedMedium,
    priceFilter,
    setPriceFilter,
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
    isLoading: catalogQuery.isPending,
    isError: catalogQuery.isError,
    openCourse: (courseId: string) => {
      void navigate({ to: "/student/courses/$courseId", params: { courseId } });
    },
  };
}
