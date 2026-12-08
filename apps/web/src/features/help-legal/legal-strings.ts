import { PRIVACY_POLICY } from "./privacy-policy";
import { TERMS_OF_SERVICE } from "./terms-of-service";

export type LegalDocKind = "terms" | "privacy";

export type LegalDoc = {
  title: string;
  updated: string;
  sections: Array<{ heading: string; body: string }>;
};

export const LEGAL_DOCS_TRANSLATED: Record<LegalDocKind, LegalDoc> = {
  terms: {
    title: TERMS_OF_SERVICE.title,
    updated: TERMS_OF_SERVICE.updated,
    sections: [...TERMS_OF_SERVICE.sections],
  },
  privacy: {
    title: PRIVACY_POLICY.title,
    updated: PRIVACY_POLICY.updated,
    sections: [...PRIVACY_POLICY.sections],
  },
};
