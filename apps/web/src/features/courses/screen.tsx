import { NenaLokaPortalShell } from "@/features/portal-shell/portal-shell";
import { useToastMessage } from "@/features/portal-shell/use-toast";
import { CourseCatalogGrid } from "./course-catalog-grid";
import { CourseFilterBar } from "./course-filter-bar";
import { BreadcrumbTrustRow, CourseHero } from "./course-hero";
import { CourseModal } from "./course-modal";
import { EmptyCatalogView } from "./empty-catalog-view";
import { useCoursesCatalog } from "./use-courses-catalog";

export function NenaLokaCoursesScreen() {
  const { toast, showToast } = useToastMessage();
  const catalog = useCoursesCatalog(showToast);

  const hasPublished = catalog.catalogCourses.length > 0;
  const isZeroResults = catalog.filteredCourses.length === 0;

  return (
    <NenaLokaPortalShell
      title={catalog.t.mobilePageTitle}
      roleOverride="student"
      toastMessage={toast}
    >
      <BreadcrumbTrustRow t={catalog.t} />

      {!hasPublished ? (
        <EmptyCatalogView t={catalog.t} kind="none" />
      ) : (
        <div className="space-y-5">
          <CourseHero
            t={catalog.t}
            courseCount={catalog.filteredCourses.length}
            unlockedCount={catalog.unlockedCount}
            pendingCount={catalog.pendingCount}
            studentSignedIn={Boolean(catalog.studentId)}
          />

          <CourseFilterBar
            searchQuery={catalog.searchQuery}
            onSearchChange={catalog.setSearchQuery}
            selectedTrack={catalog.selectedTrack}
            onTrackChange={catalog.setSelectedTrack}
            selectedSubject={catalog.selectedSubject}
            onSubjectChange={catalog.setSelectedSubject}
            availableSubjects={catalog.availableSubjects}
            selectedGrade={catalog.selectedGrade}
            onGradeChange={catalog.setSelectedGrade}
            selectedMedium={catalog.selectedMedium}
            onMediumChange={catalog.setSelectedMedium}
            priceFilter={catalog.priceFilter}
            onPriceFilterChange={catalog.setPriceFilter}
            accessFilter={catalog.accessFilter}
            onAccessFilterChange={catalog.setAccessFilter}
            studentSignedIn={Boolean(catalog.studentId)}
            sortBy={catalog.sortBy}
            onSortToggle={() =>
              catalog.setSortBy((prev) =>
                prev === "popular" ? "lessons" : "popular",
              )
            }
            courseCount={catalog.filteredCourses.length}
            t={catalog.t}
          />

          {isZeroResults ? (
            <EmptyCatalogView
              t={catalog.t}
              kind="filtered"
              onResetFilters={catalog.resetAllFilters}
            />
          ) : (
            <CourseCatalogGrid
              courses={catalog.filteredCourses}
              savedIds={catalog.savedIds}
              onToggleSave={catalog.toggleSaveCourse}
              onOpenModal={catalog.setActiveCourseModal}
              onPrimaryAction={catalog.handlePrimaryAction}
              t={catalog.t}
            />
          )}
        </div>
      )}

      <CourseModal
        course={catalog.activeCourseModal}
        onClose={() => catalog.setActiveCourseModal(null)}
        onRequestAccess={catalog.handleRequestAccess}
        onBeginLesson={(course) => {
          catalog.setActiveCourseModal(null);
          catalog.openCourse(course.id);
        }}
        t={catalog.t}
      />
    </NenaLokaPortalShell>
  );
}
