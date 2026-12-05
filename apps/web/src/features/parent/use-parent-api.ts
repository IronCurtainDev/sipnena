import { useMutation, useQuery } from "@tanstack/react-query";
import type { CreateParentOwnLinkRequest } from "@repo/contracts";
import {
  createParentLinkRequest,
  getParentMe,
  listParentChildCourses,
  listParentLinkRequests,
} from "./api-parent";
import { parentKeys } from "./parent-query-keys";

export function useParentMe() {
  return useQuery({
    queryKey: parentKeys.me(),
    queryFn: getParentMe,
    staleTime: 60_000,
    retry: false,
  });
}

export function useParentChildCourses(studentUserId: string | undefined) {
  return useQuery({
    queryKey: parentKeys.childCourses(studentUserId ?? ""),
    queryFn: () => listParentChildCourses(studentUserId!),
    enabled: Boolean(studentUserId),
    staleTime: 30_000,
    retry: false,
  });
}

export function useParentLinkRequests() {
  return useQuery({
    queryKey: parentKeys.linkRequests(),
    queryFn: listParentLinkRequests,
    staleTime: 15_000,
    retry: false,
  });
}

export function useCreateParentLinkRequest() {
  return useMutation({
    mutationFn: (input: CreateParentOwnLinkRequest) =>
      createParentLinkRequest(input),
  });
}
