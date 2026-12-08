import {
  SAMPLE_COURSE_QUIZZES,
  SAMPLE_QUIZ_1_ID,
  SAMPLE_QUIZ_2_ID,
  SAMPLE_UNIT_1_ID,
  SAMPLE_UNIT_2_ID,
} from "./seed-sample-quizzes";

/** Published free ICT sample owned by NenaLoka Test Teacher. */
export interface SampleLessonSeed {
  id: string;
  unitId: string;
  title: string;
  kind: "video" | "reading" | "quiz" | "assignment";
  sortOrder: number;
  durationMin: number;
  freePreview: boolean;
  quizId?: string;
  dueInDays?: number;
  items: Array<Record<string, unknown>>;
}

export const SAMPLE_COURSE = {
  id: "00000000-0000-4000-8000-000000000050",
  ownerUserId: "00000000-0000-4000-8000-000000000006",
  title: "Grade 10 ICT — Getting Started",
  subject: "ICT",
  grade: 10,
  medium: "en",
  teacherName: "NenaLoka Test Teacher",
  studentUserId: "00000000-0000-4000-8000-000000000005",
  enrollmentId: "00000000-0000-4000-8000-000000000055",
  extraEnrollments: [
    {
      id: "00000000-0000-4000-8000-000000000066",
      studentUserId: "00000000-0000-4000-8000-000000000007",
    },
  ],
  units: [
    {
      id: SAMPLE_UNIT_1_ID,
      title: "Unit 1 · Introduction to ICT & Systems",
      sortOrder: 0,
    },
    {
      id: SAMPLE_UNIT_2_ID,
      title: "Unit 2 · Data Representation & Digital Safety",
      sortOrder: 1,
    },
  ],
  quizzes: SAMPLE_COURSE_QUIZZES,
  lessons: [
    {
      id: "00000000-0000-4000-8000-000000000052",
      unitId: SAMPLE_UNIT_1_ID,
      title: "What is ICT?",
      kind: "video",
      sortOrder: 0,
      durationMin: 11,
      freePreview: true,
      items: [
        {
          id: "00000000-0000-4000-8000-000000000062",
          type: "video",
          url: "https://www.youtube.com/watch?v=aqz-KE-bpKQ",
        },
        {
          id: "00000000-0000-4000-8000-000000000101",
          type: "text",
          heading: "Data, Information, and Everyday ICT",
          body: "Information and Communication Technology combines computing tools with communication networks to collect raw data, process it into meaningful information, and share it rapidly across education, health, agriculture, and banking.",
        },
        {
          id: "00000000-0000-4000-8000-000000000102",
          type: "formula",
          latexOrText:
            "Input (Raw Data) → Process (CPU) → Output (Information) + Storage",
        },
        {
          id: "00000000-0000-4000-8000-000000000103",
          type: "rule",
          title: "Data vs. Information",
          body: "Data consists of unprocessed facts and figures (e.g., exam marks 78, 84, 91). Information is organized, processed data with context (e.g., class average 84.3%).",
        },
        {
          id: "00000000-0000-4000-8000-000000000104",
          type: "rule",
          title: "Characteristics of Valuable Information",
          body: "Reliable information must be accurate, timely, complete, relevant, and cost-effective for decision making.",
        },
        {
          id: "00000000-0000-4000-8000-000000000105",
          type: "note",
          title: "O/L Exam Tip",
          body: "Always pair each ICT application (e-Government, e-Learning, Telemedicine) with a concrete Sri Lankan example when writing structured answers.",
        },
        {
          id: "00000000-0000-4000-8000-000000000106",
          type: "teacherNote",
          body: "Watch carefully and write down two examples of raw data vs. processed information from your own school timetable in your study notes.",
        },
      ],
    },
    {
      id: "00000000-0000-4000-8000-000000000053",
      unitId: SAMPLE_UNIT_1_ID,
      title: "Hardware and software",
      kind: "video",
      sortOrder: 1,
      durationMin: 15,
      freePreview: false,
      items: [
        {
          id: "00000000-0000-4000-8000-000000000063",
          type: "video",
          url: "https://www.youtube.com/watch?v=eRsGyueVLvQ",
        },
        {
          id: "00000000-0000-4000-8000-000000000107",
          type: "text",
          heading: "Physical Components and Programs",
          body: "Hardware refers to physical parts you can touch—input, output, processing, and storage devices. Software provides the instructions that tell hardware what to do, divided into system software and application software.",
        },
        {
          id: "00000000-0000-4000-8000-000000000108",
          type: "rule",
          title: "Primary vs. Secondary Storage",
          body: "RAM holds active programs temporarily (volatile). SSDs, hard disks, and optical media store files permanently (non-volatile).",
        },
        {
          id: "00000000-0000-4000-8000-000000000109",
          type: "note",
          title: "Remember the CPU Parts",
          body: "ALU performs arithmetic and logic; CU directs instructions; Registers hold tiny, ultra-fast working values.",
        },
      ],
    },
    {
      id: "00000000-0000-4000-8000-000000000054",
      unitId: SAMPLE_UNIT_1_ID,
      title: "Networks and the internet",
      kind: "video",
      sortOrder: 2,
      durationMin: 8,
      freePreview: false,
      items: [
        {
          id: "00000000-0000-4000-8000-000000000064",
          type: "video",
          url: "https://www.youtube.com/watch?v=WhWc3b3KhnY",
        },
        {
          id: "00000000-0000-4000-8000-000000000110",
          type: "text",
          heading: "Connecting Devices Safely",
          body: "Computer networks allow devices to share files, printers, and internet connections using guided media (copper, fiber optics) or unguided wireless links (Wi-Fi, cellular).",
        },
        {
          id: "00000000-0000-4000-8000-000000000111",
          type: "note",
          title: "LAN vs. WAN",
          body: "LAN covers one room or building; WAN spans cities or countries—the Internet is the largest WAN.",
        },
      ],
    },
    {
      id: "00000000-0000-4000-8000-000000000056",
      unitId: SAMPLE_UNIT_1_ID,
      title: "Unit 1 Checkpoint Quiz",
      kind: "quiz",
      sortOrder: 3,
      durationMin: 10,
      freePreview: false,
      quizId: SAMPLE_QUIZ_1_ID,
      items: [],
    },
    {
      id: "00000000-0000-4000-8000-000000000057",
      unitId: SAMPLE_UNIT_1_ID,
      title: "Practical: Computer Components Audit",
      kind: "assignment",
      sortOrder: 4,
      durationMin: 20,
      freePreview: false,
      dueInDays: 5,
      items: [
        {
          id: "00000000-0000-4000-8000-000000000112",
          type: "assignment",
          instructions:
            "List 3 input devices, 3 output devices, and 2 storage devices used at home or school. For each item, explain in one sentence how it helps turn data into useful information.",
          maxScore: 20,
          submissionMode: "both",
        },
      ],
    },
    {
      id: "00000000-0000-4000-8000-000000000059",
      unitId: SAMPLE_UNIT_2_ID,
      title: "Binary numbers and bits",
      kind: "video",
      sortOrder: 0,
      durationMin: 12,
      freePreview: false,
      items: [
        {
          id: "00000000-0000-4000-8000-000000000113",
          type: "video",
          url: "https://www.youtube.com/watch?v=aqz-KE-bpKQ",
        },
        {
          id: "00000000-0000-4000-8000-000000000114",
          type: "text",
          heading: "How Computers Count with 0 and 1",
          body: "Digital electronics represent values using two voltage states: OFF (0) and ON (1). Every number, character, photo, and sound is encoded as patterns of bits.",
        },
        {
          id: "00000000-0000-4000-8000-000000000115",
          type: "formula",
          latexOrText:
            "1 Byte = 8 Bits  ·  1 KB = 1024 Bytes  ·  Place Values: 128, 64, 32, 16, 8, 4, 2, 1",
        },
      ],
    },
    {
      id: "00000000-0000-4000-8000-000000000060",
      unitId: SAMPLE_UNIT_2_ID,
      title: "Logic gates quick reference",
      kind: "reading",
      sortOrder: 1,
      durationMin: 10,
      freePreview: false,
      items: [
        {
          id: "00000000-0000-4000-8000-000000000116",
          type: "text",
          heading: "Basic Logic Gates (AND, OR, NOT)",
          body: "Logic gates are building blocks of digital circuits. Truth tables list every possible input combination and the resulting output.",
        },
        {
          id: "00000000-0000-4000-8000-000000000117",
          type: "rule",
          title: "AND Gate (A · B)",
          body: "Outputs 1 only when BOTH A and B are 1. Otherwise outputs 0.",
        },
        {
          id: "00000000-0000-4000-8000-000000000118",
          type: "rule",
          title: "OR Gate (A + B)",
          body: "Outputs 1 when AT LEAST ONE input is 1. Outputs 0 only when both inputs are 0.",
        },
        {
          id: "00000000-0000-4000-8000-000000000119",
          type: "rule",
          title: "NOT Gate (Inverter)",
          body: "Reverses a single input: 0 becomes 1, and 1 becomes 0.",
        },
      ],
    },
    {
      id: "00000000-0000-4000-8000-000000000061",
      unitId: SAMPLE_UNIT_2_ID,
      title: "Unit 2 Quiz: Binary & Logic",
      kind: "quiz",
      sortOrder: 2,
      durationMin: 10,
      freePreview: false,
      quizId: SAMPLE_QUIZ_2_ID,
      items: [],
    },
    {
      id: "00000000-0000-4000-8000-000000000065",
      unitId: SAMPLE_UNIT_2_ID,
      title: "Binary Conversion Worksheet",
      kind: "assignment",
      sortOrder: 3,
      durationMin: 15,
      freePreview: false,
      dueInDays: 10,
      items: [
        {
          id: "00000000-0000-4000-8000-000000000120",
          type: "assignment",
          instructions:
            "Convert decimal numbers 13, 25, and 42 into binary showing each division-by-2 step, then draw a truth table for a 2-input AND gate.",
          maxScore: 25,
          submissionMode: "both",
        },
      ],
    },
  ] satisfies SampleLessonSeed[],
} as const;
