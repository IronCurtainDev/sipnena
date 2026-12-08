import type { TeacherDirectoryCard } from "@repo/contracts";
import { request } from "@/lib/api/request";

const base = "/api/v1/student/teachers";

export async function listStudentTeachers(
  filters: {
    search?: string;
    cursor?: string | null;
    limit?: number;
  } = {},
) {
  const query = new URLSearchParams({ limit: String(filters.limit ?? 50) });
  if (filters.search?.trim()) query.set("search", filters.search.trim());
  if (filters.cursor) query.set("cursor", filters.cursor);
  return request<{
    data: TeacherDirectoryCard[];
    meta: { nextCursor: string | null };
  }>(`${base}?${query}`);
}

export async function getStudentTeacher(teacherId: string) {
  return (
    await request<{ data: TeacherDirectoryCard }>(
      `${base}/${encodeURIComponent(teacherId)}`,
    )
  ).data;
}
