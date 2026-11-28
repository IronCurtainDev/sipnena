import { useState } from "react";
import { StudentAiyoJoinScreen } from "@/features/aiyoquiz/student-join-screen";
import { StudentAiyoPlayScreen } from "@/features/aiyoquiz/student-play-screen";
import { AiyoQuizStudioScreen } from "@/features/aiyoquiz/studio-screen";

function joinCodeFromLocation() {
  const segment = window.location.pathname.split("/").pop() ?? "";
  return /^[A-Za-z0-9]{6}$/.test(segment) ? segment.toUpperCase() : "";
}

export function AiyoQuizStudioPage() {
  return <AiyoQuizStudioScreen />;
}

export function AiyoQuizJoinPage() {
  return <StudentAiyoJoinScreen />;
}

export function AiyoQuizPlayPage() {
  const [joinCode] = useState(joinCodeFromLocation);
  return <StudentAiyoPlayScreen joinCode={joinCode} />;
}
