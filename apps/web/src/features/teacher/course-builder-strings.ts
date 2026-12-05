export interface BuilderExtraCopy {
  previewBannerDrafts: string;
  previewBannerPublished: string;
  backToBuilder: string;
  viewCoursePage: string;
  viewLessonPlayer: string;
  desktopFrame: string;
  phoneFrame: string;
  includeDraftsLabel: string;
  statusDraft: string;
  statusScheduled: string;
  statusPublished: string;
  releaseAtLabel: string;
  colomboHint: string;
  duplicateCourseBtn: string;
  duplicateMediumPrompt: string;
  duplicateUnit: string;
  duplicateLesson: string;
  moveUp: string;
  moveDown: string;
  moveToUnit: string;
  deleteItem: string;
  deleteConfirmTitle: string;
  deleteUnitWarning: (count: number) => string;
  undoAction: string;
  deletedUndoToast: string;
  restoredToast: string;
  movedAnnouncement: (name: string) => string;
  dragHandleLabel: string;
  assignBtn: string;
  assignDialogTitle: string;
  assignSaveBtn: string;
  assignedToast: string;
  savedJustNow: string;
  savingNow: string;
  unsavedChanges: string;
  addAssignment: string;
  tabBasics: string;
  tabVideo: string;
  tabNotes: string;
  tabFiles: string;
  newCourseSteps: [string, string];
  stepNext: string;
  stepBack: string;
  createCourseSubmit: string;
  mobileBackToTree: string;
  youtubeDurationLoading: string;
  youtubeDurationReady: (minutes: number) => string;
  youtubeDurationError: string;
}

export const BUILDER_EXTRA_COPY: BuilderExtraCopy = {
  previewBannerDrafts: "Preview — students can't see draft items yet",
  previewBannerPublished: "Student view — only published & released items",
  backToBuilder: "Back to builder",
  viewCoursePage: "Course overview",
  viewLessonPlayer: "Lesson player",
  desktopFrame: "Desktop (1280px)",
  phoneFrame: "Phone (390×844)",
  includeDraftsLabel: "Show drafts",
  statusDraft: "Draft",
  statusScheduled: "Scheduled",
  statusPublished: "Published",
  releaseAtLabel: "Release date & time",
  colomboHint: "Asia/Colombo (UTC+5:30)",
  duplicateCourseBtn: "Duplicate",
  duplicateMediumPrompt: "Copy medium",
  duplicateUnit: "Duplicate unit",
  duplicateLesson: "Duplicate lesson",
  moveUp: "Move up",
  moveDown: "Move down",
  moveToUnit: "Move to unit…",
  deleteItem: "Delete",
  deleteConfirmTitle: "Confirm delete",
  deleteUnitWarning: (count) =>
    `This unit has ${count} lesson(s). Deleting it removes all its lessons.`,
  undoAction: "Undo",
  deletedUndoToast: "Deleted.",
  restoredToast: "Restored.",
  movedAnnouncement: (name) => `Moved "${name}".`,
  dragHandleLabel: "Drag to reorder",
  assignBtn: "Student Access",
  assignDialogTitle: "Manage course access",
  assignSaveBtn: "Save course permissions",
  assignedToast: "Course access permissions updated",
  savedJustNow: "Saved · just now",
  savingNow: "Saving…",
  unsavedChanges: "Unsaved changes",
  addAssignment: "Assignment",
  tabBasics: "Basics",
  tabVideo: "Video",
  tabNotes: "Notes",
  tabFiles: "Files",
  newCourseSteps: ["Grade & Subject", "Course Details"],
  stepNext: "Next",
  stepBack: "Back",
  createCourseSubmit: "Create course",
  mobileBackToTree: "Curriculum list",
  youtubeDurationLoading: "Detecting video duration…",
  youtubeDurationReady: (minutes) =>
    `Duration auto-set to ${minutes} min from the YouTube link.`,
  youtubeDurationError:
    "Could not read this video's duration. Enter it manually in Basics.",
};
