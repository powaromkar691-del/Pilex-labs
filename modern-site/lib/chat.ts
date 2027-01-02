import { words, type Chip, type Goal, type Lang, type Topic } from "@/lib/chat-text";
import { industries } from "@/lib/industries";
import { custom, orderLink, product, products, productsIn } from "@/lib/products";
import { PHONE, WHATSAPP } from "@/lib/site";
import { templates } from "@/lib/templates";

// The site's chat helper. It runs in the browser: it works out the language and the
// question, remembers what the visitor has said, and answers from the site's own files.

export type Reply = {
  lang: Lang;
  text: string[];
  list?: string[];
  /** Product slugs to show with their prices. */
  products?: string[];
  links?: { label: string; href: string }[];
  /** Suggested next steps. Each carries its meaning, so it works in every language. */
  chips?: { label: string; does: Intent }[];
  /** Ready-written WhatsApp message, when a person should take over. */
  whatsapp?: string;
};

/** What the chat remembers. It is gone when the page is closed. */
export type Memory = {
  lang: Lang;
  about?: string;
  business?: string;
  goal?: Goal;
  budget?: number;
  /** Products in the last answer, for "the second one". */
  listed?: string[];
  /** What "yes" means right now. */
  offered?: Intent;
  /** What was last shown about the product, for "tell me more". */
  view?: "price" | "included" | "extra";
};

export type Intent =
  | { is: Chip }
  | { is: "business"; id: string }
  | { is: "goal"; id: Goal }
  | { is: "topic"; id: Topic };

/* ---- Understanding ---- */

/** Same spelling for the same word: digits, nukta and nasal marks vary between keyboards. */
const same = (text: string) => text.toLowerCase().normalize("NFC").replace(/[०-९]/g, (d) => String(d.charCodeAt(0) - 0x966))
  .normalize("NFD").replace(/\u093c/g, "").replace(/\u0901/g, "\u0902").normalize("NFC").replace(/[\u200c\u200d]/g, "");
const clean = (text: string) => ` ${same(text).replace(/[’']/g, "").replace(/(\d),(?=\d)/g, "$1").replace(/[^\p{L}\p{M}\p{N}₹]+/gu, " ").trim()} `;

/** True when two words differ by one slip: a wrong, missing, extra or swapped letter. */
function nearly(a: string, b: string) {
  if (a === b) return true;
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  const [x, y] = [a.slice(i), b.slice(i)];
  return x.slice(1) === y.slice(1) || x.slice(1) === y || x === y.slice(1) || (x[0] === y[1] && x[1] === y[0] && x.slice(2) === y.slice(2));
}

/** Looks for any of the comma-separated words or phrases. A trailing * matches longer words too. */
function has(q: string, list: string) {
  const typed = q.trim().split(" ");
  return same(list).split(",").some((word) => {
    if (word.endsWith("*")) return q.includes(" " + word.slice(0, -1));
    if (q.includes(` ${word} `)) return true;
    return word.length >= 6 && /^[a-z]+$/.test(word) && typed.some((t) => t.length >= 5 && nearly(t, word));
  });
}
const count = (q: string, list: string) => same(list).split(",").filter((word) => (word.endsWith("*") ? q.includes(" " + word.slice(0, -1)) : q.includes(` ${word} `))).length;

const HINDI = "है,हैं,हूं,हो,कितना,कितने,कितनी,कीमत,क्या,मुझे,मेरा,मेरी,मेरे,आप,चाहिए,कैसे,में,के,की,को,नहीं,बताओ,बताइए,बताएं,होगा,मिलेगा,और,कौनसा,कौन,सस्ता,दुकान,करना,कहां,कब,करते,सकते,बनवाना,hai,hain,kya,kitna,kitne,kitni,mujhe,mera,meri,mere,aap,chahiye,kaise,batao,bataiye,hoga,milega,konsa,kaunsa,aur,mein,sakte,karna,karni,kab,kahan,banwana,sasta,dukaan,dukan,chahta,karte,rupaye,sabse,sasti,karke,doge,chahte";
const MARATHI = "आहे,आहेत,किती,किंमत,किमत*,काय,मला,माझ*,तुम्ह*,पाहिजे,हवं,हवे,हवी,हवा,कसं,कसे,कशी,कसा,मध्ये,साठी,नाही,सांगा,होईल,मिळ*,आणि,कोणत*,स्वस्त,कुठे,कधी,करता,बनव*,करायच*,चालेल,दाखव*,माहिती,ahe,aahe,aahet,ahet,kiti,kay,mala,maz*,majh*,tumhi,tumch*,pahije,pahijet,havi,hava,kasa,kashi,kase,sathi,madhe,sanga,hoil,milel,ani,aani,konta,konti,konte,swasta,kuthe,kadhi,karta,banav*,karaych*,chalel,dakhva,chapun,chhapun,denar,deta,sagalyat";
const ENGLISH = "the,what,whats,how,do,does,you,your,i,my,for,can,is,are,which,much,it,and,have,need,want,with,please,tell";

