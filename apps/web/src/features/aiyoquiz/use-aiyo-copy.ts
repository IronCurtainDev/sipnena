import { useEffect, useState } from "react";
import { getSavedLanguage, type AppLanguage } from "@/lib/language";
import { AIYO_COPY } from "./strings";

export function useAiyoCopy() {
  const [lang, setLang] = useState<AppLanguage>(() => getSavedLanguage());

  useEffect(() => {
    const onChange = (event: Event) => {
      const detail = (event as CustomEvent<AppLanguage>).detail;
      if (detail === "si" || detail === "ta" || detail === "en")
        setLang(detail);
    };
    window.addEventListener("sipnena_language_change", onChange);
    return () =>
      window.removeEventListener("sipnena_language_change", onChange);
  }, []);

  return { lang, setLang, copy: AIYO_COPY[lang] };
}
