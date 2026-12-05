export interface TeacherCourseCopy {
  libraryTitle: string;
  librarySubtitle: string;
  newCourseBtn: string;
  searchPlaceholder: string;
  filterAll: string;
  filterDraft: string;
  filterPublished: string;
  emptyCourses: string;
  emptyCoursesHeading: string;
  noMatchCourses: string;
  clearFiltersBtn: string;
  editCurriculumBtn: string;
  deleteCourseBtn: string;
  deleteConfirm: string;
  lessonCountLabel: string;
  freeLabel: string;
  paidLabel: string;
  publishedLabel: string;
  draftLabel: string;
  courseCreatedToast: string;
  courseDeletedToast: string;
  courseSavedToast: string;
  backToLibrary: string;
  tabCurriculum: string;
  tabCourseInfo: string;
  previewBtn: string;
  previewToast: string;
  addSectionBtn: string;
  addLectureBtn: string;
  sectionTitlePlaceholder: string;
  noSections: string;
  selectLectureHint: string;
  lectureEditorHeading: string;
  removeLectureBtn: string;
  lessonDeletedToast: string;
  lessonSavedToast: string;
  sectionAddedToast: string;
  lectureAddedToast: string;
  titleField: string;
  descriptionField: string;
  descriptionPlaceholder: string;
  mediumField: string;
  pricingField: string;
  priceField: string;
  pricePlaceholder: string;
  coverImageField: string;
  coverImageHint: string;
  coverImageClear: string;
  saveCourseInfoBtn: string;
  publishToggleHint: string;
  defaultSectionTitle: string;
  defaultLectureTitle: string;
  defaultDuration: string;
}

export const TEACHER_COURSE_COPY: TeacherCourseCopy = {
  libraryTitle: "My Courses",
  librarySubtitle:
    "Build and publish your courses for school students and adult learners.",
  newCourseBtn: "New course",
  searchPlaceholder: "Search courses…",
  filterAll: "All",
  filterDraft: "Draft",
  filterPublished: "Published",
  emptyCourses: "Open the builder and add sections, lectures, and quizzes.",
  emptyCoursesHeading: "Create your first course",
  noMatchCourses: "No courses match your search or filter.",
  clearFiltersBtn: "Clear filters",
  editCurriculumBtn: "Edit",
  deleteCourseBtn: "Delete course",
  deleteConfirm: "Delete this course, its sections, and lessons?",
  lessonCountLabel: "lectures",
  freeLabel: "Free",
  paidLabel: "Paid",
  publishedLabel: "Published",
  draftLabel: "Draft",
  courseCreatedToast: "Course created — open the curriculum builder.",
  courseDeletedToast: "Course deleted.",
  courseSavedToast: "Course saved.",
  backToLibrary: "My Courses",
  tabCurriculum: "Curriculum",
  tabCourseInfo: "Course info",
  previewBtn: "Preview",
  previewToast: "Preview opens for students when published (demo).",
  addSectionBtn: "Add section",
  addLectureBtn: "Add lecture",
  sectionTitlePlaceholder: "Section title",
  noSections: "Add a section to start your curriculum.",
  selectLectureHint: "Select a lecture in the curriculum to edit it here.",
  lectureEditorHeading: "Lecture",
  removeLectureBtn: "Remove lecture",
  lessonDeletedToast: "Lecture removed.",
  lessonSavedToast: "Lecture saved.",
  sectionAddedToast: "Section added.",
  lectureAddedToast: "Lecture added.",
  titleField: "Course title",
  descriptionField: "Short description",
  descriptionPlaceholder: "What students will learn…",
  mediumField: "Medium",
  pricingField: "Pricing",
  priceField: "Price",
  pricePlaceholder: "Rs. 1,200",
  coverImageField: "Preview image",
  coverImageHint: "Choose a JPG or PNG cover for the student catalog",
  coverImageClear: "Remove preview image",
  saveCourseInfoBtn: "Save course info",
  publishToggleHint: "Students only see published courses.",
  defaultSectionTitle: "Section 1",
  defaultLectureTitle: "New lecture",
  defaultDuration: "20 mins",
};
