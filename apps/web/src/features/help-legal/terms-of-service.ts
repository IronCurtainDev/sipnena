import { brand } from "@/lib/brand";

export const TERMS_OF_SERVICE = {
  title: "Terms of Service",
  updated: "December 2026",
  sections: [
    {
      heading: "1. Agreement",
      body: `By creating an account or using ${brand.name} at https://${brand.domain}, you agree to these Terms of Service and our Privacy Policy at https://${brand.domain}/privacy. If you do not agree, do not use the service. Guardians who link to a student account are responsible for supervising that use as appropriate.`,
    },
    {
      heading: "2. The service",
      body: `${brand.name} provides learning tools for Sri Lankan school students, A/L and adult learners, parents/guardians, and teachers: courses, lessons, quizzes, progress views, and related classroom features. Course and study content may be in Sinhala, Tamil, or English; product UI chrome is English. Features may change as we improve the platform.`,
    },
    {
      heading: "3. Accounts and roles",
      body: "You must provide accurate registration details and keep your credentials secure. Roles include student, parent/guardian, teacher, and administrative staff, each with different permissions. You may not impersonate others, share login credentials in a way that violates class or school rules, or attempt to access another user’s data without authorization. Teachers and staff must only use tools for legitimate classroom and school purposes.",
    },
    {
      heading: "4. Free tuition courses",
      body: "Courses created by tuition teachers for students attending their classes are intended to be free for those students on the platform. Separate live class arrangements (for example WhatsApp enrollment or MS Teams sessions marketed on landing pages) may have their own instructor terms; those do not replace these platform Terms.",
    },
    {
      heading: "5. Content and academic integrity",
      body: "Lesson notes, short notes, past-paper support, quizzes, and other materials are for personal study and classroom support. You may not commercially redistribute, scrape, or resell platform content or other users’ materials. Teachers retain responsibility for the accuracy and licensing of content they upload. Do not upload unlawful, harmful, or infringing material.",
    },
    {
      heading: "6. Acceptable use",
      body: `You agree not to disrupt ${brand.name}, probe or attack systems, bypass access controls, abuse rate limits, spam, harass others, or misuse parent linking, messaging, or reporting features. We may suspend or terminate accounts that violate these Terms or create safety or security risk.`,
    },
    {
      heading: "7. Parent linking and privacy",
      body: "Parent/guardian access to a student’s progress requires an approved link. Student accounts are not listed for public search during link requests. Linked guardians may see progress appropriate to that relationship. Misuse of linking or false reports may lead to removal of access.",
    },
    {
      heading: "8. Disclaimers",
      body: `${brand.name} is provided on an “as is” and “as available” basis. We do not guarantee uninterrupted service, perfect quiz or progress data, or exam outcomes. Educational content is support material, not an official substitute for school instruction or Ministry publications unless explicitly stated.`,
    },
    {
      heading: "9. Limitation of liability",
      body: `To the fullest extent permitted by applicable law, ${brand.name} and its operators are not liable for indirect, incidental, or consequential damages arising from use of the service. Our total liability for any claim relating to the service is limited to the amount you paid us for the service in the twelve months before the claim (which may be zero for free use).`,
    },
    {
      heading: "10. Changes, termination, and contact",
      body: `We may update these Terms and will revise the “Last updated” date on this page. Continued use after changes means you accept the updated Terms. You may stop using the service and request account deletion at any time. Contact: https://${brand.domain}/help. Privacy details: https://${brand.domain}/privacy.`,
    },
  ],
} as const;
