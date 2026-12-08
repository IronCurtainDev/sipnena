import type { StudentMeProfile, UpdateStudentMeRequest } from "@repo/contracts";
import { queryClient } from "@/lib/api/query-client";
import { request } from "@/lib/api/request";
import { studentKeys } from "./student-query-keys";

const base = "/api/v1/student";

export async function getStudentMe() {
  return (await request<{ data: StudentMeProfile }>(`${base}/me`)).data;
}

export async function updateStudentMe(input: UpdateStudentMeRequest) {
  const res = await request<{ data: StudentMeProfile }>(`${base}/me`, {
    method: "PATCH",
    body: JSON.stringify(input),
  });
  await queryClient.invalidateQueries({ queryKey: studentKeys.me() });
  return res.data;
}
