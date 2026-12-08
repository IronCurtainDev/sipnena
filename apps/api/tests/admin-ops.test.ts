import { describe, expect, it } from "vitest";
import {
  bindings,
  loginAdmin,
  mockEmail,
  origin,
  request,
  signUp,
} from "./helpers";

function call(path: string, token: string, method = "GET", body?: object) {
  return request(path, {
    method,
    headers: {
      authorization: `Bearer ${token}`,
      origin,
      ...(body ? { "content-type": "application/json" } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
}

async function setRole(userId: string, role: string) {
  await bindings.DB.prepare("UPDATE user SET role = ? WHERE id = ?")
    .bind(role, userId)
    .run();
}

describe("admin operations API", () => {
  it("manages teachers end-to-end with session revocation and audit trail", async () => {
    const admin = await loginAdmin();
    const existing = await signUp(mockEmail(), "existing-teacher@example.com");

    const created = await call("/api/v1/admin/teachers", admin, "POST", {
      name: "Nimali Perera",
      email: "nimali.teacher@example.com",
      subjects: ["Science", "science", "Mathematics"],
      phone: "077 558 5464",
      bio: "O/L Science teacher",
    });
    expect(created.status, await created.clone().text()).toBe(201);
    const teacher = (
      (await created.json()) as {
        data: { id: string; subjects: string[]; status: string };
      }
    ).data;
    expect(teacher.subjects).toEqual(["Science", "Mathematics"]);
    expect(teacher.status).toBe("active");

    const upgraded = await call("/api/v1/admin/teachers", admin, "POST", {
      name: "Upgraded Tutor",
      email: existing.email,
      subjects: ["ICT"],
    });
    expect(upgraded.status).toBe(201);

    const dup = await call("/api/v1/admin/teachers", admin, "POST", {
      name: "Duplicate",
      email: "nimali.teacher@example.com",
      subjects: [],
    });
    expect(dup.status).toBe(409);

    const updated = await call(
      `/api/v1/admin/teachers/${teacher.id}`,
      admin,
      "PATCH",
      { name: "Ms. Nimali Perera", subjects: ["Physics"] },
    );
    expect(updated.status).toBe(200);
    expect(
      ((await updated.json()) as { data: { name: string } }).data.name,
    ).toBe("Ms. Nimali Perera");

    const disabled = await call(
      `/api/v1/admin/teachers/${existing.id}/disable`,
      admin,
      "POST",
    );
    expect(disabled.status).toBe(200);
    const sessions = await bindings.DB.prepare(
      "SELECT COUNT(*) AS count FROM session WHERE user_id = ?",
    )
      .bind(existing.id)
      .first<{ count: number }>();
    expect(sessions?.count).toBe(0);

    const enabled = await call(
      `/api/v1/admin/teachers/${existing.id}/enable`,
      admin,
      "POST",
    );
    expect(enabled.status).toBe(200);

    const listed = (await (
      await call("/api/v1/admin/teachers?search=Nimali", admin)
    ).json()) as {
      data: Array<{ id: string }>;
      summary: { total: number; active: number };
    };
    expect(listed.data.map((row) => row.id)).toEqual([teacher.id]);
    expect(listed.summary.total).toBe(2);
    expect(listed.summary.active).toBe(2);

    const audit = (await (
      await call("/api/v1/admin/audit?targetType=teacher", admin)
    ).json()) as { data: Array<{ action: string; actorEmail: string | null }> };
    expect(audit.data.map((row) => row.action)).toEqual(
      expect.arrayContaining([
        "create-teacher",
        "update-teacher",
        "disable-teacher",
        "enable-teacher",
      ]),
    );
    expect(audit.data[0]?.actorEmail).toBeTruthy();
  });

  it("manages students, parent links, verification requests, and safety reports", async () => {
    const admin = await loginAdmin();
    const stuRes = await call("/api/v1/admin/students", admin, "POST", {
      name: "Kasun Perera",
      email: "kasun.student@example.com",
      grade: 10,
      medium: "si",
      phone: "076 222 1100",
    });
    expect(stuRes.status, await stuRes.clone().text()).toBe(201);
    const studentId = ((await stuRes.json()) as { data: { id: string } }).data
      .id;

    const par1Res = await call("/api/v1/admin/parents", admin, "POST", {
      name: "Priyani Perera",
      email: "priyani.parent@example.com",
    });
    expect(par1Res.status).toBe(201);
    const parent1Id = ((await par1Res.json()) as { data: { id: string } }).data
      .id;

    const par2Res = await call("/api/v1/admin/parents", admin, "POST", {
      name: "Malini Fernando",
      email: "malini.parent@example.com",
    });
    const parent2Id = ((await par2Res.json()) as { data: { id: string } }).data
      .id;

    const linkRes = await call("/api/v1/admin/parent-links", admin, "POST", {
      guardianUserId: parent2Id,
      studentUserId: studentId,
      relationship: "guardian",
    });
    expect(linkRes.status).toBe(201);
    const linkId = ((await linkRes.json()) as { data: { id: string } }).data.id;

    const now = new Date().toISOString();
    const req1Id = crypto.randomUUID();
    const req2Id = crypto.randomUUID();
    const rep1Id = crypto.randomUUID();
    await bindings.DB.batch([
      bindings.DB.prepare(
        `INSERT INTO parent_link_request
         (id, guardian_user_id, child_name, child_email, child_grade, child_medium, relationship, note, status, created_at)
         VALUES (?, ?, 'Kasun Perera', 'kasun.student@example.com', 10, 'si', 'mother', 'Science batch', 'pending', ?)`,
      ).bind(req1Id, parent1Id, now),
      bindings.DB.prepare(
        `INSERT INTO parent_link_request
         (id, guardian_user_id, child_name, child_email, relationship, note, status, created_at)
         VALUES (?, ?, 'Unknown Child', 'unknown@example.com', 'mother', '', 'pending', ?)`,
      ).bind(req2Id, parent1Id, now),
      bindings.DB.prepare(
        `INSERT INTO parent_guardian_report
         (id, reporter_guardian_user_id, student_user_id, target_guardian_user_id, target_guardian_name, reason, details, status, created_at)
         VALUES (?, ?, ?, ?, 'Malini Fernando', 'remove-access', 'Please remove access.', 'open', ?)`,
      ).bind(rep1Id, parent1Id, studentId, parent2Id, now),
    ]);

    const approved = await call(
      `/api/v1/admin/parent-link-requests/${req1Id}/approve`,
      admin,
      "POST",
      { studentUserId: studentId },
    );
    expect(approved.status).toBe(200);
    expect(
      (
        await call(
          `/api/v1/admin/parent-link-requests/${req1Id}/approve`,
          admin,
          "POST",
          { studentUserId: studentId },
        )
      ).status,
    ).toBe(409);

    const rejected = await call(
      `/api/v1/admin/parent-link-requests/${req2Id}/reject`,
      admin,
      "POST",
      { reason: "Not found in records" },
    );
    expect(rejected.status).toBe(200);

    const resolved = await call(
      `/api/v1/admin/guardian-reports/${rep1Id}/resolve`,
      admin,
      "POST",
      { resolutionNote: "Unlinked per parent request", unlinkTarget: true },
    );
    expect(resolved.status).toBe(200);
    expect(
      ((await resolved.json()) as { data: { targetStillLinked: boolean } }).data
        .targetStillLinked,
    ).toBe(false);

    const detail = (await (
      await call(`/api/v1/admin/students/${studentId}`, admin)
    ).json()) as { data: { guardians: Array<{ guardianUserId: string }> } };
    expect(detail.data.guardians.map((g) => g.guardianUserId)).toEqual([
      parent1Id,
    ]);
    expect(
      (await call(`/api/v1/admin/parent-links/${linkId}`, admin, "DELETE"))
        .status,
    ).toBe(404);
  });

  it("enforces atomic permissions and permission-scoped overview data", async () => {
    const messages = mockEmail();
    const staff = await signUp(messages);
    const admin = await loginAdmin();

    expect(
      (
        await call("/api/v1/access/roles", admin, "POST", {
          name: "teacher-viewer",
          permissions: ["teacher:list", "guardian-report:resolve"],
        })
      ).status,
    ).toBe(201);
    await setRole(staff.id, "teacher-viewer");

    const overview = (await (
      await call("/api/v1/admin/overview", staff.token)
    ).json()) as {
      data: {
        teachers: { total: number } | null;
        students: unknown;
        parentLinks: unknown;
        guardianReports: unknown;
      };
    };
    expect(overview.data.teachers).toEqual({
      total: 0,
      active: 0,
      disabled: 0,
    });
    expect(overview.data.students).toBeNull();
    expect(overview.data.parentLinks).toBeNull();
    expect(overview.data.guardianReports).toBeNull();

    expect(
      (
        await call("/api/v1/admin/teachers", staff.token, "POST", {
          name: "Blocked",
          email: "blocked@example.com",
          subjects: [],
        })
      ).status,
    ).toBe(403);
    expect((await call("/api/v1/admin/audit", staff.token)).status).toBe(403);
    expect(
      (
        await call(
          `/api/v1/admin/guardian-reports/${crypto.randomUUID()}/resolve`,
          staff.token,
          "POST",
          { unlinkTarget: true },
        )
      ).status,
    ).toBe(403);
  });
});
