import { hashPassword } from "better-auth/crypto";
import { spawnSync } from "node:child_process";
import { rm, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const DEFAULT_PASSWORD = "Password1234!";
const TEACHER_EMAIL = "alokadevapriya7@gmail.com";
const TEACHER_PASSWORD = "12345678";
const PROTOTYPE_TEACHER_EMAIL = "teacher@sipnena.test";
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
    name: "SipNena Test Teacher",
    email: PROTOTYPE_TEACHER_EMAIL,
    role: "teacher,user",
    password: PROTOTYPE_TEACHER_PASSWORD,
  },
  {
    id: "00000000-0000-4000-8000-000000000005",
    name: "Kasun Student",
    email: "student@example.com",
    role: "user",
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
      `  ${PROTOTYPE_TEACHER_EMAIL} (teacher+user) — UI test + AiyoQuiz host, password ${PROTOTYPE_TEACHER_PASSWORD}`,
    );
    console.log("  student@example.com (user) — AiyoQuiz join");
    console.log("Organization: Acme Corporation (acme-corp)");
  } finally {
    await rm(tempPath, { force: true }).catch(() => undefined);
  }
}

main().catch((error: unknown) => {
  console.error("Seeding error:", error);
  process.exit(1);
});
