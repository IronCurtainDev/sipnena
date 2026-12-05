import type {
  AdminAuditEntry,
  AdminAuditTargetType,
  AdminOverview,
  AdminStudent,
  AdminStudentDetail,
  AdminStudentMedium,
  AdminStudentStatus,
  AdminStudentsSummary,
  AdminTeacher,
  AdminTeacherStatus,
  AdminTeachersSummary,
  CreateAdminStudentRequest,
  CreateAdminTeacherRequest,
  UpdateAdminStudentRequest,
  UpdateAdminTeacherRequest,
} from "@repo/contracts";
import { queryClient } from "@/lib/api/query-client";
import { request } from "@/lib/api/request";

const base = "/api/v1/admin";

function refreshAdmin() {
  return queryClient.invalidateQueries({ queryKey: ["admin"] });
}

export async function getAdminOverview() {
  return (await request<{ data: AdminOverview }>(`${base}/overview`)).data;
}

export async function listAdminAudit({
  cursor = null,
  targetType = "all",
  limit = 25,
}: {
  cursor?: string | null;
  targetType?: "all" | AdminAuditTargetType;
  limit?: number;
} = {}) {
  const query = new URLSearchParams({ limit: String(limit) });
  if (targetType !== "all") query.set("targetType", targetType);
  if (cursor) query.set("cursor", cursor);
  return request<{
    data: AdminAuditEntry[];
    meta: { nextCursor: string | null };
  }>(`${base}/audit?${query}`);
}

export async function listAdminTeachers({
  search = "",
  status = "all",
  cursor = null,
  limit = 25,
}: {
  search?: string;
  status?: "all" | AdminTeacherStatus;
  cursor?: string | null;
  limit?: number;
} = {}) {
  const query = new URLSearchParams({ limit: String(limit) });
  if (search.trim()) query.set("search", search.trim());
  if (status !== "all") query.set("status", status);
  if (cursor) query.set("cursor", cursor);
  return request<{
    data: AdminTeacher[];
    meta: { nextCursor: string | null };
    summary: AdminTeachersSummary;
  }>(`${base}/teachers?${query}`);
}

export async function getAdminTeacher(id: string) {
  return (
    await request<{ data: AdminTeacher }>(
      `${base}/teachers/${encodeURIComponent(id)}`,
    )
  ).data;
}

export async function createAdminTeacher(input: CreateAdminTeacherRequest) {
  const res = await request<{ data: AdminTeacher }>(`${base}/teachers`, {
    method: "POST",
    body: JSON.stringify(input),
  });
  await refreshAdmin();
  return res.data;
}

export async function updateAdminTeacher(
  id: string,
  input: UpdateAdminTeacherRequest,
) {
  const res = await request<{ data: AdminTeacher }>(
    `${base}/teachers/${encodeURIComponent(id)}`,
    {
      method: "PATCH",
      body: JSON.stringify(input),
    },
  );
  await refreshAdmin();
  return res.data;
}

export async function setAdminTeacherStatus(
  id: string,
  status: AdminTeacherStatus,
) {
  const action = status === "disabled" ? "disable" : "enable";
  const res = await request<{ data: AdminTeacher }>(
    `${base}/teachers/${encodeURIComponent(id)}/${action}`,
    { method: "POST" },
  );
  await refreshAdmin();
  return res.data;
}

export async function listAdminStudents({
  search = "",
  grade = "all",
  medium = "all",
  status = "all",
  cursor = null,
  limit = 25,
}: {
  search?: string;
  grade?: string;
  medium?: "all" | AdminStudentMedium;
  status?: "all" | AdminStudentStatus;
  cursor?: string | null;
  limit?: number;
} = {}) {
  const query = new URLSearchParams({ limit: String(limit) });
  if (search.trim()) query.set("search", search.trim());
  if (grade !== "all") query.set("grade", grade);
  if (medium !== "all") query.set("medium", medium);
  if (status !== "all") query.set("status", status);
  if (cursor) query.set("cursor", cursor);
  return request<{
    data: AdminStudent[];
    meta: { nextCursor: string | null };
    summary: AdminStudentsSummary;
  }>(`${base}/students?${query}`);
}

export async function getAdminStudent(id: string) {
  return (
    await request<{ data: AdminStudentDetail }>(
      `${base}/students/${encodeURIComponent(id)}`,
    )
  ).data;
}

export async function createAdminStudent(input: CreateAdminStudentRequest) {
  const res = await request<{ data: AdminStudentDetail }>(`${base}/students`, {
    method: "POST",
    body: JSON.stringify(input),
  });
  await refreshAdmin();
  return res.data;
}

export async function updateAdminStudent(
  id: string,
  input: UpdateAdminStudentRequest,
) {
  const res = await request<{ data: AdminStudentDetail }>(
    `${base}/students/${encodeURIComponent(id)}`,
    {
      method: "PATCH",
      body: JSON.stringify(input),
    },
  );
  await refreshAdmin();
  return res.data;
}

export async function setAdminStudentStatus(
  id: string,
  status: AdminStudentStatus,
) {
  const action = status === "disabled" ? "disable" : "enable";
  const res = await request<{ data: AdminStudentDetail }>(
    `${base}/students/${encodeURIComponent(id)}/${action}`,
    { method: "POST" },
  );
  await refreshAdmin();
  return res.data;
}
