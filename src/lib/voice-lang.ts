// Spoken requests in the nine other languages are turned into the English command words the
// shared parsers (search, favourites, My Places, location, questions) already understand.
import type { Lang } from "./i18n";
import { HOSPITALITY_LEX, tidySpeech } from "./hospitality";

/**
 * Per language: English command words → what people say. Phrases are separated by commas;
 * a trailing * also matches longer words that start the same way, as do all words of five letters or more. The key "" lists small
 * words that carry no meaning for a search, so they never become search terms.
 * The first phrase of a food is also its label in that language.
 */
const LEX: Partial<Record<Lang, Record<string, string>>> = {
  tr: {
    "": "bir,bu,şu,ve,ile,için,bana,beni,ben,biz,bize,lütfen,istiyorum,istiyoruz,isterim,ister*,var,mi,mu,ne,nedir,neler,hangi,nerede,olan,yer*,mekan*,yemek*,yemeğ*,yiyecek*,lokanta*,mutfa*,canım,çekiyor,bugün,akşam,şimdi,biraz,şey*,git*,götür,yol,tarifi,yürüyerek,arabayla,harita*,de,da,te,ta,deki,daki,teki,taki,den,dan,ten,tan,ye,ya,yi,yu,nin,nun,in,un,ki,merhaba,eyvoya,söyle*,sunan,yapan,satan,bilgi,ver,verir*,bul,bulur*,bulun,göster*,ara,arar*,listele",
    "near me": "yakın*,çevremde,civarda", closest: "en yakın", restaurants: "restoran*", cafes: "kafe*", coffee: "kahve*",
    turkish: "Türk mutfağı,türk*", vegetarian: "vejetaryen,vejetaryen*,vejeteryan*,etsiz", asian: "Asya mutfağı,asya*", chinese: "Çin mutfağı,çin yemeğ*,çin",
    japanese: "Japon mutfağı,japon*", italian: "İtalyan mutfağı,italyan*", seafood: "deniz ürünleri,deniz ürün*", fish: "balık,balık*", indian: "Hint mutfağı,hint yemeğ*,hint",
    thai: "Tay mutfağı,tayland*,tay", steak: "biftek,biftek*", chicken: "tavuk,tavuk*", salad: "salata,salata*", breakfast: "kahvaltı,kahvaltı*", mediterranean: "Akdeniz mutfağı,akdeniz*",
    greek: "Yunan mutfağı,yunan*", mexican: "Meksika mutfağı,meksika*", vietnamese: "Vietnam mutfağı", korean: "Kore mutfağı,kore*", dessert: "tatlı,tatlı*", "ice cream": "dondurma,dondurma*", bakery: "fırın,fırın*,pastane*",
    "my favourites": "favorilerim,favori*", add: "ekle*,kaydet*", remove: "çıkar*,sil,siler*", "i want to go": "gitmek istiyorum,gitmek istediğim", list: "liste*",
    "recently visited": "son ziyaret*,son yerler*,son gittiğim", "my places": "yerlerim,kayıtlı yerler*", "highest rated": "en iyi,en yüksek puanlı,en çok beğenilen,en popüler",
    reviews: "yorum*,değerlendirme*", "all restaurants": "tüm restoranlar*,bütün restoranlar*,hepsini göster", "use my current location": "konumumu kullan,mevcut konum*,bulunduğum yer*,neredeyim",
    "all australia": "tüm avustralya,bütün avustralya", australia: "avustralya*", turkey: "türkiye*", "set location": "şehrim*,konumum*,şehri değiştir,konumu değiştir", "tell me about": "hakkında,anlat*", open: "aç,açar*",
  },
  fr: {
    "": "le,la,les,un,une,des,du,de,et,ou,je,j,tu,nous,vous,me,moi,veux,voudrais,voulons,aimerais,ai,envie,cherche*,trouve*,montre*,affiche*,s,il,plaît,svp,pour,avec,dans,sur,au,aux,en,est,sont,ce,cette,ces,qui,que,quel,quelle,quels,quelles,quoi,y,a,manger,nourriture,cuisine,plat*,endroit*,lieu*,aujourd,hui,soir,maintenant,quelque,chose,bonjour,eyvoya,mon,ma,mes,donne*,dis,dire,aller,vais,peux,pouvez,puis,faim,l,d,qu,c,n,m,où",
    "near me": "près de moi,près,proche*,à proximité,proximité,autour,alentours", closest: "le plus proche,la plus proche,les plus proches", restaurants: "restaurant*",
    turkish: "cuisine turque,turc,turque*", vegetarian: "végétarien,végétarien*", vegan: "végane,vegan*", asian: "cuisine asiatique,asiatique*", chinese: "cuisine chinoise,chinois*",
    japanese: "cuisine japonaise,japonais*", italian: "cuisine italienne,italien*", seafood: "fruits de mer", fish: "poisson,poisson*", indian: "cuisine indienne,indien*", thai: "cuisine thaïlandaise,thaï*",
    chicken: "poulet,poulet*", salad: "salade,salade*", breakfast: "petit déjeuner,brunch", mediterranean: "cuisine méditerranéenne,méditerranéen*", greek: "cuisine grecque,grec,grecque*",
    mexican: "cuisine mexicaine,mexicain*", vietnamese: "cuisine vietnamienne,vietnamien*", korean: "cuisine coréenne,coréen*", dessert: "desserts,sucré*", "ice cream": "glaces,glace", bakery: "boulangerie,boulangerie*,pâtisserie*", "fast food": "restauration rapide",
    "my favourites": "mes favoris,favori*,préféré*", add: "ajoute*,enregistre*,sauvegarde*", remove: "supprime*,retire*,enlève*", "i want to go": "je veux aller,je voudrais aller,j aimerais aller,envie d aller,veux aller", list: "liste*",
    "recently visited": "récemment visité*,récemment,derniers lieux,dernières visites", "my places": "mes lieux,mes endroits,mes adresses", "highest rated": "le mieux noté,mieux not*,meilleur*",
    reviews: "avis,commentaire*,critique*", "all restaurants": "tous les restaurants", "use my current location": "ma position,ma localisation,où je suis,position actuelle",
    "all australia": "toute l australie", australia: "australie", turkey: "turquie", "set location": "ma ville,changer de ville,changer la ville", "tell me about": "parle moi de,parlez moi de,dis moi tout sur,à propos de", open: "ouvre*",
  },
  de: {
    "": "der,die,das,den,dem,ein,eine,einen,einem,einer,und,oder,ich,wir,mir,mich,uns,möchte,möchten,will,wollen,hätte,gern,gerne,suche,suchen,finde*,zeig*,bitte,für,mit,in,im,am,an,auf,zu,zum,zur,ist,sind,gibt,es,was,wo,welche*,essen,etwas,heute,abend,jetzt,lust,hunger,hallo,eyvoya,mein,meine,meinen,meiner,nach,von,aus,bei,gehen,kann,kannst,können,du,sie,ort*,lokal*,küche,gericht*,hier",
    "near me": "in meiner Nähe,in der Nähe,nähe,nahe,umgebung,nahegelegen*", closest: "am nächsten,nächste*,nächstgelegen*", restaurants: "restaurant*,gaststätte*", coffee: "kaffee*",
    turkish: "türkische Küche,türkisch*", vegetarian: "vegetarisch,vegetarisch*,vegetarier*", asian: "asiatische Küche,asiatisch*", chinese: "chinesische Küche,chinesisch*", japanese: "japanische Küche,japanisch*",
    italian: "italienische Küche,italienisch*", seafood: "Meeresfrüchte", fish: "Fisch,fisch*", indian: "indische Küche,indisch*", thai: "thailändische Küche,thailändisch*", chicken: "Hähnchen,hähnchen*,huhn,hühnchen*",
    salad: "Salat,salat*", breakfast: "Frühstück,frühstück*", mediterranean: "mediterrane Küche,mediterran*", greek: "griechische Küche,griechisch*", mexican: "mexikanische Küche,mexikanisch*",
    vietnamese: "vietnamesische Küche,vietnamesisch*", korean: "koreanische Küche,koreanisch*", dessert: "Nachtisch,nachspeise*,süß*", "ice cream": "Eis,eiscreme,eisdiele*", bakery: "Bäckerei,bäckerei*,konditorei*",
    "my favourites": "meine Favoriten,favorit*,lieblings*", add: "hinzufügen,füge,speicher*,merke*", remove: "entferne*,lösche*", "i want to go": "ich möchte zu,ich will zu,möchte gehen,will gehen", list: "liste*",
    "recently visited": "zuletzt besucht*,zuletzt,letzte orte,kürzlich besucht*", "my places": "meine Orte,gespeicherte orte", "highest rated": "am besten bewertet*,bestbewertet*,beste,besten,bestes,bester",
    reviews: "bewertung*,rezension*,meinung*", "all restaurants": "alle restaurants", "use my current location": "meinen Standort,mein standort,aktueller standort,aktuellen standort,wo ich bin",
    "all australia": "ganz australien", australia: "australien", turkey: "türkei", "set location": "meine stadt,stadt ändern,ort ändern", "tell me about": "erzähl mir von,erzähle mir von,erzähl mir über,infos zu,informationen zu", open: "öffne*",
  },
  es: {
    "": "el,la,los,las,un,una,unos,unas,y,o,yo,me,mi,mis,nos,quiero,queremos,quisiera,gustaría,busco,buscar,busca,encuentra*,muestra*,muéstrame,enseña*,por,favor,para,con,en,de,del,al,a,es,son,hay,que,cuál,cuáles,dónde,comer,comida,cocina,plato*,lugar*,sitio*,hoy,noche,ahora,algo,hola,eyvoya,tengo,hambre,ganas,ir,puedes,puede,dame,dime,se,lo,antojo",
    "near me": "cerca de mí,cerca,cercano*,cercana*,alrededor", closest: "más cercano,más cercana,más cercanos,más cerca", restaurants: "restaurante*",
    turkish: "comida turca,turco,turca*", vegetarian: "vegetariano,vegetarian*", vegan: "vegano,vegana", asian: "comida asiática,asiátic*", chinese: "comida china,chino,china", japanese: "comida japonesa,japonés,japones*",
    italian: "comida italiana,italian*", seafood: "mariscos,marisco*", fish: "pescado,pescado*", indian: "comida india,india,indio,hindú", thai: "comida tailandesa,tailandés,tailandes*", chicken: "pollo", salad: "ensalada,ensalada*",
    breakfast: "desayuno,desayuno*", mediterranean: "comida mediterránea,mediterráne*", greek: "comida griega,griego,griega", mexican: "comida mexicana,mexican*", vietnamese: "comida vietnamita,vietnamita*", korean: "comida coreana,corean*",
    dessert: "postres,postre,dulce*", "ice cream": "helado,helado*", bakery: "panadería,panadería*,pastelería*", burger: "hamburguesas,hamburguesa*", steak: "bistec,filete",
    "my favourites": "mis favoritos,favorit*", add: "añade,añadir,agrega*,guarda*", remove: "elimina*,quita*,borra*", "i want to go": "quiero ir,quisiera ir,me gustaría ir", list: "lista*",
    "recently visited": "visitados recientemente,recientes,recientemente,últimos lugares", "my places": "mis lugares,mis sitios", "highest rated": "mejor valorado,mejor valorad*,mejor puntuad*,mejor,mejores",
    reviews: "reseña*,opinión,opiniones,comentario*", "all restaurants": "todos los restaurantes", "use my current location": "mi ubicación,ubicación actual,dónde estoy",
    "all australia": "toda australia", turkey: "turquía", "set location": "mi ciudad,cambiar ciudad,cambiar la ciudad", "tell me about": "háblame de,háblame sobre,cuéntame sobre,cuéntame de", open: "abre,abrir",
  },
  it: {
    "": "il,lo,la,i,gli,le,un,uno,una,e,o,io,mi,me,ci,voglio,vogliamo,vorrei,cerco,cerca,cercare,trova*,mostra*,mostrami,fammi,vedere,per,favore,piacere,con,in,di,del,della,dei,delle,al,alla,all,dell,nel,nella,a,da,è,sono,c,ce,che,quale,quali,dove,mangiare,cibo,cucina,piatto,piatti,posto,posti,locale,locali,oggi,stasera,adesso,ora,qualcosa,ciao,eyvoya,ho,fame,voglia,andare,puoi,dammi,dimmi,mio,mia,miei,mie",
    "near me": "vicino a me,vicino,vicini,vicina,vicine,nelle vicinanze,vicinanze,dintorni", closest: "più vicino,più vicina,più vicini", restaurants: "ristorante,ristoranti", cafes: "caffè,caffetteri*",
    turkish: "cucina turca,turco,turca,turchi", vegetarian: "vegetariano,vegetarian*", vegan: "vegano,vegana", asian: "cucina asiatica,asiatic*", chinese: "cucina cinese,cinese,cinesi", japanese: "cucina giapponese,giappones*",
    italian: "cucina italiana,italian*", seafood: "frutti di mare", fish: "pesce", indian: "cucina indiana,indian*", thai: "cucina thailandese,thailandes*,tailandes*", chicken: "pollo", salad: "insalata,insalate",
    breakfast: "colazione", mediterranean: "cucina mediterranea,mediterrane*", greek: "cucina greca,greco,greca", mexican: "cucina messicana,messican*", vietnamese: "cucina vietnamita,vietnamit*", korean: "cucina coreana,corean*",
    dessert: "dolci,dolce", "ice cream": "gelato,gelati,gelateri*", bakery: "panetteria,panetteri*,pasticceri*,forno", steak: "bistecca,bistecche",
    "my favourites": "i miei preferiti,preferit*", add: "aggiungi*,salva*", remove: "rimuovi*,elimina*,togli*", "i want to go": "voglio andare,vorrei andare", list: "lista,elenco",
    "recently visited": "visitati di recente,di recente,recenti,ultimi posti", "my places": "i miei posti,miei posti,i miei luoghi,miei luoghi", "highest rated": "più votato,meglio valutat*,migliore,migliori,miglior",
    reviews: "recensioni,recensione,opinioni", "all restaurants": "tutti i ristoranti", "use my current location": "la mia posizione,mia posizione,posizione attuale,dove sono",
    "all australia": "tutta l australia,tutta australia", turkey: "turchia", "set location": "la mia città,mia città,cambia città,cambiare città", "tell me about": "parlami di,dimmi di,raccontami di", open: "apri,aprire",
  },
  zh: {
    "near me": "附近,周边,离我近,旁边", closest: "最近的,最近", restaurants: "餐厅,饭店,餐馆", cafes: "咖啡馆,咖啡店,咖啡厅", coffee: "咖啡",
    kebab: "烤肉串,土耳其烤肉,烤肉", turkish: "土耳其菜,土耳其", vegetarian: "素食,素菜,吃素", vegan: "纯素", asian: "亚洲菜,亚洲", chinese: "中餐,中国菜,中式,中国", japanese: "日本料理,日料,日本菜,日式",
    sushi: "寿司", italian: "意大利菜,意大利", pizza: "披萨,比萨", pasta: "意大利面,意面", seafood: "海鲜", fish: "鱼", burger: "汉堡", indian: "印度菜,印度", thai: "泰国菜,泰餐,泰国", steak: "牛排", chicken: "鸡肉,炸鸡",
    salad: "沙拉", breakfast: "早餐,早午餐", mediterranean: "地中海菜,地中海", greek: "希腊菜,希腊", mexican: "墨西哥菜,墨西哥", vietnamese: "越南菜,越南", korean: "韩国菜,韩餐,韩国", dessert: "甜点,甜品",
    "ice cream": "冰淇淋", bakery: "面包店,烘焙", "fast food": "快餐", bar: "酒吧",
    "my favourites": "我的收藏,收藏夹,收藏", "remove my favourites": "取消收藏", add: "添加,加入,保存", remove: "删除,移除", "i want to go": "我想去,想去", list: "列表,清单",
    "recently visited": "最近去过,最近访问,最近浏览", "my places": "我的地点,我的地方", "highest rated": "评分最高,评价最高,最高评分,最好的,最好", reviews: "评价,评论,点评",
    "all restaurants": "所有餐厅,全部餐厅", "use my current location": "我的位置,当前位置,我在哪", "all australia": "全澳大利亚,整个澳大利亚,全澳洲", australia: "澳大利亚,澳洲",
    "set location": "我的城市,更改城市,切换城市", "tell me about": "告诉我关于,介绍一下,介绍", open: "打开",
    perth: "珀斯", sydney: "悉尼", melbourne: "墨尔本", brisbane: "布里斯班", adelaide: "阿德莱德", istanbul: "伊斯坦布尔",
  },
  hi: {
    "near me": "मेरे पास,पास में,पास,नज़दीक*,आसपास,करीब", closest: "सबसे पास,सबसे नज़दीक*,सबसे करीब", restaurants: "रेस्टोरेंट*,रेस्तरां*,रेस्टोरेन्ट*,भोजनालय*", cafes: "कैफ़े*", coffee: "कॉफ़ी",
    kebab: "कबाब,कबाब*", turkish: "तुर्की खाना,तुर्की,टर्किश", vegetarian: "शाकाहारी,वेज,वेजिटेरियन", vegan: "वीगन", asian: "एशियाई खाना,एशियाई,एशियन", chinese: "चीनी खाना,चीनी,चाइनीज़",
    japanese: "जापानी खाना,जापानी,जैपनीज़", sushi: "सुशी", italian: "इतालवी खाना,इतालवी,इटालियन", pizza: "पिज़्ज़ा,पीज़ा", pasta: "पास्ता", seafood: "समुद्री भोजन,समुद्री खाना,समुद्री,सीफ़ूड", fish: "मछली",
    burger: "बर्गर", indian: "भारतीय खाना,भारतीय,इंडियन,हिंदुस्तानी", thai: "थाई खाना,थाई", steak: "स्टेक", chicken: "चिकन,मुर्गा", salad: "सलाद", breakfast: "नाश्ता,नाश्ते", mediterranean: "भूमध्यसागरीय",
    greek: "ग्रीक खाना,ग्रीक,यूनानी", mexican: "मैक्सिकन", vietnamese: "वियतनामी", korean: "कोरियाई,कोरियन", dessert: "मिठाई,मीठा,डेज़र्ट", "ice cream": "आइसक्रीम", bakery: "बेकरी", "fast food": "फ़ास्ट फ़ूड", bar: "बार",
    "my favourites": "मेरे पसंदीदा,पसंदीदा,फेवरेट", add: "जोड़*,सेव,सहेज*", remove: "हटा*,निकाल*", "i want to go": "जाना चाहता हूँ,जाना चाहती हूँ,जाना चाहता,जाना चाहती,जाना है", list: "सूची,लिस्ट",
    "recently visited": "हाल ही में देखे,हाल ही में,हाल के,पिछली जगहें", "my places": "मेरी जगहें,मेरे स्थान", "highest rated": "सबसे ज़्यादा रेटिंग,सबसे अच्छा,सबसे अच्छे,सबसे अच्छी,टॉप रेटेड,सर्वश्रेष्ठ",
    reviews: "समीक्षा*,रिव्यू*,राय", "all restaurants": "सभी रेस्टोरेंट,सारे रेस्टोरेंट", "use my current location": "मेरी लोकेशन,मेरा स्थान,वर्तमान स्थान,मैं कहाँ हूँ",
    "all australia": "पूरा ऑस्ट्रेलिया,पूरे ऑस्ट्रेलिया", australia: "ऑस्ट्रेलिया", turkey: "तुर्किये", "set location": "मेरा शहर,शहर बदल*", "tell me about": "के बारे में बताओ,के बारे में बताइए,के बारे में", open: "खोलो,खोलें,खोलिए",
    perth: "पर्थ", sydney: "सिडनी", melbourne: "मेलबर्न", brisbane: "ब्रिस्बेन", adelaide: "एडिलेड", istanbul: "इस्तांबुल",
  },
  ar: {
    "near me": "قريب مني,بالقرب مني,قريب*,بالقرب,حولي,بجواري", closest: "الأقرب,أقرب", restaurants: "مطعم,مطاعم", cafes: "مقهى,مقاهي,كافيه,كوفي شوب", coffee: "قهوة",
    kebab: "كباب,شاورما", turkish: "أكل تركي,تركي*", vegetarian: "نباتي,نباتي*", vegan: "فيغن", asian: "أكل آسيوي,آسيوي*", chinese: "أكل صيني,صيني*", japanese: "أكل ياباني,ياباني*", sushi: "سوشي",
    italian: "أكل إيطالي,إيطالي*", pizza: "بيتزا", pasta: "باستا,معكرونة", seafood: "مأكولات بحرية,بحري*", fish: "سمك,أسماك", burger: "برجر,برغر,همبرغر", indian: "أكل هندي,هندي*", thai: "أكل تايلاندي,تايلاندي*,تايلندي*",
    steak: "ستيك", chicken: "دجاج,فراخ", salad: "سلطة,سلطات", breakfast: "فطور,إفطار", mediterranean: "متوسطي,متوسطي*", greek: "أكل يوناني,يوناني*", mexican: "أكل مكسيكي,مكسيكي*", vietnamese: "فيتنامي,فيتنامي*", korean: "كوري,كوري*",
    dessert: "حلويات,حلوى,حلو", "ice cream": "آيس كريم,بوظة,جيلاتي", bakery: "مخبز,مخابز,فرن", "fast food": "وجبات سريعة", bar: "بار",
    "my favourites": "مفضلاتي,مفضلة,مفضل*", add: "أضف,إضافة,احفظ,ضيف", remove: "احذف,أزل,حذف,شيل", "i want to go": "أريد الذهاب,أريد أن أذهب,أبغى أروح,بدي روح,عايز أروح", list: "قائمة",
    "recently visited": "زرتها مؤخرا,مؤخرا,أخيرة,آخر الأماكن", "my places": "أماكني", "highest rated": "أعلى تقييما,أعلى تقييم,أفضل,أحسن", reviews: "تقييمات,مراجعات,آراء,تقييم",
    "all restaurants": "كل المطاعم,جميع المطاعم", "use my current location": "موقعي الحالي,موقعي,أين أنا", "all australia": "كل أستراليا,جميع أستراليا", australia: "أستراليا", turkey: "تركيا",
    "set location": "مدينتي,غير المدينة,تغيير المدينة", "tell me about": "أخبرني عن,حدثني عن,معلومات عن", open: "افتح",
    perth: "بيرث", sydney: "سيدني", melbourne: "ملبورن", brisbane: "بريزبن", adelaide: "أديلايد", istanbul: "إسطنبول",
  },
  el: {
    "near me": "κοντά μου,κοντά,κοντιν*,γύρω μου,τριγύρω", closest: "πιο κοντινό,πιο κοντιν*,πιο κοντά", restaurants: "εστιατόρι*,ταβέρν*,μαγαζι*", cafes: "καφετέρι*,καφενεί*,καφέ", coffee: "καφές",
    kebab: "κεμπάπ,σουβλάκι*,γύρο*", turkish: "τουρκική κουζίνα,τούρκικ*,τουρκικ*", vegetarian: "χορτοφαγικό,χορτοφαγ*", vegan: "βίγκαν", asian: "ασιατική κουζίνα,ασιατικ*", chinese: "κινέζικη κουζίνα,κινέζικ*",
    japanese: "ιαπωνική κουζίνα,ιαπωνικ*,γιαπωνέζικ*", sushi: "σούσι", italian: "ιταλική κουζίνα,ιταλικ*", pizza: "πίτσα,πίτσες", pasta: "ζυμαρικά,μακαρόνια,πάστα", seafood: "θαλασσινά,θαλασσιν*", fish: "ψάρι,ψάρια",
    burger: "μπέργκερ,χάμπουργκερ", indian: "ινδική κουζίνα,ινδικ*", thai: "ταϊλανδέζικη κουζίνα,ταϊλανδ*", steak: "μπριζόλα,μπριζόλες,στέικ", chicken: "κοτόπουλο", salad: "σαλάτα,σαλάτες", breakfast: "πρωινό,μπραντς",
    mediterranean: "μεσογειακή κουζίνα,μεσογειακ*", greek: "ελληνική κουζίνα,ελληνικ*", mexican: "μεξικάνικη κουζίνα,μεξικάνικ*", vietnamese: "βιετναμέζικη κουζίνα,βιετναμέζικ*", korean: "κορεάτικη κουζίνα,κορεάτικ*",
    dessert: "γλυκά,γλυκό,επιδόρπι*", "ice cream": "παγωτό,παγωτά", bakery: "φούρνος,φούρνο*,αρτοποιεί*,ζαχαροπλαστεί*", "fast food": "φαστ φουντ,γρήγορο φαγητό", bar: "μπαρ",
    "my favourites": "τα αγαπημένα μου,αγαπημέν*", add: "πρόσθεσε,προσθήκη,αποθήκευσ*,βάλε", remove: "αφαίρεσε,διάγραψε,σβήσε,βγάλε", "i want to go": "θέλω να πάω,θα ήθελα να πάω", list: "λίστα",
    "recently visited": "πρόσφατες επισκέψεις,πρόσφατ*,τελευταία μέρη", "my places": "τα μέρη μου,μέρη μου", "highest rated": "με την καλύτερη βαθμολογία,καλύτερη βαθμολογία,καλύτερ*,κορυφαί*",
    reviews: "κριτικές,κριτικ*,αξιολογήσ*,σχόλια", "all restaurants": "όλα τα εστιατόρια", "use my current location": "την τοποθεσία μου,τοποθεσία μου,τρέχουσα τοποθεσία,πού είμαι",
    "all australia": "όλη η αυστραλία,όλη την αυστραλία", australia: "αυστραλία", turkey: "τουρκία", "set location": "η πόλη μου,πόλη μου,άλλαξε πόλη,αλλαγή πόλης", "tell me about": "πες μου για,μίλησέ μου για,πληροφορίες για", open: "άνοιξε",
    perth: "Περθ", sydney: "Σίδνεϊ", melbourne: "Μελβούρνη", brisbane: "Μπρίσμπεν", adelaide: "Αδελαΐδα", istanbul: "Κωνσταντινούπολη",
  },
};

