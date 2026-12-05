import type { AdminOverview, Permission } from "@repo/contracts";
import { listAdminParentLinkRequests } from "./admin.link-requests.queries";
import { parentLinksSummary } from "./admin.links.queries";
import { listAdminGuardianReports } from "./admin.reports.queries";
import { studentSummary } from "./admin.students.queries";
import { teacherSummary } from "./admin.teachers.queries";

export async function getAdminOverview(
  d1: D1Database,
  granted: ReadonlySet<Permission>,
): Promise<AdminOverview> {
  const [teachers, students, parentLinks, guardianReports] = await Promise.all([
    granted.has("teacher:list")
      ? teacherSummary(d1).then(({ total, active, disabled }) => ({
          total,
          active,
          disabled,
        }))
      : Promise.resolve(null),
    granted.has("student:list")
      ? studentSummary(d1).then(({ total, active, disabled }) => ({
          total,
          active,
          disabled,
        }))
      : Promise.resolve(null),
    granted.has("parent-link:list")
      ? Promise.all([
          parentLinksSummary(d1),
          listAdminParentLinkRequests(d1, { status: "pending", limit: 3 }),
        ]).then(([summary, pending]) => ({
          activeLinks: summary.activeLinks,
          pendingRequests: pending.counts.pending,
          pendingPreview: pending.data,
        }))
      : Promise.resolve(null),
    granted.has("guardian-report:list")
      ? listAdminGuardianReports(d1, { status: "open", limit: 3 }).then(
          (open) => ({
            openReports: open.counts.open,
            openPreview: open.data,
          }),
        )
      : Promise.resolve(null),
  ]);

  return {
    teachers,
    students,
    parentLinks,
    guardianReports,
  };
}