/** The language of a message, or undefined when it is too short to say. */
export function languageOf(typed: string): Lang | undefined {
  const q = clean(typed);
  const mr = count(q, MARATHI) + (/ळ| \S+(?:ची|चे|चा|च्या|साठी|मध्ये|वर|ला) /.test(q) ? 1 : 0);
  const hi = count(q, HINDI);
  if (mr || hi) return mr > hi ? "mr" : hi > mr ? "hi" : /[ऀ-ॿ]/.test(q) ? undefined : "hi";
  if (/ (?:बिजने?स|विजिट|व्यवसाय )/.test(q)) return "hi";
  if (/ (?:बिझि?ने?स|व्हि|विझि)/.test(q)) return "mr";
  if (count(q, ENGLISH)) return "en";
  return undefined;
}

const productWords: Record<string, string> = {
  "shopify-store": "shopify,shopify store,शॉपिफाई*,शॉपिफाय*,शॉपीफाय*",
  "online-store": "online store,web store,webstore,online shop,ecommerce,e commerce,ecom,shopping website,shopping site,online dukan,online dukaan,ऑनलाइन स्टोर*,ऑनलाइन स्टोअर*,ऑनलाइन दुकान*,ई कॉमर्स,ईकॉमर्स",
  "landing-page": "landing page,landing,one page,single page,one page website,ek page,लैंडिंग*,लँडिंग*,एक पेज",
  "business-website": "business website,company website,five page*,5 page*,multi page,बिजनेस वेबसाइट*,बिझनेस वेबसाइट*,कंपनी की वेबसाइट",
  "one-module-tool": "one module,one module tool,single module,stock app,stock list,booking sheet,booking system,booking app,booking software,customer register,job card app,वन मॉड्यूल,एक मॉड्यूल,बुकिंग सिस्टम*,बुकिंग सॉफ्टवेयर,बुकिंग सॉफ्टवेअर",
  "operations-suite": "operations suite,operation suite,suite,erp,crm,inventory*,stock management,stock software,manage stock,management software,job card*,billing software,ईआरपी*,ऑपरेशन*,सुइट,सूट,इन्वेंटरी*,स्टॉक मैनेजमेंट,स्टॉक मॅनेजमेंट,स्टॉक सॉफ्टवेयर,स्टॉक सॉफ्टवेअर,जॉब कार्ड*,बिलिंग*",
  "business-card": "business card*,businesscard*,busines card*,bussiness card*,bussines card*,buisness card*,buisnes card*,bisness card*,bizness card*,bijnes card*,bijness card*,visiting card*,visitingcard*,visting card*,vising card*,visitng card*,viziting card*,visiting crad*,name card*,v card,vcard,बिजनेस कार्ड*,बिजनस कार्ड*,बिजिनेस कार्ड*,बिझनेस कार्ड*,बिझनस कार्ड*,बिझिनेस कार्ड*,विजिटिंग कार्ड*,विजिटींग कार्ड*,विझिटिंग कार्ड*,व्हिजिटिंग कार्ड*,व्हिजिटींग कार्ड*,व्हिझिटिंग कार्ड*",
  automation: "automation*,automate*,automatic*,workflow*,auto reply,reminder*,ऑटोमेशन*,ऑटोमेट*,ऑटोमैटिक*,ऑटोमॅटिक*",
};
const businessWords: Record<string, string> = {
  garages: "garage*,mechanic*,workshop,service centre*,service center*,car service,car wash,bike service,vehicle*,गैराज*,गैरेज*,गॅरेज*,गॅरॅज*,मैकेनिक*,मेकॅनिक*,सर्विस सेंटर*",
  salons: "salon*,saloon*,parlour*,parlor*,barber*,spa,beauty,clinic*,doctor*,dentist*,appointment*,सैलून*,सलून*,पार्लर*,क्लिनिक*,दवाखाना*,अपॉइंटमेंट*",
  restaurants: "restaurant*,cafe*,café*,hotel*,dhaba,bakery,food,menu,mess,रेस्टोरेंट*,रेस्तरां*,रेस्टॉरंट*,होटल*,हॉटेल*,कैफे*,कॅफे*,ढाबा*,बेकरी*",
  distributors: "distribut*,wholesal*,supplier*,dealer*,godown*,warehouse*,डिस्ट्रीब्यूटर*,डिस्ट्रिब्युटर*,होलसेल*,थोक*,घाऊक*,गोदाम*",
  professional: "consultant*,lawyer*,advocate*,accountant*,agency,architect*,professional service*,freelanc*,coaching,classes,वकील*,एजेंसी*,एजन्सी*,कोचिंग*,क्लासेस*,सीए",
  retail: "retail*,shop,shops,kirana,grocery,boutique,clothes,clothing,medical store,local store,dukaan,dukan,दुकान*,किराना*,कपड़े*,कपडे*,बुटीक*,मेडिकल*",
};
const goalWords: Record<Goal, string> = {
  sell: "sell,selling,sell online,bechna,bechne,vikne,vikaycha,vikaychay,बेचना,बेचने,बेचनी,विकायच*,विकण*,विक्री*,बिक्री*",
  manage: "software*,stock,system,manage*,सॉफ्टवेयर*,सॉफ्टवेअर*,स्टॉक*,सिस्टम*,संभाल*,सांभाळ*",
  automate: "repeat work,follow up*,followup*,auto,अपने आप,आपोआप",
  online: "website,website*,web site,site,enquiries,more customers,get found,वेबसाइट*,वेबसाईट*,साइट",
};