/** Lower case with accents, Arabic vowel marks and Hindi dots removed, so spelling variants compare equal. */
export const foldVoice = (s: string) => s.toLowerCase().normalize("NFD")
  .replace(/[\u0300-\u036f\u064b-\u0655\u0640\u093c]/g, "").replace(/ى/g, "ي").replace(/ı/g, "i").replace(/ß/g, "ss").replace(/ς/g, "σ")
  .replace(/[^\p{L}\p{N}\p{M}]+/gu, " ").trim();

type Entry = { words: { w: string; prefix: boolean }[]; size: number; out: string };
const cache = new Map<Lang, Entry[]>();
function entries(lang: Lang): Entry[] {
  let list = cache.get(lang);
  if (!list) {
    // The food-service words of each language are listed with the other hospitality knowledge.
    const all = [...Object.entries(LEX[lang] ?? {}), ...Object.entries(HOSPITALITY_LEX[lang] ?? {})];
    list = all.flatMap(([out, phrases]) => phrases.split(",").map((p) => {
      // Words of five letters or more also match their longer forms ("Meeresfrüchten", "restaurantes").
      const words = p.trim().split(/\s+/).map((x) => { const w = foldVoice(x); return { w, prefix: x.endsWith("*") || w.length >= 5 }; });
      return { words, size: words.reduce((n, x) => n + x.w.length, 0), out };
    }));
    // Longest first, so "en yakın" wins over "yakın" and "最近去过" over "最近".
    list.sort((a, b) => b.words.length - a.words.length || b.size - a.size);
    cache.set(lang, list);
  }
  return list;
}

