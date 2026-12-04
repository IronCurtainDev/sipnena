/**
 * Copy text in a way that also works when the async Clipboard API is blocked
 * (older browsers, denied permission, or a non-secure origin). Some embedded
 * browsers report a successful write but truncate the value, so a successful
 * write is verified and the legacy path is used as a fallback.
 */
function legacyCopy(text: string): boolean {
  const active = document.activeElement;
  const field = document.createElement("textarea");
  field.value = text;
  field.setAttribute("readonly", "");
  field.setAttribute("aria-hidden", "true");
  field.style.position = "fixed";
  field.style.top = "0";
  field.style.left = "-9999px";
  field.style.width = "1px";
  field.style.height = "1px";
  field.style.padding = "0";
  field.style.border = "0";
  document.body.appendChild(field);
  try {
    field.focus({ preventScroll: true });
    field.select();
    field.setSelectionRange(0, text.length);
    return document.execCommand("copy");
  } catch {
    return false;
  } finally {
    field.remove();
    if (active instanceof HTMLElement) active.focus({ preventScroll: true });
  }
}

export async function copyText(text: string): Promise<boolean> {
  let asyncOk = false;
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      asyncOk = true;
      try {
        if ((await navigator.clipboard.readText()) === text) return true;
      } catch {
        // Cannot verify; fall through to the legacy path as a safety net.
      }
    } catch {
      // Permission denied or no user activation; fall through.
    }
  }

  const legacyOk = legacyCopy(text);
  return legacyOk || asyncOk;
}
