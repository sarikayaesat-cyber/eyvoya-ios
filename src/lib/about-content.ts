import { MISSION_VISION } from "./contact-voice";
import type { Lang } from "./i18n";

type AboutLabels = { title: string; mission: string; vision: string; replay: string; ready: string; reading: string; paused: string };

export const ABOUT_LABELS: Record<Lang, AboutLabels> = {
  en: { title: "About Us", mission: "Our Mission", vision: "Our Vision", replay: "Replay", ready: "Ready to listen", reading: "Reading", paused: "Paused" },
  tr: { title: "Hakkımızda", mission: "Misyonumuz", vision: "Vizyonumuz", replay: "Tekrar dinle", ready: "Dinlemeye hazır", reading: "Okunuyor", paused: "Duraklatıldı" },
  ar: { title: "من نحن", mission: "مهمتنا", vision: "رؤيتنا", replay: "إعادة الاستماع", ready: "جاهز للاستماع", reading: "جارٍ القراءة", paused: "متوقف مؤقتًا" },
  fr: { title: "À propos de nous", mission: "Notre mission", vision: "Notre vision", replay: "Réécouter", ready: "Prêt à écouter", reading: "Lecture en cours", paused: "En pause" },
  de: { title: "Über uns", mission: "Unsere Mission", vision: "Unsere Vision", replay: "Erneut anhören", ready: "Bereit zum Anhören", reading: "Wird vorgelesen", paused: "Pausiert" },
  es: { title: "Sobre nosotros", mission: "Nuestra misión", vision: "Nuestra visión", replay: "Volver a escuchar", ready: "Listo para escuchar", reading: "Leyendo", paused: "En pausa" },
  it: { title: "Chi siamo", mission: "La nostra missione", vision: "La nostra visione", replay: "Riascolta", ready: "Pronto per l'ascolto", reading: "Lettura in corso", paused: "In pausa" },
  zh: { title: "关于我们", mission: "我们的使命", vision: "我们的愿景", replay: "重新播放", ready: "可以开始收听", reading: "正在朗读", paused: "已暂停" },
  hi: { title: "हमारे बारे में", mission: "हमारा मिशन", vision: "हमारी दृष्टि", replay: "फिर से सुनें", ready: "सुनने के लिए तैयार", reading: "पढ़ा जा रहा है", paused: "रुका हुआ" },
  el: { title: "Σχετικά με εμάς", mission: "Η αποστολή μας", vision: "Το όραμά μας", replay: "Ακούστε ξανά", ready: "Έτοιμο για ακρόαση", reading: "Ανάγνωση", paused: "Σε παύση" },
};

/** Official owner-supplied Mission and Vision, translated into all ten languages. */
export function aboutContent(lang: Lang) {
  return { ...ABOUT_LABELS[lang], missionParagraphs: MISSION_VISION[lang].mission, visionParagraphs: MISSION_VISION[lang].vision };
}

export function aboutSpeech(lang: Lang) {
  const copy = aboutContent(lang);
  return [copy.title, "EYVOYA", copy.mission, ...copy.missionParagraphs, copy.vision, ...copy.visionParagraphs].join(". ");
}