import type {
  ImportDayPackRequest,
  ImportDayPackResult,
} from "@repo/contracts";
import { queryClient } from "@/lib/api/query-client";
import { request } from "@/lib/api/request";
import { teacherKeys } from "./teacher-query-keys";

export async function importDayPack(
  courseId: string,
  input: ImportDayPackRequest,
): Promise<ImportDayPackResult> {
  const res = await request<{ data: ImportDayPackResult }>(
    `/api/v1/teacher/courses/${encodeURIComponent(courseId)}/import-day-pack`,
    {
      method: "POST",
      body: JSON.stringify(input),
    },
  );
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: teacherKeys.all }),
    queryClient.invalidateQueries({
      queryKey: teacherKeys.course(courseId),
    }),
  ]);
  return res.data;
}
