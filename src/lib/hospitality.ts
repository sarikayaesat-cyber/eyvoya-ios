// Hospitality knowledge for free voice search: well-known brands, common mishearings and
// the food-service words of the nine other languages. No imports, so every parser can use it.

/** Lower case, accents and punctuation removed. */
const fold = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ı/g, "i").replace(/[^\p{L}\p{N}\p{M}]+/gu, " ").trim();

/**
 * Well-known brands. `food` is the kind of place it is, used only to offer similar listed places
 * when the brand itself is not in the EYVOYA list; a brand is never shown as a result on its own.
 */
const BRAND_LIST: [name: string, food: string, say?: string][] = [
  ["Starbucks", "cafes", "star bucks,starbuck,ستاربكس,星巴克,स्टारबक्स,σταρμπακς"],
  ["Gloria Jean's", "cafes", "gloria jeans,gloria jean"], ["The Coffee Club", "cafes", "coffee club"], ["McCafé", "cafes", "mccafe,mc cafe,mac cafe"],
  ["Costa Coffee", "cafes"], ["Tim Hortons", "cafes", "tim horton"], ["Jamaica Blue", "cafes"], ["Dome Cafe", "cafes"], ["Chatime", "cafes", "cha time"], ["Boost Juice", "cafes"],
  ["Domino's", "pizza", "dominos,domino s,domino,dominoes,domino pizza,دومينوز,达美乐,डोमिनोज,ντομινος"], ["Pizza Hut", "pizza", "بيتزا هت,必胜客,पिज़्ज़ा हट"], ["Papa John's", "pizza", "papa johns,papa john"], ["Crust Pizza", "pizza"],
  ["McDonald's", "burger", "mcdonalds,mcdonald s,mcdonald,mac donalds,mc donalds,maccas,macdonalds,ماكدونالدز,麦当劳,मैकडॉनल्ड्स,μακντοναλντς"],
  ["Hungry Jack's", "burger", "hungry jacks,hungry jack"], ["Burger King", "burger", "برجر كنج,汉堡王,बर्गर किंग"], ["Grill'd", "burger", "grilld,grilled burgers"], ["Betty's Burgers", "burger", "bettys burgers"], ["Five Guys", "burger"], ["Wendy's", "burger", "wendys"],
  ["KFC", "chicken", "k f c,kentucky,kentucky fried chicken,كنتاكي,肯德基,केएफसी"], ["Nando's", "chicken", "nandos,nando s"], ["Red Rooster", "chicken"], ["Oporto", "chicken"], ["Popeyes", "chicken"], ["Chicken Treat", "chicken"],
  ["Subway", "sandwich", "sub way,صب واي,赛百味,सबवे"], ["Guzman y Gomez", "mexican", "guzman and gomez,guzman gomez,gyg"], ["Zambrero", "mexican"], ["Taco Bell", "mexican"], ["Chipotle", "mexican"],
  ["Sushi Train", "sushi"], ["Sushi Hub", "sushi"], ["Roll'd", "vietnamese", "rolld"], ["Noodle Box", "noodles"], ["Wagamama", "japanese"],
  ["Krispy Kreme", "dessert", "crispy cream,krispy cream"], ["Baskin Robbins", "dessert", "baskin and robbins"], ["San Churro", "dessert"], ["Gelatissimo", "dessert"], ["Mado", "dessert"], ["Dunkin'", "dessert", "dunkin,dunkin donuts,dunkin doughnuts"],
  ["Bakers Delight", "bakery", "baker s delight"], ["Muffin Break", "bakery"], ["Brumby's", "bakery", "brumbys"], ["Simit Sarayı", "bakery", "simit sarayi"],
];
export type Brand = { name: string; food: string };
const BRANDS = BRAND_LIST.flatMap(([name, food, say]) => [name, ...(say?.split(",") ?? [])].map((p) => ({ phrase: fold(p), name, food })))
  .sort((a, b) => b.phrase.length - a.phrase.length);

/** The well-known brand named in a request, however it was pronounced or spelled; null when none is. */
export function findBrand(text: string): Brand | null {
  const hay = ` ${fold(text)} `;
  const hit = BRANDS.find((b) => (/^[a-z0-9 ]+$/.test(b.phrase) ? hay.includes(` ${b.phrase} `) : hay.includes(b.phrase)));
  return hit ? { name: hit.name, food: hit.food } : null;
}

