import { AIYO_COPY } from "./strings";
import { AIYO_STUDIO_COPY } from "./studio-strings";

/** AiyoQuiz is presented strictly in English across studio, join, and play views. */
export function useAiyoCopy() {
  return {
    lang: "en" as const,
    copy: AIYO_COPY.en,
    studio: AIYO_STUDIO_COPY,
  };
}
