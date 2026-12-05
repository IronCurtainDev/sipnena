export interface CourseContentCopy {
  addVideo: string;
  addQuiz: string;
  addLab: string;
  videoAdded: string;
  quizPlaced: string;
  labAdded: string;
  pickerHeading: string;
  pickerEmpty: string;
  createNewQuiz: string;
  placeQuiz: string;
  editQuestions: string;
  saveQuestions: string;
  cancelEdit: string;
  quizCreated: string;
  quizUpdated: string;
  quizSlotHeading: string;
  questionsWord: string;
  noQuizLinked: string;
  labHeading: string;
  labPromptLabel: string;
  labPromptPlaceholder: string;
  defaultLabPrompt: string;
  overviewHeading: string;
  overviewTitle: string;
  overviewBody: string;
  formulaLabel: string;
  educatorNote: string;
  rulesHeading: string;
  addRule: string;
  ruleTitle: string;
  ruleBody: string;
  notesHeading: string;
  addNote: string;
  noteTitle: string;
  noteBody: string;
  filesHeading: string;
  addFile: string;
  fileTitle: string;
  fileName: string;
  removeRow: string;
  courseField: string;
  sectionField: string;
  chooseCourse: string;
  chooseSection: string;
  noSections: string;
  notPlaced: string;
  placementMissing: string;
}

export const COURSE_CONTENT_COPY: CourseContentCopy = {
  addVideo: "Add video",
  addQuiz: "Add quiz",
  addLab: "Add lab",
  videoAdded: "Video lesson added.",
  quizPlaced: "Quiz added to this section.",
  labAdded: "Lab added.",
  pickerHeading: "Choose a quiz for this section",
  pickerEmpty: "No quizzes yet. Create one for this section.",
  createNewQuiz: "Create new quiz",
  placeQuiz: "Place in this section",
  editQuestions: "Edit questions",
  saveQuestions: "Save questions",
  cancelEdit: "Cancel",
  quizCreated: "Quiz created and added to this section.",
  quizUpdated: "Quiz questions saved.",
  quizSlotHeading: "Section quiz",
  questionsWord: "questions",
  noQuizLinked: "This quiz is no longer in the quiz list.",
  labHeading: "Lab activity",
  labPromptLabel: "Instructions",
  labPromptPlaceholder: "What should the student do?",
  defaultLabPrompt: "Follow the steps, then mark this activity done.",
  overviewHeading: "Overview",
  overviewTitle: "Overview title",
  overviewBody: "Overview",
  formulaLabel: "Formula",
  educatorNote: "Teacher note",
  rulesHeading: "Rules",
  addRule: "Add rule",
  ruleTitle: "Rule title",
  ruleBody: "Rule",
  notesHeading: "Revision notes",
  addNote: "Add note",
  noteTitle: "Note title",
  noteBody: "Note",
  filesHeading: "Files",
  addFile: "Add file",
  fileTitle: "File title",
  fileName: "File name",
  removeRow: "Remove",
  courseField: "Course",
  sectionField: "Section",
  chooseCourse: "Choose a course",
  chooseSection: "Choose a section",
  noSections: "Add a section in the course builder before saving this quiz.",
  notPlaced: "Not in a section yet",
  placementMissing: "Choose a course and a section.",
};
