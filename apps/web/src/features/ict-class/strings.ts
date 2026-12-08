import { brand } from "@/lib/brand";
import { supportWhatsApp, supportWhatsAppHref } from "@/lib/contact";

const WHATSAPP_MESSAGE = encodeURIComponent(
  "Hello Dhanushan, I would like to enroll my child in the Grade 10 ICT Class. Please share the joining details.\nParent name:\nChild's name:\nGrade:\nMedium (English/Sinhala):",
);

export const ICT_STRINGS = {
  brandName: brand.name,
  brandDomain: brand.domain.toUpperCase(),
  pageTitle: `${brand.name} ICT Class · Grade 10`,
  pageDescription: `${brand.name} Grade 10 ICT Class with Dhanushan — live online via MS Teams, free LMS access, first day free.`,
  navCourse: "Course",
  navSchedule: "Schedule",
  navBenefits: "Benefits",
  navMentor: "Mentor",
  navLms: "LMS Access",
  navJoin: "Join WhatsApp",
  earlyBadge: "GCE O/L 2028 · Early Start",
  gradeLine: "Grade 10 (2027)",
  titleIct: "ICT",
  titleClass: "Class",
  offerTop: "New 2027 Batch",
  offerMain: "First Day Free!",
  mediumTitle: "English & Sinhala Medium",
  mediumSinhala: "ඉංග්‍රීසි සහ සිංහල මාධ්‍ය",
  platformLine: "Islandwide online — live via MS Teams only",
  scheduleEyebrow: "English Medium · Starts Wed 09/12/2026",
  scheduleTime: "Wednesdays 7.00 PM – 9.00 PM",
  sinhalaSchedule: "Sinhala Medium: Call / WhatsApp for details",
  whatsappHint: "WhatsApp to enroll your child — name, grade & medium",
  lmsComingSoonCta: "LMS launching soon",
  whatsappDisplay: supportWhatsApp.display,
  whatsappHref: `${supportWhatsAppHref}?text=${WHATSAPP_MESSAGE}`,
  benefitsHeading: "What you get in class",
  benefits: [
    "Start from Basics → Aim for ‘A’ in O/L",
    "Practical Real-World Industry Mindset",
    "Free LMS Access, Daily Quizzes & Reports",
    "Parent & Teacher Progress Tracking",
    "Individual Focus for Every Student",
  ] as const,
  mentorName: "Dhanushan",
  mentorDegree: "BSc in Computer Security",
  mentorRole: "Experienced Software Engineer (Industry)",
  mentorTagline: "Not just theory · Practical real-world mentor",
  lmsTitle: "Free LMS Access · Online Portal",
  lmsDetail: "Quizzes · Notes · Parent & Student Tracking",
  lmsCta: "Open LMS login",
  stickyJoin: "Join on WhatsApp",
  footerRights: `© ${new Date().getFullYear()} ${brand.name}`,
  footerTerms: "Terms",
  footerPrivacy: "Privacy",
  footerHelp: "Help",
  instructorAlt: "Dhanushan teaching ICT live class with microphone",
  watermark: "28",
} as const;

export type IctStrings = typeof ICT_STRINGS;