/** Arabic words often carry a joined "the", "and" or "in"; try the bare word too. */
const forms = (tok: string, lang: Lang) => (lang === "ar" ? [tok, tok.replace(/^(وال|بال|لل|ال)/, ""), tok.replace(/^[وبل]/, "")] : [tok]);

/** The request in English command words; names and places written in Latin letters are kept as they are. */
export function toEnglish(text: string, lang: Lang): string {
  return tidySpeech(translate(text, lang));
}
function translate(text: string, lang: Lang): string {
  if (lang === "en") return text;
  const list = entries(lang);
  let folded = foldVoice(text);
  if (lang === "zh") {
    // Chinese has no spaces between words, so phrases are found anywhere in the sentence.
    list.forEach((e, i) => { folded = folded.split(e.words[0]!.w).join(` \u0001${i}\u0001 `); });
    return (folded.match(/\u0001\d+\u0001|[a-z0-9]+/g) ?? []).map((x) => (x.startsWith("\u0001") ? list[Number(x.slice(1, -1))]!.out : x)).filter(Boolean).join(" ");
  }
  const tokens = folded.split(" ").filter(Boolean);
  const out: string[] = [];
  for (let i = 0; i < tokens.length;) {
    const hit = list.find((e) => e.words.every((x, k) => { const tok = tokens[i + k]; return tok != null && forms(tok, lang).some((f) => f === x.w || (x.prefix && f.startsWith(x.w))); }));
    if (hit) { if (hit.out) out.push(hit.out); i += hit.words.length; continue; }
    const tok = tokens[i]!;
    if (/^[a-z0-9]+$/.test(tok)) out.push(tok);
    i++;
  }
  return out.join(" ");
}

