// App language: one shared setting read by device voice, speech recognition, spoken messages and labels.
// Restaurant names, addresses and user reviews are never translated.
import { useSyncExternalStore } from "react";
import { toEnglish } from "./voice-lang";

export const LANGS = [
  { code: "en", tag: "en-AU", name: "English", native: "English", dir: "ltr" },
  { code: "tr", tag: "tr-TR", name: "Turkish", native: "Türkçe", dir: "ltr" },
  { code: "ar", tag: "ar-SA", name: "Arabic", native: "العربية", dir: "rtl" },
  { code: "fr", tag: "fr-FR", name: "French", native: "Français", dir: "ltr" },
  { code: "de", tag: "de-DE", name: "German", native: "Deutsch", dir: "ltr" },
  { code: "es", tag: "es-ES", name: "Spanish", native: "Español", dir: "ltr" },
  { code: "it", tag: "it-IT", name: "Italian", native: "Italiano", dir: "ltr" },
  { code: "zh", tag: "zh-CN", name: "Chinese", native: "中文", dir: "ltr" },
  { code: "hi", tag: "hi-IN", name: "Hindi", native: "हिन्दी", dir: "ltr" },
  { code: "el", tag: "el-GR", name: "Greek", native: "Ελληνικά", dir: "ltr" },
] as const;
export type Lang = (typeof LANGS)[number]["code"];
export const langInfo = (c: Lang) => LANGS.find((l) => l.code === c)!;

const en = {
  slogan: "Discover the World Through Sound",
  welcome: "Welcome to EYVOYA! Discover the world through sound. We are here to help you explore restaurants and discover new places. How can we help you today?",
  instructions: "To search, press the large round microphone button and say what you are looking for, then press it again. Your search results will be read aloud. You can also type your search. To change language, just say, for example, speak Turkish. For an optional AI conversation, which uses credits, press Start conversation further down.",
  switched: "OK, I will speak English now.",
  starting: "Starting voice search…",
  listening: "Listening. Say what you'd like to eat, then press the button again.",
  searching: "Recording stopped. Searching…",
  imListening: "Listening.",
  searchingNow: "Okay, I'm searching.",
  searchingFor: "Searching for {q}.",
  tryRelated: "You could try {q} instead: there are {n} there. Press the microphone and ask.",
  foundBusiness: "I found {name}, {cuisine}, at {address}.",
  openCard: "Its card is shown below. Open it to see full details.",
  voiceMatch: "Voice search result",
  youSaid: "You said: {text}",
  foundOne: "I found 1 restaurant.",
  foundN: "I found {n} restaurants.",
  noResults: "Sorry, I found no restaurants for {q}. Try another cuisine or name.",
  openToHear: "Open a restaurant to hear its reviews.",
  kmAway: "{km} kilometres away",
  rated: "Rated {avg} out of 5 from {n} reviews",
  noReviews: "No reviews yet",
  whichRestaurant: "Which restaurant would you like directions to? For example: {names}.",
  gaveStars: "{name} gave {n} out of 5 stars and said:",
  reviewsCount: "{n} reviews.",
  reviewN: "Review {n}.",
  customerReviews: "Customer reviews.",
  originalReview: "Original review:",
  submitted: "Thank you. Your review has been submitted and is awaiting approval.",
  reviewCode: "Your review code is {code}.",
  reviewSays: "Your review says: {body}. Rating: {n} stars.",
  address: "Address",
  food: "Food",
  drinks: "Drinks",
  desserts: "Desserts",
  hours: "Opening hours",
  accessibility: "Accessibility",
  navStart: "Starting {mode} directions to {dest}. Google Maps opens in 8 seconds. Press Cancel, or use the voice command button to change.",
  navCancelled: "Navigation cancelled. Say walk or drive to choose again.",
  navAsk: "{name} is at {addr}. Would you like walking or driving directions? Press the voice command button and say walk or drive.",
  navChoose: "{name} is at {addr}. Choose Walking directions or Driving directions. Google Maps will open with turn by turn guidance.",
  navNotUnderstood: "Sorry, I didn't understand. Please say walk, drive, or cancel.",
  walking: "walking",
  driving: "driving",
  timeWarning: "About 30 seconds left in this conversation.",
  speakToSearch: "Speak to search",
  stopAndSearch: "Stop and search",
  understanding: "Understanding…",
  chooseLanguage: "Choose your language",
  language: "Language",
  replayWelcome: "Replay Welcome",
  skipWelcome: "Skip Welcome",
  repeatInstructions: "Repeat Instructions",
  voiceWelcome: "Voice Welcome",
  on: "On",
  off: "Off",
  pauseReading: "Pause reading",
  resumeReading: "Resume reading",
  stopReading: "Stop reading",
  listen: "Listen",
  listenAll: "Listen to everything",
  listenReviews: "Listen to all reviews",
  getDirections: "GET DIRECTIONS",
  recordReview: "Record Your Voice Review",
  stopRecording: "Stop Recording",
};
export type Key = keyof typeof en;

