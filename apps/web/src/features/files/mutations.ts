import type { FileRecord } from "@repo/contracts";
import { apiClient } from "@/lib/api/client";
import { queryClient } from "@/lib/api/query-client";
import { uploadProblem } from "./validation";

export async function uploadFile(file: File): Promise<FileRecord> {
  const problem = uploadProblem(file);
  if (problem) throw new Error(problem);
  const res = await apiClient.api.v1.files.$post({ form: { file } });
  if (!res.ok) {
    throw new Error("Upload failed");
  }
  const body = await res.json();
  await queryClient.invalidateQueries({ queryKey: ["files"] });
  if (!("data" in body) || !body.data) {
    throw new Error("Upload failed");
  }
  return body.data;
}

export async function deleteFile(id: string) {
  await apiClient.api.v1.files[":id"].$delete({ param: { id } });
  await queryClient.invalidateQueries({ queryKey: ["files"] });
}