/** How a food is called in the given language, e.g. "seafood" → "fruits de mer"; undefined when the English word is used. */
export const wordFor = (key: string, lang: Lang) => (LEX[lang]?.[key] ?? HOSPITALITY_LEX[lang]?.[key])?.split(",")[0]?.replace("*", "").trim();

const YES = "yes,yeah,yep,correct,right,evet,doğru,tamam,نعم,أيوه,أجل,صحيح,oui,exact,ja,richtig,genau,stimmt,sí,correcto,vale,sì,esatto,giusto,corretto,是,对,好的,正确,没错,हाँ,हां,जी,सही,ναι,σωστά,ακριβώς".split(",").map(foldVoice);
const NO = "no,nope,wrong,hayır,yanlış,لا,خطأ,غلط,non,faux,nein,falsch,incorrecto,sbagliato,不,错,नहीं,गलत,ना,όχι,λάθος".split(",").map(foldVoice);
const opens = (text: string, words: string[]) => { const t = foldVoice(text); return words.some((w) => t === w || t.startsWith(`${w} `) || (/[\u4e00-\u9fff]/.test(w) && t.startsWith(w))); };
/** "Yes" and "no" in all ten languages, judged from how the answer begins. */
export const saysNo = (text: string) => opens(text, NO);
export const saysYes = (text: string) => !saysNo(text) && opens(text, YES);
