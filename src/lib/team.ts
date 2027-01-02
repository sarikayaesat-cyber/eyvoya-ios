import { getLang, type Lang } from "./i18n";

export const TEAM_NAMES = ["Esat Sarıkaya", "Faruk Uluer", "Tuğçe Genç", "Seçil Koşu", "Akira Agok"] as const;
/** Names whose pronunciation must stay Turkish when spoken by a device voice. */
export const TURKISH_TEAM_NAMES = ["Esat Sarıkaya", "Faruk Uluer", "Tuğçe Genç", "Seçil Koşu"] as const;
export const TEAM_KNOWLEDGE = `Verified EYVOYA team facts: Esat Sarıkaya is the founder of EYVOYA, an accessibility-focused restaurant discovery platform especially for blind and visually impaired people. His vision is to make restaurant discovery, reviews and information easier and more accessible through voice technology. Special thanks to Faruk Uluer, Tuğçe Genç and Seçil Koşu for their valuable support, contributions, assistance in testing EYVOYA and support for its accessibility mission, and to Akira Agok for support and encouragement throughout the EYVOYA project. No other roles or biographies are known. Answer questions about these people, who founded EYVOYA, and who helped test it using these facts, in the user's current language. Preserve the exact Turkish names and pronounce them in Turkish (Esat Sarıkaya, Faruk Uluer, Tuğçe Genç, Seçil Koşu), not anglicized. Do not infer personal details or change the user's selected language.`;