const dict: Record<Lang, Partial<Record<Key, string>>> = {
  en,
  tr: {
    slogan: "Dünyayı Sesle Keşfedin",
    welcome: "EYVOYA'ya hoş geldiniz! Dünyayı sesle keşfedin. Restoranları keşfetmenize ve yeni yerler bulmanıza yardımcı olmak için buradayız. Bugün size nasıl yardımcı olabiliriz?",
    instructions: "Arama yapmak için büyük yuvarlak mikrofon düğmesine basın, ne aradığınızı söyleyin ve tekrar basın. Sonuçlar sesli okunacaktır. Aramanızı yazabilirsiniz de. Dili değiştirmek için örneğin İngilizce konuş deyin. Kredi kullanan isteğe bağlı yapay zekâ sohbeti için aşağıdaki Sohbeti başlat düğmesine basın.",
    switched: "Tamam, artık Türkçe konuşuyorum.",
    starting: "Sesli arama başlıyor…",
    listening: "Dinliyorum. Ne yemek istediğinizi söyleyin, sonra düğmeye tekrar basın.",
    searching: "Kayıt durdu. Aranıyor…",
    imListening: "Dinliyorum.",
    searchingNow: "Tamam, arıyorum.",
    searchingFor: "{q} aranıyor.",
    tryRelated: "Bunun yerine {q} deneyebilirsiniz: orada {n} yer var. Mikrofona basıp sorun.",
    foundBusiness: "{name} bulundu, {cuisine}, adres: {address}.",
    openCard: "Kartı aşağıda gösteriliyor. Tüm ayrıntılar için açın.",
    voiceMatch: "Sesli arama sonucu",
    youSaid: "Söylediğiniz: {text}",
    foundOne: "1 restoran buldum.",
    foundN: "{n} restoran buldum.",
    noResults: "Üzgünüm, {q} için restoran bulamadım. Başka bir mutfak ya da isim deneyin.",
    openToHear: "Yorumları dinlemek için bir restoran açın.",
    kmAway: "{km} kilometre uzaklıkta",
    rated: "{n} yoruma göre 5 üzerinden {avg} puan",
    noReviews: "Henüz yorum yok",
    whichRestaurant: "Hangi restorana yol tarifi istersiniz? Örneğin: {names}.",
    gaveStars: "{name} 5 üzerinden {n} yıldız verdi ve şunu söyledi:",
    reviewsCount: "{n} yorum.",
    reviewN: "Yorum {n}.",
    customerReviews: "Müşteri yorumları.",
    originalReview: "Orijinal yorum:",
    submitted: "Teşekkürler. Yorumunuz gönderildi ve onay bekliyor.",
    reviewCode: "Yorum kodunuz {code}.",
    reviewSays: "Yorumunuz: {body}. Puan: {n} yıldız.",
    address: "Adres", food: "Yemekler", drinks: "İçecekler", desserts: "Tatlılar", hours: "Açılış saatleri", accessibility: "Erişilebilirlik",
    navStart: "{dest} için {mode} yol tarifi başlıyor. Google Haritalar 8 saniye içinde açılacak. İptal için düğmeye basın ya da değiştirmek için sesli komut düğmesini kullanın.",
    navCancelled: "Yol tarifi iptal edildi. Seçmek için yürüyerek veya arabayla deyin.",
    navAsk: "{name} adresi: {addr}. Yürüyerek mi arabayla mı yol tarifi istersiniz? Sesli komut düğmesine basıp yürüyerek veya arabayla deyin.",
    navChoose: "{name} adresi: {addr}. Yürüyüş veya araç yol tarifini seçin. Google Haritalar adım adım yönlendirme ile açılacak.",
    navNotUnderstood: "Üzgünüm, anlayamadım. Lütfen yürüyerek, arabayla veya iptal deyin.",
    walking: "yürüyüş", driving: "araç",
    timeWarning: "Bu sohbette yaklaşık 30 saniye kaldı.",
    speakToSearch: "Konuşarak ara", stopAndSearch: "Durdur ve ara", understanding: "Anlaşılıyor…",
    chooseLanguage: "Dilinizi seçin", language: "Dil",
    replayWelcome: "Karşılamayı tekrar dinle", skipWelcome: "Karşılamayı atla", repeatInstructions: "Talimatları tekrarla", voiceWelcome: "Sesli karşılama", on: "Açık", off: "Kapalı",
    pauseReading: "Okumayı duraklat", resumeReading: "Okumaya devam et", stopReading: "Okumayı durdur",
    listen: "Dinle", listenAll: "Hepsini dinle", listenReviews: "Tüm yorumları dinle",
    getDirections: "YOL TARİFİ AL", recordReview: "Sesli Yorumunuzu Kaydedin", stopRecording: "Kaydı Durdur",
  },
  ar: {
    imListening: "أنا أستمع.", searchingNow: "حسنًا، أبحث الآن.", searchingFor: "أبحث عن {q}.", tryRelated: "يمكنك تجربة {q} بدلًا من ذلك: يوجد هناك {n}. اضغط الميكروفون واسأل.", foundBusiness: "وجدت {name}، {cuisine}، العنوان: {address}.", openCard: "بطاقته معروضة في الأسفل. افتحها لرؤية كل التفاصيل.", voiceMatch: "نتيجة البحث الصوتي",
    slogan: "اكتشف العالم من خلال الصوت",
    welcome: "مرحبًا بك في EYVOYA! اكتشف العالم من خلال الصوت. نحن هنا لمساعدتك على استكشاف المطاعم واكتشاف أماكن جديدة. كيف يمكننا مساعدتك اليوم؟",
    instructions: "للبحث، اضغط على زر الميكروفون الدائري الكبير وقل ما تبحث عنه، ثم اضغط عليه مرة أخرى. ستتم قراءة النتائج بصوت عالٍ. يمكنك أيضًا كتابة بحثك. لتغيير اللغة، قل مثلًا: تحدث بالإنجليزية. للمحادثة الاختيارية بالذكاء الاصطناعي التي تستهلك رصيدًا، اضغط على زر بدء المحادثة في الأسفل.",
    switched: "حسنًا، سأتحدث بالعربية الآن.",
    starting: "جارٍ بدء البحث الصوتي…",
    listening: "أنا أستمع. قل ما تريد أن تأكل، ثم اضغط الزر مرة أخرى.",
    searching: "توقف التسجيل. جارٍ البحث…",
    youSaid: "لقد قلت: {text}",
    foundOne: "وجدت مطعمًا واحدًا.",
    foundN: "وجدت {n} مطاعم.",
    noResults: "عذرًا، لم أجد مطاعم لـ {q}. جرّب مطبخًا أو اسمًا آخر.",
    openToHear: "افتح مطعمًا لسماع تقييماته.",
    kmAway: "على بعد {km} كيلومتر",
    rated: "التقييم {avg} من 5 بناءً على {n} مراجعات",
    noReviews: "لا توجد مراجعات بعد",
    whichRestaurant: "إلى أي مطعم تريد الاتجاهات؟ مثلًا: {names}.",
    gaveStars: "أعطى {name} {n} من 5 نجوم وقال:",
    reviewsCount: "{n} مراجعات.",
    reviewN: "المراجعة {n}.",
    customerReviews: "مراجعات العملاء.",
    originalReview: "المراجعة الأصلية:",
    submitted: "شكرًا لك. تم إرسال مراجعتك وهي بانتظار الموافقة.",
    reviewCode: "رمز مراجعتك هو {code}.",
    reviewSays: "مراجعتك تقول: {body}. التقييم: {n} نجوم.",
    address: "العنوان", food: "الطعام", drinks: "المشروبات", desserts: "الحلويات", hours: "ساعات العمل", accessibility: "إمكانية الوصول",
    navStart: "بدء اتجاهات {mode} إلى {dest}. ستفتح خرائط Google خلال 8 ثوانٍ. اضغط إلغاء، أو استخدم زر الأوامر الصوتية للتغيير.",
    navCancelled: "تم إلغاء التنقل. قل مشيًا أو بالسيارة للاختيار مرة أخرى.",
    navAsk: "{name} يقع في {addr}. هل تريد اتجاهات المشي أم القيادة؟ اضغط زر الأوامر الصوتية وقل مشيًا أو بالسيارة.",
    navChoose: "{name} يقع في {addr}. اختر اتجاهات المشي أو القيادة. ستفتح خرائط Google مع إرشادات خطوة بخطوة.",
    navNotUnderstood: "عذرًا، لم أفهم. قل مشيًا أو بالسيارة أو إلغاء.",
    walking: "المشي", driving: "القيادة",
    timeWarning: "بقي حوالي 30 ثانية في هذه المحادثة.",
    speakToSearch: "تحدث للبحث", stopAndSearch: "توقف وابحث", understanding: "جارٍ الفهم…",
    chooseLanguage: "اختر لغتك", language: "اللغة",
    replayWelcome: "إعادة الترحيب", skipWelcome: "تخطي الترحيب", repeatInstructions: "تكرار التعليمات", voiceWelcome: "الترحيب الصوتي", on: "تشغيل", off: "إيقاف",
    pauseReading: "إيقاف القراءة مؤقتًا", resumeReading: "استئناف القراءة", stopReading: "إيقاف القراءة",
    listen: "استمع", listenAll: "استمع إلى كل شيء", listenReviews: "استمع إلى كل المراجعات",
    getDirections: "احصل على الاتجاهات", recordReview: "سجّل مراجعتك الصوتية", stopRecording: "إيقاف التسجيل",
  },
  fr: {
    imListening: "J'écoute.", searchingNow: "D'accord, je cherche.", searchingFor: "Recherche de {q}.", tryRelated: "Vous pouvez essayer {q} à la place : il y en a {n}. Appuyez sur le micro et demandez.", foundBusiness: "J'ai trouvé {name}, {cuisine}, à l'adresse {address}.", openCard: "Sa fiche est affichée ci-dessous. Ouvrez-la pour tous les détails.", voiceMatch: "Résultat de la recherche vocale",
    slogan: "Découvrez le monde par le son",
    welcome: "Bienvenue sur EYVOYA ! Découvrez le monde par le son. Nous sommes là pour vous aider à explorer les restaurants et découvrir de nouveaux lieux. Comment pouvons-nous vous aider aujourd'hui ?",
    instructions: "Pour chercher, appuyez sur le grand bouton rond du microphone, dites ce que vous cherchez, puis appuyez à nouveau. Les résultats seront lus à voix haute. Vous pouvez aussi taper votre recherche. Pour changer de langue, dites par exemple : parle anglais. Pour une conversation IA facultative, qui utilise des crédits, appuyez sur Démarrer la conversation plus bas.",
    switched: "D'accord, je parle français maintenant.",
    starting: "Démarrage de la recherche vocale…",
    listening: "Je vous écoute. Dites ce que vous voulez manger, puis appuyez à nouveau sur le bouton.",
    searching: "Enregistrement arrêté. Recherche…",
    youSaid: "Vous avez dit : {text}",
    foundOne: "J'ai trouvé 1 restaurant.",
    foundN: "J'ai trouvé {n} restaurants.",
    noResults: "Désolé, je n'ai trouvé aucun restaurant pour {q}. Essayez une autre cuisine ou un autre nom.",
    openToHear: "Ouvrez un restaurant pour écouter ses avis.",
    kmAway: "à {km} kilomètres",
    rated: "Noté {avg} sur 5 d'après {n} avis",
    noReviews: "Pas encore d'avis",
    whichRestaurant: "Pour quel restaurant voulez-vous l'itinéraire ? Par exemple : {names}.",
    gaveStars: "{name} a donné {n} étoiles sur 5 et a dit :",
    reviewsCount: "{n} avis.",
    reviewN: "Avis {n}.",
    customerReviews: "Avis des clients.",
    originalReview: "Avis original :",
    submitted: "Merci. Votre avis a été envoyé et attend d'être approuvé.",
    reviewCode: "Votre code d'avis est {code}.",
    reviewSays: "Votre avis dit : {body}. Note : {n} étoiles.",
    address: "Adresse", food: "Plats", drinks: "Boissons", desserts: "Desserts", hours: "Horaires", accessibility: "Accessibilité",
    navStart: "Itinéraire {mode} vers {dest}. Google Maps s'ouvre dans 8 secondes. Appuyez sur Annuler, ou utilisez le bouton de commande vocale pour changer.",
    navCancelled: "Navigation annulée. Dites à pied ou en voiture pour choisir à nouveau.",
    navAsk: "{name} se trouve au {addr}. Voulez-vous l'itinéraire à pied ou en voiture ? Appuyez sur le bouton de commande vocale et dites à pied ou en voiture.",
    navChoose: "{name} se trouve au {addr}. Choisissez l'itinéraire à pied ou en voiture. Google Maps s'ouvrira avec un guidage étape par étape.",
    navNotUnderstood: "Désolé, je n'ai pas compris. Dites à pied, en voiture ou annuler.",
    walking: "à pied", driving: "en voiture",
    timeWarning: "Il reste environ 30 secondes dans cette conversation.",
    speakToSearch: "Parler pour chercher", stopAndSearch: "Arrêter et chercher", understanding: "Compréhension…",
    chooseLanguage: "Choisissez votre langue", language: "Langue",
    replayWelcome: "Réécouter l'accueil", skipWelcome: "Passer l'accueil", repeatInstructions: "Répéter les instructions", voiceWelcome: "Accueil vocal", on: "Activé", off: "Désactivé",
    pauseReading: "Mettre en pause", resumeReading: "Reprendre la lecture", stopReading: "Arrêter la lecture",
    listen: "Écouter", listenAll: "Tout écouter", listenReviews: "Écouter tous les avis",
    getDirections: "OBTENIR L'ITINÉRAIRE", recordReview: "Enregistrer votre avis vocal", stopRecording: "Arrêter l'enregistrement",
  },
  de: {
    imListening: "Ich höre zu.", searchingNow: "Okay, ich suche.", searchingFor: "Suche nach {q}.", tryRelated: "Sie könnten stattdessen {q} versuchen: dort gibt es {n}. Drücken Sie das Mikrofon und fragen Sie.", foundBusiness: "Ich habe {name} gefunden, {cuisine}, Adresse: {address}.", openCard: "Die Karte wird unten angezeigt. Öffnen Sie sie für alle Details.", voiceMatch: "Ergebnis der Sprachsuche",
    slogan: "Entdecke die Welt durch Klang",
    welcome: "Willkommen bei EYVOYA! Entdecke die Welt durch Klang. Wir helfen dir, Restaurants zu erkunden und neue Orte zu entdecken. Wie können wir dir heute helfen?",
    instructions: "Zum Suchen drücke die große runde Mikrofontaste, sage, was du suchst, und drücke sie erneut. Die Ergebnisse werden vorgelesen. Du kannst deine Suche auch eintippen. Um die Sprache zu wechseln, sage zum Beispiel: sprich Englisch. Für ein optionales KI-Gespräch, das Guthaben verbraucht, drücke weiter unten auf Gespräch starten.",
    switched: "Okay, ich spreche jetzt Deutsch.",
    starting: "Sprachsuche startet…",
    listening: "Ich höre zu. Sage, was du essen möchtest, und drücke dann erneut die Taste.",
    searching: "Aufnahme beendet. Suche läuft…",
    youSaid: "Du hast gesagt: {text}",
    foundOne: "Ich habe 1 Restaurant gefunden.",
    foundN: "Ich habe {n} Restaurants gefunden.",
    noResults: "Leider habe ich keine Restaurants für {q} gefunden. Versuche eine andere Küche oder einen anderen Namen.",
    openToHear: "Öffne ein Restaurant, um die Bewertungen zu hören.",
    kmAway: "{km} Kilometer entfernt",
    rated: "Bewertet mit {avg} von 5 aus {n} Bewertungen",
    noReviews: "Noch keine Bewertungen",
    whichRestaurant: "Zu welchem Restaurant möchtest du eine Wegbeschreibung? Zum Beispiel: {names}.",
    gaveStars: "{name} gab {n} von 5 Sternen und sagte:",
    reviewsCount: "{n} Bewertungen.",
    reviewN: "Bewertung {n}.",
    customerReviews: "Kundenbewertungen.",
    originalReview: "Originalbewertung:",
    submitted: "Danke. Deine Bewertung wurde gesendet und wartet auf Freigabe.",
    reviewCode: "Dein Bewertungscode ist {code}.",
    reviewSays: "Deine Bewertung lautet: {body}. Bewertung: {n} Sterne.",
    address: "Adresse", food: "Speisen", drinks: "Getränke", desserts: "Desserts", hours: "Öffnungszeiten", accessibility: "Barrierefreiheit",
    navStart: "Wegbeschreibung {mode} zu {dest} startet. Google Maps öffnet sich in 8 Sekunden. Drücke Abbrechen oder nutze die Sprachbefehl-Taste zum Ändern.",
    navCancelled: "Navigation abgebrochen. Sage zu Fuß oder mit dem Auto, um neu zu wählen.",
    navAsk: "{name} befindet sich in {addr}. Möchtest du zu Fuß oder mit dem Auto? Drücke die Sprachbefehl-Taste und sage zu Fuß oder Auto.",
    navChoose: "{name} befindet sich in {addr}. Wähle Fußweg oder Autoroute. Google Maps öffnet sich mit Schritt-für-Schritt-Anweisungen.",
    navNotUnderstood: "Entschuldigung, das habe ich nicht verstanden. Sage zu Fuß, Auto oder abbrechen.",
    walking: "zu Fuß", driving: "mit dem Auto",
    timeWarning: "Noch etwa 30 Sekunden in diesem Gespräch.",
    speakToSearch: "Sprechen zum Suchen", stopAndSearch: "Stoppen und suchen", understanding: "Wird verstanden…",
    chooseLanguage: "Wähle deine Sprache", language: "Sprache",
    replayWelcome: "Begrüßung wiederholen", skipWelcome: "Begrüßung überspringen", repeatInstructions: "Anleitung wiederholen", voiceWelcome: "Sprachbegrüßung", on: "Ein", off: "Aus",
    pauseReading: "Vorlesen pausieren", resumeReading: "Vorlesen fortsetzen", stopReading: "Vorlesen stoppen",
    listen: "Anhören", listenAll: "Alles anhören", listenReviews: "Alle Bewertungen anhören",
    getDirections: "ROUTE ANZEIGEN", recordReview: "Sprachbewertung aufnehmen", stopRecording: "Aufnahme stoppen",
  },
  es: {
    imListening: "Escuchando.", searchingNow: "De acuerdo, estoy buscando.", searchingFor: "Buscando {q}.", tryRelated: "Puede probar {q} en su lugar: hay {n}. Pulse el micrófono y pregunte.", foundBusiness: "He encontrado {name}, {cuisine}, en {address}.", openCard: "Su ficha se muestra abajo. Ábrala para ver todos los detalles.", voiceMatch: "Resultado de la búsqueda por voz",
    slogan: "Descubre el mundo a través del sonido",
    welcome: "¡Bienvenido a EYVOYA! Descubre el mundo a través del sonido. Estamos aquí para ayudarte a explorar restaurantes y descubrir nuevos lugares. ¿Cómo podemos ayudarte hoy?",
    instructions: "Para buscar, pulsa el gran botón redondo del micrófono, di lo que buscas y vuelve a pulsarlo. Los resultados se leerán en voz alta. También puedes escribir tu búsqueda. Para cambiar de idioma, di por ejemplo: habla inglés. Para una conversación opcional con IA, que usa créditos, pulsa Iniciar conversación más abajo.",
    switched: "De acuerdo, ahora hablaré en español.",
    starting: "Iniciando búsqueda por voz…",
    listening: "Te escucho. Di lo que te gustaría comer y vuelve a pulsar el botón.",
    searching: "Grabación detenida. Buscando…",
    youSaid: "Dijiste: {text}",
    foundOne: "Encontré 1 restaurante.",
    foundN: "Encontré {n} restaurantes.",
    noResults: "Lo siento, no encontré restaurantes para {q}. Prueba otra cocina u otro nombre.",
    openToHear: "Abre un restaurante para escuchar sus reseñas.",
    kmAway: "a {km} kilómetros",
    rated: "Valorado con {avg} de 5 según {n} reseñas",
    noReviews: "Aún no hay reseñas",
    whichRestaurant: "¿A qué restaurante quieres ir? Por ejemplo: {names}.",
    gaveStars: "{name} dio {n} de 5 estrellas y dijo:",
    reviewsCount: "{n} reseñas.",
    reviewN: "Reseña {n}.",
    customerReviews: "Reseñas de clientes.",
    originalReview: "Reseña original:",
    submitted: "Gracias. Tu reseña se ha enviado y está pendiente de aprobación.",
    reviewCode: "Tu código de reseña es {code}.",
    reviewSays: "Tu reseña dice: {body}. Valoración: {n} estrellas.",
    address: "Dirección", food: "Comida", drinks: "Bebidas", desserts: "Postres", hours: "Horario", accessibility: "Accesibilidad",
    navStart: "Iniciando indicaciones {mode} hacia {dest}. Google Maps se abrirá en 8 segundos. Pulsa Cancelar o usa el botón de comando de voz para cambiar.",
    navCancelled: "Navegación cancelada. Di a pie o en coche para elegir de nuevo.",
    navAsk: "{name} está en {addr}. ¿Quieres indicaciones a pie o en coche? Pulsa el botón de comando de voz y di a pie o en coche.",
    navChoose: "{name} está en {addr}. Elige indicaciones a pie o en coche. Google Maps se abrirá con guía paso a paso.",
    navNotUnderstood: "Lo siento, no entendí. Di a pie, en coche o cancelar.",
    walking: "a pie", driving: "en coche",
    timeWarning: "Quedan unos 30 segundos en esta conversación.",
    speakToSearch: "Habla para buscar", stopAndSearch: "Detener y buscar", understanding: "Entendiendo…",
    chooseLanguage: "Elige tu idioma", language: "Idioma",
    replayWelcome: "Repetir bienvenida", skipWelcome: "Saltar bienvenida", repeatInstructions: "Repetir instrucciones", voiceWelcome: "Bienvenida por voz", on: "Activada", off: "Desactivada",
    pauseReading: "Pausar lectura", resumeReading: "Reanudar lectura", stopReading: "Detener lectura",
    listen: "Escuchar", listenAll: "Escuchar todo", listenReviews: "Escuchar todas las reseñas",
    getDirections: "CÓMO LLEGAR", recordReview: "Graba tu reseña de voz", stopRecording: "Detener grabación",
  },
  it: {
    imListening: "In ascolto.", searchingNow: "Va bene, sto cercando.", searchingFor: "Sto cercando {q}.", tryRelated: "Può provare {q}: ce ne sono {n}. Prema il microfono e chieda.", foundBusiness: "Ho trovato {name}, {cuisine}, in {address}.", openCard: "La sua scheda è mostrata qui sotto. La apra per tutti i dettagli.", voiceMatch: "Risultato della ricerca vocale",
    slogan: "Scopri il mondo attraverso il suono",
    welcome: "Benvenuto in EYVOYA! Scopri il mondo attraverso il suono. Siamo qui per aiutarti a esplorare ristoranti e scoprire nuovi posti. Come possiamo aiutarti oggi?",
    instructions: "Per cercare, premi il grande pulsante rotondo del microfono, di' cosa cerchi e premilo di nuovo. I risultati verranno letti ad alta voce. Puoi anche scrivere la ricerca. Per cambiare lingua, di' per esempio: parla inglese. Per una conversazione IA facoltativa, che usa crediti, premi Avvia conversazione più in basso.",
    switched: "Va bene, ora parlo in italiano.",
    starting: "Avvio della ricerca vocale…",
    listening: "Ti ascolto. Di' cosa vorresti mangiare, poi premi di nuovo il pulsante.",
    searching: "Registrazione fermata. Ricerca in corso…",
    youSaid: "Hai detto: {text}",
    foundOne: "Ho trovato 1 ristorante.",
    foundN: "Ho trovato {n} ristoranti.",
    noResults: "Mi dispiace, non ho trovato ristoranti per {q}. Prova un'altra cucina o un altro nome.",
    openToHear: "Apri un ristorante per ascoltare le recensioni.",
    kmAway: "a {km} chilometri",
    rated: "Valutato {avg} su 5 in base a {n} recensioni",
    noReviews: "Ancora nessuna recensione",
    whichRestaurant: "Per quale ristorante vuoi le indicazioni? Per esempio: {names}.",
    gaveStars: "{name} ha dato {n} stelle su 5 e ha detto:",
    reviewsCount: "{n} recensioni.",
    reviewN: "Recensione {n}.",
    customerReviews: "Recensioni dei clienti.",
    originalReview: "Recensione originale:",
    submitted: "Grazie. La tua recensione è stata inviata ed è in attesa di approvazione.",
    reviewCode: "Il tuo codice recensione è {code}.",
    reviewSays: "La tua recensione dice: {body}. Valutazione: {n} stelle.",
    address: "Indirizzo", food: "Cibo", drinks: "Bevande", desserts: "Dolci", hours: "Orari di apertura", accessibility: "Accessibilità",
    navStart: "Avvio indicazioni {mode} verso {dest}. Google Maps si aprirà tra 8 secondi. Premi Annulla, o usa il pulsante dei comandi vocali per cambiare.",
    navCancelled: "Navigazione annullata. Di' a piedi o in auto per scegliere di nuovo.",
    navAsk: "{name} si trova in {addr}. Vuoi indicazioni a piedi o in auto? Premi il pulsante dei comandi vocali e di' a piedi o in auto.",
    navChoose: "{name} si trova in {addr}. Scegli indicazioni a piedi o in auto. Google Maps si aprirà con la guida passo passo.",
    navNotUnderstood: "Scusa, non ho capito. Di' a piedi, in auto o annulla.",
    walking: "a piedi", driving: "in auto",
    timeWarning: "Restano circa 30 secondi in questa conversazione.",
    speakToSearch: "Parla per cercare", stopAndSearch: "Ferma e cerca", understanding: "Sto capendo…",
    chooseLanguage: "Scegli la tua lingua", language: "Lingua",
    replayWelcome: "Riascolta il benvenuto", skipWelcome: "Salta il benvenuto", repeatInstructions: "Ripeti le istruzioni", voiceWelcome: "Benvenuto vocale", on: "Attivo", off: "Disattivo",
    pauseReading: "Metti in pausa", resumeReading: "Riprendi lettura", stopReading: "Ferma lettura",
    listen: "Ascolta", listenAll: "Ascolta tutto", listenReviews: "Ascolta tutte le recensioni",
    getDirections: "OTTIENI INDICAZIONI", recordReview: "Registra la tua recensione vocale", stopRecording: "Ferma registrazione",
  },
  zh: {
    imListening: "我在听。", searchingNow: "好的，正在搜索。", searchingFor: "正在搜索{q}。", tryRelated: "您可以改试{q}：那里有{n}家。请按麦克风提问。", foundBusiness: "我找到了{name}，{cuisine}，地址是{address}。", openCard: "它的卡片显示在下方。打开可查看全部详情。", voiceMatch: "语音搜索结果",
    slogan: "用声音发现世界",
    welcome: "欢迎使用 EYVOYA！用声音发现世界。我们在这里帮助您探索餐厅、发现新地方。今天我们能为您做些什么？",
    instructions: "要搜索，请按下大的圆形麦克风按钮，说出您要找的内容，然后再按一次。搜索结果会被朗读出来。您也可以输入搜索内容。要切换语言，可以说：说英语。如需使用会消耗点数的可选 AI 对话，请按下方的开始对话。",
    switched: "好的，我现在说中文。",
    starting: "正在开始语音搜索…",
    listening: "我在听。请说出您想吃什么，然后再按一次按钮。",
    searching: "录音已停止。正在搜索…",
    youSaid: "您说：{text}",
    foundOne: "我找到了 1 家餐厅。",
    foundN: "我找到了 {n} 家餐厅。",
    noResults: "抱歉，没有找到与 {q} 相关的餐厅。请尝试其他菜系或名称。",
    openToHear: "打开一家餐厅即可收听评价。",
    kmAway: "距离 {km} 公里",
    rated: "根据 {n} 条评价，评分 {avg} 分（满分 5 分）",
    noReviews: "暂无评价",
    whichRestaurant: "您想去哪家餐厅？例如：{names}。",
    gaveStars: "{name} 给了 {n} 星（满分 5 星），并说：",
    reviewsCount: "{n} 条评价。",
    reviewN: "第 {n} 条评价。",
    customerReviews: "顾客评价。",
    originalReview: "原文评价：",
    submitted: "谢谢。您的评价已提交，正在等待审核。",
    reviewCode: "您的评价编号是 {code}。",
    reviewSays: "您的评价内容：{body}。评分：{n} 星。",
    address: "地址", food: "食物", drinks: "饮品", desserts: "甜点", hours: "营业时间", accessibility: "无障碍设施",
    navStart: "开始前往 {dest} 的{mode}导航。Google 地图将在 8 秒后打开。按取消，或使用语音命令按钮进行更改。",
    navCancelled: "导航已取消。请说步行或开车重新选择。",
    navAsk: "{name} 位于 {addr}。您需要步行还是驾车路线？请按语音命令按钮并说步行或开车。",
    navChoose: "{name} 位于 {addr}。请选择步行路线或驾车路线。Google 地图将打开并提供逐步导航。",
    navNotUnderstood: "抱歉，我没有听懂。请说步行、开车或取消。",
    walking: "步行", driving: "驾车",
    timeWarning: "本次对话还剩大约 30 秒。",
    speakToSearch: "说话搜索", stopAndSearch: "停止并搜索", understanding: "正在理解…",
    chooseLanguage: "选择您的语言", language: "语言",
    replayWelcome: "重播欢迎语", skipWelcome: "跳过欢迎语", repeatInstructions: "重复说明", voiceWelcome: "语音欢迎", on: "开", off: "关",
    pauseReading: "暂停朗读", resumeReading: "继续朗读", stopReading: "停止朗读",
    listen: "收听", listenAll: "收听全部", listenReviews: "收听所有评价",
    getDirections: "获取路线", recordReview: "录制语音评价", stopRecording: "停止录音",
  },
  hi: {
    imListening: "मैं सुन रहा हूँ।", searchingNow: "ठीक है, मैं खोज रहा हूँ।", searchingFor: "{q} खोजा जा रहा है।", tryRelated: "आप इसके बजाय {q} आज़मा सकते हैं: वहाँ {n} हैं। माइक्रोफ़ोन दबाकर पूछें।", foundBusiness: "मुझे {name} मिला, {cuisine}, पता: {address}।", openCard: "इसका कार्ड नीचे दिखाया गया है। पूरी जानकारी के लिए इसे खोलें।", voiceMatch: "आवाज़ से खोज का परिणाम",
    slogan: "आवाज़ के ज़रिए दुनिया को जानें",
    welcome: "EYVOYA में आपका स्वागत है! आवाज़ के ज़रिए दुनिया को जानें। हम रेस्टोरेंट खोजने और नई जगहें जानने में आपकी मदद के लिए यहाँ हैं। आज हम आपकी कैसे मदद कर सकते हैं?",
    instructions: "खोजने के लिए बड़ा गोल माइक्रोफ़ोन बटन दबाएँ, बताएँ कि आप क्या ढूँढ रहे हैं, फिर बटन दोबारा दबाएँ। परिणाम पढ़कर सुनाए जाएँगे। आप टाइप करके भी खोज सकते हैं। भाषा बदलने के लिए कहें, उदाहरण के लिए: अंग्रेज़ी में बोलो। क्रेडिट इस्तेमाल करने वाली वैकल्पिक AI बातचीत के लिए नीचे बातचीत शुरू करें दबाएँ।",
    switched: "ठीक है, अब मैं हिन्दी में बोलूँगा।",
    starting: "आवाज़ से खोज शुरू हो रही है…",
    listening: "मैं सुन रहा हूँ। बताइए आप क्या खाना चाहते हैं, फिर बटन दोबारा दबाइए।",
    searching: "रिकॉर्डिंग रुक गई। खोज रहे हैं…",
    youSaid: "आपने कहा: {text}",
    foundOne: "मुझे 1 रेस्टोरेंट मिला।",
    foundN: "मुझे {n} रेस्टोरेंट मिले।",
    noResults: "माफ़ कीजिए, {q} के लिए कोई रेस्टोरेंट नहीं मिला। कोई दूसरा व्यंजन या नाम आज़माएँ।",
    openToHear: "समीक्षाएँ सुनने के लिए कोई रेस्टोरेंट खोलें।",
    kmAway: "{km} किलोमीटर दूर",
    rated: "{n} समीक्षाओं के आधार पर 5 में से {avg} रेटिंग",
    noReviews: "अभी कोई समीक्षा नहीं",
    whichRestaurant: "आप किस रेस्टोरेंट का रास्ता चाहते हैं? उदाहरण के लिए: {names}।",
    gaveStars: "{name} ने 5 में से {n} स्टार दिए और कहा:",
    reviewsCount: "{n} समीक्षाएँ।",
    reviewN: "समीक्षा {n}।",
    customerReviews: "ग्राहकों की समीक्षाएँ।",
    originalReview: "मूल समीक्षा:",
    submitted: "धन्यवाद। आपकी समीक्षा भेज दी गई है और स्वीकृति की प्रतीक्षा में है।",
    reviewCode: "आपकी समीक्षा का कोड {code} है।",
    reviewSays: "आपकी समीक्षा: {body}। रेटिंग: {n} स्टार।",
    address: "पता", food: "खाना", drinks: "पेय", desserts: "मिठाइयाँ", hours: "खुलने का समय", accessibility: "सुलभता",
    navStart: "{dest} के लिए {mode} रास्ता शुरू हो रहा है। Google Maps 8 सेकंड में खुलेगा। रद्द करें दबाएँ, या बदलने के लिए वॉइस कमांड बटन का उपयोग करें।",
    navCancelled: "नेविगेशन रद्द हुआ। दोबारा चुनने के लिए पैदल या गाड़ी से कहें।",
    navAsk: "{name} का पता {addr} है। आप पैदल रास्ता चाहते हैं या गाड़ी का? वॉइस कमांड बटन दबाएँ और पैदल या गाड़ी कहें।",
    navChoose: "{name} का पता {addr} है। पैदल या गाड़ी का रास्ता चुनें। Google Maps कदम-दर-कदम मार्गदर्शन के साथ खुलेगा।",
    navNotUnderstood: "माफ़ कीजिए, मैं समझ नहीं पाया। कृपया पैदल, गाड़ी या रद्द कहें।",
    walking: "पैदल", driving: "गाड़ी से",
    timeWarning: "इस बातचीत में लगभग 30 सेकंड बचे हैं।",
    speakToSearch: "बोलकर खोजें", stopAndSearch: "रोकें और खोजें", understanding: "समझ रहे हैं…",
    chooseLanguage: "अपनी भाषा चुनें", language: "भाषा",
    replayWelcome: "स्वागत फिर सुनें", skipWelcome: "स्वागत छोड़ें", repeatInstructions: "निर्देश दोहराएँ", voiceWelcome: "आवाज़ में स्वागत", on: "चालू", off: "बंद",
    pauseReading: "पढ़ना रोकें", resumeReading: "पढ़ना जारी रखें", stopReading: "पढ़ना बंद करें",
    listen: "सुनें", listenAll: "सब कुछ सुनें", listenReviews: "सभी समीक्षाएँ सुनें",
    getDirections: "रास्ता पाएँ", recordReview: "अपनी आवाज़ में समीक्षा रिकॉर्ड करें", stopRecording: "रिकॉर्डिंग रोकें",
  },
  el: {
    imListening: "Ακούω.", searchingNow: "Εντάξει, ψάχνω.", searchingFor: "Αναζήτηση για {q}.", tryRelated: "Μπορείτε να δοκιμάσετε {q}: υπάρχουν {n} εκεί. Πατήστε το μικρόφωνο και ρωτήστε.", foundBusiness: "Βρήκα το {name}, {cuisine}, στη διεύθυνση {address}.", openCard: "Η κάρτα του εμφανίζεται παρακάτω. Ανοίξτε την για όλες τις λεπτομέρειες.", voiceMatch: "Αποτέλεσμα φωνητικής αναζήτησης",
    slogan: "Ανακαλύψτε τον κόσμο μέσα από τον ήχο",
    welcome: "Καλώς ήρθατε στο EYVOYA! Ανακαλύψτε τον κόσμο μέσα από τον ήχο. Είμαστε εδώ για να σας βοηθήσουμε να εξερευνήσετε εστιατόρια και να ανακαλύψετε νέα μέρη. Πώς μπορούμε να σας βοηθήσουμε σήμερα;",
    instructions: "Για αναζήτηση, πατήστε το μεγάλο στρογγυλό κουμπί μικροφώνου, πείτε τι ψάχνετε και πατήστε το ξανά. Τα αποτελέσματα θα διαβαστούν φωναχτά. Μπορείτε επίσης να πληκτρολογήσετε. Για αλλαγή γλώσσας, πείτε για παράδειγμα: μίλα αγγλικά. Για προαιρετική συνομιλία AI, που χρησιμοποιεί μονάδες, πατήστε Έναρξη συνομιλίας πιο κάτω.",
    switched: "Εντάξει, τώρα θα μιλάω ελληνικά.",
    starting: "Έναρξη φωνητικής αναζήτησης…",
    listening: "Σας ακούω. Πείτε τι θα θέλατε να φάτε και πατήστε ξανά το κουμπί.",
    searching: "Η εγγραφή σταμάτησε. Αναζήτηση…",
    youSaid: "Είπατε: {text}",
    foundOne: "Βρήκα 1 εστιατόριο.",
    foundN: "Βρήκα {n} εστιατόρια.",
    noResults: "Λυπάμαι, δεν βρήκα εστιατόρια για {q}. Δοκιμάστε άλλη κουζίνα ή όνομα.",
    openToHear: "Ανοίξτε ένα εστιατόριο για να ακούσετε τις κριτικές.",
    kmAway: "{km} χιλιόμετρα μακριά",
    rated: "Βαθμολογία {avg} στα 5 από {n} κριτικές",
    noReviews: "Δεν υπάρχουν ακόμη κριτικές",
    whichRestaurant: "Για ποιο εστιατόριο θέλετε οδηγίες; Για παράδειγμα: {names}.",
    gaveStars: "Ο/Η {name} έδωσε {n} στα 5 αστέρια και είπε:",
    reviewsCount: "{n} κριτικές.",
    reviewN: "Κριτική {n}.",
    customerReviews: "Κριτικές πελατών.",
    originalReview: "Αρχική κριτική:",
    submitted: "Ευχαριστούμε. Η κριτική σας υποβλήθηκε και αναμένει έγκριση.",
    reviewCode: "Ο κωδικός της κριτικής σας είναι {code}.",
    reviewSays: "Η κριτική σας λέει: {body}. Βαθμολογία: {n} αστέρια.",
    address: "Διεύθυνση", food: "Φαγητό", drinks: "Ποτά", desserts: "Επιδόρπια", hours: "Ώρες λειτουργίας", accessibility: "Προσβασιμότητα",
    navStart: "Έναρξη οδηγιών {mode} προς {dest}. Οι Χάρτες Google ανοίγουν σε 8 δευτερόλεπτα. Πατήστε Ακύρωση ή χρησιμοποιήστε το κουμπί φωνητικών εντολών για αλλαγή.",
    navCancelled: "Η πλοήγηση ακυρώθηκε. Πείτε με τα πόδια ή με αυτοκίνητο για να επιλέξετε ξανά.",
    navAsk: "Το {name} βρίσκεται στη διεύθυνση {addr}. Θέλετε οδηγίες με τα πόδια ή με αυτοκίνητο; Πατήστε το κουμπί φωνητικών εντολών και πείτε με τα πόδια ή αυτοκίνητο.",
    navChoose: "Το {name} βρίσκεται στη διεύθυνση {addr}. Επιλέξτε οδηγίες με τα πόδια ή με αυτοκίνητο. Οι Χάρτες Google θα ανοίξουν με καθοδήγηση βήμα προς βήμα.",
    navNotUnderstood: "Συγγνώμη, δεν κατάλαβα. Πείτε με τα πόδια, αυτοκίνητο ή ακύρωση.",
    walking: "με τα πόδια", driving: "με αυτοκίνητο",
    timeWarning: "Απομένουν περίπου 30 δευτερόλεπτα σε αυτή τη συνομιλία.",
    speakToSearch: "Μιλήστε για αναζήτηση", stopAndSearch: "Διακοπή και αναζήτηση", understanding: "Κατανόηση…",
    chooseLanguage: "Επιλέξτε γλώσσα", language: "Γλώσσα",
    replayWelcome: "Επανάληψη καλωσορίσματος", skipWelcome: "Παράλειψη καλωσορίσματος", repeatInstructions: "Επανάληψη οδηγιών", voiceWelcome: "Φωνητικό καλωσόρισμα", on: "Ενεργό", off: "Ανενεργό",
    pauseReading: "Παύση ανάγνωσης", resumeReading: "Συνέχεια ανάγνωσης", stopReading: "Διακοπή ανάγνωσης",
    listen: "Ακούστε", listenAll: "Ακούστε τα όλα", listenReviews: "Ακούστε όλες τις κριτικές",
    getDirections: "ΟΔΗΓΙΕΣ ΔΙΑΔΡΟΜΗΣ", recordReview: "Ηχογραφήστε την κριτική σας", stopRecording: "Διακοπή ηχογράφησης",
  },
};

