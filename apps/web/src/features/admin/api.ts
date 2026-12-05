import type { AdminFile } from "@repo/contracts";
import { queryClient } from "@/lib/api/query-client";
import { request } from "@/lib/api/request";

export type AdminUser = {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  role?: string | null;
  banned?: boolean | null;
  banReason?: string | null;
  createdAt: string | Date;
};

export const ADMIN_USER_PAGE_SIZE = 25;

export type AdminUserFilter = "all" | "verified" | "unverified" | "banned";
export type AdminUserSearchField = "email" | "name";

export async function listAdminUsers({
  offset = 0,
  search = "",
  searchField = "email",
  filter = "all",
}: {
  offset?: number;
  search?: string;
  searchField?: AdminUserSearchField;
  filter?: AdminUserFilter;
} = {}) {
  const query = new URLSearchParams({
    limit: String(ADMIN_USER_PAGE_SIZE),
    offset: String(offset),
    sortBy: "createdAt",
    sortDirection: "desc",
  });
  const term = search.trim();
  const hasStatusFilter = filter !== "all";
  // Better Auth allows one filter field per request, and long email search
  // terms fail with the name/email search operators. Use an exact email filter
  // when searching email without a status filter, otherwise search the local
  // part so the status filter can still be applied.
  const exactEmail =
    !hasStatusFilter && searchField === "email" && term.includes("@")
      ? term
      : null;
  if (exactEmail) {
    query.set("filterField", "email");
    query.set("filterValue", exactEmail);
    query.set("filterOperator", "eq");
  } else {
    if (term) {
      const value =
        searchField === "email" && term.includes("@")
          ? term.split("@")[0] || term
          : term;
      query.set("searchValue", value);
      query.set("searchField", searchField);
      query.set("searchOperator", "contains");
    }
    if (hasStatusFilter) {
      const isBanned = filter === "banned";
      query.set("filterField", isBanned ? "banned" : "emailVerified");
      // The admin endpoint only honours boolean filters as "true"/"false";
      // numeric strings like "1" are ignored and return every user.
      query.set(
        "filterValue",
        isBanned ? "true" : filter === "verified" ? "1" : "0",
      );
      query.set("filterOperator", "eq");
    }
  }
  return request<{ users: AdminUser[]; total: number }>(
    `/api/auth/admin/list-users?${query}`,
  );
}

export async function createAdminUser(input: {
  name: string;
  email: string;
  password?: string;
  role: string[];
  data?: Record<string, unknown>;
}) {
  await request("/api/auth/admin/create-user", {
    method: "POST",
    body: JSON.stringify(input),
  });
  await queryClient.invalidateQueries({ queryKey: ["admin"] });
}

export async function setUserRoles(userId: string, role: string[]) {
  await request("/api/auth/admin/set-role", {
    method: "POST",
    body: JSON.stringify({ userId, role }),
  });
  await queryClient.invalidateQueries({ queryKey: ["admin"] });
}

export async function setAdminPassword(userId: string, newPassword: string) {
  await request("/api/auth/admin/set-user-password", {
    method: "POST",
    body: JSON.stringify({ userId, newPassword }),
  });
}

export async function setAdminBan(userId: string, banned: boolean) {
  await request(`/api/auth/admin/${banned ? "ban-user" : "unban-user"}`, {
    method: "POST",
    body: JSON.stringify({ userId }),
  });
  await queryClient.invalidateQueries({ queryKey: ["admin"] });
}

export async function removeAdminUser(userId: string) {
  await request("/api/auth/admin/remove-user", {
    method: "POST",
    body: JSON.stringify({ userId }),
  });
  await queryClient.invalidateQueries({ queryKey: ["admin"] });
}

export async function listAdminFiles(cursor: string | null) {
  const query = new URLSearchParams({ limit: "50" });
  if (cursor) query.set("cursor", cursor);
  return request<{ data: AdminFile[]; meta: { nextCursor: string | null } }>(
    `/api/v1/admin/files?${query}`,
  );
}

export async function deleteAdminFile(id: string) {
  await request(`/api/v1/admin/files/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
  await queryClient.invalidateQueries({ queryKey: ["admin", "files"] });
}
