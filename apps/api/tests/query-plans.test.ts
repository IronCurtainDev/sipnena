import { expect, it, vi } from "vitest";
import { permissionsForRoleNames } from "../src/modules/access/access.queries";
import { listAdminParentLinkRequests } from "../src/modules/admin/admin.link-requests.queries";
import { listAdminGuardianReports } from "../src/modules/admin/admin.reports.queries";
import { listAdminStudents } from "../src/modules/admin/admin.students.queries";
import { listAdminTeachers } from "../src/modules/admin/admin.teachers.queries";
import { listFiles } from "../src/modules/files/files.queries";
import { bindings } from "./helpers";

it("indexes provider identities used during Google sign-in", async () => {
  const plan = await bindings.DB.prepare(
    "EXPLAIN QUERY PLAN SELECT * FROM account WHERE provider_id = ? AND account_id = ? LIMIT 2",
  )
    .bind("google", "google-user")
    .all<{ detail: string }>();
  expect(plan.results.map((row) => row.detail).join(" ")).toContain(
    "USING INDEX account_provider_account_idx",
  );
});

it("looks up permissions by role name on every guarded request", async () => {
  const prepare = vi.spyOn(bindings.DB, "prepare");
  await permissionsForRoleNames(bindings.DB, ["user", "support"]);
  const query = prepare.mock.calls[0]?.[0];
  expect(query).toBeTruthy();
  prepare.mockRestore();
  const plan = await bindings.DB.prepare(`EXPLAIN QUERY PLAN ${query}`)
    .bind("user", "support")
    .all<{ detail: string }>();
  const details = plan.results.map((row) => row.detail).join(" ");
  expect(details).not.toMatch(/SCAN (role|role_permission)\b/);
});

it("seeks directly to the file cursor instead of scanning earlier pages", async () => {
  const prepare = vi.spyOn(bindings.DB, "prepare");
  const createdAt = "2026-01-01T00:00:00.000Z";
  const id = "00000000-0000-4000-8000-000000000001";
  await listFiles(bindings.DB, "user", {
    limit: 20,
    cursor: btoa(JSON.stringify([createdAt, id])),
  });
  const query = prepare.mock.calls[0]?.[0];
  expect(query).toBeTruthy();
  prepare.mockRestore();
  const plan = await bindings.DB.prepare(`EXPLAIN QUERY PLAN ${query}`)
    .bind("user", createdAt, id, 21)
    .all<{ detail: string }>();
  const details = plan.results.map((row) => row.detail).join(" ");
  expect(details).toContain("USING INDEX files_user_created_id_idx");
  expect(details).toContain("(created_at,id)<(?,?)");
});

it("uses indexes for admin teachers, students, link requests, and guardian reports", async () => {
  const createdAt = "2026-12-05T00:00:00.000Z";
  const id = "00000000-0000-4000-8000-000000000001";
  const cursor = btoa(JSON.stringify([createdAt, id]));

  const checks: Array<{
    run: () => Promise<unknown>;
    args: unknown[];
    expectedIndex: string;
  }> = [
    {
      run: () =>
        listAdminTeachers(bindings.DB, { status: "all", limit: 20, cursor }),
      args: [createdAt, id, 21],
      expectedIndex: "teacher_profile_created_id_idx",
    },
    {
      run: () =>
        listAdminStudents(bindings.DB, {
          grade: "all",
          medium: "all",
          status: "all",
          limit: 20,
          cursor,
        }),
      args: [createdAt, id, 21],
      expectedIndex: "student_profile_created_id_idx",
    },
    {
      run: () =>
        listAdminParentLinkRequests(bindings.DB, {
          status: "pending",
          limit: 20,
          cursor,
        }),
      args: ["pending", createdAt, id, 21],
      expectedIndex: "parent_link_request_status_created_idx",
    },
    {
      run: () =>
        listAdminGuardianReports(bindings.DB, {
          status: "open",
          limit: 20,
          cursor,
        }),
      args: ["open", createdAt, id, 21],
      expectedIndex: "parent_guardian_report_status_created_idx",
    },
  ];

  for (const check of checks) {
    const prepare = vi.spyOn(bindings.DB, "prepare");
    await check.run();
    const query = prepare.mock.calls.find(([sqlText]) =>
      sqlText.includes("limit ?"),
    )?.[0];
    expect(query).toBeTruthy();
    prepare.mockRestore();
    const plan = await bindings.DB.prepare(`EXPLAIN QUERY PLAN ${query}`)
      .bind(...check.args)
      .all<{ detail: string }>();
    const details = plan.results.map((row) => row.detail).join(" ");
    expect(details).toContain(check.expectedIndex);
  }
});

it("uses indexes for student and teacher learning activity traces", async () => {
  const studentPlan = await bindings.DB.prepare(
    "EXPLAIN QUERY PLAN SELECT * FROM course_learning_event WHERE student_user_id = ? ORDER BY created_at DESC, id DESC LIMIT 50",
  )
    .bind("student-1")
    .all<{ detail: string }>();
  expect(studentPlan.results.map((r) => r.detail).join(" ")).toContain(
    "course_learning_event_student_created_idx",
  );

  const teacherPlan = await bindings.DB.prepare(
    "EXPLAIN QUERY PLAN SELECT * FROM course_learning_event WHERE course_id = ? AND student_user_id = ? ORDER BY created_at DESC, id DESC LIMIT 60",
  )
    .bind("course-1", "student-1")
    .all<{ detail: string }>();
  expect(teacherPlan.results.map((r) => r.detail).join(" ")).toContain(
    "course_learning_event_course_student_created_idx",
  );
});