const COST = "price*,pricing,cost*,rate,rates,charge*,fee,fees,how much,keemat,kimat,kimmat,paisa,paise,daam,kharcha,kharch,kitne ka,kitne ki,kitne me*,kitna lagega,kitna,कीमत*,किंमत*,किमत*,दाम*,खर्च*,पैसे,पैसा,कितने का,कितने की,कितने में,कितना,कितनी,कितीला,किती,kiti,रेट*";
const INCLUDED = "include*,whats in,what do i get,what will i get,feature*,kya milega,kya kya,kay milel,kay kay,details,offer*,शामिल,समाविष्ट,क्या मिलेगा,क्या क्या,काय मिळ*,काय काय,फीचर*";
const EXTRA = "extra,extra cost*,not included,hidden,separate*,alag se,vegla,अलग से,अलग खर्च,वेगळा खर्च*,वेगळे,छुपा*,लपलेल*";

const topicWords: [Topic, string][] = [
  ["language", "language*,speak hindi,speak marathi,speak english,भाषा*"],
  ["siteOnly", "without domain,without hosting,only website,website only,just the website,own domain,own hosting,my domain,my hosting,खुद का डोमेन,स्वतःचं डोमेन"],
  ["ranking", "guarantee*,first page,rank,ranking,rankings,number one,top of google,रैंक*,रँक*,गारंटी,हमी,नंबर वन"],
  ["seo", "seo,google search,search engine,एसईओ,गूगल*,गुगल*"],
  ["domain", "domain,domains,domain name,डोमेन*,डोमेनच*"],
  ["hosting", "hosting,host,server,होस्टिंग*,सर्वर*,सर्व्हर*"],
  ["ownership", "who owns,who will own,own the,ownership,source code,my code,handover,मालिक*,मालकी*,सोर्स कोड,कोड किसका,कोड कोणाचा"],
  ["fees", "subscription*,api charge*,third party,shopify fee*,shopify charge*,shopify plan,सब्सक्रिप्शन*"],
  ["after", "maintenance,maintain*,after launch,support,website care,update my,updates,मेंटेनेंस,मेंटेनन्स,देखभाल*,सपोर्ट*,बाद में,नंतर"],
  ["time", "how long,timeline*,how many days,delivery time,deadline,when will,how soon,how much time,kitne din,kitna time,kitna samay,kab tak,kiti divas,kiti vel,kadhi,कितने दिन,कितना समय,कितना टाइम,कब तक,कब,किती दिवस,किती वेळ,कधी*"],
  ["discount", "discount*,offer price,negotiat*,best price,last price,kam karo,kami kara,छूट,डिस्काउंट*,सवलत*,कम करो,कमी करा"],
  ["payment", "payment*,pay,debit card*,credit card*,डेबिट कार्ड*,क्रेडिट कार्ड*,advance,installment*,instalment*,emi,upi,milestone*,पेमेंट*,एडवांस,ॲडव्हान्स,अॅडव्हान्स,किस्त*,हप्त*"],
  ["app", "mobile app,android,ios,iphone app,play store,app store,मोबाइल ऐप,मोबाईल ॲप,मोबाइल ॲप,मोबाईल अॅप,एंड्रॉयड,अँड्रॉइड"],
  ["bot", "sutradhar,sutradhara,your name,tumcha nav,aapka naam,सूत्रधार*,आपका नाम,तुमचं नाव,तुझं नाव,are you a bot,are you ai,are you human,are you real,robot,who are you,kaun ho,kon ahes,तुम कौन,आप कौन,तुम्ही कोण,तू कोण,रोबोट"],
  ["chatbot", "chatbot,chat bot,चैटबॉट,चॅटबॉट"],
  ["notListed", "wedding card*,id card*,greeting card*,invitation card*,menu card*,शादी का कार्ड*,लग्नाच* कार्ड,logo*,branding,brochure*,poster*,social media,digital marketing,ads,लोगो*"],
  ["design", "design,designs,template*,theme,themes,sample website*,डिजाइन*,डिझाइन*,डिझाईन*,टेम्पलेट*"],
  ["demo", "demo,demos,portfolio,example,examples,previous work,past work,try it,trial,डेमो*,नमूना,नमुना,पहले का काम,आधीच काम"],
  ["location", "where are you,location,address,which city,office,kidhar,kahan ho,kuthe,पता,पत्ता,कहां,कुठे,ऑफिस*"],
  ["softwarePrice", "how is software priced,how is custom software priced,software estimate"],
  ["custom", "custom,something else,web application*,web app,dashboard*,portal,database,admin panel,डैशबोर्ड,डॅशबोर्ड,कस्टम"],
];

