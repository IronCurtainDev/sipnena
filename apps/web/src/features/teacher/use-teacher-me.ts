import { useQuery } from "@tanstack/react-query";
import { getTeacherMe } from "./api-teacher-me";
import { teacherKeys } from "./teacher-query-keys";

export function useTeacherMe() {
  return useQuery({
    queryKey: teacherKeys.me(),
    queryFn: getTeacherMe,
    staleTime: 60_000,
    retry: false,
  });
}