type TeamCopy = {
  title: string;
  founder: string;
  thanks: string;
  vision: string;
  support: string;
  person: string;
  encouragement: string;
};
export const TEAM_COPY: Record<Lang, TeamCopy> = {
  en: { title: "Our Team & Special Thanks", founder: "Founder of EYVOYA", thanks: "Special Thanks", vision: "Esat Sarıkaya is the founder of EYVOYA, an accessibility-focused restaurant discovery platform designed especially for blind and visually impaired people. His vision is to make restaurant discovery, reviews and information easier and more accessible through voice technology.", support: "We would like to express our sincere gratitude to Faruk Uluer, Tuğçe Genç, and Seçil Koşu for their valuable support, contributions, and assistance in testing EYVOYA and supporting its mission to improve accessibility for blind and visually impaired people. We are also grateful to Akira Agok for the support and encouragement offered throughout the EYVOYA project.", person: "{name} supported EYVOYA through valuable support, contributions and assistance in testing, helping its mission to improve accessibility for blind and visually impaired people.", encouragement: "Akira Agok supported EYVOYA with encouragement and help throughout the project." },
  tr: { title: "Ekibimiz ve Özel Teşekkürler", founder: "EYVOYA'nın Kurucusu", thanks: "Özel Teşekkürler", vision: "Esat Sarıkaya, özellikle görme engelli ve az gören kişiler için tasarlanan, erişilebilirlik odaklı restoran keşif platformu EYVOYA'nın kurucusudur. Vizyonu, ses teknolojisiyle restoran keşfini, yorumları ve bilgilere erişimi kolaylaştırmaktır.", support: "EYVOYA'nın test edilmesindeki değerli destekleri, katkıları ve yardımları ile görme engelli ve az gören kişiler için erişilebilirliği geliştirme misyonuna verdikleri destek için Faruk Uluer, Tuğçe Genç ve Seçil Koşu'ya içtenlikle teşekkür ederiz. Ayrıca EYVOYA projesi boyunca gösterdiği destek ve teşvik için Akira Agok'a teşekkür ederiz.", person: "{name}, değerli desteği, katkıları ve test sürecindeki yardımlarıyla EYVOYA'nın görme engelli ve az gören kişiler için erişilebilirliği geliştirme misyonunu destekledi.", encouragement: "Akira Agok, proje boyunca desteği ve teşvikiyle EYVOYA'ya destek oldu." },
  ar: { title: "فريقنا وشكر خاص", founder: "مؤسس EYVOYA", thanks: "شكر خاص", vision: "Esat Sarıkaya هو مؤسس EYVOYA، منصة لاكتشاف المطاعم تركز على إمكانية الوصول، ومصممة خصوصاً للمكفوفين وضعاف البصر. تتمثل رؤيته في تسهيل اكتشاف المطاعم والمراجعات والمعلومات باستخدام تقنية الصوت.", support: "نعرب عن امتناننا الصادق إلى Faruk Uluer وTuğçe Genç وSeçil Koşu لدعمهم القيّم ومساهماتهم ومساعدتهم في اختبار EYVOYA ودعم رسالتها لتحسين إمكانية الوصول للمكفوفين وضعاف البصر. نتوجه أيضاً بالشكر إلى Akira Agok على الدعم والتشجيع الذي قدمهما طوال مشروع EYVOYA.", person: "ساهم {name} في دعم EYVOYA واختبارها، ومساندة رسالتها لتحسين إمكانية الوصول للمكفوفين وضعاف البصر.", encouragement: "قدم Akira Agok الدعم والتشجيع لـ EYVOYA طوال المشروع." },
  fr: { title: "Notre équipe et remerciements", founder: "Fondateur d’EYVOYA", thanks: "Remerciements particuliers", vision: "Esat Sarıkaya est le fondateur d’EYVOYA, une plateforme de découverte de restaurants axée sur l’accessibilité, conçue notamment pour les personnes aveugles et malvoyantes. Sa vision est de faciliter la découverte de restaurants, les avis et l’accès aux informations grâce à la technologie vocale.", support: "Nous remercions sincèrement Faruk Uluer, Tuğçe Genç et Seçil Koşu pour leur soutien précieux, leurs contributions et leur aide aux tests d’EYVOYA, ainsi que pour leur soutien à sa mission d’améliorer l’accessibilité pour les personnes aveugles et malvoyantes. Nous remercions également Akira Agok pour le soutien et l’encouragement offerts tout au long du projet EYVOYA.", person: "{name} a apporté un soutien précieux, des contributions et une aide aux tests d’EYVOYA, soutenant sa mission d’accessibilité pour les personnes aveugles et malvoyantes.", encouragement: "Akira Agok a soutenu EYVOYA par son encouragement et son aide tout au long du projet." },
  de: { title: "Unser Team und besonderer Dank", founder: "Gründer von EYVOYA", thanks: "Besonderer Dank", vision: "Esat Sarıkaya ist der Gründer von EYVOYA, einer barrierefreien Plattform zur Restaurantsuche, besonders für blinde und sehbehinderte Menschen. Seine Vision ist es, Restaurantsuche, Bewertungen und Informationen durch Sprachtechnologie leichter zugänglich zu machen.", support: "Wir danken Faruk Uluer, Tuğçe Genç und Seçil Koşu herzlich für ihre wertvolle Unterstützung, Beiträge und Hilfe beim Testen von EYVOYA sowie für die Unterstützung unserer Mission, Barrierefreiheit für blinde und sehbehinderte Menschen zu verbessern. Wir danken auch Akira Agok für die Unterstützung und Ermutigung während des gesamten EYVOYA-Projekts.", person: "{name} unterstützte EYVOYA durch wertvolle Beiträge und Hilfe beim Testen und förderte damit die Barrierefreiheit für blinde und sehbehinderte Menschen.", encouragement: "Akira Agok unterstützte EYVOYA während des gesamten Projekts mit Ermutigung und Hilfe." },
  es: { title: "Nuestro equipo y agradecimientos", founder: "Fundador de EYVOYA", thanks: "Agradecimientos especiales", vision: "Esat Sarıkaya es el fundador de EYVOYA, una plataforma de descubrimiento de restaurantes centrada en la accesibilidad, especialmente para personas ciegas y con discapacidad visual. Su visión es facilitar el descubrimiento de restaurantes, las reseñas y la información mediante tecnología de voz.", support: "Agradecemos sinceramente a Faruk Uluer, Tuğçe Genç y Seçil Koşu su valioso apoyo, sus contribuciones y su ayuda en las pruebas de EYVOYA, y su respaldo a la misión de mejorar la accesibilidad para personas ciegas y con discapacidad visual. También agradecemos a Akira Agok el apoyo y el ánimo brindados a lo largo del proyecto EYVOYA.", person: "{name} brindó apoyo, contribuciones y ayuda en las pruebas de EYVOYA, respaldando su misión de mejorar la accesibilidad para personas ciegas y con discapacidad visual.", encouragement: "Akira Agok apoyó a EYVOYA con ánimo y ayuda a lo largo del proyecto." },
  it: { title: "Il nostro team e ringraziamenti", founder: "Fondatore di EYVOYA", thanks: "Ringraziamenti speciali", vision: "Esat Sarıkaya è il fondatore di EYVOYA, una piattaforma per scoprire ristoranti incentrata sull’accessibilità, pensata soprattutto per persone cieche e ipovedenti. La sua visione è rendere più accessibili la ricerca di ristoranti, le recensioni e le informazioni attraverso la tecnologia vocale.", support: "Ringraziamo sinceramente Faruk Uluer, Tuğçe Genç e Seçil Koşu per il prezioso sostegno, i contributi e l’aiuto nei test di EYVOYA e per il sostegno alla missione di migliorare l’accessibilità per le persone cieche e ipovedenti. Ringraziamo anche Akira Agok per il sostegno e l’incoraggiamento offerti durante tutto il progetto EYVOYA.", person: "{name} ha sostenuto EYVOYA con contributi e aiuto nei test, supportando la sua missione di migliorare l’accessibilità per le persone cieche e ipovedenti.", encouragement: "Akira Agok ha sostenuto EYVOYA con incoraggiamento e aiuto per tutto il progetto." },
  zh: { title: "我们的团队与特别感谢", founder: "EYVOYA 创始人", thanks: "特别感谢", vision: "Esat Sarıkaya 是 EYVOYA 的创始人。EYVOYA 是一个注重无障碍的餐厅探索平台，专为盲人和视障人士设计。他的愿景是通过语音技术，让餐厅探索、评论和信息获取更加便捷。", support: "我们衷心感谢 Faruk Uluer、Tuğçe Genç 和 Seçil Koşu 提供的宝贵支持、贡献和测试协助，以及他们对 EYVOYA 改善盲人和视障人士无障碍体验这一使命的支持。我们也感谢 Akira Agok 在 EYVOYA 项目全程给予的支持与鼓励。", person: "{name} 为 EYVOYA 提供了宝贵的支持、贡献和测试协助，支持其改善盲人和视障人士无障碍体验的使命。", encouragement: "Akira Agok 在整个项目过程中以鼓励和帮助支持 EYVOYA。" },
  hi: { title: "हमारी टीम और विशेष धन्यवाद", founder: "EYVOYA के संस्थापक", thanks: "विशेष धन्यवाद", vision: "Esat Sarıkaya, EYVOYA के संस्थापक हैं। यह सुलभता पर केंद्रित रेस्तराँ खोज मंच है, जिसे विशेष रूप से नेत्रहीन और दृष्टिबाधित लोगों के लिए बनाया गया है। उनका उद्देश्य आवाज़ तकनीक से रेस्तराँ की खोज, समीक्षाओं और जानकारी को अधिक सुलभ बनाना है।", support: "हम Faruk Uluer, Tuğçe Genç और Seçil Koşu को उनके मूल्यवान सहयोग, योगदान और EYVOYA के परीक्षण में सहायता के लिए हार्दिक धन्यवाद देते हैं। उन्होंने नेत्रहीन और दृष्टिबाधित लोगों के लिए सुलभता बढ़ाने के हमारे उद्देश्य का समर्थन किया। हम EYVOYA परियोजना के भर अपने समर्थन और प्रोत्साहन के लिए Akira Agok को भी हार्दिक धन्यवाद देते हैं।", person: "{name} ने EYVOYA को मूल्यवान सहयोग, योगदान और परीक्षण में सहायता दी तथा नेत्रहीन और दृष्टिबाधित लोगों के लिए सुलभता बढ़ाने के उद्देश्य का समर्थन किया।", encouragement: "Akira Agok ने परियोजना के भर अपनो प्रोत्साहन और सहायता से EYVOYA का समर्थन किया।" },
  el: { title: "Η ομάδα μας και ειδικές ευχαριστίες", founder: "Ιδρυτής του EYVOYA", thanks: "Ειδικές ευχαριστίες", vision: "Ο Esat Sarıkaya είναι ο ιδρυτής του EYVOYA, μιας πλατφόρμας ανακάλυψης εστιατορίων με έμφαση στην προσβασιμότητα, ειδικά για τυφλούς και άτομα με προβλήματα όρασης. Όραμά του είναι να κάνει την αναζήτηση εστιατορίων, τις κριτικές και τις πληροφορίες πιο προσιτές μέσω φωνητικής τεχνολογίας.", support: "Ευχαριστούμε θερμά τους Faruk Uluer, Tuğçe Genç και Seçil Koşu για την πολύτιμη υποστήριξη, τη συνεισφορά και τη βοήθεια στις δοκιμές του EYVOYA, καθώς και για τη στήριξη της αποστολής του για καλύτερη προσβασιμότητα για τυφλούς και άτομα με προβλήματα όρασης. Ευχαριστούμε επίσης τον/την Akira Agok για την υποστήριξη και την ενθάρρυνση που προσέφερε σε όλη τη διάρκεια του έργου EYVOYA.", person: "Ο/Η {name} υποστήριξε το EYVOYA με πολύτιμη συνεισφορά και βοήθεια στις δοκιμές, στηρίζοντας την αποστολή του για καλύτερη προσβασιμότητα για τυφλούς και άτομα με προβλήματα όρασης.", encouragement: "Ο/Η Akira Agok υποστήριξε το EYVOYA με ενθάρρυνση και βοήθεια σε όλη τη διάρκεια του έργου." },
};

