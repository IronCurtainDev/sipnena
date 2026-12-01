import { SipNenaPortalShell } from "@/features/portal-shell/portal-shell";
import { useSipNenaLanguage } from "@/features/portal-shell/use-sipnena-lang";
import { useToastMessage } from "@/features/portal-shell/use-toast";
import { CourseCatalogGrid } from "./course-catalog-grid";
import { CourseFilterBar } from "./course-filter-bar";
import { BreadcrumbTrustRow, CourseHero } from "./course-hero";
import { CourseModal } from "./course-modal";
import { EmptyCatalogView } from "./empty-catalog-view";
import { useCoursesCatalog } from "./use-courses-catalog";

export function SipNenaCoursesScreen() {
  const [lang, handleLanguageChange] = useSipNenaLanguage();
  const { toast, showToast } = useToastMessage();
  const catalog = useCoursesCatalog(lang, showToast);

  const hasPublished = catalog.catalogCourses.length > 0;
  const isZeroResults = catalog.filteredCourses.length === 0;

  return (
    <SipNenaPortalShell
      lang={lang}
      onLanguageChange={handleLanguageChange}
      title={catalog.t.mobilePageTitle}
      roleOverride="student"
      toastMessage={toast}
    >
      <BreadcrumbTrustRow t={catalog.t} />

      {!hasPublished ? (
        <EmptyCatalogView lang={lang} t={catalog.t} kind="none" />
      ) : (
        <div className="space-y-5">
          <CourseHero
            lang={lang}
            t={catalog.t}
            courseCount={catalog.filteredCourses.length}
            unlockedCount={catalog.unlockedCount}
            pendingCount={catalog.pendingCount}
            studentSignedIn={Boolean(catalog.studentId)}
          />

          <CourseFilterBar
            searchQuery={catalog.searchQuery}
            onSearchChange={catalog.setSearchQuery}
            selectedGrade={catalog.selectedGrade}
            onGradeChange={catalog.setSelectedGrade}
            selectedMedium={catalog.selectedMedium}
            onMediumChange={catalog.setSelectedMedium}
            accessFilter={catalog.accessFilter}
            onAccessFilterChange={catalog.setAccessFilter}
            sortBy={catalog.sortBy}
            onSortToggle={() =>
              catalog.setSortBy((prev) =>
                prev === "popular" ? "lessons" : "popular",
              )
            }
            courseCount={catalog.filteredCourses.length}
            t={catalog.t}
            lang={lang}
          />

          {isZeroResults ? (
            <EmptyCatalogView
              lang={lang}
              t={catalog.t}
              kind="filtered"
              onResetFilters={catalog.resetAllFilters}
            />
          ) : (
            <CourseCatalogGrid
              courses={catalog.filteredCourses}
              lang={lang}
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
        lang={lang}
        onClose={() => catalog.setActiveCourseModal(null)}
        onRequestAccess={catalog.handleRequestAccess}
        onBeginLesson={(course) => {
          catalog.setActiveCourseModal(null);
          catalog.openCourse(course.id);
        }}
        t={catalog.t}
      />
    </SipNenaPortalShell>
  );
}
