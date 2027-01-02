import type { Lang } from "./i18n";

/** Free (device-voice) introduction explaining Press to Speak vs Start Conversation. */
export type IntroCopy = { parts: [string, string, string, string]; pressDesc: string; convoDesc: string; replay: string; skip: string; title: string };

export const INTRO_KEY = "eyvoya-voice-intro-heard";

export const VOICE_INTRO: Record<Lang, IntroCopy> = {
  en: {
    title: "Your two voice options",
    parts: [
      "On the EYVOYA homepage, you have two different voice options to help you. Let me explain how each one works.",
      "Press to Speak is your restaurant discovery assistant. Use this button to search for restaurants, discover nearby places, explore different cuisines, listen to restaurant information and reviews, and ask questions about restaurants. Simply press the button and speak naturally.",
      "Start Conversation gives you a different experience. It allows you to have a natural conversation with an AI assistant, similar to ChatGPT. You can ask general questions, discuss different topics, get ideas and suggestions, and receive help with things beyond restaurants.",
      "Remember, Press to Speak is designed for discovering restaurants, while Start Conversation is designed for broader AI conversations. Choose the option that best suits your needs. Enjoy exploring with EYVOYA!",
    ],
    pressDesc: "Discover restaurants and get restaurant information using your voice.",
    convoDesc: "Talk with AI about a wide range of topics.",
    replay: "Replay voice options introduction", skip: "Skip introduction",
  },
  tr: {
    title: "İki sesli seçeneğiniz",
    parts: [
      "EYVOYA ana sayfasında size yardımcı olacak iki farklı sesli seçenek var. Her birinin nasıl çalıştığını açıklayayım.",
      "Konuşmak İçin Bas, restoran keşif asistanınızdır. Bu düğmeyi restoran aramak, yakındaki mekânları keşfetmek, farklı mutfakları incelemek, restoran bilgilerini ve yorumlarını dinlemek ve restoranlarla ilgili sorular sormak için kullanın. Düğmeye basın ve doğal bir şekilde konuşun.",
      "Sohbeti Başlat size farklı bir deneyim sunar. ChatGPT'ye benzer şekilde bir yapay zekâ asistanıyla doğal bir sohbet etmenizi sağlar. Genel sorular sorabilir, farklı konuları konuşabilir, fikir ve öneriler alabilir ve restoranların ötesindeki konularda yardım alabilirsiniz.",
      "Unutmayın, Konuşmak İçin Bas restoran keşfi için, Sohbeti Başlat ise daha geniş yapay zekâ sohbetleri için tasarlanmıştır. İhtiyacınıza en uygun seçeneği seçin. EYVOYA ile keşfetmenin keyfini çıkarın!",
    ],
    pressDesc: "Sesinizi kullanarak restoran keşfedin ve restoran bilgisi alın.",
    convoDesc: "Yapay zekâ ile pek çok konu hakkında konuşun.",
    replay: "Sesli seçenekler tanıtımını tekrar dinle", skip: "Tanıtımı atla",
  },
  ar: {
    title: "خياراك الصوتيان",
    parts: [
      "في الصفحة الرئيسية لـ EYVOYA، لديك خياران صوتيان مختلفان لمساعدتك. دعني أشرح كيف يعمل كل منهما.",
      "زر اضغط للتحدث هو مساعدك لاكتشاف المطاعم. استخدم هذا الزر للبحث عن المطاعم، واكتشاف الأماكن القريبة، واستكشاف المأكولات المختلفة، والاستماع إلى معلومات المطاعم ومراجعاتها، وطرح الأسئلة عن المطاعم. فقط اضغط على الزر وتحدث بشكل طبيعي.",
      "زر ابدأ المحادثة يمنحك تجربة مختلفة. فهو يتيح لك إجراء محادثة طبيعية مع مساعد ذكاء اصطناعي، يشبه ChatGPT. يمكنك طرح أسئلة عامة، ومناقشة مواضيع مختلفة، والحصول على أفكار واقتراحات، وتلقي المساعدة في أمور تتجاوز المطاعم.",
      "تذكر أن زر اضغط للتحدث مصمم لاكتشاف المطاعم، بينما زر ابدأ المحادثة مصمم لمحادثات أوسع مع الذكاء الاصطناعي. اختر الخيار الذي يناسب احتياجاتك. استمتع بالاستكشاف مع EYVOYA!",
    ],
    pressDesc: "اكتشف المطاعم واحصل على معلوماتها باستخدام صوتك.",
    convoDesc: "تحدث مع الذكاء الاصطناعي في مجموعة واسعة من المواضيع.",
    replay: "إعادة تشغيل تعريف الخيارات الصوتية", skip: "تخطي التعريف",
  },
  fr: {
    title: "Vos deux options vocales",
    parts: [
      "Sur la page d’accueil d’EYVOYA, vous disposez de deux options vocales différentes pour vous aider. Laissez-moi vous expliquer le fonctionnement de chacune.",
      "Appuyer pour parler est votre assistant de découverte de restaurants. Utilisez ce bouton pour rechercher des restaurants, découvrir des lieux à proximité, explorer différentes cuisines, écouter les informations et les avis sur les restaurants, et poser des questions sur les restaurants. Appuyez simplement sur le bouton et parlez naturellement.",
      "Démarrer la conversation vous offre une expérience différente. Elle vous permet d’avoir une conversation naturelle avec un assistant d’intelligence artificielle, semblable à ChatGPT. Vous pouvez poser des questions générales, discuter de différents sujets, obtenir des idées et des suggestions, et recevoir de l’aide au-delà des restaurants.",
      "N’oubliez pas : Appuyer pour parler sert à découvrir des restaurants, tandis que Démarrer la conversation sert à des conversations plus larges avec l’IA. Choisissez l’option qui vous convient le mieux. Bonne exploration avec EYVOYA !",
    ],
    pressDesc: "Découvrez des restaurants et obtenez leurs informations avec votre voix.",
    convoDesc: "Parlez avec l’IA d’une grande variété de sujets.",
    replay: "Réécouter la présentation des options vocales", skip: "Passer la présentation",
  },
  de: {
    title: "Ihre zwei Sprachoptionen",
    parts: [
      "Auf der EYVOYA-Startseite stehen Ihnen zwei verschiedene Sprachoptionen zur Verfügung. Ich erkläre Ihnen, wie beide funktionieren.",
      "Zum Sprechen drücken ist Ihr Assistent zum Entdecken von Restaurants. Nutzen Sie diese Taste, um Restaurants zu suchen, Orte in der Nähe zu entdecken, verschiedene Küchen zu erkunden, Restaurantinformationen und Bewertungen anzuhören und Fragen zu Restaurants zu stellen. Drücken Sie einfach die Taste und sprechen Sie ganz natürlich.",
      "Gespräch starten bietet Ihnen ein anderes Erlebnis. Damit können Sie ein natürliches Gespräch mit einem KI-Assistenten führen, ähnlich wie ChatGPT. Sie können allgemeine Fragen stellen, über verschiedene Themen sprechen, Ideen und Vorschläge erhalten und Hilfe bei Dingen über Restaurants hinaus bekommen.",
      "Denken Sie daran: Zum Sprechen drücken ist für das Entdecken von Restaurants gedacht, Gespräch starten für umfassendere KI-Gespräche. Wählen Sie die Option, die am besten zu Ihnen passt. Viel Freude beim Entdecken mit EYVOYA!",
    ],
    pressDesc: "Entdecken Sie Restaurants und erhalten Sie Informationen per Sprache.",
    convoDesc: "Sprechen Sie mit der KI über viele verschiedene Themen.",
    replay: "Einführung zu den Sprachoptionen erneut abspielen", skip: "Einführung überspringen",
  },
  es: {
    title: "Tus dos opciones de voz",
    parts: [
      "En la página de inicio de EYVOYA tienes dos opciones de voz diferentes para ayudarte. Déjame explicarte cómo funciona cada una.",
      "Pulsa para hablar es tu asistente para descubrir restaurantes. Usa este botón para buscar restaurantes, descubrir lugares cercanos, explorar distintas cocinas, escuchar información y reseñas de restaurantes, y hacer preguntas sobre restaurantes. Solo pulsa el botón y habla con naturalidad.",
      "Iniciar conversación te ofrece una experiencia diferente. Te permite mantener una conversación natural con un asistente de inteligencia artificial, similar a ChatGPT. Puedes hacer preguntas generales, hablar de distintos temas, obtener ideas y sugerencias, y recibir ayuda con asuntos más allá de los restaurantes.",
      "Recuerda: Pulsa para hablar está pensado para descubrir restaurantes, mientras que Iniciar conversación está pensado para conversaciones más amplias con IA. Elige la opción que mejor se adapte a tus necesidades. ¡Disfruta explorando con EYVOYA!",
    ],
    pressDesc: "Descubre restaurantes y obtén su información usando tu voz.",
    convoDesc: "Habla con la IA sobre una gran variedad de temas.",
    replay: "Volver a escuchar la presentación de las opciones de voz", skip: "Omitir presentación",
  },
  it: {
    title: "Le tue due opzioni vocali",
    parts: [
      "Nella pagina principale di EYVOYA hai due diverse opzioni vocali per aiutarti. Lascia che ti spieghi come funziona ciascuna.",
      "Premi per parlare è il tuo assistente per scoprire ristoranti. Usa questo pulsante per cercare ristoranti, scoprire locali vicini, esplorare cucine diverse, ascoltare informazioni e recensioni dei ristoranti e fare domande sui ristoranti. Premi semplicemente il pulsante e parla in modo naturale.",
      "Avvia conversazione ti offre un’esperienza diversa. Ti permette di avere una conversazione naturale con un assistente di intelligenza artificiale, simile a ChatGPT. Puoi fare domande generali, parlare di vari argomenti, ricevere idee e suggerimenti e ottenere aiuto anche oltre i ristoranti.",
      "Ricorda: Premi per parlare è pensato per scoprire ristoranti, mentre Avvia conversazione è pensato per conversazioni più ampie con l’IA. Scegli l’opzione più adatta alle tue esigenze. Buona esplorazione con EYVOYA!",
    ],
    pressDesc: "Scopri ristoranti e ottieni informazioni usando la tua voce.",
    convoDesc: "Parla con l’IA di tantissimi argomenti.",
    replay: "Riascolta la presentazione delle opzioni vocali", skip: "Salta la presentazione",
  },
  zh: {
    title: "两种语音选项",
    parts: [
      "在 EYVOYA 主页上，有两种不同的语音选项可以帮助您。让我来介绍它们各自的用法。",
      "“按下说话”是您的餐厅探索助手。使用这个按钮可以搜索餐厅、发现附近的地点、探索不同的菜系、收听餐厅信息和评论，以及询问与餐厅有关的问题。只需按下按钮，自然地说话即可。",
      "“开始对话”为您带来不同的体验。它让您可以与人工智能助手进行自然对话，类似于 ChatGPT。您可以提出一般性问题、讨论各种话题、获得想法和建议，并在餐厅以外的事情上获得帮助。",
      "请记住，“按下说话”用于探索餐厅，而“开始对话”用于更广泛的人工智能对话。请选择最适合您需求的选项。祝您使用 EYVOYA 探索愉快！",
    ],
    pressDesc: "用语音发现餐厅并获取餐厅信息。",
    convoDesc: "与人工智能畅谈各种话题。",
    replay: "重新播放语音选项介绍", skip: "跳过介绍",
  },
  hi: {
    title: "आपके दो वॉइस विकल्प",
    parts: [
      "EYVOYA के होमपेज पर आपकी मदद के लिए दो अलग-अलग वॉइस विकल्प हैं। आइए मैं बताऊँ कि हर एक कैसे काम करता है।",
      "बोलने के लिए दबाएँ आपका रेस्टोरेंट खोज सहायक है। इस बटन से रेस्टोरेंट खोजें, आस-पास की जगहें ढूँढें, अलग-अलग व्यंजनों के बारे में जानें, रेस्टोरेंट की जानकारी और समीक्षाएँ सुनें, और रेस्टोरेंट के बारे में सवाल पूछें। बस बटन दबाएँ और स्वाभाविक रूप से बोलें।",
      "बातचीत शुरू करें आपको एक अलग अनुभव देता है। इससे आप ChatGPT की तरह एक AI सहायक के साथ स्वाभाविक बातचीत कर सकते हैं। आप सामान्य सवाल पूछ सकते हैं, अलग-अलग विषयों पर चर्चा कर सकते हैं, विचार और सुझाव पा सकते हैं, और रेस्टोरेंट के अलावा दूसरी चीज़ों में भी मदद ले सकते हैं।",
      "याद रखें, बोलने के लिए दबाएँ रेस्टोरेंट खोजने के लिए है, जबकि बातचीत शुरू करें व्यापक AI बातचीत के लिए है। अपनी ज़रूरत के अनुसार सबसे अच्छा विकल्प चुनें। EYVOYA के साथ खोज का आनंद लें!",
    ],
    pressDesc: "अपनी आवाज़ से रेस्टोरेंट खोजें और उनकी जानकारी पाएँ।",
    convoDesc: "AI के साथ कई तरह के विषयों पर बात करें।",
    replay: "वॉइस विकल्पों का परिचय फिर से सुनें", skip: "परिचय छोड़ें",
  },
  el: {
    title: "Οι δύο φωνητικές επιλογές σας",
    parts: [
      "Στην αρχική σελίδα του EYVOYA έχετε δύο διαφορετικές φωνητικές επιλογές για να σας βοηθήσουν. Επιτρέψτε μου να σας εξηγήσω πώς λειτουργεί η καθεμία.",
      "Το Πατήστε για να μιλήσετε είναι ο βοηθός σας για την ανακάλυψη εστιατορίων. Χρησιμοποιήστε αυτό το κουμπί για να αναζητήσετε εστιατόρια, να ανακαλύψετε κοντινά μέρη, να εξερευνήσετε διαφορετικές κουζίνες, να ακούσετε πληροφορίες και κριτικές εστιατορίων και να κάνετε ερωτήσεις για εστιατόρια. Απλώς πατήστε το κουμπί και μιλήστε φυσικά.",
      "Το Έναρξη συνομιλίας σας προσφέρει μια διαφορετική εμπειρία. Σας επιτρέπει να κάνετε μια φυσική συνομιλία με έναν βοηθό τεχνητής νοημοσύνης, παρόμοιο με το ChatGPT. Μπορείτε να κάνετε γενικές ερωτήσεις, να συζητήσετε διάφορα θέματα, να πάρετε ιδέες και προτάσεις και να λάβετε βοήθεια και για θέματα πέρα από τα εστιατόρια.",
      "Θυμηθείτε, το Πατήστε για να μιλήσετε είναι για την ανακάλυψη εστιατορίων, ενώ το Έναρξη συνομιλίας είναι για ευρύτερες συνομιλίες με την τεχνητή νοημοσύνη. Επιλέξτε ό,τι σας ταιριάζει καλύτερα. Καλή εξερεύνηση με το EYVOYA!",
    ],
    pressDesc: "Ανακαλύψτε εστιατόρια και λάβετε πληροφορίες με τη φωνή σας.",
    convoDesc: "Μιλήστε με την τεχνητή νοημοσύνη για πολλά διαφορετικά θέματα.",
    replay: "Επανάληψη της παρουσίασης των φωνητικών επιλογών", skip: "Παράλειψη παρουσίασης",
  },
};

export const introParts = (lang: Lang) => VOICE_INTRO[lang].parts;
