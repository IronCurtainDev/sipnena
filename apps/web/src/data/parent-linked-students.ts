import type { StudentAccount } from "./course-types";

/** Prototype parent↔child links (local only — not a backend relationship). */
export const PARENT_LINKED_CHILD_IDS = [
  "stu-nethmi",
  "stu-kasun",
  "stu-kavindu",
] as const;

/** Linked child accounts for the parent portal demo. Progress stays store-driven. */
export const PARENT_LINKED_CHILDREN: StudentAccount[] = [
  {
    id: "stu-nethmi",
    name: "Nethmi Perera",
    email: "nethmi@nenaloka.test",
    password: "password123",
    grade: 11,
    medium: "si",
    avatarInitials: "NP",
    xp: 0,
  },
  {
    id: "stu-kasun",
    name: "Kasun Perera",
    email: "kasun@nenaloka.test",
    password: "password123",
    grade: 8,
    medium: "si",
    avatarInitials: "KP",
    xp: 0,
  },
  {
    id: "stu-kavindu",
    name: "Kavindu Perera",
    email: "kavindu@nenaloka.test",
    password: "password123",
    grade: 6,
    medium: "si",
    avatarInitials: "KV",
    xp: 0,
  },
];

export function isParentLinkedChildId(id: string): boolean {
  return (PARENT_LINKED_CHILD_IDS as readonly string[]).includes(id);
}

/** Merge missing linked children into a student list (idempotent). */
export function withParentLinkedChildren(
  students: StudentAccount[],
): StudentAccount[] {
  const ids = new Set(students.map((s) => s.id));
  const missing = PARENT_LINKED_CHILDREN.filter((c) => !ids.has(c.id));
  return missing.length === 0 ? students : [...students, ...missing];
}