// ---- store ----
export const LANG_KEY = "eyesway-language";
let current: Lang = "en";
let chosen = false;
let pickerOpen = false;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
const subscribe = (l: () => void) => (listeners.add(l), () => listeners.delete(l));

export const getLang = () => current;
export const langTag = (c: Lang = current) => langInfo(c).tag;
const isLang = (v: unknown): v is Lang => LANGS.some((l) => l.code === v);

/** Loads the saved language on the client. Call once from an effect. */
export function initLang() {
  const saved = localStorage.getItem(LANG_KEY);
  if (isLang(saved)) {
    current = saved;
    chosen = true;
  } else {
    const dev = navigator.language?.slice(0, 2);
    if (isLang(dev)) current = dev;
    pickerOpen = true;
  }
  emit();
}

export function setLang(c: Lang) {
  current = c;
  chosen = true;
  pickerOpen = false;
  try {
    localStorage.setItem(LANG_KEY, c);
  } catch {
    /* storage unavailable */
  }
  emit();
}
export const openLanguagePicker = () => ((pickerOpen = true), emit());
export const closeLanguagePicker = () => ((pickerOpen = false), emit());

export const useLang = () => useSyncExternalStore(subscribe, getLang, () => "en" as Lang);
export const useLangChosen = () => useSyncExternalStore(subscribe, () => chosen, () => false);
export const usePickerOpen = () => useSyncExternalStore(subscribe, () => pickerOpen, () => false);

