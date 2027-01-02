// Data Deletion Request content: one source for the page, its spoken version and its footer label.
// The page text itself is English (owner-supplied); only the footer / menu label is translated.
import type { Lang } from "./i18n";

/** Footer / menu label for the Data Deletion Request page, in every supported language. */
export const DELETION_LABELS: Record<Lang, string> = {
  en: "Data Deletion Request",
  tr: "Veri Silme Talebi",
  ar: "طلب حذف البيانات",
  fr: "Demande de suppression des données",
  de: "Antrag auf Datenlöschung",
  es: "Solicitud de eliminación de datos",
  it: "Richiesta di eliminazione dei dati",
  zh: "数据删除请求",
  hi: "डेटा हटाने का अनुरोध",
  el: "Αίτημα διαγραφής δεδομένων",
};

export const DELETION_TITLE = "Data Deletion Request";
export const DELETION_EMAIL = "esat_sarikaya@hotmail.com";
/** Email subject the owner asked requesters to use, kept identical in the mailto link. */
export const DELETION_SUBJECT = "EYVOYA Data Deletion Request";
export const DELETION_DEVELOPER = "Esat Sarikaya";
export const DELETION_APP = "EYVOYA";
export const DELETION_PRIVACY_URL = "https://eyvoya.com/privacy";
export const DELETION_MAILTO = `mailto:${DELETION_EMAIL}?subject=${encodeURIComponent(DELETION_SUBJECT)}`;

type Block = { paragraphs?: string[]; bullets?: string[] };
export type DeletionSection = { id: string; title: string } & Block;

export const DELETION_SECTIONS: DeletionSection[] = [
  {
    id: "your-right",
    title: "1. Your Right to Request Deletion",
    paragraphs: [
      "Users have the right to request the deletion of their personal data associated with EYVOYA.",
    ],
  },
  {
    id: "how-to-request",
    title: "2. How to Request Deletion",
    paragraphs: ["To request data deletion, please email:", `Please include \u201c${DELETION_SUBJECT}\u201d in the email subject and provide enough information to help us identify the relevant data.`],
    bullets: [`Email: ${DELETION_EMAIL}`, `Email subject: ${DELETION_SUBJECT}`],
  },
  {
    id: "what-happens-next",
    title: "3. What Happens Next",
    paragraphs: [
      "We will review each request and delete eligible personal data, subject to any legal obligations to retain certain information.",
    ],
  },
  {
    id: "no-account-needed",
    title: "4. No Account Needed",
    paragraphs: [
      "You do not need to create an account or log in to submit a deletion request.",
    ],
  },
  {
    id: "details",
    title: "5. Details",
    bullets: [
      `Developer: ${DELETION_DEVELOPER}`,
      `App: ${DELETION_APP}`,
      `Privacy Policy: ${DELETION_PRIVACY_URL}`,
    ],
  },
];

/** The whole page as one spoken passage, read with the device's English voice. */
export function deletionSpeech(): string {
  const parts: string[] = [DELETION_TITLE];
  for (const section of DELETION_SECTIONS) {
    parts.push(section.title);
    parts.push(...(section.paragraphs ?? []));
    parts.push(...(section.bullets ?? []));
  }
  return parts.join(" ");
}
