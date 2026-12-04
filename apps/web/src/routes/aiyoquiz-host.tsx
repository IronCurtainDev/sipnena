import { AiyoQuizHostScreen } from "@/features/aiyoquiz/studio-host-screen";

/** `/aiyoquiz/host/<sessionId>` → sessionId. */
function sessionIdFromPath() {
  const parts = window.location.pathname.split("/").filter(Boolean);
  return parts.at(-1) ?? "";
}

export function AiyoQuizHostPage() {
  return <AiyoQuizHostScreen sessionId={sessionIdFromPath()} />;
}
