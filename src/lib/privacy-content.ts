// Privacy Policy content: one source for the page, its spoken version and its footer label.
// The policy text itself is English (owner-supplied); only the label is translated.
import type { Lang } from "./i18n";

/** Footer / menu label for the Privacy Policy page, in every supported language. */
export const PRIVACY_LABELS: Record<Lang, string> = {
  en: "Privacy Policy",
  tr: "Gizlilik Politikası",
  ar: "سياسة الخصوصية",
  fr: "Politique de confidentialité",
  de: "Datenschutzrichtlinie",
  es: "Política de privacidad",
  it: "Informativa sulla privacy",
  zh: "隐私政策",
  hi: "गोपनीयता नीति",
  el: "Ιδιωτική Πολιτική",
};

export const PRIVACY_TITLE = "Privacy Policy";
export const PRIVACY_EFFECTIVE_DATE = "29 December 2026";
export const PRIVACY_CONTACT_EMAIL = "esat_sarikaya@hotmail.com";
export const PRIVACY_DEVELOPER = "Esat Sarikaya";
export const PRIVACY_COUNTRY = "Australia";
export const PRIVACY_COPYRIGHT = "© 2026 EYVOYA. All rights reserved.";

type Block = { paragraphs?: string[]; bullets?: string[] };
export type PrivacySection = { id: string; title: string } & Block & {
  subsections?: ({ id: string; title: string } & Block)[];
};

