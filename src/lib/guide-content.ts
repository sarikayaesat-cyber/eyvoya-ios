// Translated User Guide content. English is the master; every language keeps the same section structure.
import type { Lang } from "./i18n";

export type GuideBlock = { h: string; items: string[] } | { p: string };
export type GuideSection = { id: string; title: string; blocks: GuideBlock[] };
export type GuideUi = { title: string; intro: string; select: string; listen: string; play: string; pause: string; stop: string; home: string; current: string };
export type Guide = { ui: GuideUi; sections: GuideSection[] };

const IDS = ["about", "features", "how-to", "accessibility", "feedback", "vision"];
/** Compact builder: [title, blocks] per section, in fixed order. */
const build = (ui: GuideUi, s: [string, GuideBlock[]][]): Guide => ({ ui, sections: s.map(([title, blocks], i) => ({ id: IDS[i]!, title, blocks })) });

export const GUIDE_FLAGS: Record<Lang, string> = { en: "🇬🇧", tr: "🇹🇷", ar: "🇸🇦", fr: "🇫🇷", de: "🇩🇪", es: "🇪🇸", it: "🇮🇹", zh: "🇨🇳", hi: "🇮🇳", el: "🇬🇷" };

export const GUIDES: Record<Lang, Guide> = {
  en: build(
    { title: "App Features and User Guide", intro: "Everything EYVOYA can do, and how to use it. You can read this guide or listen to it.", select: "SELECT YOUR LANGUAGE", listen: "LISTEN", play: "PLAY", pause: "PAUSE", stop: "STOP", home: "Home", current: "Selected language" },
    [
      ["1. About EYVOYA", [
        { p: "EYVOYA is an accessible restaurant discovery platform designed especially for blind and visually impaired people." },
        { p: "Our mission is to make finding restaurants, exploring food options and reading customer reviews easier through voice-friendly features and a simple, accessible interface." },
        { p: "The application is designed for everyone, with a special focus on accessibility, independence and ease of use." },
      ]],
      ["2. Main Features", [
        { h: "Restaurant Discovery", items: ["Discover restaurants in Australia.", "Select Australia or choose a specific location, such as Perth.", "Explore available restaurants by location.", "Find restaurant information in one place."] },
        { h: "Food Categories", items: ["Explore different food categories.", "Find restaurants based on available food options.", "Use simple, easy-to-understand category buttons."] },
        { h: "Voice-Friendly Navigation", items: ["Use voice-based location selection where available.", "Navigate through the application using clearly labelled buttons.", "Listen to information instead of relying only on reading."] },
        { h: "Restaurant Information", items: ["View restaurant names and addresses.", "Check available contact information.", "Find opening hours where provided.", "Access restaurant directions."] },
        { h: "Directions and Phone Calls", items: ["Use the Walk option to find walking directions.", "Use the Drive option to find driving directions.", "Tap the Phone button to contact a restaurant."] },
        { h: "Customer Reviews and Ratings", items: ["Read customer reviews.", "Check restaurant star ratings.", "Listen to reviews using the Listen feature.", "Use the Listen to Everything option where available."] },
        { h: "Voice Reviews", items: ["Record a review and share your spoken experience.", "Restaurant owners can submit their restaurant details for approval before appearing in the application."] },
      ]],
      ["3. How to Use EYVOYA", [
        { h: "Step by step", items: ["Open the EYVOYA test link on your mobile phone.", "Select Australia or your preferred location.", "Choose a restaurant or explore the available food categories.", "Open a restaurant to view its information.", "Listen to available reviews.", "Check the restaurant's rating.", "Use Walk or Drive for directions.", "Tap Phone if you want to contact the restaurant.", "Try the voice review feature if available."] },
      ]],
      ["4. Accessibility Comes First", [
        { h: "EYVOYA aims to provide", items: ["A simple and accessible interface.", "Clear and easy-to-use buttons.", "Voice-friendly navigation.", "Audio access to customer reviews.", "A more independent restaurant discovery experience for visually impaired users."] },
        { p: "Accessibility features include clear, easy buttons, voice-friendly navigation and audio access to customer reviews." },
      ]],
      ["5. We Need Your Feedback!", [
        { p: "We are currently testing EYVOYA before its official launch. Please try the application and let us know:" },
        { h: "Tell us", items: ["Is the application easy to use?", "Are the buttons working correctly?", "Is the location selection working properly?", "Can you find restaurants easily?", "Are the voice features working correctly?", "Is the application comfortable to use on Android?", "What improvements would you recommend?"] },
        { p: "Your feedback will help us improve EYVOYA before the official release." },
      ]],
      ["6. Our Vision", [
        { p: "We believe everyone should have the freedom to discover restaurants and enjoy dining experiences independently." },
        { p: "EYVOYA is being developed to make restaurant discovery more accessible, inclusive and convenient for everyone." },
        { p: "EYVOYA – Discover Restaurants. Listen. Explore. Enjoy." },
      ]],
    ],
  ),
  tr: build(
    { title: "Uygulama Özellikleri ve Kullanım Kılavuzu", intro: "EYVOYA'nın yapabildiği her şey ve nasıl kullanılacağı. Bu kılavuzu okuyabilir veya dinleyebilirsiniz.", select: "DİLİNİZİ SEÇİN", listen: "DİNLE", play: "OYNAT", pause: "DURAKLAT", stop: "DURDUR", home: "Ana Sayfa", current: "Seçili dil" },
    [
      ["1. EYVOYA Hakkında", [
        { p: "EYVOYA, özellikle görme engelli ve az gören kişiler için tasarlanmış erişilebilir bir restoran keşif platformudur." },
        { p: "Misyonumuz; sesle kullanıma uygun özellikler ve sade, erişilebilir bir arayüz sayesinde restoran bulmayı, yemek seçeneklerini keşfetmeyi ve müşteri yorumlarını okumayı kolaylaştırmaktır." },
        { p: "Uygulama, erişilebilirlik, bağımsızlık ve kullanım kolaylığına özel önem verilerek herkes için tasarlanmıştır." },
      ]],
      ["2. Temel Özellikler", [
        { h: "Restoran Keşfi", items: ["Avustralya'daki restoranları keşfedin.", "Avustralya'yı veya Perth gibi belirli bir konumu seçin.", "Mevcut restoranları konuma göre inceleyin.", "Restoran bilgilerini tek bir yerde bulun."] },
        { h: "Yemek Kategorileri", items: ["Farklı yemek kategorilerini keşfedin.", "Mevcut yemek seçeneklerine göre restoran bulun.", "Basit ve anlaşılır kategori düğmelerini kullanın."] },
        { h: "Sesle Kolay Gezinme", items: ["Mümkün olduğunda sesle konum seçimini kullanın.", "Açıkça etiketlenmiş düğmelerle uygulamada gezinin.", "Yalnızca okumaya bağlı kalmadan bilgileri dinleyin."] },
        { h: "Restoran Bilgileri", items: ["Restoran adlarını ve adreslerini görün.", "Mevcut iletişim bilgilerini kontrol edin.", "Belirtilmişse çalışma saatlerini öğrenin.", "Restorana yol tarifi alın."] },
        { h: "Yol Tarifi ve Telefon Araması", items: ["Yürüyüş tarifi için Yürü seçeneğini kullanın.", "Araç tarifi için Sür seçeneğini kullanın.", "Restoranla iletişim kurmak için Telefon düğmesine dokunun."] },
        { h: "Müşteri Yorumları ve Puanlar", items: ["Müşteri yorumlarını okuyun.", "Restoranların yıldız puanlarını kontrol edin.", "Dinle özelliğiyle yorumları dinleyin.", "Mümkün olduğunda Tümünü Dinle seçeneğini kullanın."] },
        { h: "Sesli Yorumlar", items: ["Bir yorum kaydedin ve deneyiminizi sesli olarak paylaşın.", "Restoran sahipleri, uygulamada görünmeden önce onaylanmak üzere restoran bilgilerini gönderebilir."] },
      ]],
      ["3. EYVOYA Nasıl Kullanılır", [
        { h: "Adım adım", items: ["EYVOYA test bağlantısını cep telefonunuzda açın.", "Avustralya'yı veya tercih ettiğiniz konumu seçin.", "Bir restoran seçin veya mevcut yemek kategorilerini keşfedin.", "Bilgilerini görmek için bir restoranı açın.", "Mevcut yorumları dinleyin.", "Restoranın puanını kontrol edin.", "Yol tarifi için Yürü veya Sür'ü kullanın.", "Restoranla iletişim kurmak isterseniz Telefon'a dokunun.", "Mümkünse sesli yorum özelliğini deneyin."] },
      ]],
      ["4. Önce Erişilebilirlik", [
        { h: "EYVOYA şunları sunmayı amaçlar", items: ["Sade ve erişilebilir bir arayüz.", "Açık ve kullanımı kolay düğmeler.", "Sesle kolay gezinme.", "Müşteri yorumlarına sesli erişim.", "Görme engelli kullanıcılar için daha bağımsız bir restoran keşif deneyimi."] },
        { p: "Erişilebilirlik özellikleri arasında açık ve kolay düğmeler, sesle kolay gezinme ve müşteri yorumlarına sesli erişim bulunur." },
      ]],
      ["5. Görüşlerinize İhtiyacımız Var!", [
        { p: "EYVOYA'i resmî lansmandan önce test ediyoruz. Lütfen uygulamayı deneyin ve bize bildirin:" },
        { h: "Bize söyleyin", items: ["Uygulamayı kullanmak kolay mı?", "Düğmeler doğru çalışıyor mu?", "Konum seçimi düzgün çalışıyor mu?", "Restoranları kolayca bulabiliyor musunuz?", "Sesli özellikler doğru çalışıyor mu?", "Uygulamayı Android'de kullanmak rahat mı?", "Hangi iyileştirmeleri önerirsiniz?"] },
        { p: "Görüşleriniz, resmî sürümden önce EYVOYA'i geliştirmemize yardımcı olacak." },
      ]],
      ["6. Vizyonumuz", [
        { p: "Herkesin restoranları keşfetme ve yemek deneyimlerinin bağımsız olarak tadını çıkarma özgürlüğüne sahip olması gerektiğine inanıyoruz." },
        { p: "EYVOYA, restoran keşfini herkes için daha erişilebilir, kapsayıcı ve kolay hâle getirmek amacıyla geliştirilmektedir." },
        { p: "EYVOYA – Restoranları Keşfedin. Dinleyin. Keşfedin. Keyfini Çıkarın." },
      ]],
    ],
  ),
  ar: build(
    { title: "ميزات التطبيق ودليل المستخدم", intro: "كل ما يمكن أن يفعله EYVOYA وكيفية استخدامه. يمكنك قراءة هذا الدليل أو الاستماع إليه.", select: "اختر لغتك", listen: "استمع", play: "تشغيل", pause: "إيقاف مؤقت", stop: "إيقاف", home: "الرئيسية", current: "اللغة المختارة" },
    [
      ["1. نبذة عن EYVOYA", [
        { p: "EYVOYA منصة سهلة الوصول لاكتشاف المطاعم، صُممت خصيصًا للأشخاص المكفوفين وضعاف البصر." },
        { p: "مهمتنا هي تسهيل العثور على المطاعم واستكشاف خيارات الطعام وقراءة آراء العملاء من خلال ميزات صوتية وواجهة بسيطة وسهلة الوصول." },
        { p: "صُمم التطبيق للجميع، مع تركيز خاص على إمكانية الوصول والاستقلالية وسهولة الاستخدام." },
      ]],
      ["2. الميزات الرئيسية", [
        { h: "اكتشاف المطاعم", items: ["اكتشف المطاعم في أستراليا.", "اختر أستراليا أو موقعًا محددًا مثل بيرث.", "استكشف المطاعم المتاحة حسب الموقع.", "اعثر على معلومات المطعم في مكان واحد."] },
        { h: "فئات الطعام", items: ["استكشف فئات الطعام المختلفة.", "اعثر على المطاعم حسب خيارات الطعام المتاحة.", "استخدم أزرار فئات بسيطة وسهلة الفهم."] },
        { h: "تنقل سهل بالصوت", items: ["استخدم اختيار الموقع بالصوت حيثما توفر.", "تنقل في التطبيق باستخدام أزرار ذات تسميات واضحة.", "استمع إلى المعلومات بدلًا من الاعتماد على القراءة فقط."] },
        { h: "معلومات المطعم", items: ["اطّلع على أسماء المطاعم وعناوينها.", "تحقق من معلومات الاتصال المتاحة.", "اعرف ساعات العمل إن وُجدت.", "احصل على الاتجاهات إلى المطعم."] },
        { h: "الاتجاهات والمكالمات الهاتفية", items: ["استخدم خيار المشي للحصول على اتجاهات السير على الأقدام.", "استخدم خيار القيادة للحصول على اتجاهات القيادة.", "اضغط على زر الهاتف للاتصال بالمطعم."] },
        { h: "آراء العملاء والتقييمات", items: ["اقرأ آراء العملاء.", "تحقق من تقييمات المطاعم بالنجوم.", "استمع إلى الآراء باستخدام ميزة الاستماع.", "استخدم خيار الاستماع إلى كل شيء حيثما توفر."] },
        { h: "المراجعات الصوتية", items: ["سجّل مراجعة وشارك تجربتك صوتيًا.", "يمكن لأصحاب المطاعم إرسال بيانات مطاعمهم للموافقة عليها قبل ظهورها في التطبيق."] },
      ]],
      ["3. كيفية استخدام EYVOYA", [
        { h: "خطوة بخطوة", items: ["افتح رابط تجربة EYVOYA على هاتفك المحمول.", "اختر أستراليا أو موقعك المفضل.", "اختر مطعمًا أو استكشف فئات الطعام المتاحة.", "افتح مطعمًا لعرض معلوماته.", "استمع إلى الآراء المتاحة.", "تحقق من تقييم المطعم.", "استخدم المشي أو القيادة للحصول على الاتجاهات.", "اضغط على الهاتف إذا أردت الاتصال بالمطعم.", "جرّب ميزة المراجعة الصوتية إن كانت متاحة."] },
      ]],
      ["4. إمكانية الوصول أولًا", [
        { h: "يهدف EYVOYA إلى توفير", items: ["واجهة بسيطة وسهلة الوصول.", "أزرار واضحة وسهلة الاستخدام.", "تنقل سهل بالصوت.", "وصول صوتي إلى آراء العملاء.", "تجربة أكثر استقلالية لاكتشاف المطاعم للمستخدمين ضعاف البصر."] },
        { p: "تشمل ميزات إمكانية الوصول أزرارًا واضحة وسهلة، وتنقلًا سهلًا بالصوت، ووصولًا صوتيًا إلى آراء العملاء." },
      ]],
      ["5. نحتاج إلى ملاحظاتك!", [
        { p: "نحن نختبر EYVOYA حاليًا قبل إطلاقه الرسمي. يُرجى تجربة التطبيق وإخبارنا:" },
        { h: "أخبرنا", items: ["هل التطبيق سهل الاستخدام؟", "هل تعمل الأزرار بشكل صحيح؟", "هل يعمل اختيار الموقع بشكل سليم؟", "هل يمكنك العثور على المطاعم بسهولة؟", "هل تعمل الميزات الصوتية بشكل صحيح؟", "هل استخدام التطبيق مريح على أندرويد؟", "ما التحسينات التي تقترحها؟"] },
        { p: "ستساعدنا ملاحظاتك على تحسين EYVOYA قبل الإصدار الرسمي." },
      ]],
      ["6. رؤيتنا", [
        { p: "نؤمن بأن لكل شخص الحق في اكتشاف المطاعم والاستمتاع بتجارب تناول الطعام باستقلالية." },
        { p: "يجري تطوير EYVOYA لجعل اكتشاف المطاعم أكثر سهولة وشمولًا وراحة للجميع." },
        { p: "EYVOYA – اكتشف المطاعم. استمع. استكشف. استمتع." },
      ]],
    ],
  ),
  fr: build(
    { title: "Fonctionnalités et guide d'utilisation", intro: "Tout ce que EYVOYA peut faire et comment l'utiliser. Vous pouvez lire ce guide ou l'écouter.", select: "CHOISISSEZ VOTRE LANGUE", listen: "ÉCOUTER", play: "LECTURE", pause: "PAUSE", stop: "ARRÊT", home: "Accueil", current: "Langue sélectionnée" },
    [
      ["1. À propos d'EYVOYA", [
        { p: "EYVOYA est une plateforme accessible de découverte de restaurants, conçue spécialement pour les personnes aveugles et malvoyantes." },
        { p: "Notre mission est de faciliter la recherche de restaurants, l'exploration des options culinaires et la lecture des avis clients grâce à des fonctions vocales et une interface simple et accessible." },
        { p: "L'application est conçue pour tous, avec une attention particulière à l'accessibilité, à l'autonomie et à la facilité d'utilisation." },
      ]],
      ["2. Fonctionnalités principales", [
        { h: "Découverte de restaurants", items: ["Découvrez des restaurants en Australie.", "Sélectionnez l'Australie ou un lieu précis, comme Perth.", "Explorez les restaurants disponibles par lieu.", "Trouvez les informations des restaurants en un seul endroit."] },
        { h: "Catégories de cuisine", items: ["Explorez différentes catégories de cuisine.", "Trouvez des restaurants selon les options disponibles.", "Utilisez des boutons de catégorie simples et faciles à comprendre."] },
        { h: "Navigation adaptée à la voix", items: ["Utilisez la sélection vocale du lieu lorsqu'elle est disponible.", "Naviguez dans l'application grâce à des boutons clairement libellés.", "Écoutez les informations au lieu de dépendre uniquement de la lecture."] },
        { h: "Informations sur les restaurants", items: ["Consultez les noms et adresses des restaurants.", "Vérifiez les coordonnées disponibles.", "Trouvez les horaires d'ouverture lorsqu'ils sont indiqués.", "Accédez à l'itinéraire vers le restaurant."] },
        { h: "Itinéraires et appels", items: ["Utilisez l'option À pied pour un itinéraire piéton.", "Utilisez l'option En voiture pour un itinéraire routier.", "Appuyez sur le bouton Téléphone pour contacter un restaurant."] },
        { h: "Avis et notes des clients", items: ["Lisez les avis des clients.", "Consultez les notes en étoiles des restaurants.", "Écoutez les avis avec la fonction Écouter.", "Utilisez l'option Tout écouter lorsqu'elle est disponible."] },
        { h: "Avis vocaux", items: ["Enregistrez un avis et partagez votre expérience à voix haute.", "Les restaurateurs peuvent soumettre les informations de leur restaurant pour approbation avant leur apparition dans l'application."] },
      ]],
      ["3. Comment utiliser EYVOYA", [
        { h: "Étape par étape", items: ["Ouvrez le lien de test EYVOYA sur votre téléphone.", "Sélectionnez l'Australie ou le lieu de votre choix.", "Choisissez un restaurant ou explorez les catégories de cuisine.", "Ouvrez un restaurant pour voir ses informations.", "Écoutez les avis disponibles.", "Consultez la note du restaurant.", "Utilisez À pied ou En voiture pour l'itinéraire.", "Appuyez sur Téléphone pour contacter le restaurant.", "Essayez la fonction d'avis vocal si elle est disponible."] },
      ]],
      ["4. L'accessibilité d'abord", [
        { h: "EYVOYA vise à offrir", items: ["Une interface simple et accessible.", "Des boutons clairs et faciles à utiliser.", "Une navigation adaptée à la voix.", "Un accès audio aux avis des clients.", "Une découverte de restaurants plus autonome pour les personnes malvoyantes."] },
        { p: "Les fonctions d'accessibilité comprennent des boutons clairs et simples, une navigation adaptée à la voix et un accès audio aux avis des clients." },
      ]],
      ["5. Votre avis nous intéresse !", [
        { p: "Nous testons actuellement EYVOYA avant son lancement officiel. Essayez l'application et dites-nous :" },
        { h: "Dites-nous", items: ["L'application est-elle facile à utiliser ?", "Les boutons fonctionnent-ils correctement ?", "La sélection du lieu fonctionne-t-elle bien ?", "Trouvez-vous facilement des restaurants ?", "Les fonctions vocales fonctionnent-elles correctement ?", "L'application est-elle confortable à utiliser sur Android ?", "Quelles améliorations recommanderiez-vous ?"] },
        { p: "Vos retours nous aideront à améliorer EYVOYA avant la version officielle." },
      ]],
      ["6. Notre vision", [
        { p: "Nous pensons que chacun doit être libre de découvrir des restaurants et de profiter des repas en toute autonomie." },
        { p: "EYVOYA est développé pour rendre la découverte de restaurants plus accessible, inclusive et pratique pour tous." },
        { p: "EYVOYA – Découvrez des restaurants. Écoutez. Explorez. Savourez." },
      ]],
    ],
  ),
  de: build(
    { title: "App-Funktionen und Benutzerhandbuch", intro: "Alles, was EYVOYA kann, und wie Sie es nutzen. Sie können dieses Handbuch lesen oder anhören.", select: "SPRACHE WÄHLEN", listen: "ANHÖREN", play: "ABSPIELEN", pause: "PAUSE", stop: "STOPP", home: "Startseite", current: "Ausgewählte Sprache" },
    [
      ["1. Über EYVOYA", [
        { p: "EYVOYA ist eine barrierefreie Plattform zur Restaurantsuche, die speziell für blinde und sehbehinderte Menschen entwickelt wurde." },
        { p: "Unser Ziel ist es, das Finden von Restaurants, das Entdecken von Speiseangeboten und das Lesen von Kundenbewertungen durch sprachfreundliche Funktionen und eine einfache, barrierefreie Oberfläche zu erleichtern." },
        { p: "Die Anwendung ist für alle gedacht, mit besonderem Augenmerk auf Barrierefreiheit, Selbstständigkeit und einfache Bedienung." },
      ]],
      ["2. Hauptfunktionen", [
        { h: "Restaurants entdecken", items: ["Entdecken Sie Restaurants in Australien.", "Wählen Sie Australien oder einen bestimmten Ort wie Perth.", "Erkunden Sie verfügbare Restaurants nach Ort.", "Finden Sie Restaurantinformationen an einem Ort."] },
        { h: "Speisekategorien", items: ["Erkunden Sie verschiedene Speisekategorien.", "Finden Sie Restaurants nach verfügbaren Speiseangeboten.", "Nutzen Sie einfache, leicht verständliche Kategorietasten."] },
        { h: "Sprachfreundliche Navigation", items: ["Nutzen Sie die Ortsauswahl per Sprache, wo verfügbar.", "Navigieren Sie mit klar beschrifteten Tasten durch die Anwendung.", "Hören Sie Informationen an, statt nur zu lesen."] },
        { h: "Restaurantinformationen", items: ["Sehen Sie Namen und Adressen von Restaurants.", "Prüfen Sie verfügbare Kontaktdaten.", "Finden Sie Öffnungszeiten, sofern angegeben.", "Rufen Sie die Wegbeschreibung zum Restaurant auf."] },
        { h: "Wegbeschreibung und Anrufe", items: ["Nutzen Sie die Option Zu Fuß für eine Fußwegbeschreibung.", "Nutzen Sie die Option Auto für eine Fahrtroute.", "Tippen Sie auf die Telefontaste, um ein Restaurant anzurufen."] },
        { h: "Kundenbewertungen und Sterne", items: ["Lesen Sie Kundenbewertungen.", "Prüfen Sie die Sternebewertungen der Restaurants.", "Hören Sie Bewertungen mit der Funktion Anhören.", "Nutzen Sie die Option Alles anhören, wo verfügbar."] },
        { h: "Sprachbewertungen", items: ["Nehmen Sie eine Bewertung auf und teilen Sie Ihre Erfahrung mündlich.", "Restaurantbesitzer können ihre Restaurantdaten zur Freigabe einreichen, bevor sie in der Anwendung erscheinen."] },
      ]],
      ["3. So nutzen Sie EYVOYA", [
        { h: "Schritt für Schritt", items: ["Öffnen Sie den EYVOYA-Testlink auf Ihrem Mobiltelefon.", "Wählen Sie Australien oder Ihren bevorzugten Ort.", "Wählen Sie ein Restaurant oder erkunden Sie die Speisekategorien.", "Öffnen Sie ein Restaurant, um seine Informationen zu sehen.", "Hören Sie verfügbare Bewertungen an.", "Prüfen Sie die Bewertung des Restaurants.", "Nutzen Sie Zu Fuß oder Auto für die Wegbeschreibung.", "Tippen Sie auf Telefon, wenn Sie das Restaurant kontaktieren möchten.", "Probieren Sie die Sprachbewertung aus, falls verfügbar."] },
      ]],
      ["4. Barrierefreiheit zuerst", [
        { h: "EYVOYA möchte bieten", items: ["Eine einfache und barrierefreie Oberfläche.", "Klare und leicht bedienbare Tasten.", "Sprachfreundliche Navigation.", "Hörbaren Zugang zu Kundenbewertungen.", "Eine selbstständigere Restaurantsuche für sehbehinderte Menschen."] },
        { p: "Zu den Barrierefreiheitsfunktionen gehören klare, einfache Tasten, sprachfreundliche Navigation und hörbarer Zugang zu Kundenbewertungen." },
      ]],
      ["5. Wir brauchen Ihr Feedback!", [
        { p: "Wir testen EYVOYA derzeit vor dem offiziellen Start. Bitte probieren Sie die Anwendung aus und sagen Sie uns:" },
        { h: "Sagen Sie uns", items: ["Ist die Anwendung einfach zu bedienen?", "Funktionieren die Tasten richtig?", "Funktioniert die Ortsauswahl richtig?", "Finden Sie Restaurants leicht?", "Funktionieren die Sprachfunktionen richtig?", "Ist die Anwendung auf Android angenehm zu bedienen?", "Welche Verbesserungen würden Sie empfehlen?"] },
        { p: "Ihr Feedback hilft uns, EYVOYA vor der offiziellen Veröffentlichung zu verbessern." },
      ]],
      ["6. Unsere Vision", [
        { p: "Wir glauben, dass jeder die Freiheit haben sollte, Restaurants zu entdecken und Essenserlebnisse selbstständig zu genießen." },
        { p: "EYVOYA wird entwickelt, um die Restaurantsuche für alle barrierefreier, inklusiver und bequemer zu machen." },
        { p: "EYVOYA – Restaurants entdecken. Zuhören. Erkunden. Genießen." },
      ]],
    ],
  ),
  es: build(
    { title: "Funciones de la aplicación y guía de uso", intro: "Todo lo que EYVOYA puede hacer y cómo usarlo. Puede leer esta guía o escucharla.", select: "SELECCIONE SU IDIOMA", listen: "ESCUCHAR", play: "REPRODUCIR", pause: "PAUSA", stop: "DETENER", home: "Inicio", current: "Idioma seleccionado" },
    [
      ["1. Acerca de EYVOYA", [
        { p: "EYVOYA es una plataforma accesible para descubrir restaurantes, diseñada especialmente para personas ciegas y con discapacidad visual." },
        { p: "Nuestra misión es facilitar la búsqueda de restaurantes, la exploración de opciones de comida y la lectura de opiniones de clientes mediante funciones de voz y una interfaz sencilla y accesible." },
        { p: "La aplicación está diseñada para todos, con especial atención a la accesibilidad, la independencia y la facilidad de uso." },
      ]],
      ["2. Funciones principales", [
        { h: "Descubrir restaurantes", items: ["Descubra restaurantes en Australia.", "Seleccione Australia o una ubicación concreta, como Perth.", "Explore los restaurantes disponibles por ubicación.", "Encuentre la información del restaurante en un solo lugar."] },
        { h: "Categorías de comida", items: ["Explore distintas categorías de comida.", "Encuentre restaurantes según las opciones disponibles.", "Use botones de categoría sencillos y fáciles de entender."] },
        { h: "Navegación por voz", items: ["Use la selección de ubicación por voz cuando esté disponible.", "Navegue por la aplicación con botones claramente etiquetados.", "Escuche la información en lugar de depender solo de la lectura."] },
        { h: "Información del restaurante", items: ["Vea los nombres y direcciones de los restaurantes.", "Consulte la información de contacto disponible.", "Encuentre el horario cuando se indique.", "Acceda a las indicaciones para llegar."] },
        { h: "Indicaciones y llamadas", items: ["Use la opción A pie para obtener indicaciones a pie.", "Use la opción En coche para obtener indicaciones en coche.", "Toque el botón Teléfono para contactar con un restaurante."] },
        { h: "Opiniones y valoraciones", items: ["Lea las opiniones de los clientes.", "Consulte las valoraciones con estrellas.", "Escuche las opiniones con la función Escuchar.", "Use la opción Escuchar todo cuando esté disponible."] },
        { h: "Opiniones por voz", items: ["Grabe una opinión y comparta su experiencia hablando.", "Los propietarios pueden enviar los datos de su restaurante para su aprobación antes de que aparezca en la aplicación."] },
      ]],
      ["3. Cómo usar EYVOYA", [
        { h: "Paso a paso", items: ["Abra el enlace de prueba de EYVOYA en su teléfono móvil.", "Seleccione Australia o su ubicación preferida.", "Elija un restaurante o explore las categorías de comida.", "Abra un restaurante para ver su información.", "Escuche las opiniones disponibles.", "Consulte la valoración del restaurante.", "Use A pie o En coche para las indicaciones.", "Toque Teléfono si desea contactar con el restaurante.", "Pruebe la función de opinión por voz si está disponible."] },
      ]],
      ["4. La accesibilidad es lo primero", [
        { h: "EYVOYA busca ofrecer", items: ["Una interfaz sencilla y accesible.", "Botones claros y fáciles de usar.", "Navegación por voz.", "Acceso en audio a las opiniones de los clientes.", "Una experiencia más independiente para descubrir restaurantes para personas con discapacidad visual."] },
        { p: "Las funciones de accesibilidad incluyen botones claros y sencillos, navegación por voz y acceso en audio a las opiniones de los clientes." },
      ]],
      ["5. ¡Necesitamos su opinión!", [
        { p: "Estamos probando EYVOYA antes de su lanzamiento oficial. Pruebe la aplicación y díganos:" },
        { h: "Díganos", items: ["¿Es fácil de usar la aplicación?", "¿Funcionan bien los botones?", "¿Funciona correctamente la selección de ubicación?", "¿Encuentra restaurantes con facilidad?", "¿Funcionan bien las funciones de voz?", "¿Es cómoda la aplicación en Android?", "¿Qué mejoras recomendaría?"] },
        { p: "Sus comentarios nos ayudarán a mejorar EYVOYA antes de la versión oficial." },
      ]],
      ["6. Nuestra visión", [
        { p: "Creemos que todas las personas deben tener la libertad de descubrir restaurantes y disfrutar de la comida de forma independiente." },
        { p: "EYVOYA se está desarrollando para que descubrir restaurantes sea más accesible, inclusivo y cómodo para todos." },
        { p: "EYVOYA – Descubra restaurantes. Escuche. Explore. Disfrute." },
      ]],
    ],
  ),
  it: build(
    { title: "Funzioni dell'app e guida per l'utente", intro: "Tutto ciò che EYVOYA può fare e come usarlo. Puoi leggere questa guida o ascoltarla.", select: "SELEZIONA LA TUA LINGUA", listen: "ASCOLTA", play: "RIPRODUCI", pause: "PAUSA", stop: "STOP", home: "Home", current: "Lingua selezionata" },
    [
      ["1. Informazioni su EYVOYA", [
        { p: "EYVOYA è una piattaforma accessibile per scoprire ristoranti, pensata in particolare per persone cieche e ipovedenti." },
        { p: "La nostra missione è rendere più facile trovare ristoranti, esplorare le opzioni di cibo e leggere le recensioni dei clienti grazie a funzioni vocali e a un'interfaccia semplice e accessibile." },
        { p: "L'applicazione è pensata per tutti, con particolare attenzione all'accessibilità, all'autonomia e alla facilità d'uso." },
      ]],
      ["2. Funzioni principali", [
        { h: "Scoperta dei ristoranti", items: ["Scopri ristoranti in Australia.", "Seleziona l'Australia o un luogo specifico, come Perth.", "Esplora i ristoranti disponibili per luogo.", "Trova le informazioni sui ristoranti in un unico posto."] },
        { h: "Categorie di cibo", items: ["Esplora diverse categorie di cibo.", "Trova ristoranti in base alle opzioni disponibili.", "Usa pulsanti di categoria semplici e facili da capire."] },
        { h: "Navigazione vocale", items: ["Usa la selezione vocale del luogo dove disponibile.", "Naviga nell'applicazione con pulsanti chiaramente etichettati.", "Ascolta le informazioni invece di affidarti solo alla lettura."] },
        { h: "Informazioni sul ristorante", items: ["Visualizza nomi e indirizzi dei ristoranti.", "Controlla i contatti disponibili.", "Trova gli orari di apertura, se indicati.", "Accedi alle indicazioni per il ristorante."] },
        { h: "Indicazioni e chiamate", items: ["Usa l'opzione A piedi per le indicazioni a piedi.", "Usa l'opzione In auto per le indicazioni stradali.", "Tocca il pulsante Telefono per contattare un ristorante."] },
        { h: "Recensioni e valutazioni", items: ["Leggi le recensioni dei clienti.", "Controlla le valutazioni a stelle dei ristoranti.", "Ascolta le recensioni con la funzione Ascolta.", "Usa l'opzione Ascolta tutto dove disponibile."] },
        { h: "Recensioni vocali", items: ["Registra una recensione e condividi la tua esperienza a voce.", "I proprietari possono inviare i dati del ristorante per l'approvazione prima che appaia nell'applicazione."] },
      ]],
      ["3. Come usare EYVOYA", [
        { h: "Passo dopo passo", items: ["Apri il link di prova di EYVOYA sul tuo telefono.", "Seleziona l'Australia o il luogo che preferisci.", "Scegli un ristorante o esplora le categorie di cibo.", "Apri un ristorante per vederne le informazioni.", "Ascolta le recensioni disponibili.", "Controlla la valutazione del ristorante.", "Usa A piedi o In auto per le indicazioni.", "Tocca Telefono se vuoi contattare il ristorante.", "Prova la funzione di recensione vocale, se disponibile."] },
      ]],
      ["4. Prima di tutto l'accessibilità", [
        { h: "EYVOYA punta a offrire", items: ["Un'interfaccia semplice e accessibile.", "Pulsanti chiari e facili da usare.", "Navigazione vocale.", "Accesso audio alle recensioni dei clienti.", "Un'esperienza più autonoma nella scoperta dei ristoranti per le persone ipovedenti."] },
        { p: "Le funzioni di accessibilità includono pulsanti chiari e semplici, navigazione vocale e accesso audio alle recensioni dei clienti." },
      ]],
      ["5. Abbiamo bisogno del tuo parere!", [
        { p: "Stiamo testando EYVOYA prima del lancio ufficiale. Prova l'applicazione e facci sapere:" },
        { h: "Dicci", items: ["L'applicazione è facile da usare?", "I pulsanti funzionano correttamente?", "La selezione del luogo funziona bene?", "Riesci a trovare facilmente i ristoranti?", "Le funzioni vocali funzionano correttamente?", "L'applicazione è comoda da usare su Android?", "Quali miglioramenti consiglieresti?"] },
        { p: "Il tuo parere ci aiuterà a migliorare EYVOYA prima della versione ufficiale." },
      ]],
      ["6. La nostra visione", [
        { p: "Crediamo che tutti debbano essere liberi di scoprire ristoranti e godersi il cibo in autonomia." },
        { p: "EYVOYA è sviluppato per rendere la scoperta dei ristoranti più accessibile, inclusiva e comoda per tutti." },
        { p: "EYVOYA – Scopri ristoranti. Ascolta. Esplora. Goditi." },
      ]],
    ],
  ),
  zh: build(
    { title: "应用功能与用户指南", intro: "介绍 EYVOYA 的全部功能及使用方法。您可以阅读本指南，也可以收听。", select: "选择您的语言", listen: "收听", play: "播放", pause: "暂停", stop: "停止", home: "首页", current: "已选语言" },
    [
      ["1. 关于 EYVOYA", [
        { p: "EYVOYA 是一个无障碍餐厅发现平台，专为盲人和视障人士设计。" },
        { p: "我们的使命是通过语音友好的功能和简洁、无障碍的界面，让查找餐厅、浏览餐饮选择和阅读顾客评价变得更加轻松。" },
        { p: "本应用面向所有人设计，特别注重无障碍、独立性和易用性。" },
      ]],
      ["2. 主要功能", [
        { h: "发现餐厅", items: ["发现澳大利亚的餐厅。", "选择澳大利亚或特定地点，例如珀斯。", "按地点浏览可用的餐厅。", "在一个地方找到餐厅信息。"] },
        { h: "美食类别", items: ["浏览不同的美食类别。", "根据可选的餐饮找到餐厅。", "使用简单易懂的类别按钮。"] },
        { h: "语音友好导航", items: ["在可用时使用语音选择地点。", "通过标注清晰的按钮浏览应用。", "收听信息，而不只依赖阅读。"] },
        { h: "餐厅信息", items: ["查看餐厅名称和地址。", "查看可用的联系方式。", "查看已提供的营业时间。", "获取前往餐厅的路线。"] },
        { h: "路线与电话", items: ["使用“步行”选项获取步行路线。", "使用“驾车”选项获取驾车路线。", "点击“电话”按钮联系餐厅。"] },
        { h: "顾客评价与评分", items: ["阅读顾客评价。", "查看餐厅星级评分。", "使用“收听”功能收听评价。", "在可用时使用“全部收听”选项。"] },
        { h: "语音评价", items: ["录制评价，用语音分享您的体验。", "餐厅老板可以提交餐厅信息，经批准后才会出现在应用中。"] },
      ]],
      ["3. 如何使用 EYVOYA", [
        { h: "操作步骤", items: ["在手机上打开 EYVOYA 测试链接。", "选择澳大利亚或您偏好的地点。", "选择一家餐厅或浏览可用的美食类别。", "打开餐厅查看其信息。", "收听现有评价。", "查看餐厅评分。", "使用“步行”或“驾车”获取路线。", "如需联系餐厅，请点击“电话”。", "如有可用，请试用语音评价功能。"] },
      ]],
      ["4. 无障碍优先", [
        { h: "EYVOYA 致力于提供", items: ["简洁、无障碍的界面。", "清晰易用的按钮。", "语音友好的导航。", "顾客评价的语音访问。", "让视障用户更独立地发现餐厅。"] },
        { p: "无障碍功能包括清晰易用的按钮、语音友好的导航以及顾客评价的语音访问。" },
      ]],
      ["5. 我们需要您的反馈！", [
        { p: "我们正在 EYVOYA 正式发布前进行测试。请试用本应用并告诉我们：" },
        { h: "请告诉我们", items: ["应用是否容易使用？", "按钮是否正常工作？", "地点选择是否正常？", "您能否轻松找到餐厅？", "语音功能是否正常工作？", "在安卓设备上使用是否舒适？", "您有什么改进建议？"] },
        { p: "您的反馈将帮助我们在正式发布前改进 EYVOYA。" },
      ]],
      ["6. 我们的愿景", [
        { p: "我们相信每个人都应该能够自由地发现餐厅，独立享受用餐体验。" },
        { p: "我们开发 EYVOYA，是为了让每个人都能更便捷、更包容、更无障碍地发现餐厅。" },
        { p: "EYVOYA——发现餐厅。聆听。探索。享受。" },
      ]],
    ],
  ),
  hi: build(
    { title: "ऐप की सुविधाएँ और उपयोगकर्ता गाइड", intro: "EYVOYA क्या-क्या कर सकता है और इसका उपयोग कैसे करें। आप यह गाइड पढ़ सकते हैं या सुन सकते हैं।", select: "अपनी भाषा चुनें", listen: "सुनें", play: "चलाएँ", pause: "रोकें", stop: "बंद करें", home: "होम", current: "चुनी गई भाषा" },
    [
      ["1. EYVOYA के बारे में", [
        { p: "EYVOYA एक सुलभ रेस्तराँ खोज प्लेटफ़ॉर्म है, जिसे विशेष रूप से दृष्टिहीन और कम दृष्टि वाले लोगों के लिए बनाया गया है।" },
        { p: "हमारा उद्देश्य आवाज़-अनुकूल सुविधाओं और सरल, सुलभ इंटरफ़ेस के माध्यम से रेस्तराँ ढूँढना, भोजन के विकल्प देखना और ग्राहकों की समीक्षाएँ पढ़ना आसान बनाना है।" },
        { p: "यह ऐप सभी के लिए बनाया गया है, जिसमें सुलभता, स्वतंत्रता और उपयोग में आसानी पर विशेष ध्यान दिया गया है।" },
      ]],
      ["2. मुख्य सुविधाएँ", [
        { h: "रेस्तराँ खोज", items: ["ऑस्ट्रेलिया में रेस्तराँ खोजें।", "ऑस्ट्रेलिया या कोई विशेष स्थान, जैसे पर्थ, चुनें।", "स्थान के अनुसार उपलब्ध रेस्तराँ देखें।", "रेस्तराँ की जानकारी एक ही जगह पाएँ।"] },
        { h: "भोजन श्रेणियाँ", items: ["अलग-अलग भोजन श्रेणियाँ देखें।", "उपलब्ध भोजन विकल्पों के आधार पर रेस्तराँ खोजें।", "सरल और समझने में आसान श्रेणी बटनों का उपयोग करें।"] },
        { h: "आवाज़-अनुकूल नेविगेशन", items: ["जहाँ उपलब्ध हो, आवाज़ से स्थान चुनें।", "स्पष्ट लेबल वाले बटनों से ऐप में आगे बढ़ें।", "केवल पढ़ने पर निर्भर रहने के बजाय जानकारी सुनें।"] },
        { h: "रेस्तराँ की जानकारी", items: ["रेस्तराँ के नाम और पते देखें।", "उपलब्ध संपर्क जानकारी देखें।", "जहाँ दिया गया हो, खुलने का समय देखें।", "रेस्तराँ तक जाने का रास्ता पाएँ।"] },
        { h: "रास्ता और फ़ोन कॉल", items: ["पैदल रास्ते के लिए पैदल विकल्प का उपयोग करें।", "गाड़ी के रास्ते के लिए ड्राइव विकल्प का उपयोग करें।", "रेस्तराँ से संपर्क करने के लिए फ़ोन बटन दबाएँ।"] },
        { h: "ग्राहक समीक्षाएँ और रेटिंग", items: ["ग्राहकों की समीक्षाएँ पढ़ें।", "रेस्तराँ की स्टार रेटिंग देखें।", "सुनें सुविधा से समीक्षाएँ सुनें।", "जहाँ उपलब्ध हो, सब कुछ सुनें विकल्प का उपयोग करें।"] },
        { h: "आवाज़ समीक्षाएँ", items: ["समीक्षा रिकॉर्ड करें और अपना अनुभव बोलकर साझा करें।", "रेस्तराँ मालिक अपने रेस्तराँ का विवरण भेज सकते हैं, जो स्वीकृति के बाद ही ऐप में दिखाई देगा।"] },
      ]],
      ["3. EYVOYA का उपयोग कैसे करें", [
        { h: "चरण दर चरण", items: ["अपने मोबाइल फ़ोन पर EYVOYA टेस्ट लिंक खोलें।", "ऑस्ट्रेलिया या अपना पसंदीदा स्थान चुनें।", "कोई रेस्तराँ चुनें या उपलब्ध भोजन श्रेणियाँ देखें।", "जानकारी देखने के लिए रेस्तराँ खोलें।", "उपलब्ध समीक्षाएँ सुनें।", "रेस्तराँ की रेटिंग देखें।", "रास्ते के लिए पैदल या ड्राइव का उपयोग करें।", "रेस्तराँ से संपर्क करना हो तो फ़ोन दबाएँ।", "उपलब्ध हो तो आवाज़ समीक्षा सुविधा आज़माएँ।"] },
      ]],
      ["4. सुलभता सबसे पहले", [
        { h: "EYVOYA का लक्ष्य है", items: ["एक सरल और सुलभ इंटरफ़ेस।", "स्पष्ट और उपयोग में आसान बटन।", "आवाज़-अनुकूल नेविगेशन।", "ग्राहक समीक्षाओं तक ऑडियो पहुँच।", "दृष्टिबाधित उपयोगकर्ताओं के लिए अधिक स्वतंत्र रेस्तराँ खोज अनुभव।"] },
        { p: "सुलभता सुविधाओं में स्पष्ट, आसान बटन, आवाज़-अनुकूल नेविगेशन और ग्राहक समीक्षाओं तक ऑडियो पहुँच शामिल हैं।" },
      ]],
      ["5. हमें आपकी राय चाहिए!", [
        { p: "हम आधिकारिक लॉन्च से पहले EYVOYA का परीक्षण कर रहे हैं। कृपया ऐप आज़माएँ और हमें बताएँ:" },
        { h: "हमें बताएँ", items: ["क्या ऐप उपयोग में आसान है?", "क्या बटन सही से काम कर रहे हैं?", "क्या स्थान चयन ठीक से काम कर रहा है?", "क्या आप आसानी से रेस्तराँ ढूँढ पा रहे हैं?", "क्या आवाज़ सुविधाएँ सही से काम कर रही हैं?", "क्या Android पर ऐप का उपयोग आरामदायक है?", "आप कौन-से सुधार सुझाएँगे?"] },
        { p: "आपकी राय आधिकारिक रिलीज़ से पहले EYVOYA को बेहतर बनाने में हमारी मदद करेगी।" },
      ]],
      ["6. हमारा दृष्टिकोण", [
        { p: "हम मानते हैं कि हर व्यक्ति को रेस्तराँ खोजने और स्वतंत्र रूप से भोजन का आनंद लेने की आज़ादी होनी चाहिए।" },
        { p: "EYVOYA को रेस्तराँ खोज को सभी के लिए अधिक सुलभ, समावेशी और सुविधाजनक बनाने के लिए विकसित किया जा रहा है।" },
        { p: "EYVOYA – रेस्तराँ खोजें। सुनें। जानें। आनंद लें।" },
      ]],
    ],
  ),
  el: build(
    { title: "Λειτουργίες εφαρμογής και οδηγός χρήσης", intro: "Όλα όσα μπορεί να κάνει το EYVOYA και πώς να το χρησιμοποιήσετε. Μπορείτε να διαβάσετε ή να ακούσετε αυτόν τον οδηγό.", select: "ΕΠΙΛΕΞΤΕ ΓΛΩΣΣΑ", listen: "ΑΚΡΟΑΣΗ", play: "ΑΝΑΠΑΡΑΓΩΓΗ", pause: "ΠΑΥΣΗ", stop: "ΔΙΑΚΟΠΗ", home: "Αρχική", current: "Επιλεγμένη γλώσσα" },
    [
      ["1. Σχετικά με το EYVOYA", [
        { p: "Το EYVOYA είναι μια προσβάσιμη πλατφόρμα εύρεσης εστιατορίων, σχεδιασμένη ειδικά για τυφλούς και άτομα με προβλήματα όρασης." },
        { p: "Αποστολή μας είναι να κάνουμε πιο εύκολη την εύρεση εστιατορίων, την εξερεύνηση επιλογών φαγητού και την ανάγνωση κριτικών πελατών, με φωνητικές λειτουργίες και ένα απλό, προσβάσιμο περιβάλλον." },
        { p: "Η εφαρμογή απευθύνεται σε όλους, με ιδιαίτερη έμφαση στην προσβασιμότητα, την αυτονομία και την ευκολία χρήσης." },
      ]],
      ["2. Κύριες λειτουργίες", [
        { h: "Εύρεση εστιατορίων", items: ["Ανακαλύψτε εστιατόρια στην Αυστραλία.", "Επιλέξτε την Αυστραλία ή μια συγκεκριμένη τοποθεσία, όπως το Περθ.", "Εξερευνήστε τα διαθέσιμα εστιατόρια ανά τοποθεσία.", "Βρείτε τις πληροφορίες του εστιατορίου σε ένα σημείο."] },
        { h: "Κατηγορίες φαγητού", items: ["Εξερευνήστε διάφορες κατηγορίες φαγητού.", "Βρείτε εστιατόρια με βάση τις διαθέσιμες επιλογές.", "Χρησιμοποιήστε απλά και κατανοητά κουμπιά κατηγοριών."] },
        { h: "Φωνητική πλοήγηση", items: ["Χρησιμοποιήστε φωνητική επιλογή τοποθεσίας όπου είναι διαθέσιμη.", "Πλοηγηθείτε στην εφαρμογή με κουμπιά με σαφείς ετικέτες.", "Ακούστε τις πληροφορίες αντί να βασίζεστε μόνο στην ανάγνωση."] },
        { h: "Πληροφορίες εστιατορίου", items: ["Δείτε ονόματα και διευθύνσεις εστιατορίων.", "Ελέγξτε τα διαθέσιμα στοιχεία επικοινωνίας.", "Βρείτε τις ώρες λειτουργίας, όπου δίνονται.", "Λάβετε οδηγίες για το εστιατόριο."] },
        { h: "Οδηγίες και τηλεφωνικές κλήσεις", items: ["Χρησιμοποιήστε την επιλογή Με τα πόδια για οδηγίες πεζοπορίας.", "Χρησιμοποιήστε την επιλογή Με αυτοκίνητο για οδηγίες οδήγησης.", "Πατήστε το κουμπί Τηλέφωνο για να καλέσετε ένα εστιατόριο."] },
        { h: "Κριτικές και βαθμολογίες", items: ["Διαβάστε κριτικές πελατών.", "Ελέγξτε τις βαθμολογίες με αστέρια.", "Ακούστε κριτικές με τη λειτουργία Ακρόαση.", "Χρησιμοποιήστε την επιλογή Ακρόαση όλων όπου είναι διαθέσιμη."] },
        { h: "Φωνητικές κριτικές", items: ["Ηχογραφήστε μια κριτική και μοιραστείτε προφορικά την εμπειρία σας.", "Οι ιδιοκτήτες εστιατορίων μπορούν να υποβάλουν τα στοιχεία τους για έγκριση πριν εμφανιστούν στην εφαρμογή."] },
      ]],
      ["3. Πώς να χρησιμοποιήσετε το EYVOYA", [
        { h: "Βήμα προς βήμα", items: ["Ανοίξτε τον δοκιμαστικό σύνδεσμο του EYVOYA στο κινητό σας.", "Επιλέξτε την Αυστραλία ή την τοποθεσία που προτιμάτε.", "Επιλέξτε ένα εστιατόριο ή εξερευνήστε τις κατηγορίες φαγητού.", "Ανοίξτε ένα εστιατόριο για να δείτε τις πληροφορίες του.", "Ακούστε τις διαθέσιμες κριτικές.", "Ελέγξτε τη βαθμολογία του εστιατορίου.", "Χρησιμοποιήστε Με τα πόδια ή Με αυτοκίνητο για οδηγίες.", "Πατήστε Τηλέφωνο αν θέλετε να επικοινωνήσετε με το εστιατόριο.", "Δοκιμάστε τη φωνητική κριτική, αν είναι διαθέσιμη."] },
      ]],
      ["4. Πρώτα η προσβασιμότητα", [
        { h: "Το EYVOYA στοχεύει να προσφέρει", items: ["Ένα απλό και προσβάσιμο περιβάλλον.", "Σαφή και εύχρηστα κουμπιά.", "Φωνητική πλοήγηση.", "Ηχητική πρόσβαση στις κριτικές πελατών.", "Πιο αυτόνομη εύρεση εστιατορίων για άτομα με προβλήματα όρασης."] },
        { p: "Οι λειτουργίες προσβασιμότητας περιλαμβάνουν σαφή, εύκολα κουμπιά, φωνητική πλοήγηση και ηχητική πρόσβαση στις κριτικές πελατών." },
      ]],
      ["5. Χρειαζόμαστε τη γνώμη σας!", [
        { p: "Δοκιμάζουμε αυτή τη στιγμή το EYVOYA πριν από την επίσημη κυκλοφορία. Δοκιμάστε την εφαρμογή και πείτε μας:" },
        { h: "Πείτε μας", items: ["Είναι εύκολη στη χρήση η εφαρμογή;", "Λειτουργούν σωστά τα κουμπιά;", "Λειτουργεί σωστά η επιλογή τοποθεσίας;", "Βρίσκετε εύκολα εστιατόρια;", "Λειτουργούν σωστά οι φωνητικές λειτουργίες;", "Είναι άνετη η χρήση της εφαρμογής σε Android;", "Ποιες βελτιώσεις θα προτείνατε;"] },
        { p: "Τα σχόλιά σας θα μας βοηθήσουν να βελτιώσουμε το EYVOYA πριν από την επίσημη κυκλοφορία." },
      ]],
      ["6. Το όραμά μας", [
        { p: "Πιστεύουμε ότι όλοι πρέπει να έχουν την ελευθερία να ανακαλύπτουν εστιατόρια και να απολαμβάνουν το φαγητό αυτόνομα." },
        { p: "Το EYVOYA αναπτύσσεται για να κάνει την εύρεση εστιατορίων πιο προσβάσιμη, συμπεριληπτική και βολική για όλους." },
        { p: "EYVOYA – Ανακαλύψτε εστιατόρια. Ακούστε. Εξερευνήστε. Απολαύστε." },
      ]],
    ],
  ),
};

/** Plain text of a guide for read-aloud, entirely in that guide's language. */
export function guideSpeech(g: Guide): string {
  return g.sections
    .map((s) => `${s.title}. ${s.blocks.map((b) => ("p" in b ? b.p : `${b.h}. ${b.items.join(" ")}`)).join(" ")}`)
    .join(" ");
}
