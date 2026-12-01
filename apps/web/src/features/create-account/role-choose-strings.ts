import type { AppLanguage } from "@/lib/language";

export type RoleChooseMode = "register" | "login";

export interface RoleChooseStrings {
  langSwitcherAria: string;
  brandSubtitle: string;
  topBadge: string;
  loginTopBadge: string;
  footer: string;
  backBtn: string;
  title: string;
  loginTitle: string;
  subtitle: string;
  loginSubtitle: string;
  studentTitle: string;
  studentSub: string;
  parentTitle: string;
  parentSub: string;
  createAccountBtn: string;
  signInBtn: string;
}

export const ROLE_CHOOSE_STRINGS: Record<AppLanguage, RoleChooseStrings> = {
  en: {
    langSwitcherAria: "Language",
    brandSubtitle: "SipNena",
    topBadge: "Create account",
    loginTopBadge: "Sign in",
    footer: "Grades 6–11 · Sri Lanka",
    backBtn: "Back",
    title: "Who is joining SipNena?",
    loginTitle: "Who is signing in?",
    subtitle: "Choose student or parent. You can create an account or sign in.",
    loginSubtitle: "Choose student or parent to continue.",
    studentTitle: "Student",
    studentSub: "Learn lessons, quizzes, and courses.",
    parentTitle: "Parent / Guardian",
    parentSub: "Follow your child's progress. School links children for you.",
    createAccountBtn: "Create account",
    signInBtn: "Sign in",
  },
  si: {
    langSwitcherAria: "භාෂාව",
    brandSubtitle: "SipNena",
    topBadge: "ගිණුමක් සාදන්න",
    loginTopBadge: "පුරන්න",
    footer: "6–11 ශ්‍රේණි · ශ්‍රී ලංකාව",
    backBtn: "ආපසු",
    title: "SipNena වෙත එන්නේ කවුද?",
    loginTitle: "පුරනු ලබන්නේ කවුද?",
    subtitle: "ශිෂ්‍ය හෝ දෙමාපිය තෝරන්න. ගිණුමක් සාදන්න හෝ පුරන්න.",
    loginSubtitle: "ඉදිරියට යාමට ශිෂ්‍ය හෝ දෙමාපිය තෝරන්න.",
    studentTitle: "ශිෂ්‍යයා",
    studentSub: "පාඩම්, ප්‍රශ්නාවලි සහ පාඨමාලා.",
    parentTitle: "දෙමාපිය / භාරකරු",
    parentSub: "දරුවාගේ ප්‍රගතිය බලන්න. පාසල දරුවන් සම්බන්ධ කරයි.",
    createAccountBtn: "ගිණුමක් සාදන්න",
    signInBtn: "පුරන්න",
  },
  ta: {
    langSwitcherAria: "மொழி",
    brandSubtitle: "SipNena",
    topBadge: "கணக்கு உருவாக்கு",
    loginTopBadge: "உள்நுழை",
    footer: "தரம் 6–11 · இலங்கை",
    backBtn: "பின்செல்",
    title: "SipNenaவில் சேர்வது யார்?",
    loginTitle: "உள்நுழைவது யார்?",
    subtitle:
      "மாணவர் அல்லது பெற்றோரைத் தேர்ந்தெடுக்கவும். கணக்கு உருவாக்கவும் அல்லது உள்நுழையவும்.",
    loginSubtitle: "தொடர மாணவர் அல்லது பெற்றோரைத் தேர்ந்தெடுக்கவும்.",
    studentTitle: "மாணவர்",
    studentSub: "பாடங்கள், வினாடி வினா மற்றும் பாடநெறிகள்.",
    parentTitle: "பெற்றோர் / பாதுகாவலர்",
    parentSub: "பிள்ளையின் முன்னேற்றத்தைப் பாருங்கள். பள்ளி இணைக்கும்.",
    createAccountBtn: "கணக்கு உருவாக்கு",
    signInBtn: "உள்நுழை",
  },
};