/** Translates a key in the current language, falling back to English. */
export function t(key: Key, vars: Record<string, string | number> = {}, lang: Lang = current): string {
  const s = dict[lang][key] ?? en[key];
  return s.replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? ""));
}
/** Hook form so components re-render on language change. */
export function useT() {
  const lang = useLang();
  return (key: Key, vars?: Record<string, string | number>) => t(key, vars, lang);
}

// ---- voice language requests ----
const ALIASES: Record<Lang, string[]> = {
  en: ["english", "ingilizce", "anglais", "englisch", "inglés", "ingles", "inglese", "英语", "英文", "अंग्रेज़ी", "अंग्रेजी", "αγγλικά", "εγγλέζικα", "الإنجليزية", "الانجليزية", "انجليزي", "إنجليزي"],
  tr: ["turkish", "türkçe", "turkce", "turc", "türkisch", "turco", "土耳其语", "土耳其", "तुर्की", "τουρκικά", "التركية", "تركي"],
  ar: ["arabic", "arapça", "arapca", "arabe", "arabisch", "árabe", "arabo", "阿拉伯语", "अरबी", "αραβικά", "العربية", "عربي"],
  fr: ["french", "fransızca", "fransizca", "français", "francais", "französisch", "francés", "frances", "francese", "法语", "फ़्रेंच", "फ्रेंच", "γαλλικά", "الفرنسية", "فرنسي"],
  de: ["german", "almanca", "allemand", "deutsch", "alemán", "aleman", "tedesco", "德语", "जर्मन", "γερμανικά", "الألمانية", "ألماني"],
  es: ["spanish", "ispanyolca", "espagnol", "spanisch", "español", "espanol", "spagnolo", "西班牙语", "स्पेनिश", "स्पैनिश", "ισπανικά", "الإسبانية", "إسباني"],
  it: ["italian", "italyanca", "italien", "italienisch", "italiano", "意大利语", "इतालवी", "ιταλικά", "الإيطالية", "إيطالي"],
  zh: ["chinese", "mandarin", "çince", "cince", "chinois", "chinesisch", "chino", "cinese", "中文", "汉语", "普通话", "चीनी", "κινέζικα", "الصينية", "صيني"],
  hi: ["hindi", "hintçe", "hintce", "हिन्दी", "हिंदी", "印地语", "χίντι", "الهندية"],
  el: ["greek", "yunanca", "grec", "griechisch", "griego", "greco", "希腊语", "यूनानी", "ग्रीक", "ελληνικά", "ελληνικα", "اليونانية"],
};
const SELF_NAMES: Record<Lang, string[]> = {
  en: ["english", "in english"], tr: ["türkçe", "turkce"], ar: ["العربية", "عربي", "بالعربية"], fr: ["français", "francais", "en français"],
  de: ["deutsch", "auf deutsch"], es: ["español", "espanol", "en español"], it: ["italiano", "in italiano"], zh: ["中文", "汉语", "普通话", "说中文"],
  hi: ["हिन्दी", "हिंदी", "हिंदी में"], el: ["ελληνικά", "ελληνικα", "στα ελληνικά"],
};
const SWITCH_WORDS = ["speak", "talk", "switch", "change", "language", "konuş", "konus", "dil", "geç", "parle", "parler", "langue", "sprich", "sprechen", "sprache", "habla", "hablar", "idioma", "cambia", "parla", "lingua", "passa", "说", "讲", "切换", "语言", "बोलो", "बोलिए", "भाषा", "μίλα", "μιλήστε", "γλώσσα", "تحدث", "تكلم", "لغة", "اللغة", "بالعربية"];
const FOOD_WORDS = ["restaurant", "restaurants", "food", "cafe", "café", "dinner", "lunch", "near", "restoran", "yemek", "lokanta", "essen", "comida", "cibo", "nourriture", "餐厅", "菜", "रेस्टोरेंट", "खाना", "εστιατόριο", "φαγητό", "مطعم", "طعام"];

