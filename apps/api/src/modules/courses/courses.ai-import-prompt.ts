import type { ImportDayPackRequest } from "@repo/contracts";

export const COURSE_AI_MODEL =
  "@cf/meta/llama-3.3-70b-instruct-fp8-fast" as const;

export function dayPackSystemPrompt() {
  return [
    "You convert Sri Lankan school session packs into a JSON course draft.",
    "Return ONLY valid JSON (no markdown fences) matching this shape:",
    "{",
    '  "unitTitle": string,',
    '  "lessons": [',
    '    { "role": "notes"|"handout"|"homework"|"marking_scheme",',
    '      "title": string, "kind": "reading"|"assignment"|"quiz", "body": string }',
    "  ],",
    '  "quiz": null | {',
    '    "title": string, "passMark": number,',
    '    "questions": [{ "prompt": string, "options": string[2-6],',
    '      "correctIndex": number, "explanation": string, "difficulty": 1|2|3 }]',
    "  }",
    "}",
    "Rules:",
    "- One lesson per provided document role; preserve source language.",
    "- notes/handout → kind reading; homework → assignment; marking_scheme → quiz.",
    "- body: cleaned teaching text for that lesson (not a summary-only stub).",
    "- If marking_scheme is present, quiz must have 3–10 MCQs grounded in that scheme.",
    "- If no marking_scheme, set quiz to null and omit marking_scheme lesson.",
    "- correctIndex is 0-based and must be valid for options.",
  ].join("\n");
}

export function dayPackUserPrompt(input: ImportDayPackRequest) {
  const docs = input.documents
    .map(
      (doc) =>
        `### role=${doc.role} file=${doc.fileName}\n${doc.text.slice(0, 12_000)}`,
    )
    .join("\n\n");
  return `Day number: ${input.dayNumber}\nPrefer unitTitle like "Day ${input.dayNumber}".\n\n${docs}`;
}

export function extractJsonObject(raw: string): unknown {
  const trimmed = raw.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced?.[1]?.trim() ?? trimmed;
  const start = candidate.indexOf("{");
  const end = candidate.lastIndexOf("}");
  if (start < 0 || end <= start) {
    throw new Error("No JSON object in model output");
  }
  return JSON.parse(candidate.slice(start, end + 1)) as unknown;
}
