import type {
  ParentGuardianAccount,
  ParentGuardianLink,
  ParentLinkRequest,
} from "./parent-link-types";

export const DEFAULT_ACTIVE_GUARDIAN_ID = "guard-mother";

export const SEED_PARENT_GUARDIANS: ParentGuardianAccount[] = [
  {
    id: "guard-mother",
    name: "Priyani Perera",
    email: "priyani@nenaloka.test",
    shortName: "Mrs. Perera",
    initials: "PP",
    password: "password123",
  },
  {
    id: "guard-father",
    name: "Sunil Perera",
    email: "sunil@nenaloka.test",
    shortName: "Mr. Perera",
    initials: "SP",
    password: "password123",
  },
  {
    id: "guard-aunt",
    name: "Malini Fernando",
    email: "malini@nenaloka.test",
    shortName: "Aunt Malini",
    initials: "MF",
    password: "password123",
  },
];

export const SEED_PARENT_GUARDIAN_LINKS: ParentGuardianLink[] = [
  {
    guardianId: "guard-mother",
    studentId: "stu-nethmi",
    relationship: "mother",
  },
  {
    guardianId: "guard-mother",
    studentId: "stu-kasun",
    relationship: "mother",
  },
  {
    guardianId: "guard-father",
    studentId: "stu-kasun",
    relationship: "father",
  },
  {
    guardianId: "guard-father",
    studentId: "stu-kavindu",
    relationship: "father",
  },
  {
    guardianId: "guard-aunt",
    studentId: "stu-kasun",
    relationship: "guardian",
  },
];

export const SEED_PARENT_LINK_REQUESTS: ParentLinkRequest[] = [];
