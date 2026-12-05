export interface SavedCopy {
  pageTitle: string;
  heading: string;
  subtitle: string;
  browseNotesBtn: string;
  emptyText: string;
  bookmarkPapersBtn: string;
  openBtn: string;
  removedToast: string;
}

export const SAVED_COPY: SavedCopy = {
  pageTitle: "Saved & Exam-Week Bookmarks",
  heading: "Revision Bookmarks",
  subtitle:
    "Bookmarked lessons, tricky past paper questions, and short notes grouped by subject.",
  browseNotesBtn: "+ Browse More Notes",
  emptyText: "No revision bookmarks saved yet.",
  bookmarkPapersBtn: "Bookmark Past Papers",
  openBtn: "Open",
  removedToast: "Removed from bookmarks",
};

export interface SavedCatalogItem {
  id: string;
  subject: string;
  type: string;
  kindKey: "lesson" | "paper" | "note";
  title: string;
  to: string;
}

export const BOOKMARKABLE_CATALOG: SavedCatalogItem[] = [
  {
    id: "les-light-4",
    subject: "Science",
    kindKey: "lesson",
    type: "Lesson",
    title: "Lesson 4: Mirrors & Image Formation (Unit 7)",
    to: "/student/lesson",
  },
  {
    id: "note-light-short",
    subject: "Science",
    kindKey: "note",
    type: "Short Note",
    title: "O/L Science — Electricity & Ohm's Law One-Page Note",
    to: "/student/notes",
  },
  {
    id: "pp-2023-sci-mcq-12",
    subject: "Science",
    kindKey: "paper",
    type: "Past Paper Question",
    title: "2024 O/L Science MCQ #1 — Concave vs Convex Lens Image",
    to: "/student/past-papers",
  },
  {
    id: "note-algebra-formula",
    subject: "Mathematics",
    kindKey: "note",
    type: "Short Note",
    title: "G.C.E. O/L Mathematics Master Formula Sheet (All 3 Terms)",
    to: "/student/notes",
  },
  {
    id: "ol-2024-science-p1",
    subject: "Science",
    kindKey: "paper",
    type: "Past Paper Question",
    title: "G.C.E. O/L Science — 2024 Part I Paper",
    to: "/student/past-papers",
  },
  {
    id: "ol-2023-maths-p2",
    subject: "Mathematics",
    kindKey: "paper",
    type: "Past Paper Question",
    title: "G.C.E. O/L Mathematics — 2023 Part II",
    to: "/student/past-papers",
  },
];
