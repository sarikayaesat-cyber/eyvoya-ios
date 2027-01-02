import type { Lang } from "./i18n";

/** Home headline over the Perth coastal photo, in all ten app languages. */
export type HeroCopy = { place: string; headline: string; tagline: string };

const COPY: Record<Lang, HeroCopy> = {
  en: { place: "Perth, Western Australia", headline: "Discover great restaurants in Perth and across Australia", tagline: "Accessible. Inclusive. For everyone." },
  tr: { place: "Perth, Batı Avustralya", headline: "Perth'te ve tüm Avustralya'da harika restoranları keşfedin", tagline: "Erişilebilir. Kapsayıcı. Herkes için." },
  ar: { place: "بيرث، أستراليا الغربية", headline: "اكتشف مطاعم رائعة في بيرث وفي أنحاء أستراليا", tagline: "سهل الوصول. شامل. للجميع." },
  fr: { place: "Perth, Australie-Occidentale", headline: "Découvrez d'excellents restaurants à Perth et dans toute l'Australie", tagline: "Accessible. Inclusif. Pour tous." },
  de: { place: "Perth, Westaustralien", headline: "Entdecken Sie großartige Restaurants in Perth und in ganz Australien", tagline: "Barrierefrei. Inklusiv. Für alle." },
  es: { place: "Perth, Australia Occidental", headline: "Descubre grandes restaurantes en Perth y en toda Australia", tagline: "Accesible. Inclusivo. Para todos." },
  it: { place: "Perth, Australia Occidentale", headline: "Scopri ottimi ristoranti a Perth e in tutta l'Australia", tagline: "Accessibile. Inclusivo. Per tutti." },
  zh: { place: "西澳大利亚州珀斯", headline: "发现珀斯和全澳大利亚的优质餐厅", tagline: "无障碍。包容。人人可用。" },
  hi: { place: "पर्थ, पश्चिमी ऑस्ट्रेलिया", headline: "पर्थ और पूरे ऑस्ट्रेलिया में बेहतरीन रेस्तरां खोजें", tagline: "सुलभ। समावेशी। सबके लिए।" },
  el: { place: "Περθ, Δυτική Αυστραλία", headline: "Ανακαλύψτε υπέροχα εστιατόρια στο Περθ και σε όλη την Αυστραλία", tagline: "Προσβάσιμο. Συμπεριληπτικό. Για όλους." },
};

export const heroCopy = (lang: Lang): HeroCopy => COPY[lang];
