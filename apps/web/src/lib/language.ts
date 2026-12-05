export function syncDocumentLanguage(): void {
  if (typeof document === "undefined") return;
  document.documentElement.lang = "en";
}
