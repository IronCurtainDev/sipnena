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
    email: "priyani@sipnena.test",
    shortName: "Mrs. Perera",
    initials: "PP",
  },
  {
    id: "guard-father",
    name: "Sunil Perera",
    email: "sunil@sipnena.test",
    shortName: "Mr. Perera",
    initials: "SP",
  },
  {
    id: "guard-aunt",
    name: "Malini Fernando",
    email: "malini@sipnena.test",
    shortName: "Aunt Malini",
    initials: "MF",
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
