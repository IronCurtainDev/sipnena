import type { TeacherMeProfile, UpdateTeacherMeRequest } from "@repo/contracts";
import { queryClient } from "@/lib/api/query-client";
import { request } from "@/lib/api/request";
import { teacherKeys } from "./teacher-query-keys";

const base = "/api/v1/teacher";

export async function getTeacherMe() {
  return (await request<{ data: TeacherMeProfile }>(`${base}/me`)).data;
}

export async function updateTeacherMe(input: UpdateTeacherMeRequest) {
  const res = await request<{ data: TeacherMeProfile }>(`${base}/me`, {
    method: "PATCH",
    body: JSON.stringify(input),
  });
  await queryClient.invalidateQueries({ queryKey: teacherKeys.me() });
  return res.data;
}