/** Another kind of card, or paying by card: never our business card. */
const OTHER_CARD = / (?:job|debit|credit|atm|id|identity|sim|menu|pan|aadhaa?r|gift|loyalty|membership|wedding|marriage|shaadi|shadi|greeting|invitation|rate|report|जॉब|डेबिट|क्रेडिट|एटीएम|आधार|पैन|पॅन|मेनू|शादी का|लग्नाच\S*) (?:cards?|कार्ड\S*) | card (?:payment|machine|swipe) /;
const BARE_CARD = / (?:cards?|कार्ड\S*) /;
const PRINT = "print,prints,printed,printing,chapwana,chapwani,chapai,chhapai,chapun,chhapun,छाप*,छपवा*,छपाई*,प्रिंट,प्रिंटिंग*,प्रिंट करके,deliver,delivery,courier,डिलीवरी,डिलिव्हरी";
const CARD_DETAIL = "qr*,क्यूआर*,pdf,file,files,फाइल*,revision*,changes,both sides,front and back,receive,design*,डिजाइन*,डिझाइन*,डिझाईन*,sample*";
const CHEAPEST = "cheapest,lowest price,sabse sast*,sagalyat swast*,sarvat swast*,सबसे सस्त*,सबसे कम कीमत*,सगळ्यात स्वस्त*,सर्वात स्वस्त*";

const YES = "yes,yeah,yep,ok,okay,sure,please,haan,han,ha,haa,ji,ho,hoy,chalel,theek hai,thik hai,thik ahe,हां,हाँ,हा,जी,हो,होय,ठीक,ठीक है,ठीक आहे,चालेल,नक्की,ज़रूर,बताओ,बताइए,सांगा";
const NO = "no,nope,not now,nahi,nahin,nako,नहीं,नही,नाही,नको";
const PERSON = "talk to a person,real person,a person,human,agent,call,call me,phone number,contact*,whatsapp number,speak to,talk to,baat karni,baat karna,bolaych*,संपर्क*,बात करनी,बात करना,बात करूं,बोलायच*,फोन नंबर,कॉल*";
const ORDER = "how do i order,how to order,order,place an order,want to order,buy,book it,order kar*,order kaise,start a project,ऑर्डर*,खरीद*,विकत*";
const CHOOSE = "which product,what do i need,which one,help me choose,suggest*,recommend*,konsa,kaunsa,konta,konti,best for me,right for me,कौनसा,कौन सा,कौन सी,कोणत*,सुझाव*,सुचव*,सही है,योग्य";
const COMPARE = "difference*,compare*,comparison,vs,versus,better between,or which,farak,fark,फर्क*,फरक*,अंतर,तुलना*";
const CHEAPER = "cheap,cheaper,cheapest,less expensive,lower price,sasta,saste,swasta,swast,kam price,सस्ता*,सस्ते,सस्ती,स्वस्त*";
const BIGGER = "bigger,better one,advanced,larger,more features,upgrade,next level,bada,mothe,motha,बड़ा*,बड़ी*,मोठ*";
const MORE = "more,tell me more,more details,more info,explain,aur batao,ajun sanga,और बताओ,और बताइए,और जानकारी,विस्तार,अजून*,आणखी*,अधिक*";
const BUDGET = "budget,under,below,within,less than,upto,up to,se kam,ke andar,andar,paryant,बजट*,बजेट*,के अंदर,अंदर,से कम,तक,पर्यंत,पेक्षा कमी,च्या आत";
const ordinals = ["first,first one,1st,pehla,pehle wala,pahila,पहला,पहली,पहले वाला,पहिला,पहिली,पहिलं,पहिले", "second,second one,2nd,dusra,doosra,दूसरा,दूसरी,दूसरे,दुसरा,दुसरी,दुसरं,दुसरे", "third,third one,3rd,teesra,tisra,तीसरा,तीसरी,तिसरा,तिसरी,तिसरं", "fourth,fourth one,4th,chautha,चौथा,चौथी,चौथं"];

const amount = (price: string) => Number(price.replace(/\D/g, ""));
const rupees = (n: number) => "₹" + n.toLocaleString("en-IN");

/** "under 5,000", "budget 10k", "₹20,000", "मेरा बजट २० हजार है" */
function budgetIn(typed: string, q: string): number | undefined {
  const text = same(typed).replace(/,(?=\d)/g, "");
  if (!has(q, BUDGET) && !/₹|\brs\b|\binr\b|rupaye|rupees|रुपय|रुपए|रुपये/.test(text) && !/^\s*\d{4,7}\s*$/.test(text)) return undefined;
  const sums = [...text.matchAll(/(\d+(?:\.\d+)?)\s*(k|thousand|hazaa?r|hajaa?r|lakhs?|lacs?|हजार|लाख)?(?![\p{L}\p{M}\d])/gu)]
    .map(([, n, unit = ""]) => Number(n) * (/^la|लाख/.test(unit) ? 100000 : unit ? 1000 : 1));
  const top = Math.max(0, ...sums);
  return top >= 100 ? Math.round(top) : undefined;
}

/* ---- Answering ---- */

/** Products that do the same kind of job, cheapest first. */
const ladders = [["landing-page", "business-website"], ["online-store", "shopify-store"], ["one-module-tool", "operations-suite"], ["automation"], ["business-card"]];
const forGoal: Record<Goal, string[]> = { online: ["business-website", "landing-page"], sell: ["online-store", "shopify-store"], manage: ["operations-suite", "one-module-tool"], automate: ["automation"] };
const care = /₹999.*?(?= a month)/.exec(custom.find(([name]) => name === "Monthly website care")![1])![0];

export const businessName = (id: string, lang: Lang) => words[lang].businesses[id]?.name ?? industries.find((i) => i.id === id)!.name;