export const PRIVACY_SECTIONS: PrivacySection[] = [
  {
    id: "introduction",
    title: "1. Introduction",
    paragraphs: [
      "Welcome to EYVOYA.",
      "EYVOYA is an accessibility-focused restaurant discovery platform designed to help blind and visually impaired people discover restaurants, share experiences and access information through voice-enabled features.",
      "We respect your privacy and are committed to protecting your personal information.",
    ],
  },
  {
    id: "information-we-may-collect",
    title: "2. Information We May Collect",
    paragraphs: ["Depending on the features you use, EYVOYA may process:"],
    bullets: [
      "Location information, if you grant location permission.",
      "Voice input when using voice search and voice commands.",
      "Voice reviews and related text submissions.",
      "Restaurant reviews and ratings.",
      "Basic device and technical information.",
      "Account details, such as your email address, if you choose to sign in.",
      "Messages you send us, including restaurant submissions, owner applications, restaurant change requests and feedback.",
    ],
    subsections: [
      {
        id: "website-analytics",
        title: "Website analytics",
        paragraphs: [
          "EYVOYA uses a small visitor analytics tool provided by Lovable. It uses no cookies, stores nothing on your device, does not keep your IP address and cannot identify you or recognise a returning visitor. Each visit is counted on its own.",
          "It records the pages you visit, where you came from, your country, browser, operating system and device type, how long you stay, how fast pages load, errors, and which buttons and links are clicked. It also receives error reports that this application sends.",
          "Detailed data is kept for 90 days. Daily summaries, such as visit and page-view counts and the pages seen in each visit, are kept for a year.",
          "EYVOYA does not show a cookie consent banner, so this counting happens for every visitor. Lovable collects this data for us. Lovable's privacy policy explains how it handles it: https://lovable.dev/privacy",
          "Your browser can send a Global Privacy Control signal, and your device lets you withdraw microphone and location permissions at any time in its settings.",
        ],
      },
    ],
  },
  {
    id: "how-we-use-your-information",
    title: "3. How We Use Your Information",
    paragraphs: ["We use information to:"],
    bullets: [
      "Help users discover restaurants.",
      "Provide voice search and accessibility features.",
      "Enable restaurant reviews and ratings.",
      "Improve application performance.",
      "Maintain security and prevent misuse.",
    ],
  },
  {
    id: "voice-and-ai-features",
    title: "4. Voice and AI Features",
    paragraphs: [
      "Some EYVOYA features may use speech recognition, text-to-speech technology and artificial intelligence services.",
      "By default, the setting called Free voice only is on, and EYVOYA uses your device's own built-in speech recognition and text-to-speech. That processing happens on your device and is not sent to EYVOYA's servers.",
      "If you turn Free voice only off, voice search, spoken answers and the optional AI conversation may be processed by external speech and artificial intelligence service providers through our AI gateway. These features are clearly labelled and may use credits.",
      "Voice input or related text may be processed by external service providers to provide these features.",
      "When you ask for directions, the restaurant address, and your current location if you have shared it, are passed to Google Maps as part of the directions link.",
      "Please avoid sharing passwords or sensitive financial information through voice conversations.",
    ],
    subsections: [
      {
        id: "iphone-and-ipad-app",
        title: "iPhone and iPad app",
        paragraphs: [
          "In the EYVOYA app for iPhone and iPad, Press to Speak and voice reviews use Apple's speech recognition. Apple may process your speech on your device or on Apple's servers.",
          "Start Conversation sends your voice to OpenAI through Lovable's AI service. The app asks for your permission before the first conversation.",
          "The app contains no advertising and no visitor analytics, and it does not track you.",
        ],
      },
    ],
  },
  {
    id: "sharing-of-information",
    title: "5. Sharing of Information",
    paragraphs: [
      "EYVOYA does not sell users' personal information.",
      "Information may be processed by service providers necessary to operate the application, including hosting, database, speech and AI providers.",
      "These providers include the platform that hosts the application and its database, the speech and artificial intelligence services described above, the maps service used for directions, and the analytics service described in section 2.",
    ],
  },
  {
    id: "data-security",
    title: "6. Data Security",
    paragraphs: [
      "We take reasonable technical and organisational measures to protect personal information against unauthorised access, loss or misuse.",
      "No method of transmission or storage is completely secure, so we cannot guarantee absolute security.",
    ],
  },
  {
    id: "data-retention-and-deletion",
    title: "7. Data Retention and Deletion",
    paragraphs: [
      "We retain information only as long as reasonably necessary to provide our services and meet legal obligations.",
      "Users may request access, correction or deletion of their personal information by contacting us.",
      "If you have an account, you can delete it yourself at any time on the Data Deletion Request page. This removes your account, your saved places and the reviews you wrote while signed in.",
      "If you report a review, we keep the reason and an anonymous code that prevents repeated reports. We do not keep your name or IP address with it.",
      "You can also remove saved preferences, such as your chosen language, sound feedback and accessibility settings, by clearing your browser or device storage for this application.",
    ],
  },
  {
    id: "childrens-privacy",
    title: "8. Children's Privacy",
    paragraphs: [
      "EYVOYA does not knowingly collect personal information from children without appropriate authorisation where required by law.",
    ],
  },
  {
    id: "third-party-services",
    title: "9. Third-Party Services",
    paragraphs: [
      "EYVOYA may use third-party services to support application functionality. These providers may have their own privacy policies.",
      "We encourage you to read the privacy policies of the services you use directly, including Google Maps and any speech or artificial intelligence service that processes your voice input.",
    ],
  },
  {
    id: "your-privacy-rights",
    title: "10. Your Privacy Rights",
    paragraphs: [
      "Depending on applicable laws, you may request access to, correction of or deletion of your personal information.",
      "You may also withdraw microphone and location permissions through your device settings.",
      "To make a request, contact us at the email address in section 12.",
    ],
  },
  {
    id: "changes-to-this-policy",
    title: "11. Changes to This Policy",
    paragraphs: [
      "We may update this Privacy Policy from time to time. Updates will be published on this page.",
      "The effective date at the top of this page shows when it was last changed.",
    ],
  },
  {
    id: "contact-us",
    title: "12. Contact Us",
    bullets: [
      "Application: EYVOYA",
      `Developer: ${PRIVACY_DEVELOPER}`,
      `Country: ${PRIVACY_COUNTRY}`,
      `Privacy Contact Email: ${PRIVACY_CONTACT_EMAIL}`,
    ],
    paragraphs: ["Privacy rules differ between countries. If you have a question about how this policy applies to you, please contact us."],
  },
];

/** The whole policy as one spoken passage, read with the device's English voice. */
export function privacySpeech(): string {
  const parts: string[] = [PRIVACY_TITLE, `Effective date: ${PRIVACY_EFFECTIVE_DATE}`];
  for (const section of PRIVACY_SECTIONS) {
    parts.push(section.title);
    parts.push(...(section.paragraphs ?? []));
    parts.push(...(section.bullets ?? []));
    for (const sub of section.subsections ?? []) {
      parts.push(sub.title);
      parts.push(...(sub.paragraphs ?? []));
    }
  }
  parts.push(PRIVACY_COPYRIGHT);
  return parts.join(" ");
}
