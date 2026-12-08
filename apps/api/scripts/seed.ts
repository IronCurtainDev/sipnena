import { hashPassword } from "better-auth/crypto";
import { spawnSync } from "node:child_process";
import { rm, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { SAMPLE_COURSE } from "./seed-sample-course";

const DEFAULT_PASSWORD = "Password1234!";
const TEACHER_EMAIL = "alokadevapriya7@gmail.com";
const TEACHER_PASSWORD = "12345678";
const PROTOTYPE_TEACHER_EMAIL = "teacher@nenaloka.test";
const PROTOTYPE_TEACHER_PASSWORD = "password123";

const ADMIN_EMAIL = process.env.ADMIN_EMAIL?.trim();
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || DEFAULT_PASSWORD;

const USERS = [
  {
    id: "00000000-0000-4000-8000-000000000001",
    name: "Admin User",
    email: ADMIN_EMAIL ?? "",
    role: "admin",
    password: ADMIN_PASSWORD,
  },
  {
    id: "00000000-0000-4000-8000-000000000002",
    name: "Sarah Support",
    email: "support@example.com",
    role: "support",
  },
  {
    id: "00000000-0000-4000-8000-000000000003",
    name: "Alex Member",
    email: "member@example.com",
    role: "user",
  },
  {
    id: "00000000-0000-4000-8000-000000000004",
    name: "Nimali Teacher",
    email: TEACHER_EMAIL,
    role: "teacher,user",
    password: TEACHER_PASSWORD,
  },
  {
    id: "00000000-0000-4000-8000-000000000006",
    name: "NenaLoka Test Teacher",
    email: PROTOTYPE_TEACHER_EMAIL,
    role: "teacher,user",
    password: PROTOTYPE_TEACHER_PASSWORD,
  },
  {
    id: "00000000-0000-4000-8000-000000000005",
    name: "Kasun Student",
    email: "student@example.com",
    role: "student,user",
  },
  {
    id: "00000000-0000-4000-8000-000000000007",
    name: "Nethmi Perera",
    email: "nethmi.student@example.com",
    role: "student,user",
  },
  {
    id: "00000000-0000-4000-8000-000000000008",
    name: "Priyani Perera",
    email: "parent@example.com",
    role: "parent,user",
  },
  {
    id: "00000000-0000-4000-8000-000000000009",
    name: "Sunil Perera",
    email: "sunil.parent@example.com",
    role: "parent,user",
  },
];

const TEACHER_PROFILES = [
  {
    userId: "00000000-0000-4000-8000-000000000004",
    subjects: ["Science", "Mathematics"],
    bio: "Grade 6–11 Science and Mathematics tutor.",
    phone: "077 558 5464",
    initials: "NT",
  },
  {
    userId: "00000000-0000-4000-8000-000000000006",
    subjects: ["ICT", "English"],
    bio: "O/L ICT and English instructor.",
    phone: "071 987 6543",
    initials: "ST",
  },
];

const STUDENT_PROFILES = [
  {
    userId: "00000000-0000-4000-8000-000000000005",
    grade: 10,
    medium: "si",
    initials: "KS",
    phone: "076 222 1100",
  },
  {
    userId: "00000000-0000-4000-8000-000000000007",
    grade: 11,
    medium: "en",
    initials: "NP",
    phone: "076 222 1199",
  },
];

const ORG = {
  id: "00000000-0000-4000-8000-000000000010",
  name: "Acme Corporation",
  slug: "acme-corp",
  ownerId: USERS[0]!.id,
  memberId: USERS[2]!.id,
};

const REMOVE_EMAILS = [
  ...USERS.map((user) => user.email),
  // Earlier seeds inserted this account with file rows and no stored objects.
  "demo@example.com",
];

function sqlString(value: string) {
  return `'${value.replaceAll("'", "''")}'`;
}

async function generateSeedSql() {
  const now = Date.now();
  const emails = REMOVE_EMAILS.map((email) => sqlString(email)).join(", ");
  const userIds = USERS.map((user) => sqlString(user.id)).join(", ");
  const statements = [
    `DELETE FROM files WHERE user_id IN (SELECT id FROM user WHERE email IN (${emails}) OR id IN (${userIds}));`,
    `DELETE FROM user WHERE email IN (${emails}) OR id IN (${userIds});`,
    `DELETE FROM organization WHERE slug = ${sqlString(ORG.slug)};`,
  ];

  for (const user of USERS) {
    const passwordHash = await hashPassword(user.password ?? DEFAULT_PASSWORD);
    const accountId = user.id.replace("-8000-", "-8001-");
    statements.push(
      `INSERT INTO user (id, name, email, email_verified, role, banned, created_at, updated_at)
       VALUES (${sqlString(user.id)}, ${sqlString(user.name)}, ${sqlString(user.email)}, 1, ${sqlString(user.role)}, 0, ${now}, ${now});`,
      `INSERT INTO account (id, account_id, provider_id, user_id, password, created_at, updated_at)
       VALUES (${sqlString(accountId)}, ${sqlString(user.id)}, 'credential', ${sqlString(user.id)}, ${sqlString(passwordHash)}, ${now}, ${now});`,
    );
  }

  statements.push(
    `INSERT INTO organization (id, name, slug, created_at)
     VALUES (${sqlString(ORG.id)}, ${sqlString(ORG.name)}, ${sqlString(ORG.slug)}, ${now});`,
    `INSERT INTO member (id, organization_id, user_id, role, created_at)
     VALUES (${sqlString("00000000-0000-4000-8000-000000000011")}, ${sqlString(ORG.id)}, ${sqlString(ORG.ownerId)}, 'owner', ${now});`,
    `INSERT INTO member (id, organization_id, user_id, role, created_at)
     VALUES (${sqlString("00000000-0000-4000-8000-000000000012")}, ${sqlString(ORG.id)}, ${sqlString(ORG.memberId)}, 'member', ${now});`,
  );

  const isoNow = new Date(now).toISOString();
  for (const teacher of TEACHER_PROFILES) {
    statements.push(
      `INSERT INTO teacher_profile (user_id, subjects_json, bio, phone, avatar_initials, status, created_at, updated_at)
       VALUES (${sqlString(teacher.userId)}, ${sqlString(JSON.stringify(teacher.subjects))}, ${sqlString(teacher.bio)}, ${sqlString(teacher.phone)}, ${sqlString(teacher.initials)}, 'active', ${sqlString(isoNow)}, ${sqlString(isoNow)});`,
    );
  }
  for (const student of STUDENT_PROFILES) {
    statements.push(
      `INSERT INTO student_profile (user_id, grade, medium, avatar_initials, phone, status, created_at, updated_at)
       VALUES (${sqlString(student.userId)}, ${student.grade}, ${sqlString(student.medium)}, ${sqlString(student.initials)}, ${sqlString(student.phone)}, 'active', ${sqlString(isoNow)}, ${sqlString(isoNow)});`,
    );
  }
  statements.push(
    `INSERT INTO parent_student_link (id, guardian_user_id, student_user_id, relationship, created_by_user_id, created_at, updated_at)
     VALUES ('00000000-0000-4000-8000-000000000021', '00000000-0000-4000-8000-000000000008', '00000000-0000-4000-8000-000000000005', 'mother', '00000000-0000-4000-8000-000000000001', ${sqlString(isoNow)}, ${sqlString(isoNow)}),
            ('00000000-0000-4000-8000-000000000022', '00000000-0000-4000-8000-000000000009', '00000000-0000-4000-8000-000000000005', 'father', '00000000-0000-4000-8000-000000000001', ${sqlString(isoNow)}, ${sqlString(isoNow)});`,
    `INSERT INTO parent_link_request (id, guardian_user_id, student_user_id, child_name, child_email, child_grade, child_medium, contact_phone, relationship, note, status, created_at)
     VALUES ('00000000-0000-4000-8000-000000000031', '00000000-0000-4000-8000-000000000008', NULL, 'Nethmi Perera', 'nethmi.student@example.com', 11, 'en', '077 444 9900', 'mother', 'Grade 11 English medium Science batch', 'pending', ${sqlString(isoNow)});`,
    `INSERT INTO parent_guardian_report (id, reporter_guardian_user_id, student_user_id, target_guardian_user_id, target_guardian_name, reason, details, status, created_at)
     VALUES ('00000000-0000-4000-8000-000000000041', '00000000-0000-4000-8000-000000000008', '00000000-0000-4000-8000-000000000005', '00000000-0000-4000-8000-000000000009', 'Sunil Perera', 'wrong-relationship', 'Please confirm co-guardian contact details with school office.', 'open', ${sqlString(isoNow)});`,
  );

  const c = SAMPLE_COURSE;
  statements.push(
    `INSERT INTO course (id, owner_user_id, title, subject, grade, medium, term, description, is_free, status, visibility, audience, teacher_name, hours_label, created_at, updated_at)
     VALUES (${sqlString(c.id)}, ${sqlString(c.ownerUserId)}, ${sqlString(c.title)}, ${sqlString(c.subject)}, ${c.grade}, ${sqlString(c.medium)}, 1, ${sqlString("Free Grade 10 ICT course with video lessons, readings, checkpoint quizzes, and graded assignments.")}, 1, 'published', 'public', 'student', ${sqlString(c.teacherName)}, ${sqlString(`${c.lessons.length} lessons`)}, ${sqlString(isoNow)}, ${sqlString(isoNow)});`,
  );
  for (const unit of c.units) {
    statements.push(
      `INSERT INTO course_unit (id, course_id, title, sort_order, status, created_at, updated_at)
       VALUES (${sqlString(unit.id)}, ${sqlString(c.id)}, ${sqlString(unit.title)}, ${unit.sortOrder}, 'published', ${sqlString(isoNow)}, ${sqlString(isoNow)});`,
    );
  }
  for (const quiz of c.quizzes) {
    statements.push(
      `INSERT INTO course_quiz (id, owner_user_id, course_id, unit_id, title, subject, grade, pass_mark, time_limit_min, retries_allowed, status, created_at, updated_at)
       VALUES (${sqlString(quiz.id)}, ${sqlString(c.ownerUserId)}, ${sqlString(c.id)}, ${sqlString(quiz.unitId)}, ${sqlString(quiz.title)}, ${sqlString(c.subject)}, ${c.grade}, ${quiz.passMark}, ${quiz.timeLimitMin}, 'unlimited', 'published', ${sqlString(isoNow)}, ${sqlString(isoNow)});`,
    );
    for (const q of quiz.questions) {
      statements.push(
        `INSERT INTO course_question (id, owner_user_id, quiz_id, prompt, options_json, correct_index, explanation, subject, grade, created_at, updated_at)
         VALUES (${sqlString(q.id)}, ${sqlString(c.ownerUserId)}, ${sqlString(quiz.id)}, ${sqlString(q.prompt)}, ${sqlString(JSON.stringify(q.options))}, ${q.correctIndex}, ${sqlString(q.explanation)}, ${sqlString(c.subject)}, ${c.grade}, ${sqlString(isoNow)}, ${sqlString(isoNow)});`,
      );
    }
  }
  for (const lesson of c.lessons) {
    const dueAtSql =
      lesson.dueInDays !== undefined
        ? sqlString(new Date(now + lesson.dueInDays * 86_400_000).toISOString())
        : "NULL";
    const quizIdSql = lesson.quizId ? sqlString(lesson.quizId) : "NULL";
    statements.push(
      `INSERT INTO course_lesson (id, course_id, unit_id, title, kind, sort_order, status, duration_min, due_at, is_free_preview, items_json, quiz_id, created_at, updated_at)
       VALUES (${sqlString(lesson.id)}, ${sqlString(c.id)}, ${sqlString(lesson.unitId)}, ${sqlString(lesson.title)}, ${sqlString(lesson.kind)}, ${lesson.sortOrder}, 'published', ${lesson.durationMin}, ${dueAtSql}, ${lesson.freePreview ? 1 : 0}, ${sqlString(JSON.stringify(lesson.items))}, ${quizIdSql}, ${sqlString(isoNow)}, ${sqlString(isoNow)});`,
    );
  }
  statements.push(
    `INSERT INTO course_enrollment (id, course_id, student_user_id, source, enrolled_at)
     VALUES (${sqlString(c.enrollmentId)}, ${sqlString(c.id)}, ${sqlString(c.studentUserId)}, 'free', ${sqlString(isoNow)});`,
  );
  for (const extra of c.extraEnrollments) {
    statements.push(
      `INSERT INTO course_enrollment (id, course_id, student_user_id, source, enrolled_at)
       VALUES (${sqlString(extra.id)}, ${sqlString(c.id)}, ${sqlString(extra.studentUserId)}, 'free', ${sqlString(isoNow)});`,
    );
  }

  return statements.join("\n");
}

async function main() {
  if (process.argv.includes("--remote")) {
    console.error("db:seed only runs against the local D1 database.");
    process.exit(1);
  }
  if (!ADMIN_EMAIL) {
    console.error(
      "Set ADMIN_EMAIL (and optionally ADMIN_PASSWORD) in apps/api/.dev.vars before seeding.",
    );
    process.exit(1);
  }

  console.log("Seeding the local D1 database...");
  const apiDir = resolve(import.meta.dirname, "..");
  const tempPath = resolve(apiDir, `.seed.${Date.now()}.sql`);

  try {
    await writeFile(tempPath, await generateSeedSql(), "utf8");
    const proc = spawnSync(
      "pnpm",
      [
        "exec",
        "wrangler",
        "d1",
        "execute",
        "DB",
        "--local",
        `--file=${tempPath}`,
        "-y",
      ],
      { stdio: "inherit", cwd: apiDir },
    );
    if (proc.status !== 0) {
      throw new Error(`Seeder failed with exit code ${proc.status}`);
    }

    console.log("Local database seeded.");
    console.log("Accounts use password Password1234! unless noted:");
    console.log(`  ${ADMIN_EMAIL} (admin) — password from ADMIN_PASSWORD`);
    console.log("  support@example.com (support)");
    console.log("  member@example.com  (user)");
    console.log(
      `  ${TEACHER_EMAIL} (teacher+user) — AiyoQuiz host, password ${TEACHER_PASSWORD}`,
    );
    console.log(
      `  ${PROTOTYPE_TEACHER_EMAIL} (teacher+user) — sample ICT course + AiyoQuiz host, password ${PROTOTYPE_TEACHER_PASSWORD}`,
    );
    console.log(
      "  student@example.com (student+user) — enrolled in sample ICT course; AiyoQuiz join",
    );
    console.log(
      `Sample course: ${SAMPLE_COURSE.title} (${SAMPLE_COURSE.lessons.length} lessons across ${SAMPLE_COURSE.units.length} units, free)`,
    );
    console.log("Organization: Acme Corporation (acme-corp)");
  } finally {
    await rm(tempPath, { force: true }).catch(() => undefined);
  }
}

main().catch((error: unknown) => {
  console.error("Seeding error:", error);
  process.exit(1);
});
