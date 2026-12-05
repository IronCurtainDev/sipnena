import type {
  LandingGradeItem,
  LandingParentCheckItem,
  LandingStepItem,
  LandingSubjectItem,
} from "./types";

export { LANDING_FAQS } from "./faq-data";

export const LANDING_GRADES: LandingGradeItem[] = [
  {
    id: "g6",
    gradeNumber: 6,
    labelEn: "Grade 6",
    labelSi: "6 ශ්‍රේණිය",
    labelTa: "தரம் 6",
  },
  {
    id: "g7",
    gradeNumber: 7,
    labelEn: "Grade 7",
    labelSi: "7 ශ්‍රේණිය",
    labelTa: "தரம் 7",
  },
  {
    id: "g8",
    gradeNumber: 8,
    labelEn: "Grade 8",
    labelSi: "8 ශ්‍රේණිය",
    labelTa: "தரம் 8",
  },
  {
    id: "g9",
    gradeNumber: 9,
    labelEn: "Grade 9",
    labelSi: "9 ශ්‍රේණිය",
    labelTa: "தரம் 9",
  },
  {
    id: "g10",
    gradeNumber: 10,
    labelEn: "Grade 10",
    labelSi: "10 ශ්‍රේණිය (O/L)",
    labelTa: "தரம் 10 (O/L)",
    isOL: true,
  },
  {
    id: "g11",
    gradeNumber: 11,
    labelEn: "Grade 11",
    labelSi: "11 ශ්‍රේණිය (O/L)",
    labelTa: "தரம் 11 (O/L)",
    isOL: true,
  },
  {
    id: "al",
    gradeNumber: 12,
    labelEn: "A/L (12–13)",
    labelSi: "උසස් පෙළ (12–13)",
    labelTa: "உயர் தரம் (12–13)",
  },
  {
    id: "beyond",
    gradeNumber: 14,
    labelEn: "Adult & Beyond",
    labelSi: "වැඩිහිටි හා ඉන් ඔබ්බට",
    labelTa: "வயது வந்தோர் & மேல்",
  },
];

export const LANDING_SUBJECTS: LandingSubjectItem[] = [
  {
    id: "maths",
    titleEn: "Maths",
    titleSi: "ගණිතය",
    titleTa: "கணிதம்",
    colorClass: "text-rose-600",
    iconBg: "bg-rose-50 border-rose-200",
  },
  {
    id: "science",
    titleEn: "Science",
    titleSi: "විද්‍යාව",
    titleTa: "அறிவியல்",
    colorClass: "text-emerald-600",
    iconBg: "bg-emerald-50 border-emerald-200",
  },
  {
    id: "english",
    titleEn: "English",
    titleSi: "ඉංග්‍රීසි",
    titleTa: "ஆங்கிலம்",
    colorClass: "text-[var(--sn-text-secondary)]",
    iconBg: "bg-[var(--sn-sage)] border-[var(--sn-border)]",
  },
  {
    id: "first-lang",
    titleEn: "First Language",
    titleSi: "මව්බස",
    titleTa: "தாய்மொழி",
    colorClass: "text-amber-600",
    iconBg: "bg-amber-50 border-amber-200",
  },
  {
    id: "history",
    titleEn: "History",
    titleSi: "ඉතිහාසය",
    titleTa: "வரலாறு",
    colorClass: "text-orange-600",
    iconBg: "bg-orange-50 border-orange-200",
  },
  {
    id: "geography",
    titleEn: "Geography",
    titleSi: "භූගෝලය",
    titleTa: "புவியியல்",
    colorClass: "text-teal-600",
    iconBg: "bg-teal-50 border-teal-200",
  },
  {
    id: "ict",
    titleEn: "ICT / Computer Studies",
    titleSi: "තොරතුරු තාක්ෂණය",
    titleTa: "தகவல் தொடர்பு",
    colorClass: "text-[var(--sn-primary)]",
    iconBg: "bg-[var(--sn-olive)] border-[var(--sn-border)]",
  },
];

export const LANDING_STEPS: LandingStepItem[] = [
  {
    step: 1,
    titleEn: "Choose a course.",
    titleSi: "ඔබට අවශ්‍ය පාඩම තෝරන්න.",
    descEn: "Pick any lesson or term subject aligned with your term syllabus.",
    descSi: "පාසල් වාර විභාගයට අදාළ නිවැරදි විෂය නිර්දේශය තෝරාගන්න.",
    badgeBg: "bg-[var(--sn-sage)] text-[var(--sn-primary)]",
  },
  {
    step: 2,
    titleEn: "Watch short lessons.",
    titleSi: "කෙටි වීඩියෝ පාඩම් බලන්න.",
    descEn: "5 to 15 minute lessons explained clearly in your chosen language.",
    descSi: "තේරුම් ගැනීමට පහසු භාෂාවකින් විනාඩි 5-15ක කෙටි පැහැදිලි කිරීම්.",
    badgeBg: "bg-amber-100 text-amber-800",
  },
  {
    step: 3,
    titleEn: "Take quizzes and get a certificate.",
    titleSi: "ප්‍රශ්න වලට පිළිතුරු දී සහතිකය ලබාගන්න.",
    descEn:
      "Practice with past-paper MCQs and earn official course completion badges.",
    descSi: "පසුගිය විභාග ප්‍රශ්න පුහුණු වී අධ්‍යාපන සහතිකය දිනාගන්න.",
    badgeBg: "bg-emerald-100 text-emerald-800",
  },
];

export const LANDING_PARENT_CHECKS: LandingParentCheckItem[] = [
  {
    id: "p-free",
    titleEn: "Free for tuition students.",
    titleSi: "පන්ති සිසුන්ට නොමිලේ.",
    descEn:
      "Teacher-shared courses stay free—no bank slips or online payments.",
    descSi: "ගුරුවරයා බෙදාගන්නා පාඨමාලා නොමිලේ. අමතර ගෙවීම් අවශ්‍ය නොවේ.",
  },
  {
    id: "p-progress",
    titleEn: "Live updates on the Parent Dashboard.",
    titleSi: "Parent Dashboard එකේ සජීවී යාවත්කාලීන.",
    descEn:
      "Open the dashboard anytime to see quiz scores and finished lessons. No WhatsApp, SMS, or email alerts.",
    descSi:
      "ප්‍රශ්නාවලි ලකුණු සහ අවසන් පාඩම් ඕනෑම වේලාවක dashboard එකෙන් බලන්න. WhatsApp, SMS හෝ ඊමේල් ඇඟවීම් නැත.",
  },
  {
    id: "p-no-ads",
    titleEn: "No ads.",
    titleSi: "වෙළඳ දැන්වීම් නැත.",
    descEn: "Clean study space with no ads or sponsor banners.",
    descSi: "වෙළඳ දැන්වීම් නැති පිරිසිදු ඉගෙනුම් ඉඩක්.",
  },
  {
    id: "p-no-chat",
    titleEn: "No private chats with strangers.",
    titleSi: "නාඳුනන අය සමඟ චැට් නැත.",
    descEn: "Child-safe by design—no open chats between strangers.",
    descSi: "ළමා සුරක්ෂිතයි. නාඳුනන අය සමඟ විවෘත චැට් නැත.",
  },
];