const hasWord = (text: string, w: string) =>
  /^[\p{Script=Latin}\s'-]+$/u.test(w) || /^[\p{Script=Greek}\s]+$/u.test(w)
    ? new RegExp(`(^|[^\\p{L}])${w}([^\\p{L}]|$)`, "u").test(text)
    : text.includes(w);

/**
 * Detects a request to change language ("speak Turkish", "Türkçe konuş", "switch back to English").
 * The native language name on its own also counts; an English cuisine word alone ("Turkish") stays a search.
 */
export function detectLanguageRequest(input: string): Lang | null {
  const text = input.normalize("NFC").toLocaleLowerCase().replace(/\u0307/g, "").trim();
  if (!text) return null;
  if (FOOD_WORDS.some((w) => hasWord(text, w))) return null;
  const bare = text.replace(/[.!?。,，]/g, "").replace(/\s+(please|lütfen|s'il vous plaît|bitte|por favor|per favore|请)$/u, "").trim();
  // The language's own name alone counts ("Türkçe", "Français", "English").
  for (const [code, names] of Object.entries(SELF_NAMES) as [Lang, string[]][]) if (names.includes(bare)) return code;
  if (!SWITCH_WORDS.some((w) => hasWord(text, w))) return null;
  for (const l of LANGS) if (ALIASES[l.code].some((a) => hasWord(text, a))) return l.code;
  return null;
}

/** On the language screen any mention of a language counts ("Turkish", "speak Arabic", "Türkçe konuş"). */
export function detectLanguageChoice(input: string): Lang | null {
  const req = detectLanguageRequest(input);
  if (req) return req;
  const text = input.normalize("NFC").toLocaleLowerCase().replace(/\u0307/g, "").trim();
  for (const l of LANGS) if (ALIASES[l.code].some((a) => hasWord(text, a)) || text.includes(l.native.toLocaleLowerCase())) return l.code;
  return null;
}

/** Turns a spoken search in any supported language into English words the database search understands. */
export function localizeSearch(text: string, lang: Lang = current): string {
  return toEnglish(text, lang);
}
