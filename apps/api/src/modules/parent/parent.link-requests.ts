import type {
  CreateParentOwnLinkRequest,
  ParentOwnLinkRequest,
} from "@repo/contracts";
import { desc, eq } from "drizzle-orm";
import { createDb } from "../../db/client";
import { parentLinkRequest } from "../../db/schema/admin-ops";
import type { Bindings } from "../../types/bindings";

function mapOwnRequest(
  row: typeof parentLinkRequest.$inferSelect,
): ParentOwnLinkRequest {
  const grade =
    row.childGrade !== null && row.childGrade >= 6 && row.childGrade <= 11
      ? (row.childGrade as 6 | 7 | 8 | 9 | 10 | 11)
      : null;
  const medium =
    row.childMedium === "si" ||
    row.childMedium === "ta" ||
    row.childMedium === "en"
      ? row.childMedium
      : null;
  const relationship =
    row.relationship === "mother" ||
    row.relationship === "father" ||
    row.relationship === "guardian"
      ? row.relationship
      : "guardian";
  const status =
    row.status === "linked" || row.status === "rejected"
      ? row.status
      : "pending";

  return {
    id: row.id,
    childName: row.childName,
    childEmail: row.childEmail,
    childGrade: grade,
    childMedium: medium,
    contactPhone: row.contactPhone,
    relationship,
    note: row.note,
    status,
    rejectionReason: row.rejectionReason,
    studentUserId: row.studentUserId,
    createdAt: row.createdAt,
    resolvedAt: row.resolvedAt,
  };
}

export async function createOwnParentLinkRequest(
  env: Bindings,
  guardianUserId: string,
  input: CreateParentOwnLinkRequest,
): Promise<ParentOwnLinkRequest> {
  const now = new Date().toISOString();
  const id = crypto.randomUUID();
  const childEmail =
    typeof input.childEmail === "string" && input.childEmail.trim()
      ? input.childEmail.trim().toLowerCase()
      : null;
  const contactPhone = input.contactPhone?.trim() || null;
  const note = input.note?.trim() ?? "";

  await createDb(env.DB)
    .insert(parentLinkRequest)
    .values({
      id,
      guardianUserId,
      studentUserId: null,
      childName: input.childName.trim(),
      childEmail,
      childGrade: input.childGrade ?? null,
      childMedium: input.childMedium ?? null,
      contactPhone,
      relationship: input.relationship,
      note,
      status: "pending",
      rejectionReason: null,
      resolvedByUserId: null,
      createdAt: now,
      resolvedAt: null,
    });

  const [row] = await createDb(env.DB)
    .select()
    .from(parentLinkRequest)
    .where(eq(parentLinkRequest.id, id))
    .limit(1);
  return mapOwnRequest(row!);
}

export async function listOwnParentLinkRequests(
  env: Bindings,
  guardianUserId: string,
): Promise<ParentOwnLinkRequest[]> {
  const rows = await createDb(env.DB)
    .select()
    .from(parentLinkRequest)
    .where(eq(parentLinkRequest.guardianUserId, guardianUserId))
    .orderBy(desc(parentLinkRequest.createdAt), desc(parentLinkRequest.id));
  return rows.map(mapOwnRequest);
}
