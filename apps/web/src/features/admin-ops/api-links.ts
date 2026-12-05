import type {
  AdminGuardianRelationship,
  AdminGuardianReport,
  AdminGuardianReportsCounts,
  AdminParentAccount,
  AdminParentLink,
  AdminParentLinkRequest,
  AdminParentLinkRequestStatus,
  AdminParentLinkRequestsCounts,
  AdminParentLinksSummary,
  ApproveParentLinkRequest,
  CreateAdminParentLinkRequest,
  CreateAdminParentRequest,
  DismissGuardianReportRequest,
  RejectParentLinkRequest,
  ResolveGuardianReportRequest,
} from "@repo/contracts";
import { queryClient } from "@/lib/api/query-client";
import { request } from "@/lib/api/request";

const base = "/api/v1/admin";

function refreshAdmin() {
  return queryClient.invalidateQueries({ queryKey: ["admin"] });
}

export async function listAdminParents({
  search = "",
  cursor = null,
  limit = 50,
}: {
  search?: string;
  cursor?: string | null;
  limit?: number;
} = {}) {
  const query = new URLSearchParams({ limit: String(limit) });
  if (search.trim()) query.set("search", search.trim());
  if (cursor) query.set("cursor", cursor);
  return request<{
    data: AdminParentAccount[];
    meta: { nextCursor: string | null };
  }>(`${base}/parents?${query}`);
}

export async function createAdminParent(input: CreateAdminParentRequest) {
  const res = await request<{ data: AdminParentAccount }>(`${base}/parents`, {
    method: "POST",
    body: JSON.stringify(input),
  });
  await refreshAdmin();
  return res.data;
}

export async function listAdminParentLinks({
  search = "",
  relationship = "all",
  cursor = null,
  limit = 25,
}: {
  search?: string;
  relationship?: "all" | AdminGuardianRelationship;
  cursor?: string | null;
  limit?: number;
} = {}) {
  const query = new URLSearchParams({ limit: String(limit) });
  if (search.trim()) query.set("search", search.trim());
  if (relationship !== "all") query.set("relationship", relationship);
  if (cursor) query.set("cursor", cursor);
  return request<{
    data: AdminParentLink[];
    meta: { nextCursor: string | null };
    summary: AdminParentLinksSummary;
  }>(`${base}/parent-links?${query}`);
}

export async function createAdminParentLink(
  input: CreateAdminParentLinkRequest,
) {
  const res = await request<{ data: AdminParentLink }>(`${base}/parent-links`, {
    method: "POST",
    body: JSON.stringify(input),
  });
  await refreshAdmin();
  return res.data;
}

export async function deleteAdminParentLink(id: string) {
  await request(`${base}/parent-links/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
  await refreshAdmin();
}

export async function listAdminParentLinkRequests({
  status = "pending",
  cursor = null,
  limit = 25,
}: {
  status?: AdminParentLinkRequestStatus;
  cursor?: string | null;
  limit?: number;
} = {}) {
  const query = new URLSearchParams({ limit: String(limit), status });
  if (cursor) query.set("cursor", cursor);
  return request<{
    data: AdminParentLinkRequest[];
    meta: { nextCursor: string | null };
    counts: AdminParentLinkRequestsCounts;
  }>(`${base}/parent-link-requests?${query}`);
}

export async function approveAdminParentLinkRequest(
  id: string,
  input: ApproveParentLinkRequest,
) {
  const res = await request<{ data: AdminParentLinkRequest }>(
    `${base}/parent-link-requests/${encodeURIComponent(id)}/approve`,
    {
      method: "POST",
      body: JSON.stringify(input),
    },
  );
  await refreshAdmin();
  return res.data;
}

export async function rejectAdminParentLinkRequest(
  id: string,
  input: RejectParentLinkRequest,
) {
  const res = await request<{ data: AdminParentLinkRequest }>(
    `${base}/parent-link-requests/${encodeURIComponent(id)}/reject`,
    {
      method: "POST",
      body: JSON.stringify(input),
    },
  );
  await refreshAdmin();
  return res.data;
}

export async function listAdminGuardianReports({
  status = "open",
  cursor = null,
  limit = 25,
}: {
  status?: "open" | "closed";
  cursor?: string | null;
  limit?: number;
} = {}) {
  const query = new URLSearchParams({ limit: String(limit), status });
  if (cursor) query.set("cursor", cursor);
  return request<{
    data: AdminGuardianReport[];
    meta: { nextCursor: string | null };
    counts: AdminGuardianReportsCounts;
  }>(`${base}/guardian-reports?${query}`);
}

export async function resolveAdminGuardianReport(
  id: string,
  input: ResolveGuardianReportRequest,
) {
  const res = await request<{ data: AdminGuardianReport }>(
    `${base}/guardian-reports/${encodeURIComponent(id)}/resolve`,
    {
      method: "POST",
      body: JSON.stringify(input),
    },
  );
  await refreshAdmin();
  return res.data;
}

export async function dismissAdminGuardianReport(
  id: string,
  input: DismissGuardianReportRequest,
) {
  const res = await request<{ data: AdminGuardianReport }>(
    `${base}/guardian-reports/${encodeURIComponent(id)}/dismiss`,
    {
      method: "POST",
      body: JSON.stringify(input),
    },
  );
  await refreshAdmin();
  return res.data;
}
