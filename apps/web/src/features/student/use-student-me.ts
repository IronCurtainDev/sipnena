import { useMutation, useQuery } from "@tanstack/react-query";
import { getStudentMe, updateStudentMe } from "./api-student-me";
import { studentKeys } from "./student-query-keys";

export function useStudentMe(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: studentKeys.me(),
    queryFn: getStudentMe,
    staleTime: 60_000,
    enabled: options?.enabled ?? true,
  });
}

export function useUpdateStudentMeMutation() {
  return useMutation({ mutationFn: updateStudentMe });
}
