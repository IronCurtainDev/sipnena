import type { MaterialCategory } from "./mock-data";

export interface NotesCopy {
  pageTitle: string;
  courseMaterialsTitle: string;
  backToCourse: string;
  courseQa: string;
  openVideoLesson: string;
  libraryBadge: string;
  libraryHeading: string;
  filterSubjectAria: string;
  pagesWord: string;
  previewPdfBtn: string;
  savedOfflineBtn: string;
  saveOfflineBtn: string;
  savedToastPrefix: string;
  removedOfflineToastPrefix: string;
  removedBookmarkToast: string;
  addedBookmarkToast: string;
  closePreviewAria: string;
  docPreviewPrefix: string;
  highlightsHeading: string;
  bookmarkedBtn: string;
  bookmarkBtn: string;
  savedOfflineModalBtn: string;
  saveOfflineModalBtn: string;
}

export const NOTES_COPY: NotesCopy = {
  pageTitle: "Tutes, Short Notes & School Textbooks",
  courseMaterialsTitle: "Course Materials",
  backToCourse: "Back to Course Details",
  courseQa: "Course Q&A",
  openVideoLesson: "Open Video Lesson",
  libraryBadge: "Categorized Revision Library",
  libraryHeading:
    "Lesson Tutes, Short Notes, Formula Sheets & School Textbooks",
  filterSubjectAria: "Filter materials by subject",
  pagesWord: "pages",
  previewPdfBtn: "Preview PDF",
  savedOfflineBtn: "Saved Offline",
  saveOfflineBtn: "Save Offline",
  savedToastPrefix: "Saved for offline study:",
  removedOfflineToastPrefix: "Removed from offline storage:",
  removedBookmarkToast: "Removed from Saved bookmarks",
  addedBookmarkToast: "Bookmarked for exam revision!",
  closePreviewAria: "Close preview",
  docPreviewPrefix: "Document Preview • Page 1 of",
  highlightsHeading: "Key Highlights Inside This Resource:",
  bookmarkedBtn: "Bookmarked",
  bookmarkBtn: "Bookmark",
  savedOfflineModalBtn: "Saved Offline (Remove)",
  saveOfflineModalBtn: "Save for Offline / Download",
};

export const CATEGORY_LABELS: Record<"All" | MaterialCategory, string> = {
  All: "All",
  "Lesson Tutes": "Lesson Tutes",
  "Short Notes": "Short Notes",
  "Formula Sheets": "Formula Sheets",
  "Mind Maps": "Mind Maps",
  "School Textbooks": "School Textbooks",
};
