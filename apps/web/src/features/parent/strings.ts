import type { GuardianRelationship } from "@/data/parent-guardian-links";
import type { AppLanguage } from "@/lib/language";

export interface ParentCopy {
  pageTitle: string;
  guardianGreeting: string;
  guardianSub: string;
  linkChildBtn: string;
  linkChildHint: string;
  emptyTitle: string;
  emptySub: string;
  coursesLabel: string;
  completedLabel: string;
  quizzesLabel: string;
  enrolledCourses: string;
  lessonsCompleted: string;
  quizAttempts: string;
  recentQuizScores: string;
  viewProgress: string;
  submittedLabel: string;
  noQuizzes: string;
  timetableHeading: string;
  fullTimetableLink: string;
  noUpcomingClasses: string;
  backToChildren: string;
  olBadge: string;
  alsoLinkedHeading: string;
  relationship: Record<GuardianRelationship, string>;
}

export const PARENT_COPY: Record<AppLanguage, ParentCopy> = {
  en: {
    pageTitle: "My children",
    guardianGreeting: "Your children",
    guardianSub:
      "Select a child to view learning progress and recent quiz scores.",
    linkChildBtn: "Ask school to link",
    linkChildHint: "School staff link children to your account after you ask.",
    emptyTitle: "No linked children yet",
    emptySub: "When a child is linked, their progress will show here.",
    coursesLabel: "Courses",
    completedLabel: "Completed",
    quizzesLabel: "Quizzes",
    enrolledCourses: "Enrolled Courses",
    lessonsCompleted: "Lessons Completed",
    quizAttempts: "Quiz Attempts",
    recentQuizScores: "Recent Quiz Scores",
    viewProgress: "View Progress →",
    submittedLabel: "Submitted",
    noQuizzes: "No quiz scores yet for this child.",
    timetableHeading: "Upcoming Classes",
    fullTimetableLink: "Full Schedule →",
    noUpcomingClasses: "No upcoming classes scheduled yet.",
    backToChildren: "Back to My children",
    olBadge: " (G.C.E. O/L)",
    alsoLinkedHeading: "Also linked",
    relationship: {
      mother: "Mother",
      father: "Father",
      guardian: "Guardian",
    },
  },
  si: {
    pageTitle: "මගේ දරුවන්",
    guardianGreeting: "ඔබේ දරුවන්",
    guardianSub:
      "ඉගෙනුම් ප්‍රගතිය සහ මෑත ප්‍රශ්නාවලි ලකුණු බැලීමට දරුවෙකු තෝරන්න.",
    linkChildBtn: "පාසලෙන් සම්බන්ධ කරන්න",
    linkChildHint: "ඔබ ඉල්ලූ පසු පාසල් කාර්ය මණ්ඩලය දරුවන් සම්බන්ධ කරයි.",
    emptyTitle: "සම්බන්ධිත දරුවන් නැත",
    emptySub: "දරුවෙකු සම්බන්ධ වූ පසු ඔවුන්ගේ ප්‍රගතිය මෙහි පෙනේ.",
    coursesLabel: "පාඨමාලා",
    completedLabel: "අවසන්",
    quizzesLabel: "ප්‍රශ්නාවලි",
    enrolledCourses: "ලියාපදිංචි පාඨමාලා",
    lessonsCompleted: "අවසන් කළ පාඩම්",
    quizAttempts: "ප්‍රශ්නාවලි උත්සාහ",
    recentQuizScores: "මෑත ප්‍රශ්නාවලි ලකුණු",
    viewProgress: "ප්‍රගතිය බලන්න →",
    submittedLabel: "ඉදිරිපත් කළා",
    noQuizzes: "මෙම දරුවාට තවම ප්‍රශ්නාවලි ලකුණු නැත.",
    timetableHeading: "ඉදිරි පන්ති",
    fullTimetableLink: "සම්පූර්ණ කාලසටහන →",
    noUpcomingClasses: "ඉදිරි පන්ති තවම සැලසුම් කර නැත.",
    backToChildren: "මගේ දරුවන් වෙත",
    olBadge: " (අ.පො.ස. සා/පෙළ)",
    alsoLinkedHeading: "අනෙකුත් සම්බන්ධතා",
    relationship: {
      mother: "මව",
      father: "පියා",
      guardian: "භාරකරු",
    },
  },
  ta: {
    pageTitle: "என் பிள்ளைகள்",
    guardianGreeting: "உங்கள் பிள்ளைகள்",
    guardianSub:
      "கற்றல் முன்னேற்றம் மற்றும் சமீபத்திய வினாடி வினா மதிப்பெண்களைக் காண ஒரு பிள்ளையைத் தேர்ந்தெடுக்கவும்.",
    linkChildBtn: "பள்ளியிடம் இணைக்கக் கேளுங்கள்",
    linkChildHint: "நீங்கள் கோரிய பின் பள்ளி ஊழியர் பிள்ளைகளை இணைப்பார்.",
    emptyTitle: "இணைக்கப்பட்ட பிள்ளைகள் இல்லை",
    emptySub: "ஒரு பிள்ளை இணைந்ததும் அவர்களின் முன்னேற்றம் இங்கே தோன்றும்.",
    coursesLabel: "பாடநெறிகள்",
    completedLabel: "முடிந்தவை",
    quizzesLabel: "வினாடி வினா",
    enrolledCourses: "பதிவு செய்யப்பட்ட பாடநெறிகள்",
    lessonsCompleted: "முடித்த பாடங்கள்",
    quizAttempts: "வினாடி வினா முயற்சிகள்",
    recentQuizScores: "சமீபத்திய வினாடி வினா மதிப்பெண்கள்",
    viewProgress: "முன்னேற்றத்தைப் பார் →",
    submittedLabel: "சமர்ப்பிக்கப்பட்டது",
    noQuizzes: "இந்தப் பிள்ளைக்கு இன்னும் வினாடி வினா மதிப்பெண்கள் இல்லை.",
    timetableHeading: "வரவிருக்கும் வகுப்புகள்",
    fullTimetableLink: "முழு அட்டவணை →",
    noUpcomingClasses: "வரவிருக்கும் வகுப்புகள் இன்னும் அட்டவணையில் இல்லை.",
    backToChildren: "என் பிள்ளைகளுக்குத் திரும்பு",
    olBadge: " (க.பொ.த. சா/த)",
    alsoLinkedHeading: "மேலும் இணைக்கப்பட்டோர்",
    relationship: {
      mother: "தாய்",
      father: "தந்தை",
      guardian: "பாதுகாவலர்",
    },
  },
};