function normalize(text: string) {
  // Strip Latin accents only: removing all marks corrupts Arabic and Hindi words.
  return text.toLowerCase().normalize("NFD").replace(/([a-z])\p{M}+/gu, "$1").normalize("NFC").replace(/ı/g, "i");
}

export function teamAnswer(text: string, lang: Lang = getLang()): string | null {
  const q = normalize(text);
  // Match questions, not casual name mentions inside a dictated restaurant review.
  const question = /\?|\b(who|tell me about|founder|founded|helped test|kim|kimdir|kurucu|kurdu|hakkinda|qui|fondateur|wer|grunder|quien|fundador|chi|fondatore)\b|من|مؤسس|谁|创始|कौन|संस्थापक|ποιος|ποια|ιδρυ/iu.test(q);
  if (!question) return null;
  const copy = TEAM_COPY[lang];
  const person = TEAM_NAMES.find((name) => q.includes(normalize(name)));
  if (person === TEAM_NAMES[0]) return copy.vision;
  if (person === "Akira Agok") return copy.encouragement;
  if (person) return copy.person.replace("{name}", person);
  const app = /ey\s*vo\s*ya/i.test(q);
  if (!app) return null;
  if (/found|kurucu|kurdu|fondateur|fondat|grunder|fundador|مؤسس|创始|संस्थापक|ιδρυ/iu.test(q)) return copy.vision;
  if (/test|help|support|thank|destek|yardim|katki|aide|soutien|unterstutz|geholfen|ayud|apoy|aiut|sosten|اختبار|دعم|测试|帮助|परीक्षण|मदद|δοκιμ|βοηθ/iu.test(q)) return copy.support;
  return null;
}

export function handleTeamQuestion(text: string, speak: (text: string) => unknown, announce: (text: string) => void): boolean {
  const answer = teamAnswer(text);
  if (!answer) return false;
  announce(answer);
  void speak(answer);
  return true;
}

/** Speak Turkish names with a Turkish voice, without changing the app language. */
export function teamSpeechSegments(text: string, lang: Lang): { text: string; lang: Lang }[] {
  const pattern = new RegExp(`(${TURKISH_TEAM_NAMES.join("|")})`, "g");
  return text.split(pattern).filter((part) => part.trim()).map((part) => ({
    text: part,
    lang: TURKISH_TEAM_NAMES.some((name) => name === part) ? "tr" : lang,
  }));
}