/** How speech recognition commonly writes a word that was said with an accent or unclearly. */
const VARIANTS: Record<string, string> = Object.fromEntries(Object.entries({
  kebab: "kabab,kebob,kabob,cabab,kabob,kebabs,kababs,kebobs,kabap,kebabı",
  vegetarian: "vegeterian,vegitarian,vegetarien,vegatarian,vegetarians,veg,veggy,vejeterian",
  vegan: "veegan,vigan,vegans,veganer",
  cafe: "caffe,caff,cafay,kafe,kafey,coffe",
  restaurant: "resturant,restarant,restaurent,restraunt,restorant,restoran,restorang",
  halal: "halaal,hallal,helal,halel",
  sushi: "sushie,shushi,susi",
  chinese: "chineese,chinees,chinise",
  japanese: "japaneese,japanees",
  italian: "italien,itallian",
  indian: "indien,indain",
  turkish: "turkis,turkey food,terkish",
  thai: "tie food,tai",
  pizza: "pitza,peetsa,pizzas",
  burger: "burgar,berger,hamburgers",
  takeaway: "take away,take out,takeout",
  bakery: "bakry,bakary",
  dessert: "desert,deserts,desserts shop",
  seafood: "see food,sea food",
  noodles: "noodels,noodle",
}).flatMap(([word, list]) => list.split(",").map((v) => [v, word])));
const PHRASES = Object.keys(VARIANTS).filter((v) => v.includes(" "));

/** Long food-service words; a word one letter away from one of these is taken to be it. */
const KNOWN = "vegetarian restaurant chinese japanese italian mexican vietnamese korean turkish indian seafood bakery dessert breakfast mediterranean takeaway lebanese".split(" ");

/** Number of single-letter changes between two short words, stopping once it passes `max`. */
export function editDistance(a: string, b: string, max = 2): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j]! + 1, cur[j - 1]! + 1, prev[j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[b.length]!;
}

/** Puts imperfectly recognised food-service words right ("kabab" → "kebab"); everything else is left as said. */
export function tidySpeech(text: string): string {
  let out = text;
  for (const p of PHRASES) out = out.replace(new RegExp(`(^|[^\\p{L}])${p}(?![\\p{L}])`, "giu"), `$1${VARIANTS[p]}`);
  return out.replace(/[\p{L}\p{M}]+/gu, (tok) => {
    const w = tok.toLowerCase();
    const known = VARIANTS[w];
    if (known) return known;
    if (w.length < 6 || !/^[a-z]+$/.test(w)) return tok;
    const near = KNOWN.find((k) => k !== w && `${k}s` !== w && k[0] === w[0] && editDistance(w, k, 1) <= 1);
    return near ?? tok;
  });
}

/**
 * Food-service words in the nine other languages, added to the shared voice lexicon:
 * English command word → what people say (comma separated, * also matches longer forms).
 */
