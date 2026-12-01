import type { AppLanguage } from "@/lib/language";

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

export const BUILDER_EXTRA_COPY: Record<AppLanguage, BuilderExtraCopy> = {
  en: {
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
  },
  si: {
    previewBannerDrafts: "පෙරදසුන — කෙටුම්පත් පාඩම් සිසුන්ට තවම නොපෙනේ",
    previewBannerPublished: "ශිෂ්‍ය දසුන — ප්‍රකාශිත පාඩම් පමණි",
    backToBuilder: "සංස්කරණය වෙත",
    viewCoursePage: "පාඨමාලා පිටුව",
    viewLessonPlayer: "පාඩම් වාදකය",
    desktopFrame: "පරිගණක (1280px)",
    phoneFrame: "දුරකථන (390×844)",
    includeDraftsLabel: "කෙටුම්පත් පෙන්වන්න",
    statusDraft: "කෙටුම්පත",
    statusScheduled: "කාලසටහන්",
    statusPublished: "ප්‍රකාශිතයි",
    releaseAtLabel: "මුදාහරින දිනය හා වේලාව",
    colomboHint: "ශ්‍රී ලංකා වේලාව (UTC+5:30)",
    duplicateCourseBtn: "පිටපත් කරන්න",
    duplicateMediumPrompt: "මාධ්‍යය තෝරන්න",
    duplicateUnit: "ඒකකය පිටපත් කරන්න",
    duplicateLesson: "පාඩම පිටපත් කරන්න",
    moveUp: "ඉහළට ගෙන යන්න",
    moveDown: "පහළට ගෙන යන්න",
    moveToUnit: "වෙනත් ඒකකයකට…",
    deleteItem: "මකන්න",
    deleteConfirmTitle: "මැකීම තහවුරු කරන්න",
    deleteUnitWarning: (count) =>
      `මෙම ඒකකයේ පාඩම් ${count}ක් ඇත. මැකීමෙන් එම පාඩම්ද ඉවත් වේ.`,
    undoAction: "ආපසු ගන්න",
    deletedUndoToast: "මකා දමන ලදී.",
    restoredToast: "නැවත සකසන ලදී.",
    movedAnnouncement: (name) => `"${name}" ස්ථානගත කළා.`,
    dragHandleLabel: "ඇදගෙන පෙළගස්වන්න",
    assignBtn: "සිසුන්ට ප්‍රවේශය",
    assignDialogTitle: "පාඨමාලා ප්‍රවේශය කළමනාකරණය",
    assignSaveBtn: "ප්‍රවේශය සුරකින්න",
    assignedToast: "පාඨමාලා ප්‍රවේශය යාවත්කාලීන කරන ලදී",
    savedJustNow: "සුරැකිණි · දැන්",
    savingNow: "සුරකිමින්…",
    unsavedChanges: "නොසුරැකි වෙනස්කම්",
    addAssignment: "පැවරුම",
    tabBasics: "මූලික",
    tabVideo: "වීඩියෝ",
    tabNotes: "සටහන්",
    tabFiles: "ගොනු",
    newCourseSteps: ["ශ්‍රේණිය සහ විෂය", "පාඨමාලා විස්තර"],
    stepNext: "ඊළඟ",
    stepBack: "ආපසු",
    createCourseSubmit: "පාඨමාලාව සාදන්න",
    mobileBackToTree: "විෂය මාලාවට",
    youtubeDurationLoading: "වීඩියෝ දිග හඳුනා ගනිමින්…",
    youtubeDurationReady: (minutes) =>
      `YouTube සබැඳියෙන් දිග මිනිත්තු ${minutes} ලෙස ස්වයංක්‍රීයව සකසන ලදී.`,
    youtubeDurationError:
      "මෙම වීඩියෝවේ දිග කියවා ගත නොහැක. මූලික තොරතුරු තුළ අතින් ඇතුළත් කරන්න.",
  },
  ta: {
    previewBannerDrafts:
      "முன்னோட்டம் — வரைவுப் பாடங்கள் மாணவர்களுக்குத் தெரியாது",
    previewBannerPublished: "மாணவர் பார்வை — வெளியிட்ட பாடங்கள் மட்டும்",
    backToBuilder: "உருவாக்கிக்குத் திரும்பு",
    viewCoursePage: "பாடநெறிப் பக்கம்",
    viewLessonPlayer: "பாட இயக்கி",
    desktopFrame: "கணினி (1280px)",
    phoneFrame: "தொலைபேசி (390×844)",
    includeDraftsLabel: "வரைவுகளைக் காட்டு",
    statusDraft: "வரைவு",
    statusScheduled: "திட்டமிட்டது",
    statusPublished: "வெளியிடப்பட்டது",
    releaseAtLabel: "வெளியிடும் திகதி & நேரம்",
    colomboHint: "இலங்கை நேரம் (UTC+5:30)",
    duplicateCourseBtn: "நகலெடு",
    duplicateMediumPrompt: "மொழியைத் தேர்வு செய்க",
    duplicateUnit: "அலகை நகலெடு",
    duplicateLesson: "பாடத்தை நகலெடு",
    moveUp: "மேலே நகர்த்து",
    moveDown: "கீழே நகர்த்து",
    moveToUnit: "அலகிற்கு மாற்று…",
    deleteItem: "நீக்கு",
    deleteConfirmTitle: "நீக்குதலை உறுதிசெய்",
    deleteUnitWarning: (count) =>
      `இந்த அலகில் ${count} பாடம்(கள்) உள்ளன. நீக்கினால் அவையும் நீங்கும்.`,
    undoAction: "மீளமை",
    deletedUndoToast: "நீக்கப்பட்டது.",
    restoredToast: "மீட்டெடுக்கப்பட்டது.",
    movedAnnouncement: (name) => `"${name}" மாற்றப்பட்டது.`,
    dragHandleLabel: "வரிசைப்படுத்த இழுக்கவும்",
    assignBtn: "மாணவர் அணுகல்",
    assignDialogTitle: "பாடநெறி அணுகலை நிர்வகி",
    assignSaveBtn: "அணுகலைச் சேமி",
    assignedToast: "பாடநெறி அணுகல் புதுப்பிக்கப்பட்டது",
    savedJustNow: "சேமிக்கப்பட்டது · இப்போது",
    savingNow: "சேமிக்கிறது…",
    unsavedChanges: "சேமிக்கப்படாத மாற்றங்கள்",
    addAssignment: "ஒப்படைப்பு",
    tabBasics: "அடிப்படை",
    tabVideo: "வீடியோ",
    tabNotes: "குறிப்புகள்",
    tabFiles: "கோப்புகள்",
    newCourseSteps: ["தரம் & பாடம்", "பாடநெறி விவரங்கள்"],
    stepNext: "அடுத்தது",
    stepBack: "பின்",
    createCourseSubmit: "பாடநெறியை உருவாக்கு",
    mobileBackToTree: "பாடத்திட்டப் பட்டியல்",
    youtubeDurationLoading: "வீடியோ நீளம் கண்டறியப்படுகிறது…",
    youtubeDurationReady: (minutes) =>
      `YouTube இணைப்பிலிருந்து நீளம் ${minutes} நிமிடங்களாக தானாக அமைக்கப்பட்டது.`,
    youtubeDurationError:
      "இந்த வீடியோவின் நீளத்தை படிக்க முடியவில்லை. அடிப்படை பகுதியில் கைமுறையாக உள்ளிடவும்.",
  },
};