/** A WhatsApp message with the question and what the visitor has already told the chat. */
function message(memory: Memory, question = "") {
  const w = words[memory.lang].message;
  const facts = [
    question && `${w.question}: ${question}`,
    memory.about && `${w.product}: ${product(memory.about).name}`,
    memory.business && `${w.business}: ${businessName(memory.business, memory.lang)}`,
    memory.budget && `${w.budget}: ${rupees(memory.budget)}`,
  ].filter(Boolean);
  return `${WHATSAPP}?text=${encodeURIComponent([w.start, ...facts].join("\n"))}`;
}

type Turn = { reply: Reply; memory: Memory };

export function greet(memory: Memory): Reply {
  const w = words[memory.lang];
  const does: Chip[] = memory.about ? ["included", "price", "order", "person"] : ["prices", "which", "order", "person"];
  return { lang: memory.lang, text: [memory.about ? w.greetingOn(product(memory.about).name) : w.greeting], chips: does.map((is) => ({ label: w.chips[is], does: { is } })) };
}

/** True for messages that should stay in the browser: phone numbers and email addresses. */
export const isPrivate = (typed: string) => /\S+@\S+\.\S+/.test(typed) || /(?:\d[\s-]?){10,}/.test(same(typed));

export type Written = { language: Lang; paragraphs: string[]; products: string[]; next: Chip[]; person: boolean };

/** Turns an AI answer into a reply. Names, prices and links still come from the site, not from the AI. */
export function written(ai: Written, memory: Memory, typed: string): Turn {
  const lang = ai.language in words ? ai.language : memory.lang;
  const listed = ai.products.filter((slug) => products.some((p) => p.slug === slug));
  const after: Memory = { ...memory, lang, about: listed[0] ?? memory.about, listed: listed.length > 1 ? listed : memory.listed, offered: undefined };
  return {
    memory: after,
    reply: {
      lang, text: ai.paragraphs, products: listed.length ? listed : undefined,
      chips: ai.next.filter((is) => is in words[lang].chips).map((is) => ({ label: words[lang].chips[is], does: { is } as Intent })),
      whatsapp: ai.person ? message(after, typed) : undefined,
    },
  };
}

