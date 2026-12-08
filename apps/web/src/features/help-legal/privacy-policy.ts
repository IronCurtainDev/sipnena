import { brand } from "@/lib/brand";

export const PRIVACY_POLICY = {
  title: "Privacy Policy",
  updated: "December 2026",
  sections: [
    {
      heading: "1. Who we are",
      body: `${brand.name} (${brand.domain}) is a learning platform for Sri Lankan school students, adult learners, parents/guardians, and teachers. This Privacy Policy explains what personal data we collect, how we use it, and the choices you have. The public policy URL is https://${brand.domain}/privacy.`,
    },
    {
      heading: "2. Data we collect",
      body: `Account data: name, email address, password (stored hashed) or Google sign-in identifiers, and email verification status. Profile and learning data: role (student, parent, teacher, or staff), grade, study medium (Sinhala, Tamil, or English), subject choices, course enrollments, lesson progress, quiz attempts and scores, and schedule or attendance records linked to your classes. Parent linking: when a guardian requests or maintains a link to a student, we store the request details and the approved relationship so the Parent Dashboard can show that child’s progress. Files you or your teacher upload (notes, PDFs, media) are stored in private object storage tied to your account or course. Technical data: session cookies for signed-in access, and security checks such as Cloudflare Turnstile when enabled on a form.`,
    },
    {
      heading: "3. How we use data",
      body: `We use this data to create and secure accounts, deliver courses and quizzes, personalize study medium and subject baskets, show progress to the learner and to linked guardians and assigned teachers, send transactional email (verification, password reset, organization invitations), prevent abuse, and operate and improve ${brand.name}. We do not sell personal data. We do not show third-party advertising networks or behavioral ad trackers to learners.`,
    },
    {
      heading: "4. Who can see progress and content",
      body: "Progress and classroom activity are shared only with people tied to that learning relationship: the student, linked parents/guardians, the student’s teachers, and authorized school or platform staff who handle linking or support. Student accounts are not publicly searchable for parent linking. Files in private storage are not published on a public CDN URL.",
    },
    {
      heading: "5. Children and student safety",
      body: `${brand.name} is designed for school learners and guardians. Parents may review linked children’s watch time, quiz scores, attendance, and course updates in the Parent Dashboard. We keep UI chrome in English; course content may be in Sinhala, Tamil, or English as teachers provide it. If you believe a child account was created without appropriate consent, contact us through Help so we can review and take action.`,
    },
    {
      heading: "6. Processors and third parties",
      body: `We host the web app and API on Cloudflare (Workers, D1 database, private R2 storage). Authentication uses Better Auth with optional Google sign-in; Google receives only what you authorize for sign-in. Transactional email may be sent through our configured email provider when email delivery is enabled. Bot protection may use Cloudflare Turnstile. These providers process data only to provide their service to us.`,
    },
    {
      heading: "7. Cookies and sessions",
      body: "Signed-in browser sessions use HttpOnly cookies managed by our auth system. We do not store bearer tokens in browser local storage for the web app. Clearing cookies or signing out ends the browser session.",
    },
    {
      heading: "8. Retention and deletion",
      body: `We keep account and learning records while your account is active and as needed to provide the service. You may request account deletion; when an account is deleted, associated personal files we store for that user are removed as part of our deletion flow. Some backups or security logs may remain for a limited period. For deletion or access requests, use https://${brand.domain}/help or the in-app Help & FAQ page.`,
    },
    {
      heading: "9. Security",
      body: "We use HTTPS, hashed passwords, cookie-based sessions, authorization checks on API routes, and private object storage. No method of transmission or storage is perfectly secure; please use a strong unique password and protect your devices.",
    },
    {
      heading: "10. Changes and contact",
      body: `We may update this policy and will revise the “Last updated” date on this page. Questions or privacy requests: https://${brand.domain}/help. Related terms: https://${brand.domain}/terms.`,
    },
  ],
} as const;
