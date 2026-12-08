import type { DayPackRole } from "@repo/contracts";
import mammoth from "mammoth";

export const DAY_PACK_ROLE_LABELS: Record<DayPackRole, string> = {
  notes: "Student notes",
  handout: "Student handout",
  homework: "Homework pack",
  marking_scheme: "Marking scheme",
};

const MAX_CHARS = 15_000;

export async function extractDocxText(file: File): Promise<string> {
  const buffer = await file.arrayBuffer();
  const result = await mammoth.extractRawText({ arrayBuffer: buffer });
  const text = result.value.replace(/\r\n/g, "\n").trim();
  if (!text) {
    throw new Error(`No readable text in ${file.name}`);
  }
  return text.length > MAX_CHARS ? text.slice(0, MAX_CHARS) : text;
}

export type DayPackDocumentInput = {
  role: DayPackRole;
  fileName: string;
  text: string;
};

export async function buildDayPackDocuments(
  slots: Partial<Record<DayPackRole, File | null>>,
): Promise<DayPackDocumentInput[]> {
  const roles = (Object.keys(slots) as DayPackRole[]).filter((role) =>
    Boolean(slots[role]),
  );
  if (!roles.includes("notes") && !roles.includes("handout")) {
    throw new Error("Attach at least student notes or a handout (.docx)");
  }
  const docs: DayPackDocumentInput[] = [];
  for (const role of roles) {
    const file = slots[role];
    if (!file) continue;
    const text = await extractDocxText(file);
    docs.push({ role, fileName: file.name, text });
  }
  return docs;
}