/** Answers one meaning: a tapped suggestion, or what a typed question came down to. */
export function run(intent: Intent, before: Memory, typed = ""): Turn {
  const memory: Memory = { ...before, offered: undefined };
  const w = words[memory.lang];
  const chips = (...list: (Chip | false | undefined | "")[]) => list.filter((is): is is Chip => !!is).map((is) => ({ label: w.chips[is], does: { is } as Intent }));
  const done = (reply: Omit<Reply, "lang">): Turn => {
    if (reply.products && reply.products.length > 1) memory.listed = reply.products;
    return { reply: { lang: memory.lang, ...reply }, memory };
  };
  const about = memory.about ? product(memory.about) : undefined;
  const local = (slug: string) => w.products[slug];
  const ladder = about && ladders.find((l) => l.includes(about.slug))!;
  const step = about && ladder ? ladder.indexOf(about.slug) : 0;

  switch (intent.is) {
    case "prices":
      memory.offered = { is: "which" };
      return done({ text: [w.prices], products: products.map((p) => p.slug), links: [{ label: w.estimate, href: "/pricing" }], chips: chips("which", "hosting", "order") });

    case "price": {
      if (!about) return run({ is: "prices" }, before);
      memory.view = "price";
      memory.offered = { is: "included" };
      return done({ text: [w.priceOf(about.name, about.price, about.upTo), w.wantIncluded], products: [about.slug], chips: chips("included", "extra", (step > 0) && "cheaper", "order") });
    }
    case "included": {
      if (!about) return run({ is: "prices" }, before);
      memory.view = "included";
      memory.offered = { is: "order" };
      return done({ text: [w.includes(about.name)], list: local(about.slug).includes, products: [about.slug], chips: chips("price", "extra", "order") });
    }
    case "extra": {
      if (!about) return run({ is: "hosting" }, before);
      memory.view = "extra";
      memory.offered = { is: "order" };
      return done({ text: [w.notIncluded(local(about.slug).separate), ...(about.sizes ? [w.sizes] : [])], list: about.sizes?.map((s) => `${s.name}: ${s.price}`), chips: chips("price", "included", "order") });
    }
    case "cheaper": {
      if (!about && memory.listed?.length) return run({ is: "price" }, { ...memory, about: [...memory.listed].sort((a, b) => amount(product(a).price) - amount(product(b).price))[0] });
      if (!about) return run({ is: "prices" }, before);
      if (step === 0) return done({ text: [w.cheapest(about.name)], products: [about.slug], chips: chips("prices", "order", "person") });
      const slug = ladder![step - 1];
      memory.about = slug;
      memory.offered = { is: "included" };
      return done({ text: [w.cheaperIs(product(slug).name, about.name), local(slug).summary], products: [slug], chips: chips("included", "bigger", "order") });
    }
    case "bigger": {
      if (!about) return run({ is: "prices" }, before);
      const slug = ladder![step + 1];
      if (!slug) return done({ text: [w.biggest(about.name)], products: [about.slug], whatsapp: message(memory, typed) });
      memory.about = slug;
      memory.offered = { is: "included" };
      return done({ text: [w.biggerIs(product(slug).name, about.name), local(slug).summary], products: [slug], chips: chips("included", "cheaper", "order") });
    }
    case "compare": {
      const two = memory.listed && memory.listed.length === 2 && (!about || memory.listed.includes(about.slug)) ? memory.listed : ladder && ladder.length > 1 ? ladder : undefined;
      if (!two) return done({ text: [w.compareWhich], products: products.map((p) => p.slug) });
      memory.offered = { is: "which" };
      return done({ text: [w.compare, ...(memory.business ? [] : [w.compareHelp])], list: two.map((slug) => `${product(slug).name}: ${local(slug).summary}`), products: two, chips: chips("which", "order") });
    }

    case "which": {
      if (!memory.business) return done({ text: [w.askBusiness], chips: industries.map((i) => ({ label: businessName(i.id, memory.lang), does: { is: "business", id: i.id } })) });
      if (!memory.goal) return done({ text: [w.askGoal], chips: (Object.keys(w.goals) as Goal[]).map((id) => ({ label: w.goals[id], does: { is: "goal", id } })) });
      return recommend();
    }
    case "business": {
      memory.business = intent.id;
      if (memory.goal || memory.budget) return recommend();
      return done({ text: [w.askGoalFor(businessName(intent.id, memory.lang))], chips: (Object.keys(w.goals) as Goal[]).map((id) => ({ label: w.goals[id], does: { is: "goal", id } })) });
    }
    case "goal":
      memory.goal = intent.id;
      return recommend();

    case "order":
      return done(about
        ? { text: [w.orderOf(about.name)], links: [{ label: w.orderThis(about.name), href: orderLink(about.name) }], chips: chips("price", "included", "person") }
        : { text: [w.order], links: [{ label: w.openOrder, href: "/contact" }], chips: chips("which", "prices", "person") });
    case "person":
      return done({ text: [w.person(PHONE)], whatsapp: message(memory, typed) });

    case "hosting": case "domain": case "design": case "demo": case "ranking":
      return run({ is: "topic", id: intent.is }, before, typed);

    case "topic": {
      const { id } = intent;
      const text = [w.topics[id]];
      const faqLink = [{ label: w.allFaqs, href: "/pricing#faq" }];
      if (id === "after") return done({ text: [...text, w.care(care)], links: faqLink, chips: chips("price", "order") });
      if (id === "design") return done({ text, list: templates.map((t) => t.name), links: [{ label: w.seeDesigns, href: "/templates" }], chips: chips("price", "order") });
      if (id === "demo") return done({ text, links: [{ label: w.openDemos, href: "/work" }], chips: chips("prices", "order") });
      if (id === "location") return done({ text, links: [{ label: w.studio, href: "/about" }], whatsapp: message(memory) });
      if (id === "custom") return done({ text, links: [{ label: w.askCustom, href: orderLink("Something custom") }], whatsapp: message(memory, typed) });
      if (id === "softwarePrice") return done({ text, links: [{ label: w.estimate, href: "/pricing" }], chips: chips("prices", "order") });
      if (id === "bot" || id === "language") return done({ text, chips: chips("prices", "which", "person") });
      if (id === "discount") return done({ text: about ? [w.priceOf(about.name, about.price, about.upTo), ...text] : text, chips: chips(step > 0 && "cheaper"), whatsapp: message(memory, typed) });
      if (["time", "payment", "app", "chatbot", "notListed"].includes(id)) return done({ text, whatsapp: message(memory, typed), chips: chips("prices") });
      return done({ text, links: faqLink, chips: chips(id !== "hosting" && "hosting", id !== "domain" && "domain", id === "seo" && "ranking", about ? "order" : "prices") });
    }
  }

  /** Puts together the business, the goal and the budget the visitor has mentioned. */
  function recommend(): Turn {
    const { business, goal, budget } = memory;
    const all = goal ? forGoal[goal] : industries.find((i) => i.id === business)?.start ?? ["business-website", "one-module-tool"];
    const fits = budget ? all.filter((slug) => amount(product(slug).price) <= budget) : all;
    const [best, ...rest] = fits.length ? fits : [...all].sort((a, b) => amount(product(a).price) - amount(product(b).price)).slice(0, 1);
    const p = product(best);
    memory.about = best;
    memory.offered = { is: "included" };
    const said = { business: business && businessName(business, memory.lang), goal: goal && w.goals[goal], budget: budget ? rupees(budget) : undefined };
    const text = fits.length ? [w.recommend({ ...said, name: p.name })] : [w.over({ budget: rupees(budget!), name: p.name, price: p.price })];
    text.push(local(best).summary);
    if (rest.length) text.push(w.also);
    return done({ text, products: [best, ...rest], links: business ? [{ label: w.moreFor(businessName(business, memory.lang)), href: "/solutions#" + business }] : undefined, chips: chips("included", rest.length > 0 && "compare", "order") });
  }
}

