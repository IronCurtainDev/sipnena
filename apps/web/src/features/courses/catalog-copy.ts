import type { AppLanguage } from "@/lib/language";

export interface CatalogExtraCopy {
  allGrades: string;
  fromTeacher: string;
  unitsWord: string;
  completedWord: string;
  accessAll: string;
  accessUnlocked: string;
  accessPending: string;
  accessLocked: string;
  unlockedBadge: string;
  pendingBadge: string;
  rejectedBadge: string;
  lockedBadge: string;
  freeTuitionLabel: string;
  permissionStatusLabel: string;
  approvedSummary: string;
  pendingSummary: string;
  rejectedSummary: string;
  lockedSummary: string;
  publicSummary: string;
  publicStartBtn: string;
  publicBadge: string;
  openCourseBtn: string;
  askAccessBtn: string;
  signInToAskBtn: string;
  viewCourseBtn: string;
  requestSentToast: string;
  heroSummarySignedIn: (unlocked: number, pending: number) => string;
  heroSummarySignedOut: string;
  emptyNoPublishedTitle: string;
  emptyNoPublishedDesc: string;
  mediumNames: Record<"si" | "ta" | "en", string>;
  mediumShort: Record<"si" | "ta" | "en", string>;
  termWord: (term: number) => string;
}

