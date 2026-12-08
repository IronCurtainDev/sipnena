import type {
  CreateParentOwnLinkRequest,
  ParentChildCourse,
  ParentChildReport,
  ParentMe,
  ParentOwnLinkRequest,
} from "@repo/contracts";
import { queryClient } from "@/lib/api/query-client";
import { request } from "@/lib/api/request";
import { parentKeys } from "./parent-query-keys";

const base = "/api/v1/parent";

export async function getParentMe() {
  return (await request<{ data: ParentMe }>(`${base}/me`)).data;
}

export async function listParentChildCourses(studentUserId: string) {
  return (
    await request<{ data: ParentChildCourse[] }>(
      `${base}/children/${encodeURIComponent(studentUserId)}/courses`,
    )
  ).data;
}

export async function getParentChildReport(
  studentUserId: string,
  courseId?: string | null,
) {
  const qs = courseId ? `?courseId=${encodeURIComponent(courseId)}` : "";
  return (
    await request<{ data: ParentChildReport }>(
      `${base}/children/${encodeURIComponent(studentUserId)}/report${qs}`,
    )
  ).data;
}

export async function listParentLinkRequests() {
  return (
    await request<{ data: ParentOwnLinkRequest[] }>(`${base}/link-requests`)
  ).data;
}

export async function createParentLinkRequest(
  input: CreateParentOwnLinkRequest,
) {
  const res = await request<{ data: ParentOwnLinkRequest }>(
    `${base}/link-requests`,
    { method: "POST", body: JSON.stringify(input) },
  );
  await queryClient.invalidateQueries({
    queryKey: parentKeys.linkRequests(),
  });
  return res.data;
}