/** Answers a typed question, using what was said before. */
export function answer(typed: string, before: Memory): Turn {
  const q = clean(typed);
  const memory: Memory = { ...before };
  const short = q.trim().split(" ").length;

  // "in Marathi please" changes the language; otherwise follow the language they write in.
  const wants: Lang | undefined = short <= 6 ? (has(q, "marathi,marathit,मराठी,मराठीत") ? "mr" : has(q, "hindi,हिंदी,हिन्दी") ? "hi" : has(q, "english,इंग्लिश,इंग्रजी,अंग्रेजी") ? "en" : undefined) : undefined;
  // "हो" alone is a Marathi yes, not Hindi.
  memory.lang = wants ?? (short === 1 && has(q, YES) ? undefined : languageOf(typed)) ?? memory.lang;
  const w = words[memory.lang];
  const say = (text: string, more: Partial<Reply> = {}): Turn => ({ reply: { lang: memory.lang, text: [text], ...more }, memory: { ...memory, offered: undefined } });
  const starters: Reply["chips"] = (["prices", "which", "person"] as const).map((is) => ({ label: w.chips[is], does: { is } }));

  if (isPrivate(typed)) return say(w.contactSafe, { links: [{ label: w.openOrder, href: "/contact" }], whatsapp: message(memory) });

  const topics = topicWords.filter(([, list]) => has(q, list)).map(([id]) => id);
  if (wants && !topics.length && short <= 4) return say(w.switched, { chips: starters });
  if (wants && !topics.some((id) => id !== "language")) return run({ is: "topic", id: "language" }, memory);

  // Short replies that only make sense because of what came before.
  if (short <= 3 && memory.offered && has(q, YES) && !has(q, MORE)) return run(memory.offered, memory);
  if (short <= 2 && has(q, YES) && !has(q, MORE)) return say(w.okay, { chips: starters });
  if (short <= 2 && has(q, NO)) return say(w.noProblem, { chips: starters });

  // Which products, business, goal and budget does this mention?
  const chosen = (Object.keys(w.goals) as Goal[]).find((id) => clean(w.goals[id]) === q);
  if (chosen) return run({ is: "goal", id: chosen }, memory);
  const named = Object.keys(productWords).filter((slug) => has(q, productWords[slug]));
  if (!named.length && (BARE_CARD.test(q) || has(q, "printing,छपाई*")) && !OTHER_CARD.test(q)) named.push("business-card");
  const nth = short <= 6 && memory.listed ? ordinals.findIndex((list) => has(q, list)) : -1;
  if (!named.length && nth >= 0 && memory.listed![nth]) named.push(memory.listed![nth]);
  const business = industries.find((i) => q.includes(clean(i.name)))?.id ?? Object.keys(w.businesses).find((id) => q.includes(clean(w.businesses[id].name))) ?? Object.keys(businessWords).find((id) => has(q, businessWords[id]));
  const goal = (Object.keys(goalWords) as Goal[]).find((id) => has(q, goalWords[id]));
  const budget = budgetIn(typed, q);
  if (business) memory.business = business;
  if (budget) memory.budget = budget;

  const website = goal === "online" || named.some((slug) => productsIn("websites").some((p) => p.slug === slug));
  const card = named.includes("business-card") || (!named.length && !goal && !business && memory.about === "business-card");
  if (card && !has(q, COMPARE) && !(OTHER_CARD.test(q))) {
    const both = named.length > 1 ? named : website ? ["business-card", "business-website", "landing-page"] : undefined;
    const reply = (text: string[]): Turn => ({
      reply: { lang: memory.lang, text, products: both ?? ["business-card"], chips: (["included", "order"] as const).map((is) => ({ label: w.chips[is], does: { is } })) },
      memory: { ...memory, about: "business-card", listed: both ?? memory.listed, offered: { is: "included" } },
    });
    if (has(q, PRINT)) return reply([w.cardPrint]);
    if (has(q, "logo*,लोगो*")) return reply([w.products["business-card"].summary, w.products["business-card"].separate]);
    if (both) return reply([w.cardAnd]);
    if (has(q, CARD_DETAIL) && !has(q, COST)) return run({ is: "included" }, { ...memory, about: "business-card" });
    if (topics[0] === "design") topics.shift();
  }
  if (has(q, CHEAPEST) && !named.length) {
    const list = [...(goal === "online" ? productsIn("websites") : goal === "manage" ? productsIn("software") : products)].sort((a, b) => amount(a.price) - amount(b.price));
    return run({ is: "price" }, { ...memory, about: list[0].slug });
  }

  const timed = topics.includes("time");
  const priced = !timed && has(q, COST) && !(topics.length > 0 && !named.length);
  const included = has(q, INCLUDED);

  if (has(q, COMPARE) || (named.length === 2 && / or | ya | ki | या | की | किंवा /.test(q))) {
    named.sort((a, b) => amount(product(a).price) - amount(product(b).price));
    const pair = named.length >= 2 ? named.slice(0, 2) : named.length === 1 && memory.about && memory.about !== named[0] ? [memory.about, named[0]] : undefined;
    if (pair) return run({ is: "compare" }, { ...memory, about: pair[1], listed: pair });
    if (named.length === 1) return run({ is: "compare" }, { ...memory, about: named[0], listed: undefined });
    return run({ is: "compare" }, memory);
  }

  // How things work. Two questions in one message get both answers.
  if (topics.length) {
    if (named.length) memory.about = named[0];
    const first = run({ is: "topic", id: topics[0] }, memory, typed);
    const second = topics[1] && topics[0] !== "bot" && !(topics[0] === "ranking" && topics[1] === "seo") && !(topics[0] === "siteOnly") && !(topics[0] === "language") ? w.topics[topics[1]] : undefined;
    const price = named.length && priced && topics[0] !== "discount" ? product(named[0]) : undefined;
    first.reply.text = [...(price ? [w.priceOf(price.name, price.price, price.upTo)] : []), ...first.reply.text, ...(second && !price ? [second] : [])];
    if (second && !price) first.reply.chips = first.reply.chips?.filter((c) => c.does.is !== topics[1]);
    if (price) first.reply.products = [price.slug];
    return first;
  }

  if (named.length) {
    memory.about = named[0];
    if (has(q, ORDER)) return run({ is: "order" }, memory);
    if (named.length > 1 && !included) return run({ is: "compare" }, { ...memory, listed: named.slice(0, 2) });
    if (included) return run({ is: "included" }, memory);
    if (has(q, EXTRA)) return run({ is: "extra" }, memory);
    if (priced) return run({ is: "price" }, memory);
    const p = product(named[0]);
    return { reply: { lang: memory.lang, text: [w.products[p.slug].summary, w.wantIncluded], products: [p.slug], chips: (["included", "price", "order"] as const).map((is) => ({ label: w.chips[is], does: { is } })) }, memory: { ...memory, offered: { is: "included" }, view: undefined } };
  }

  if (has(q, PERSON)) return run({ is: "person" }, memory);

  // "something cheaper", "a bigger one", "tell me more" are about the last product.
  if ((memory.about || memory.listed) && !business) {
    if (has(q, CHEAPER)) return run({ is: "cheaper" }, memory);
    if (has(q, BIGGER)) return run({ is: "bigger" }, memory);
  }

  if (budget || business) {
    if (goal) memory.goal = goal;
    else if (budget && !business && !memory.goal && memory.about) memory.goal = (Object.keys(forGoal) as Goal[]).find((id) => forGoal[id].includes(memory.about!));
    if (business && !memory.goal && !memory.budget) return run({ is: "business", id: business }, memory);
    if (memory.goal || memory.business) return run(memory.goal ? { is: "goal", id: memory.goal } : { is: "business", id: memory.business! }, memory);
    const fits = products.filter((p) => amount(p.price) <= budget!).sort((a, b) => amount(b.price) - amount(a.price)).map((p) => p.slug);
    const low = [...products].sort((a, b) => amount(a.price) - amount(b.price))[0];
    return fits.length
      ? { reply: { lang: memory.lang, text: [w.inBudget(rupees(budget!)), w.askBusiness], products: fits, chips: starters.slice(1) }, memory: { ...memory, listed: fits, offered: { is: "which" } } }
      : say(w.lowest(rupees(budget!), low.price), { products: [low.slug], whatsapp: message(memory, typed) });
  }

  if (!goal && / prices | price list | all | sab | saglya | सभी | सब | सर्व | सगळ/.test(q) && priced) return run({ is: "prices" }, memory);
  if (memory.about && has(q, EXTRA)) return run({ is: "extra" }, memory);
  if (has(q, CHOOSE)) { if (goal) memory.goal = goal; return run({ is: "which" }, memory); }
  if (has(q, ORDER)) return run({ is: "order" }, memory);

  if (goal === "sell" || goal === "automate") return run({ is: "goal", id: goal }, memory);
  if (goal) {
    memory.goal = goal;
    if ((memory.business || memory.budget) && !priced) return run({ is: "goal", id: goal }, memory);
    const list = productsIn(goal === "online" ? "websites" : "software").map((p) => p.slug);
    return { reply: { lang: memory.lang, text: [goal === "online" ? w.websites : w.software, ...(memory.business ? [] : [w.askBusiness])], products: list, chips: (["which", "hosting", goal === "online" ? "design" : "demo"] as const).map((is) => ({ label: w.chips[is], does: { is } })) }, memory: { ...memory, about: list.includes(memory.about ?? "") ? memory.about : undefined, listed: list, offered: { is: "which" } } };
  }

  if (included) return run({ is: "included" }, memory);
  if (has(q, EXTRA)) return run({ is: "extra" }, memory);
  if (priced) return run({ is: "price" }, memory);
  if (has(q, CHEAPER)) return run({ is: "prices" }, memory);
  if (memory.about && has(q, MORE) && short <= 5) return run({ is: memory.view === "included" ? "extra" : "included" }, memory);
  if (has(q, "products,services,service,what do you do,what do you sell,kya karte,kay karta,क्या करते,क्या बेचते,काय करता,काय विकता,सेवा*,प्रोडक्ट*,प्रॉडक्ट*")) return say(w.sells, { products: products.map((p) => p.slug), chips: starters.slice(1) });
  if (has(q, "thanks,thank you,thank u,thx,dhanyawad,dhanyavad,shukriya,धन्यवाद,शुक्रिया,आभार*")) return say(w.thanks, { links: [{ label: w.openOrder, href: "/contact" }] });
  if (has(q, "hi,hii,hello,hey,namaste,namaskar,good morning,good evening,नमस्ते,नमस्कार,हैलो,हॅलो")) return say(w.hello, { chips: starters });
  if (memory.offered && has(q, YES) && short <= 5) return run(memory.offered, memory);

  return say(memory.about ? w.unknownAbout(product(memory.about).name) : w.unknown, { whatsapp: message(memory, typed), chips: starters.slice(0, 2) });
}
