import type { AppLanguage } from "@/lib/language";

export interface TeacherProfileCopy {
  pageTitle: string;
  heading: string;
  sub: string;
  noTeacherTitle: string;
  noTeacherDesc: string;
  disabledTitle: string;
  disabledDesc: string;
  detailsHeading: string;
  readOnlyNote: string;
  nameLabel: string;
  emailLabel: string;
  subjectsLabel: string;
  noSubjects: string;
  bioLabel: string;
  phoneLabel: string;
  initialsLabel: string;
  passwordHeading: string;
  passwordSub: string;
  currentPasswordLabel: string;
  newPasswordLabel: string;
  confirmPasswordLabel: string;
  updatePasswordBtn: string;
  passwordUpdatedToast: string;
  currentPasswordWrong: string;
  passwordMismatch: string;
  passwordTooShort: string;
  passwordSame: string;
  errorGeneric: string;
  logoutBtn: string;
}

export const TEACHER_PROFILE_COPY: Record<AppLanguage, TeacherProfileCopy> = {
  en: {
    pageTitle: "My profile",
    heading: "Teacher profile",
    sub: "Your account details are managed by an admin. You can change your sign-in password here.",
    noTeacherTitle: "No teacher account selected",
    noTeacherDesc:
      "Ask an admin to create your teacher account, then sign in on /login with that email and password.",
    disabledTitle: "This teacher is disabled",
    disabledDesc: "Ask an admin to re-enable your account before signing in.",
    detailsHeading: "Account details",
    readOnlyNote:
      "Name, email, subjects, phone, bio, and initials can only be changed by an admin. Contact your admin to update them.",
    nameLabel: "Display name",
    emailLabel: "Email",
    subjectsLabel: "Subjects",
    noSubjects: "No subjects assigned yet",
    bioLabel: "Bio",
    phoneLabel: "Phone",
    initialsLabel: "Initials",
    passwordHeading: "Change password",
    passwordSub: "Use at least 8 characters.",
    currentPasswordLabel: "Current password",
    newPasswordLabel: "New password",
    confirmPasswordLabel: "Confirm new password",
    updatePasswordBtn: "Update password",
    passwordUpdatedToast: "Password updated",
    currentPasswordWrong: "Current password is incorrect.",
    passwordMismatch: "New passwords do not match.",
    passwordTooShort: "New password must be at least 8 characters.",
    passwordSame: "New password must be different from the current password.",
    errorGeneric: "Could not update password",
    logoutBtn: "Sign out",
  },
  si: {
    pageTitle: "මගේ පැතිකඩ",
    heading: "ගුරු පැතිකඩ",
    sub: "ඔබේ ගිණුම් විස්තර පරිපාලකයෙකු විසින් කළමනාකරණය කරයි. ඔබට මෙහි පිවිසුම් මුරපදය වෙනස් කළ හැක.",
    noTeacherTitle: "ගුරු ගිණුමක් තෝරා නැත",
    noTeacherDesc:
      "පරිපාලකගෙන් ගුරු ගිණුමක් සාදා ගෙන /login හි ඊමේල් සහ මුරපදයෙන් පිවිසෙන්න.",
    disabledTitle: "මෙම ගුරුවරයා අක්‍රියයි",
    disabledDesc: "පිවිසීමට පෙර පරිපාලකගෙන් ගිණුම නැවත සක්‍රිය කරන්න.",
    detailsHeading: "ගිණුම් විස්තර",
    readOnlyNote:
      "නම, ඊමේල්, විෂයයන්, දුරකථනය, හැඳින්වීම සහ මුලකුරු වෙනස් කළ හැක්කේ පරිපාලකයෙකුට පමණි. යාවත්කාලීන කිරීමට ඔබේ පරිපාලකගෙන් ඉල්ලන්න.",
    nameLabel: "ප්‍රදර්ශන නම",
    emailLabel: "විද්‍යුත් තැපෑල",
    subjectsLabel: "විෂයයන්",
    noSubjects: "තවම විෂයයන් පවරා නැත",
    bioLabel: "හැඳින්වීම",
    phoneLabel: "දුරකථනය",
    initialsLabel: "මුලකුරු",
    passwordHeading: "මුරපදය වෙනස් කරන්න",
    passwordSub: "අවම අක්ෂර 8ක් භාවිත කරන්න.",
    currentPasswordLabel: "වත්මන් මුරපදය",
    newPasswordLabel: "නව මුරපදය",
    confirmPasswordLabel: "නව මුරපදය තහවුරු කරන්න",
    updatePasswordBtn: "මුරපදය යාවත්කාලීන කරන්න",
    passwordUpdatedToast: "මුරපදය යාවත්කාලීන කරන ලදී",
    currentPasswordWrong: "වත්මන් මුරපදය වැරදිය.",
    passwordMismatch: "නව මුරපද නොගැලපේ.",
    passwordTooShort: "නව මුරපදය අවම අක්ෂර 8ක් විය යුතුය.",
    passwordSame: "නව මුරපදය වත්මන් මුරපදයට වඩා වෙනස් විය යුතුය.",
    errorGeneric: "මුරපදය යාවත්කාලීන කළ නොහැක",
    logoutBtn: "ඉවත් වන්න",
  },
  ta: {
    pageTitle: "என் சுயவிவரம்",
    heading: "ஆசிரியர் சுயவிவரம்",
    sub: "உங்கள் கணக்கு விவரங்களை நிர்வாகி நிர்வகிக்கிறார். உள்நுழைவுக் கடவுச்சொல்லை மட்டும் இங்கே மாற்றலாம்.",
    noTeacherTitle: "ஆசிரியர் கணக்கு தேர்ந்தெடுக்கப்படவில்லை",
    noTeacherDesc:
      "நிர்வாகி ஆசிரியர் கணக்கை உருவாக்கிய பின் /login இல் மின்னஞ்சல் மற்றும் கடவுச்சொல்லால் உள்நுழையவும்.",
    disabledTitle: "இந்த ஆசிரியர் முடக்கப்பட்டுள்ளார்",
    disabledDesc:
      "உள்நுழைவதற்கு முன் நிர்வாகி உங்கள் கணக்கை மீண்டும் இயக்கட்டும்.",
    detailsHeading: "கணக்கு விவரங்கள்",
    readOnlyNote:
      "பெயர், மின்னஞ்சல், பாடங்கள், தொலைபேசி, சுயவிவரம் மற்றும் முதலெழுத்துகளை நிர்வாகி மட்டுமே மாற்ற முடியும். புதுப்பிக்க உங்கள் நிர்வாகியைத் தொடர்பு கொள்ளவும்.",
    nameLabel: "காட்சிப் பெயர்",
    emailLabel: "மின்னஞ்சல்",
    subjectsLabel: "பாடங்கள்",
    noSubjects: "இன்னும் பாடங்கள் ஒதுக்கப்படவில்லை",
    bioLabel: "சுயவிவரம்",
    phoneLabel: "தொலைபேசி",
    initialsLabel: "முதலெழுத்துகள்",
    passwordHeading: "கடவுச்சொல்லை மாற்று",
    passwordSub: "குறைந்தது 8 எழுத்துகளைப் பயன்படுத்தவும்.",
    currentPasswordLabel: "தற்போதைய கடவுச்சொல்",
    newPasswordLabel: "புதிய கடவுச்சொல்",
    confirmPasswordLabel: "புதிய கடவுச்சொல்லை உறுதிப்படுத்து",
    updatePasswordBtn: "கடவுச்சொல்லைப் புதுப்பி",
    passwordUpdatedToast: "கடவுச்சொல் புதுப்பிக்கப்பட்டது",
    currentPasswordWrong: "தற்போதைய கடவுச்சொல் தவறானது.",
    passwordMismatch: "புதிய கடவுச்சொற்கள் பொருந்தவில்லை.",
    passwordTooShort:
      "புதிய கடவுச்சொல் குறைந்தது 8 எழுத்துகள் இருக்க வேண்டும்.",
    passwordSame: "புதிய கடவுச்சொல் தற்போதையதிலிருந்து வேறுபட வேண்டும்.",
    errorGeneric: "கடவுச்சொல்லைப் புதுப்பிக்க முடியவில்லை",
    logoutBtn: "வெளியேறு",
  },
};
