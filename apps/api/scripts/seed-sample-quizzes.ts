export interface SampleQuizSeed {
  id: string;
  unitId: string;
  title: string;
  passMark: number;
  timeLimitMin: number;
  questions: Array<{
    id: string;
    prompt: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  }>;
}

export const SAMPLE_UNIT_1_ID = "00000000-0000-4000-8000-000000000051";
export const SAMPLE_UNIT_2_ID = "00000000-0000-4000-8000-000000000058";
export const SAMPLE_QUIZ_1_ID = "00000000-0000-4000-8000-000000000071";
export const SAMPLE_QUIZ_2_ID = "00000000-0000-4000-8000-000000000072";

export const SAMPLE_COURSE_QUIZZES: SampleQuizSeed[] = [
  {
    id: SAMPLE_QUIZ_1_ID,
    unitId: SAMPLE_UNIT_1_ID,
    title: "Unit 1 Checkpoint Quiz: ICT Basics",
    passMark: 50,
    timeLimitMin: 10,
    questions: [
      {
        id: "00000000-0000-4000-8000-000000000081",
        prompt:
          "Which component processes raw data into meaningful information inside a computer?",
        options: [
          "Central Processing Unit (CPU)",
          "Monitor",
          "Keyboard",
          "Printer",
        ],
        correctIndex: 0,
        explanation:
          "The CPU fetches, decodes, and executes instructions to process data.",
      },
      {
        id: "00000000-0000-4000-8000-000000000082",
        prompt: "Which of the following is an example of system software?",
        options: [
          "Operating System",
          "Spreadsheet",
          "Web Browser",
          "Photo Editor",
        ],
        correctIndex: 0,
        explanation:
          "Operating systems manage hardware resources and run application software.",
      },
      {
        id: "00000000-0000-4000-8000-000000000083",
        prompt: "What does LAN stand for in computer networking?",
        options: [
          "Local Area Network",
          "Large Access Node",
          "Linked Application Network",
          "Line Access Name",
        ],
        correctIndex: 0,
        explanation:
          "A Local Area Network connects devices within a small area like a school lab.",
      },
      {
        id: "00000000-0000-4000-8000-000000000084",
        prompt:
          "Which storage type loses its contents when power is switched off?",
        options: ["RAM", "SSD", "Hard Disk Drive", "USB Flash Drive"],
        correctIndex: 0,
        explanation:
          "RAM is volatile primary memory, whereas SSDs and HDDs are non-volatile.",
      },
    ],
  },
  {
    id: SAMPLE_QUIZ_2_ID,
    unitId: SAMPLE_UNIT_2_ID,
    title: "Unit 2 Quiz: Binary & Logic",
    passMark: 60,
    timeLimitMin: 10,
    questions: [
      {
        id: "00000000-0000-4000-8000-000000000085",
        prompt: "How many bits make 1 byte?",
        options: ["8 bits", "4 bits", "16 bits", "2 bits"],
        correctIndex: 0,
        explanation: "One standard byte consists of 8 binary digits (bits).",
      },
      {
        id: "00000000-0000-4000-8000-000000000086",
        prompt: "What is the binary representation of the decimal number 5?",
        options: ["101", "110", "100", "011"],
        correctIndex: 0,
        explanation: "4 + 0 + 1 = 5, which is written as 101 in base 2.",
      },
      {
        id: "00000000-0000-4000-8000-000000000087",
        prompt: "Which logic gate outputs 1 ONLY when both inputs are 1?",
        options: ["AND gate", "OR gate", "NOT gate", "XOR gate"],
        correctIndex: 0,
        explanation:
          "An AND gate requires all inputs to be high (1) to produce output 1.",
      },
    ],
  },
];