export const HOSPITALITY_LEX: Record<string, Record<string, string>> = {
  tr: {
    kebab: "kebap,kebap*,kebab*,döner*", vegan: "vegan,vegan*", halal: "helal,helal*", "fast food": "fast food,hazır yemek", takeaway: "paket servis,paket,gel al", cafes: "kafe,kafe*,kahveci*,kahve dükkan*",
    bar: "bar,meyhane*,birahane*", "fine dining": "şık restoran,lüks restoran,lüks", "family restaurant": "aile restoranı,aile restoran*,aile", pizza: "pizza,pizza*,pizzacı*", burger: "burger,burger*,hamburger*", sushi: "suşi",
  },
  ar: {
    kebab: "كباب,شاورما", vegetarian: "نباتي,نباتية,نباتيين", vegan: "نباتي صرف,فيغن,فيجن,نباتي خالص", halal: "حلال", "fast food": "وجبات سريعة,وجبات سريعه,أكل سريع,فاست فود", takeaway: "طلبات خارجية,سفري,تيك أواي,للخارج",
    cafes: "مقهى,مقاهي,كافيه,كوفي شوب,كافيهات,قهوة", bar: "حانة,بار", "fine dining": "مطعم فاخر,مطاعم فاخرة,فاخر,راقي", "family restaurant": "مطعم عائلي,مطاعم عائلية,عائلي", restaurants: "مطعم,مطاعم",
    asian: "آسيوي,آسيوية", chinese: "صيني,صينية", indian: "هندي,هندية", turkish: "تركي,تركية", bakery: "مخبز,مخابز,فرن", dessert: "حلويات,حلوى", pizza: "بيتزا", burger: "برغر,برجر,همبرغر",
  },
  fr: {
    kebab: "kebab,kebab*", vegan: "végane,végan*,vegan*,végétalien*", halal: "halal", "fast food": "restauration rapide,fast food,fast-food", takeaway: "à emporter,vente à emporter,emporter", cafes: "café,cafés,salon de thé,cafétéria*",
    bar: "bar,bars,bistrot*,brasserie*", "fine dining": "gastronomique,restaurant gastronomique,haut de gamme", "family restaurant": "restaurant familial,restaurants familiaux,familial*", burger: "burger,hamburger*",
  },
  de: {
    kebab: "Kebab,kebab*,döner*", vegan: "vegan,vegan*", halal: "halal", "fast food": "Fast Food,fastfood,schnellimbiss*,imbiss*,schnellrestaurant*", takeaway: "zum Mitnehmen,mitnehmen,außer haus", cafes: "Café,cafés,cafe,kaffeehaus*,kaffeehäuser",
    bar: "Bar,bars,kneipe*", "fine dining": "gehobene Küche,gehoben*,feinschmecker*,gourmet*", "family restaurant": "Familienrestaurant,familienrestaurant*,familienfreundlich*", burger: "Burger,hamburger*",
  },
  es: {
    kebab: "kebab,kebab*", halal: "halal", "fast food": "comida rápida", takeaway: "para llevar,comida para llevar", cafes: "cafetería,cafeterías,café,cafés", bar: "bar,bares,taberna*",
    "fine dining": "alta cocina,restaurante de lujo,de lujo,gourmet", "family restaurant": "restaurante familiar,restaurantes familiares,familiar*",
  },
  it: {
    kebab: "kebab,kebab*", vegan: "vegano,vegana,vegani", halal: "halal", "fast food": "fast food,cibo veloce", takeaway: "da asporto,asporto,da portare via", cafes: "caffetteria,caffetterie,caffè,bar caffè",
    bar: "pub,enoteca*,birreria*", "fine dining": "alta cucina,ristorante raffinato,ristorante di lusso,gourmet", "family restaurant": "ristorante per famiglie,ristorante familiare,per famiglie", burger: "hamburger,burger",
  },
  zh: {
    kebab: "烤肉,烤串,土耳其烤肉", vegan: "纯素,全素", halal: "清真", "fast food": "快餐", takeaway: "外卖,打包,外带", cafes: "咖啡馆,咖啡店,咖啡厅,咖啡", bar: "酒吧", "fine dining": "高级餐厅,高档餐厅,高档,精致餐饮",
    "family restaurant": "家庭餐厅,亲子餐厅", restaurants: "餐厅,餐馆,饭店,饭馆", asian: "亚洲菜,亚洲", chinese: "中餐,中国菜", indian: "印度菜,印度", turkish: "土耳其菜,土耳其", pizza: "披萨,比萨", burger: "汉堡", sushi: "寿司", bakery: "面包店,烘焙", dessert: "甜品,甜点",
  },
  hi: {
    kebab: "कबाब", vegan: "वीगन,वेगन", halal: "हलाल", "fast food": "फास्ट फूड,फ़ास्ट फ़ूड", takeaway: "टेकअवे,टेक अवे,पैक करवाना,पार्सल", cafes: "कैफ़े,कैफे,कॉफी शॉप,कॉफ़ी शॉप,कॉफी", bar: "बार", "fine dining": "फाइन डाइनिंग,शानदार रेस्टोरेंट",
    "family restaurant": "पारिवारिक रेस्टोरेंट,फैमिली रेस्टोरेंट,पारिवारिक", restaurants: "रेस्टोरेंट,रेस्तरां,रेस्टोरेंट्स,भोजनालय", asian: "एशियाई", chinese: "चीनी,चाइनीज़,चाइनीज", indian: "भारतीय,इंडियन", turkish: "तुर्की", pizza: "पिज़्ज़ा,पिज्जा", burger: "बर्गर", bakery: "बेकरी", dessert: "मिठाई,डेज़र्ट",
  },
  el: {
    kebab: "κεμπάπ,κεμπαπ,σουβλάκι*,γύρο*", vegan: "βίγκαν,βιγκαν,αυστηρά χορτοφαγικ*", halal: "χαλάλ,χαλαλ", "fast food": "φαστ φουντ,γρήγορο φαγητό,ταχυφαγείο*", takeaway: "πακέτο,για το σπίτι,σε πακέτο", cafes: "καφετέρια,καφετέριες,καφέ,καφενείο*",
    bar: "μπαρ", "fine dining": "γκουρμέ,πολυτελές εστιατόριο,καλό εστιατόριο", "family restaurant": "οικογενειακό εστιατόριο,οικογενειακ*", restaurants: "εστιατόριο,εστιατόρια,ταβέρνα,ταβέρνες", asian: "ασιατικ*", chinese: "κινέζικ*", indian: "ινδικ*", turkish: "τουρκικ*", pizza: "πίτσα,πίτσες", burger: "μπέργκερ", bakery: "φούρνος,φούρνο*,αρτοποιείο*", dessert: "γλυκό,γλυκά,επιδόρπι*",
  },
};
