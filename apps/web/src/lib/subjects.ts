export const TEACHER_SUBJECT_OPTIONS = [
  "Science",
  "Mathematics",
  "ICT",
  "English",
  "History",
  "Sinhala",
  "Tamil",
  "Geography",
  "Commerce",
  "Physics",
  "Chemistry",
  "Biology",
] as const;

const SUBJECT_ALIASES: Record<string, string> = {
  math: "Mathematics",
  maths: "Mathematics",
  ict: "ICT",
  ...Object.fromEntries(
    TEACHER_SUBJECT_OPTIONS.map((subject) => [subject.toLowerCase(), subject]),
  ),
};

/** Normalize a subject label to its canonical casing/name when known. */
export function normalizeSubject(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";
  return SUBJECT_ALIASES[trimmed.toLowerCase()] ?? trimmed;
}

/** Normalize and deduplicate a list of subject labels (case-insensitive). */
export function normalizeSubjectsList(subjects: string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const raw of subjects) {
    const normalized = normalizeSubject(raw);
    if (!normalized) continue;
    const key = normalized.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(normalized);
  }
  return result;
}
