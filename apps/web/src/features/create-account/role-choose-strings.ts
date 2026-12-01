import type { AppLanguage } from "@/lib/language";

export interface RoleChooseStrings {
  langSwitcherAria: string;
  brandSubtitle: string;
  topBadge: string;
  footer: string;
  backBtn: string;
  title: string;
  subtitle: string;
  studentTitle: string;
  studentSub: string;
  parentTitle: string;
  parentSub: string;
  loginPrompt: string;
  loginLink: string;
}

export const ROLE_CHOOSE_STRINGS: Record<AppLanguage, RoleChooseStrings> = {
  en: {
    langSwitcherAria: "Language",
    brandSubtitle: "SipNena",
    topBadge: "Create account",
    footer: "Grades 6–11 · Sri Lanka",
    backBtn: "Back",
    title: "Who is joining SipNena?",
    subtitle: "Choose how you will use the app. You can only pick one.",
    studentTitle: "Student",
    studentSub: "Learn lessons, quizzes, and courses.",
    parentTitle: "Parent / Guardian",
    parentSub: "Follow your child's progress. School links children for you.",
    loginPrompt: "Already have an account?",
    loginLink: "Sign in",
  },
  si: {
    langSwitcherAria: "භාෂාව",
    brandSubtitle: "SipNena",
    topBadge: "ගිණුමක් සාදන්න",
    footer: "6–11 ශ්‍රේණි · ශ්‍රී ලංකාව",
    backBtn: "ආපසු",
    title: "SipNena වෙත එන්නේ කවුද?",
    subtitle: "ඔබ යෙදුම භාවිතා කරන ආකාරය තෝරන්න.",
    studentTitle: "ශිෂ්‍යයා",
    studentSub: "පාඩම්, ප්‍රශ්නාවලි සහ පාඨමාලා.",
    parentTitle: "දෙමාපිය / භාරකරු",
    parentSub: "දරුවාගේ ප්‍රගතිය බලන්න. පාසල දරුවන් සම්බන්ධ කරයි.",
    loginPrompt: "දැනටමත් ගිණුමක් තිබේද?",
    loginLink: "පුරන්න",
  },
  ta: {
    langSwitcherAria: "மொழி",
    brandSubtitle: "SipNena",
    topBadge: "கணக்கு உருவாக்கு",
    footer: "தரம் 6–11 · இலங்கை",
    backBtn: "பின்செல்",
    title: "SipNenaவில் சேர்வது யார்?",
    subtitle: "நீங்கள் பயன்படுத்தும் முறையைத் தேர்ந்தெடுக்கவும்.",
    studentTitle: "மாணவர்",
    studentSub: "பாடங்கள், வினாடி வினா மற்றும் பாடநெறிகள்.",
    parentTitle: "பெற்றோர் / பாதுகாவலர்",
    parentSub: "பிள்ளையின் முன்னேற்றத்தைப் பாருங்கள். பள்ளி இணைக்கும்.",
    loginPrompt: "ஏற்கனவே கணக்கு உள்ளதா?",
    loginLink: "உள்நுழை",
  },
};
