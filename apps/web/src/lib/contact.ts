/** Shared public WhatsApp / phone contact for NenaLoka web surfaces. */
export const supportWhatsApp = {
  display: "077 558 5464",
  /** International digits for wa.me (no +). */
  e164Digits: "94775585464",
  displayIntl: "+94 77 558 5464",
} as const;

export const supportWhatsAppHref = `https://wa.me/${supportWhatsApp.e164Digits}`;
