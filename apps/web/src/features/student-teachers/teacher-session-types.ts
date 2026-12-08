export type TeacherPublicSession = {
  id: string;
  day: "Mon" | "Tue" | "Wed" | "Thu" | "Fri" | "Sat" | "Sun";
  time: string;
  subject: string;
  grade: number;
  topic: string;
  channel: string;
  meetingUrl?: string;
};