export const CATALOG_EXTRA_COPY: Record<AppLanguage, CatalogExtraCopy> = {
  en: {
    allGrades: "All Grades",
    fromTeacher: "Unlocked",
    unitsWord: "units",
    completedWord: "done",
    accessAll: "All Courses",
    accessUnlocked: "My Unlocked",
    accessPending: "Pending Approval",
    accessLocked: "Needs Permission",
    unlockedBadge: "Access Granted",
    pendingBadge: "Pending Approval",
    rejectedBadge: "Not Approved",
    lockedBadge: "Teacher Permission",
    freeTuitionLabel: "Free Tuition",
    permissionStatusLabel: "Enrollment Status",
    approvedSummary: "Free · Approved by teacher",
    pendingSummary: "Waiting for teacher approval",
    rejectedSummary: "Request declined by teacher",
    lockedSummary: "Free · Ask teacher for access",
    publicSummary: "Free · Open to everyone",
    publicStartBtn: "Create Account to Start",
    publicBadge: "Open to All",
    openCourseBtn: "Open Course",
    askAccessBtn: "Ask Access",
    signInToAskBtn: "Sign In to Ask",
    viewCourseBtn: "View Course",
    requestSentToast: "Access request sent to teacher.",
    heroSummarySignedIn: (unlocked, pending) =>
      `${unlocked} unlocked · ${pending} pending · Ask a teacher to unlock any tuition course.`,
    heroSummarySignedOut:
      "Browse published tuition courses and sign in as a student to request access from your teacher.",
    emptyNoPublishedTitle: "No published courses yet",
    emptyNoPublishedDesc:
      "Once a teacher publishes a course from the Teacher Studio, students will see it here and can request access.",
    mediumNames: {
      si: "Sinhala Medium",
      ta: "Tamil Medium",
      en: "English Medium",
    },
    mediumShort: { si: "Sinhala", ta: "Tamil", en: "English" },
    termWord: (term) => `Term ${term}`,
  },
  si: {
    allGrades: "සියලු ශ්‍රේණි",
    fromTeacher: "විවෘතයි",
    unitsWord: "ඒකක",
    completedWord: "අවසන්",
    accessAll: "සියල්ල",
    accessUnlocked: "අවසර ඇති",
    accessPending: "අනුමැතියට",
    accessLocked: "අවසර අවශ්‍ය",
    unlockedBadge: "ප්‍රවේශය ඇත",
    pendingBadge: "අනුමැතිය බලාපොරොත්තුවෙන්",
    rejectedBadge: "අනුමත නැත",
    lockedBadge: "ගුරු අවසරය අවශ්‍යයි",
    freeTuitionLabel: "නොමිලේ පන්තිය",
    permissionStatusLabel: "ඇතුළත් වීමේ තත්ත්වය",
    approvedSummary: "නොමිලේ · ගුරුවරයා අවසර දුනි",
    pendingSummary: "ගුරු අනුමැතිය ලැබෙන තුරු",
    rejectedSummary: "ගුරුවරයා ඉල්ලීම ප්‍රතික්ෂේප කළේය",
    lockedSummary: "නොමිලේ · ප්‍රවේශය ඉල්ලන්න",
    publicSummary: "නොමිලේ · සැමට විවෘතයි",
    publicStartBtn: "ආරම්භ කිරීමට ගිණුමක් සාදන්න",
    publicBadge: "සැමට විවෘතයි",
    openCourseBtn: "පාඨමාලාව අරින්න",
    askAccessBtn: "අවසර ඉල්ලන්න",
    signInToAskBtn: "ඉල්ලීමට පිවිසෙන්න",
    viewCourseBtn: "විස්තර බලන්න",
    requestSentToast: "ප්‍රවේශ ඉල්ලීම ගුරුවරයා වෙත යැවීය.",
    heroSummarySignedIn: (unlocked, pending) =>
      `විවෘත ${unlocked} · පොරොත්තු ${pending} · පාඨමාලාවකට ප්‍රවේශ අවසරය ඉල්ලන්න.`,
    heroSummarySignedOut:
      "ප්‍රකාශිත පාඨමාලා බලන්න සහ ප්‍රවේශ අවසරය ඉල්ලීමට ශිෂ්‍ය ගිණුමට පිවිසෙන්න.",
    emptyNoPublishedTitle: "තවම ප්‍රකාශිත පාඨමාලා නැත",
    emptyNoPublishedDesc:
      "ගුරුවරයා පාඨමාලාවක් පළ කළ විට සිසුන්ට එය මෙහි දැක ප්‍රවේශය ඉල්ලා සිටිය හැක.",
    mediumNames: {
      si: "සිංහල මාධ්‍යය",
      ta: "දෙමළ මාධ්‍යය",
      en: "ඉංග්‍රීසි මාධ්‍යය",
    },
    mediumShort: { si: "සිංහල", ta: "දෙමළ", en: "ඉංග්‍රීසි" },
    termWord: (term) => `${term} වන වාරය`,
  },
  ta: {
    allGrades: "அனைத்து தரங்களும்",
    fromTeacher: "திறக்கப்பட்டது",
    unitsWord: "அலகுகள்",
    completedWord: "முடிந்தது",
    accessAll: "அனைத்தும்",
    accessUnlocked: "அனுமதி உள்ளவை",
    accessPending: "ஒப்புதல் காத்திருப்பு",
    accessLocked: "அனுமதி தேவை",
    unlockedBadge: "அனுமதி வழங்கப்பட்டது",
    pendingBadge: "ஆசிரியர் ஒப்புதலுக்கு",
    rejectedBadge: "ஏற்கப்படவில்லை",
    lockedBadge: "ஆசிரியர் அனுமதி தேவை",
    freeTuitionLabel: "இலவச வகுப்பு",
    permissionStatusLabel: "சேர்க்கை நிலை",
    approvedSummary: "இலவசம் · ஆசிரியர் அனுமதித்தது",
    pendingSummary: "ஆசிரியர் ஒப்புதலுக்காகக் காத்திருக்கிறது",
    rejectedSummary: "கோரிக்கை நிராகரிக்கப்பட்டது",
    lockedSummary: "இலவசம் · அணுகல் கோரவும்",
    publicSummary: "இலவசம் · அனைவருக்கும் திறந்தது",
    publicStartBtn: "தொடங்க கணக்கை உருவாக்கு",
    publicBadge: "அனைவருக்கும் திறந்தது",
    openCourseBtn: "பாடத்தைத் திற",
    askAccessBtn: "அனுமதி கோரு",
    signInToAskBtn: "உள்நுழையவும்",
    viewCourseBtn: "விவரங்கள்",
    requestSentToast: "அணுகல் கோரிக்கை ஆசிரியருக்கு அனுப்பப்பட்டது.",
    heroSummarySignedIn: (unlocked, pending) =>
      `${unlocked} திறக்கப்பட்டது · ${pending} காத்திருப்பு · பாடநெறியில் சேர ஆசிரியரிடம் அனுமதி கோருங்கள்.`,
    heroSummarySignedOut:
      "வெளியிடப்பட்ட பாடநெறிகளைப் பார்த்து அணுகல் கோர மாணவர் கணக்கில் உள்நுழையவும்.",
    emptyNoPublishedTitle: "வெளியிடப்பட்ட பாடநெறிகள் இல்லை",
    emptyNoPublishedDesc:
      "ஆசிரியர் ஒரு பாடநெறியை வெளியிட்டவுடன் மாணவர்கள் இங்கே பார்த்து அணுகல் கோரலாம்.",
    mediumNames: {
      si: "சிங்கள மொழி",
      ta: "தமிழ் மொழி",
      en: "ஆங்கில மொழி",
    },
    mediumShort: { si: "சிங்களம்", ta: "தமிழ்", en: "ஆங்கிலம்" },
    termWord: (term) => `தவணை ${term}`,
  },
};
