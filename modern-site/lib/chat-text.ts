import { faqs } from "@/lib/pricing";
import { products } from "@/lib/products";

// What the chat says, in English, Hindi and Marathi. Prices are never typed here:
// they are passed in from lib/products. When a product or FAQ changes on the site,
// change its Hindi and Marathi lines below too.

export type Lang = "en" | "hi" | "mr";
export const langs: { id: Lang; label: string }[] = [{ id: "en", label: "English" }, { id: "hi", label: "हिंदी" }, { id: "mr", label: "मराठी" }];

export type Topic = "siteOnly" | "domain" | "hosting" | "seo" | "ranking" | "softwarePrice" | "ownership" | "after" | "time" | "payment"
  | "design" | "demo" | "discount" | "custom" | "app" | "chatbot" | "notListed" | "language" | "location" | "bot" | "fees";
export type Goal = "online" | "sell" | "manage" | "automate";
export type Chip = "prices" | "which" | "order" | "person" | "price" | "included" | "extra" | "hosting" | "domain" | "design" | "demo" | "ranking" | "cheaper" | "bigger" | "compare";
type ProductText = { line: string; summary: string; includes: string[]; separate: string };

type Words = {
  title: string; subtitle: string; thinking: string; placeholder: string; send: string; close: string; you: string; log: string; langs: string;
  from: (price: string) => string;
  whatsapp: string; openOrder: string; orderThis: (name: string) => string; estimate: string; seeDesigns: string; openDemos: string; allFaqs: string; studio: string; askCustom: string; moreFor: (name: string) => string;
  chips: Record<Chip, string>;
  greeting: string; greetingOn: (name: string) => string; hello: string; switched: string; thanks: string; okay: string; noProblem: string;
  prices: string; websites: string; software: string; sells: string;
  priceOf: (name: string, price: string, upTo?: string) => string;
  notIncluded: (what: string) => string; includes: (name: string) => string; sizes: string; wantIncluded: string; wantOrder: string;
  askBusiness: string; askGoal: string; askGoalFor: (business: string) => string; goals: Record<Goal, string>;
  recommend: (o: { business?: string; goal?: string; budget?: string; name: string }) => string; also: string; over: (o: { budget: string; name: string; price: string }) => string;
  inBudget: (budget: string) => string; lowest: (budget: string, price: string) => string;
  cheaperIs: (name: string, was: string) => string; cheapest: (name: string) => string; biggerIs: (name: string, was: string) => string; biggest: (name: string) => string;
  compare: string; compareWhich: string; compareHelp: string;
  cardPrint: string; cardAnd: string;
  order: string; orderOf: (name: string) => string; person: (phone: string) => string; contactSafe: string; unknown: string; unknownAbout: (name: string) => string;
  topics: Record<Topic, string>; care: (price: string) => string;
  businesses: Record<string, { name: string; need: string }>;
  products: Record<string, ProductText>;
  message: { start: string; question: string; product: string; business: string; budget: string };
};

const faq = (start: string) => faqs.find((f) => f.q.startsWith(start))!.a;

const en: Words = {
  title: "Sutradhar", subtitle: "Your guide to Knotframe", thinking: "Sutradhar is writing", placeholder: "Type your question", send: "Send question", close: "Close chat", you: "You asked:", log: "Conversation", langs: "Language",
  from: (price) => `From ${price}`,
  whatsapp: "Ask on WhatsApp", openOrder: "Open the order form", orderThis: (name) => `Order the ${name}`, estimate: "Estimate a price", seeDesigns: "See the designs", openDemos: "Open the demos", allFaqs: "All questions", studio: "About the studio", askCustom: "Ask for something custom", moreFor: (name) => `More for ${name.toLowerCase()}`,
  chips: { prices: "See prices", which: "Which product do I need?", order: "How do I order?", person: "Talk to a person", price: "How much is it?", included: "What’s included?", extra: "What costs extra?", hosting: "Is hosting included?", domain: "Is a domain included?", design: "What designs do you have?", demo: "Can I try a demo?", ranking: "Can you guarantee a Google ranking?", cheaper: "Something cheaper", bigger: "Something bigger", compare: "Compare them" },
  greeting: "Namaste! I’m Sutradhar, the one who holds the thread. Ask me about products, prices or ordering, in English, Hindi or Marathi. I’m an automatic guide, and our team is on WhatsApp for everything else.",
  greetingOn: (name) => `Namaste! I’m Sutradhar, the one who holds the thread. Ask me about the ${name}, in English, Hindi or Marathi. I’m an automatic guide, and our team is on WhatsApp for everything else.`,
  hello: "Hello! What would you like to know?", switched: "Sure, let’s continue in English. What would you like to know?", thanks: "You’re welcome. Ask me anything else, or place an order when you’re ready.", okay: "Sure. What would you like to know?", noProblem: "No problem. What would you like to know instead?",
  prices: "Here are all our products with their one-time starting prices. Hosting, domains and other companies’ charges are separate.",
  websites: "We have four kinds of website. These are one-time starting prices.",
  software: "Our software keeps stock, customers and jobs in one place. Start with one module or take the whole ERP.",
  sells: "We sell websites, business cards, automation and ERP software, each with a starting price.",
  priceOf: (name, price, upTo) => `The ${name} starts at ${price}${upTo ? ` and can go up to ${upTo}` : ""}. It’s a one-time price, and we confirm the final amount before work starts.`,
  notIncluded: (what) => `What costs extra: ${what}`, includes: (name) => `The ${name} includes:`, sizes: "It comes in these sizes:",
  wantIncluded: "Shall I list what’s included?", wantOrder: "Shall I show you how to order it?",
  askBusiness: "What kind of business do you run?", askGoal: "What do you want it to do for you first?", askGoalFor: (business) => `Got it: ${business.toLowerCase()}. What do you want to do first?`,
  goals: { online: "Get found and get enquiries", sell: "Sell products online", manage: "Manage stock, customers and jobs", automate: "Stop doing repeat work by hand" },
  recommend: ({ business, goal, budget, name }) => `${business || goal || budget ? "From what you’ve told me" : "To start"}${business || goal || budget ? ` (${[business, goal, budget && `up to ${budget}`].filter(Boolean).join(", ").toLowerCase()})` : ""}, I’d start with the ${name}.`,
  also: "Also worth a look:", over: ({ budget, name, price }) => `Nothing for this starts within ${budget}. The closest is the ${name}, from ${price}.`,
  inBudget: (budget) => `These start at ${budget} or less. The final price depends on the scope, and we confirm it before work starts.`, lowest: (budget, price) => `Nothing starts at ${budget} or less. Our lowest starting price is ${price}.`,
  cheaperIs: (name, was) => `A cheaper option than the ${was} is the ${name}.`, cheapest: (name) => `The ${name} is already the lowest-priced option of its kind.`,
  biggerIs: (name, was) => `The next step up from the ${was} is the ${name}.`, biggest: (name) => `The ${name} is already the biggest option of its kind. For anything larger, our team can plan it with you.`,
  compare: "Here’s how they compare:", compareWhich: "Which two should I compare? For example: “landing page or business website”.", compareHelp: "Tell me about your business and I’ll suggest one.",
  cardPrint: faq("Do you print").replace(/^No\. /, "We don’t print cards; printing is separate. "), cardAnd: "Yes, you can take both. Each has its own starting price, and we confirm the final amount before work starts.",
  order: "Answer three short questions in the order form. It turns them into a WhatsApp message for you to check and send. We reply with the scope and final price, and you decide after that.",
  orderOf: (name) => `To order the ${name}, answer three short questions in the order form. It’s already selected for you. We reply on WhatsApp with the scope and final price, and you decide after that.`,
  person: (phone) => `Our team answers on WhatsApp at ${phone}. Tap below and I’ll put what we’ve discussed into the message.`,
  contactSafe: "I can’t save contact details here, and nobody would see them. Please use the order form or WhatsApp so our team can reply.",
  unknown: "I don’t have an answer for that on the website. Send it to our team on WhatsApp and a person will reply.",
  unknownAbout: (name) => `I don’t have that detail about the ${name}. Send it to our team on WhatsApp and a person will reply.`,
  topics: {
    siteOnly: faq("Can I buy"), domain: faq("Are domain"), hosting: faq("Is hosting"), seo: faq("What SEO"), ranking: faq("Can you guarantee"), softwarePrice: faq("How is custom"), ownership: faq("Who owns"), after: faq("What happens after"), fees: faq("Are automation platforms"),
    time: "The timeline is confirmed in your project proposal, once we understand the scope. For a date for your own project, ask us on WhatsApp.",
    payment: "The payment schedule is confirmed in your project proposal. Larger software and automation work is normally divided into milestones. Nothing is charged on this website.",
    design: "You can start from one of our website designs. We change the colours, content and sections to fit your business.",
    demo: "You can try the ERP software as a working demo, and open two complete websites. They are our own demos, not client projects.",
    discount: "The prices here are starting prices. I can’t agree a discount in this chat, so please ask our team.",
    custom: "Yes, we also build to order: web applications, dashboards, databases and AI in existing workflows. Tell our team what you need.",
    app: "Phone apps for the app stores aren’t one of our listed products. We build websites and web applications that work on phones. Our team can tell you whether we can help.",
    chatbot: "A chat helper isn’t one of our listed products, but we do build to order. Send us your question on WhatsApp.",
    notListed: "That isn’t one of our listed products. We sell websites, business cards, automation and ERP software. Our team can tell you whether we can help.",
    language: "We work in English, Hindi and Marathi. You can write to me in any of the three.",
    location: "We’re an independent studio working with businesses across India. Orders and questions are handled on WhatsApp.",
    bot: "I’m Sutradhar, an automatic guide, not a person. In old Sanskrit plays the sutradhar was “the one who holds the thread”: he opened the story and led the audience through it. I do that for this website. Your question may go to an AI service to write the answer, so please don’t share private details here. A person replies on WhatsApp.",
  },
  care: (price) => `Monthly website care covers agreed updates, checks and small changes, ${price} a month.`,
  businesses: {},
  products: Object.fromEntries(products.map((p) => [p.slug, { line: p.line, summary: p.summary, includes: p.includes, separate: p.separate }])),
  message: { start: "Hello Knotframe Studio, I have a question.", question: "Question", product: "Product", business: "Business", budget: "Budget" },
};

const hi: Words = {
  title: "सूत्रधार", subtitle: "Knotframe में आपका मार्गदर्शक", thinking: "सूत्रधार लिख रहा है", placeholder: "अपना सवाल लिखें", send: "सवाल भेजें", close: "चैट बंद करें", you: "आपने पूछा:", log: "बातचीत", langs: "भाषा",
  from: (price) => `${price} से`,
  whatsapp: "WhatsApp पर पूछें", openOrder: "ऑर्डर फ़ॉर्म खोलें", orderThis: (name) => `${name} ऑर्डर करें`, estimate: "कीमत का अंदाज़ा लगाएं", seeDesigns: "डिज़ाइन देखें", openDemos: "डेमो खोलें", allFaqs: "सभी सवाल", studio: "स्टूडियो के बारे में", askCustom: "अपनी ज़रूरत बताएं", moreFor: (name) => `${name} के लिए और जानकारी`,
  chips: { prices: "कीमतें देखें", which: "मेरे लिए कौन-सा सही है?", order: "ऑर्डर कैसे करूं?", person: "किसी से बात करनी है", price: "इसकी कीमत कितनी है?", included: "इसमें क्या-क्या मिलेगा?", extra: "अलग से क्या खर्च है?", hosting: "क्या होस्टिंग शामिल है?", domain: "क्या डोमेन शामिल है?", design: "कौन-से डिज़ाइन हैं?", demo: "क्या डेमो देख सकते हैं?", ranking: "क्या Google रैंकिंग की गारंटी है?", cheaper: "इससे सस्ता दिखाएं", bigger: "इससे बड़ा दिखाएं", compare: "दोनों की तुलना करें" },
  greeting: "नमस्ते! मैं सूत्रधार हूं, यानी जिसके हाथ में धागा है। प्रोडक्ट, कीमत या ऑर्डर के बारे में हिंदी, मराठी या English में पूछें। मैं एक ऑटोमैटिक मार्गदर्शक हूं। बाकी सवालों के लिए हमारी टीम WhatsApp पर है।",
  greetingOn: (name) => `नमस्ते! मैं सूत्रधार हूं, यानी जिसके हाथ में धागा है। ${name} के बारे में हिंदी, मराठी या English में पूछें। मैं एक ऑटोमैटिक मार्गदर्शक हूं। बाकी सवालों के लिए हमारी टीम WhatsApp पर है।`,
  hello: "नमस्ते! आप क्या जानना चाहते हैं?", switched: "ज़रूर, अब हिंदी में बात करते हैं। आप क्या जानना चाहते हैं?", thanks: "आपका स्वागत है। और कुछ पूछना हो तो पूछें, या जब तैयार हों तब ऑर्डर करें।", okay: "ज़रूर। आप क्या जानना चाहते हैं?", noProblem: "कोई बात नहीं। फिर आप क्या जानना चाहेंगे?",
  prices: "ये हमारे सभी प्रोडक्ट और उनकी शुरुआती कीमतें हैं। कीमत एक बार देनी होती है। होस्टिंग, डोमेन और दूसरी कंपनियों के शुल्क अलग हैं।",
  websites: "हमारे पास चार तरह की वेबसाइट हैं। ये एक बार की शुरुआती कीमतें हैं।",
  software: "हमारा सॉफ़्टवेयर स्टॉक, ग्राहक और काम को एक जगह रखता है। एक मॉड्यूल से शुरू करें या पूरा ERP लें।",
  sells: "हम वेबसाइट, बिज़नेस कार्ड, ऑटोमेशन और ERP सॉफ़्टवेयर बेचते हैं। हर एक की शुरुआती कीमत यहां है।",
  priceOf: (name, price, upTo) => `${name} की कीमत ${price} से शुरू होती है${upTo ? ` और ${upTo} तक जा सकती है` : ""}। यह एक बार की कीमत है, और अंतिम रकम हम काम शुरू होने से पहले बताते हैं।`,
  notIncluded: (what) => `अलग से खर्च: ${what}`, includes: (name) => `${name} में यह मिलता है:`, sizes: "यह इन साइज़ में मिलता है:",
  wantIncluded: "क्या मैं बताऊं कि इसमें क्या-क्या मिलता है?", wantOrder: "क्या मैं इसे ऑर्डर करने का तरीका बताऊं?",
  askBusiness: "आपका बिज़नेस किस तरह का है?", askGoal: "आप सबसे पहले इससे क्या करना चाहते हैं?", askGoalFor: (business) => `समझ गया: ${business}। आप सबसे पहले क्या करना चाहते हैं?`,
  goals: { online: "लोग मुझे ढूंढें और पूछताछ करें", sell: "ऑनलाइन सामान बेचना है", manage: "स्टॉक, ग्राहक और काम संभालना है", automate: "बार-बार का काम अपने-आप हो" },
  recommend: ({ business, goal, budget, name }) => business || goal || budget ? `आपने जो बताया (${[business, goal, budget && `${budget} तक`].filter(Boolean).join(", ")}), उसके हिसाब से ${name} से शुरू करना ठीक रहेगा।` : `शुरुआत के लिए ${name} ठीक रहेगा।`,
  also: "इसे भी देखें:", over: ({ budget, name, price }) => `इस काम के लिए ${budget} के अंदर कुछ नहीं है। सबसे नज़दीक ${name} है, ${price} से।`,
  inBudget: (budget) => `ये ${budget} या उससे कम में शुरू होते हैं। अंतिम कीमत काम पर निर्भर है और हम इसे काम शुरू होने से पहले बताते हैं।`, lowest: (budget, price) => `${budget} या उससे कम में कुछ नहीं है। हमारी सबसे कम शुरुआती कीमत ${price} है।`,
  cheaperIs: (name, was) => `${was} से सस्ता विकल्प ${name} है।`, cheapest: (name) => `इस तरह के प्रोडक्ट में ${name} की कीमत पहले से सबसे कम है।`,
  biggerIs: (name, was) => `${was} से बड़ा विकल्प ${name} है।`, biggest: (name) => `इस तरह के प्रोडक्ट में ${name} पहले से सबसे बड़ा है। इससे बड़े काम की योजना हमारी टीम आपके साथ बना सकती है।`,
  compare: "दोनों में यह फ़र्क है:", compareWhich: "किन दो की तुलना करूं? जैसे: “landing page या business website”।", compareHelp: "अपने बिज़नेस के बारे में बताएं, मैं एक सुझा दूंगा।",
  cardPrint: "हम कार्ड छापते नहीं हैं, छपाई का खर्च अलग है। यह कीमत सिर्फ़ डिज़ाइन की है। आपको छपाई के लिए तैयार PDF मिलती है। कार्ड किसी भी प्रिंटिंग की दुकान से छपवा लें और छपाई का पैसा सीधे उन्हें दें।", cardAnd: "हां, आप दोनों ले सकते हैं। दोनों की शुरुआती कीमत अलग है, और अंतिम रकम हम काम शुरू होने से पहले बताते हैं।",
  order: "ऑर्डर फ़ॉर्म में तीन छोटे सवालों के जवाब दें। उनसे एक WhatsApp मैसेज बनता है, जिसे आप देखकर भेजते हैं। हम काम का दायरा और अंतिम कीमत बताते हैं, उसके बाद फ़ैसला आपका है।",
  orderOf: (name) => `${name} ऑर्डर करने के लिए ऑर्डर फ़ॉर्म में तीन छोटे सवालों के जवाब दें। यह प्रोडक्ट पहले से चुना हुआ है। हम WhatsApp पर काम का दायरा और अंतिम कीमत बताते हैं, उसके बाद फ़ैसला आपका है।`,
  person: (phone) => `हमारी टीम WhatsApp पर ${phone} पर जवाब देती है। नीचे टैप करें, हमारी अब तक की बात मैसेज में आ जाएगी।`,
  contactSafe: "मैं यहां फ़ोन नंबर या ईमेल सेव नहीं कर सकता, और उसे कोई नहीं देखेगा। कृपया ऑर्डर फ़ॉर्म या WhatsApp इस्तेमाल करें, ताकि हमारी टीम जवाब दे सके।",
  unknown: "इसका जवाब वेबसाइट पर नहीं है। इसे WhatsApp पर हमारी टीम को भेजें, कोई आपको जवाब देगा।",
  unknownAbout: (name) => `${name} के बारे में यह जानकारी मेरे पास नहीं है। इसे WhatsApp पर हमारी टीम को भेजें, कोई आपको जवाब देगा।`,
  topics: {
    siteOnly: "हां। वेबसाइट की कीमत सिर्फ़ बनाने की है। आप अपना डोमेन और होस्टिंग इस्तेमाल कर सकते हैं और मासिक SEO के बिना भी शुरू कर सकते हैं।",
    domain: "नहीं, डोमेन कीमत में शामिल नहीं है। डोमेन आपके बिज़नेस के नाम पर रजिस्टर होना चाहिए, और रजिस्ट्रेशन व रिन्यूअल का पैसा सीधे रजिस्ट्रार को जाता है। सेटअप में हम मदद कर सकते हैं।",
    hosting: "होस्टिंग कंपनी का शुल्क कीमत में शामिल नहीं है। अगर आपकी मौजूदा होस्टिंग प्रोजेक्ट के लिए सही है, तो उसे इस्तेमाल कर सकते हैं। आपके अकाउंट पर सामान्य तरीके से वेबसाइट लगाना शामिल है, लेकिन जटिल सेटअप का शुल्क अलग हो सकता है।",
    seo: "Landing page में पेज का टाइटल और विवरण जैसी बुनियादी चीज़ें शामिल हैं। Business website और Online store में तय पेजों के लिए टाइटल, विवरण, हेडिंग और सोशल जानकारी भी शामिल है। हर महीने का SEO, लिंक बनाना और लोकल SEO अलग सेवाएं हैं।",
    ranking: "नहीं। Google पर जगह मुकाबले, लोकेशन, कंटेंट और Google के बदलावों पर निर्भर है। हम सही तकनीकी काम कर सकते हैं, लेकिन कोई भी ईमानदार कंपनी पक्की जगह या तारीख की गारंटी नहीं दे सकती।",
    softwarePrice: "कीमत काम के तरीके, यूज़र, स्क्रीन, डेटा, इंटीग्रेशन, रिपोर्ट और टेस्टिंग पर निर्भर है, सिर्फ़ पेज की गिनती पर नहीं। बड़े सिस्टम चरणों में बनते हैं, और क्या शामिल है यह काम से पहले लिखा जाता है।",
    ownership: "डोमेन, होस्टिंग और दूसरे अकाउंट आपके बिज़नेस के नाम पर रहें, यही हमारा पसंदीदा तरीका है। कोड, डेटा और हैंडओवर की बातें प्रस्ताव में लिखी जाती हैं।",
    after: "आपको तय किया हुआ हैंडओवर मिलता है और आप प्रोजेक्ट खुद चला सकते हैं। देखभाल, बदलाव और सपोर्ट वैकल्पिक हैं और अलग से लिखे जाते हैं।",
    fees: "नहीं। Shopify, ऑटोमेशन टूल, WhatsApp या ईमेल सेवा, क्लाउड और AI के शुल्क अलग हैं और आप उन्हें सीधे देते हैं। काम शुरू करने से पहले हम बता देते हैं कि क्या-क्या लगेगा।",
    time: "काम का दायरा समझने के बाद समय आपके प्रस्ताव में पक्का किया जाता है। अपने प्रोजेक्ट की तारीख के लिए WhatsApp पर पूछें।",
    payment: "पेमेंट कब और कैसे होगा, यह आपके प्रस्ताव में पक्का किया जाता है। बड़े सॉफ़्टवेयर और ऑटोमेशन का काम आम तौर पर चरणों में बांटा जाता है। इस वेबसाइट पर कोई पैसा नहीं लिया जाता।",
    design: "आप हमारे तैयार वेबसाइट डिज़ाइन से शुरू कर सकते हैं। रंग, कंटेंट और सेक्शन हम आपके बिज़नेस के हिसाब से बदलते हैं।",
    demo: "आप ERP software को डेमो में चलाकर देख सकते हैं और दो पूरी वेबसाइट खोल सकते हैं। ये हमारे अपने डेमो हैं, ग्राहकों के प्रोजेक्ट नहीं।",
    discount: "यहां दी गई कीमतें शुरुआती कीमतें हैं। मैं इस चैट में छूट तय नहीं कर सकता, इसलिए कृपया हमारी टीम से पूछें।",
    custom: "हां, हम ज़रूरत के हिसाब से भी बनाते हैं: वेब एप्लिकेशन, डैशबोर्ड, डेटाबेस और मौजूदा काम में AI। अपनी ज़रूरत हमारी टीम को बताएं।",
    app: "Play Store या App Store के मोबाइल ऐप हमारे प्रोडक्ट में नहीं हैं। हम ऐसी वेबसाइट और वेब एप्लिकेशन बनाते हैं जो फ़ोन पर चलती हैं। हम मदद कर सकते हैं या नहीं, यह हमारी टीम बता देगी।",
    chatbot: "चैट सहायक हमारे प्रोडक्ट में नहीं है, लेकिन हम ज़रूरत के हिसाब से काम करते हैं। अपना सवाल WhatsApp पर भेजें।",
    notListed: "यह हमारे प्रोडक्ट में नहीं है। हम वेबसाइट, बिज़नेस कार्ड, ऑटोमेशन और ERP सॉफ़्टवेयर बेचते हैं। हम मदद कर सकते हैं या नहीं, यह हमारी टीम बता देगी।",
    language: "हम हिंदी, मराठी और English में काम करते हैं। आप मुझे तीनों में से किसी भी भाषा में लिख सकते हैं।",
    location: "हम एक स्वतंत्र स्टूडियो हैं और पूरे भारत के बिज़नेस के साथ काम करते हैं। ऑर्डर और सवाल WhatsApp पर संभाले जाते हैं।",
    bot: "मैं सूत्रधार हूं, एक ऑटोमैटिक सहायक, इंसान नहीं। पुराने संस्कृत नाटकों में सूत्रधार वह था जिसके हाथ में धागा होता था: वही कहानी शुरू करता और दर्शकों को साथ ले चलता था। इस वेबसाइट पर मैं यही करता हूं। जवाब लिखने के लिए आपका सवाल किसी AI सेवा को जा सकता है, इसलिए यहां निजी जानकारी न लिखें। WhatsApp पर एक इंसान जवाब देता है।",
  },
  care: (price) => `मासिक वेबसाइट देखभाल में तय अपडेट, जांच और छोटे बदलाव शामिल हैं, ${price} प्रति माह।`,
  businesses: {
    retail: { name: "रिटेल और लोकल दुकान", need: "जानें कि स्टॉक में क्या है, क्या मंगाना है और किस ग्राहक से बात करनी है।" },
    garages: { name: "गैरेज और सर्विस सेंटर", need: "ग्राहक की गाड़ी, जॉब कार्ड, इस्तेमाल हुए पार्ट्स और अगली सर्विस की याद एक जगह रखें।" },
    salons: { name: "सैलून और अपॉइंटमेंट", need: "बुकिंग, स्टाफ़ का समय, ग्राहक की पसंद और दोबारा आने वाले ग्राहक संभालें।" },
    restaurants: { name: "रेस्टोरेंट और कैफ़े", need: "मेन्यू साफ़ दिखाएं, बुकिंग लें और लोगों के लिए संपर्क करना आसान बनाएं।" },
    distributors: { name: "डिस्ट्रीब्यूटर और होलसेलर", need: "प्रोडक्ट, सप्लायर, ऑर्डर, डिलीवरी और बाकी पेमेंट का हिसाब रखें।" },
    professional: { name: "प्रोफ़ेशनल सेवाएं", need: "पूछताछ, कोटेशन, काम, फ़ाइलें और ग्राहक से बातचीत व्यवस्थित रखें।" },
  },
  products: {
    "operations-suite": {
      line: "स्टॉक, ग्राहक, जॉब कार्ड और ऑटोमेशन एक ही जगह।", summary: "स्टॉक, ग्राहक, जॉब कार्ड और उन्हें जोड़ने वाले नियमों के लिए एक ही जगह। आपकी टीम जैसे काम करती है, उसी हिसाब से हम ज़रूरी मॉड्यूल लगाते हैं।",
      includes: ["स्टॉक का आना-जाना, दोबारा मंगाने की सीमा और परचेज़ ऑर्डर का ड्राफ़्ट", "ग्राहक की स्थिति, रकम और अगला काम", "जॉब कार्ड, जिसमें स्थिति, पार्ट्स और समय हो", "ऑटोमेशन, जैसे कम स्टॉक की सूचना और फ़ॉलो-अप की याद", "स्टाफ़ की भूमिकाएं, खोज, फ़िल्टर और सूचनाएं", "एक्सपोर्ट और मैनेजमेंट रिपोर्ट"],
      separate: "अकाउंटिंग और पेरोल इसमें शामिल नहीं हैं। होस्टिंग, डेटाबेस, ईमेल या SMS सेवा, बैकअप और आगे का सपोर्ट, जब तक प्रस्ताव में कुछ और न लिखा हो।",
    },
    "one-module-tool": {
      line: "एक काम, ठीक से: स्टॉक लिस्ट, बुकिंग शीट या ग्राहक रजिस्टर।", summary: "ERP का वही हिस्सा जिसकी आपको सबसे ज़्यादा ज़रूरत है। एक मुख्य काम, लॉगिन, रिकॉर्ड, खोज और छोटे डैशबोर्ड के साथ।",
      includes: ["एक मुख्य काम, जैसे स्टॉक, बुकिंग, जॉब कार्ड या पूछताछ", "सुरक्षित लॉगिन", "रिकॉर्ड बनाना, बदलना और खोजना", "एक सीधा-सादा डैशबोर्ड", "कुछ तय रिपोर्ट"],
      separate: "और मॉड्यूल, इंटीग्रेशन, पुराना डेटा लाना और सर्वर का खर्च। बाद में चरणों में पूरे ERP तक बढ़ सकते हैं।",
    },
    "landing-page": {
      line: "एक पेज, और संपर्क करने का एक साफ़ तरीका।", summary: "फ़ोन पर भी अच्छा चलने वाला एक पेज, जो बताता है कि आप क्या करते हैं और लोगों को संपर्क का एक साफ़ तरीका देता है।",
      includes: ["हर स्क्रीन पर चलने वाला एक पेज", "बिज़नेस का परिचय, सेवाएं और संपर्क", "WhatsApp चैट बटन और पूछताछ का एक मुख्य बटन", "मोबाइल और डेस्कटॉप लेआउट", "पेज का टाइटल, विवरण और सोशल शेयर की बुनियादी जानकारी", "बदलाव का एक राउंड और आपके अकाउंट पर वेबसाइट लगाना"],
      separate: "इसमें अलग डेटाबेस, CMS, ऑनलाइन पेमेंट या हर महीने का SEO नहीं है।",
    },
    "business-website": {
      line: "पांच पेज तक, जो आपकी सेवाएं समझाएं और पूछताछ लाएं।", summary: "कई पेज की वेबसाइट, उस बिज़नेस के लिए जिसे भरोसा बनाना है, सेवाएं समझानी हैं और पूछताछ लानी है।",
      includes: ["पांच पेज तक: Home, About, Services, Work और Contact", "आपके लिए तय डिज़ाइन और दोबारा इस्तेमाल होने वाले सेक्शन", "मोबाइल को ध्यान में रखकर बना मेन्यू और लेआउट", "पूछताछ फ़ॉर्म या WhatsApp", "पेज का बुनियादी SEO और सोशल जानकारी", "Analytics और Search Console लगाने में मदद", "बदलाव के दो राउंड, वेबसाइट लगाना और हैंडओवर"],
      separate: "इसमें ऑनलाइन खरीदारी, अलग एडमिन डैशबोर्ड या हर महीने का SEO नहीं है।",
    },
    "online-store": {
      line: "शुरू में 25 प्रोडक्ट तक का कैटलॉग, कार्ट और चेकआउट।", summary: "ऑनलाइन बिक्री शुरू करने की वेबसाइट, जिसमें संभालने में आसान कैटलॉग और तय चेकआउट है।",
      includes: ["शुरू में आपके दिए 25 प्रोडक्ट तक", "कैटेगरी और प्रोडक्ट के पेज", "कार्ट और चेकआउट", "पेमेंट गेटवे जोड़ना", "ऑर्डर की बुनियादी सूचना और स्टॉक की जानकारी", "एडमिन समझाना, हैंडओवर और बदलाव के दो राउंड"],
      separate: "पेमेंट गेटवे का शुल्क, डिलीवरी का खर्च, बड़ा कैटलॉग डालना और ERP से जोड़ना।",
    },
    "shopify-store": {
      line: "आपके ब्रांड का Shopify स्टोर, जिसे आपकी टीम खुद चला सके।", summary: "हम आपके ब्रांड के हिसाब से थीम लगाते हैं, कैटलॉग जमाते हैं और खरीदारी का पूरा रास्ता सेट करते हैं, ताकि बाद में आपकी टीम प्रोडक्ट और ऑर्डर खुद संभाल सके।",
      includes: ["थीम लगाना और ब्रांड के हिसाब से बदलना", "आपके दिए 25 प्रोडक्ट तक, कलेक्शन और मेन्यू के साथ", "स्टोर के मुख्य पेज, संपर्क और पॉलिसी पेज का ढांचा", "जहां संभव हो वहां पेमेंट, शिपिंग और टैक्स की सेटिंग", "मोबाइल जांच, बुनियादी SEO और हैंडओवर"],
      separate: "Shopify का प्लान, पेड थीम और ऐप, गेटवे और कूरियर शुल्क, प्रोडक्ट की फ़ोटो, बड़ा कैटलॉग और खास ऐप इंटीग्रेशन।",
    },
    "business-card": {
      line: "आपका कार्ड, छपाई के लिए तैयार।", summary: "हम आपके नाम, नंबर और लोगो के साथ कार्ड डिज़ाइन करते हैं और छपाई के लिए तैयार फ़ाइल भेजते हैं। उसे आप अपनी पसंद की प्रिंटिंग की दुकान से छपवा लें।",
      includes: ["एक बिज़नेस कार्ड का डिज़ाइन", "आपका नाम, पद, फ़ोन नंबर, पता और आपके पास हो तो लोगो", "छपाई के लिए तैयार PDF, जिसे प्रिंटिंग की दुकान पर दे सकें"],
      separate: "छपाई, कागज़ और डिलीवरी अलग हैं, और उनका पैसा आप सीधे प्रिंटिंग की दुकान को देते हैं। लोगो का डिज़ाइन भी अलग है।",
    },
    automation: {
      line: "एक काम होते ही अगला काम अपने-आप हो जाए।", summary: "फ़ॉर्म, स्प्रेडशीट, ईमेल, WhatsApp Business और आपके टूल को जोड़ें, ताकि अपडेट और फ़ॉलो-अप बिना याद रखे चले जाएं।",
      includes: ["आपके काम के हिसाब से तय शुरुआत और अगले कदम", "आपके टूल के बीच जानकारी का मिलान", "चालू करने से पहले टेस्ट", "आपकी टीम के लिए हैंडओवर नोट", "कई कदम वाले काम में गलती संभालना और दोबारा कोशिश"],
      separate: "ऑटोमेशन टूल, WhatsApp या ईमेल सेवा, क्लाउड और AI का शुल्क। ये आपके अपने अकाउंट में रहते हैं।",
    },
  },
  message: { start: "नमस्ते Knotframe Studio, मुझे एक बात पूछनी है।", question: "सवाल", product: "प्रोडक्ट", business: "बिज़नेस", budget: "बजट" },
};

const mr: Words = {
  title: "सूत्रधार", subtitle: "Knotframe मधला तुमचा मार्गदर्शक", thinking: "सूत्रधार लिहितोय", placeholder: "तुमचा प्रश्न लिहा", send: "प्रश्न पाठवा", close: "चॅट बंद करा", you: "तुम्ही विचारलं:", log: "संभाषण", langs: "भाषा",
  from: (price) => `${price} पासून`,
  whatsapp: "WhatsApp वर विचारा", openOrder: "ऑर्डर फॉर्म उघडा", orderThis: (name) => `${name} ऑर्डर करा`, estimate: "किमतीचा अंदाज घ्या", seeDesigns: "डिझाइन पाहा", openDemos: "डेमो उघडा", allFaqs: "सर्व प्रश्न", studio: "स्टुडिओबद्दल", askCustom: "तुमची गरज सांगा", moreFor: (name) => `${name} यासाठी अधिक माहिती`,
  chips: { prices: "किमती पाहा", which: "माझ्यासाठी कोणतं योग्य?", order: "ऑर्डर कशी करू?", person: "कोणाशी तरी बोलायचंय", price: "याची किंमत किती?", included: "यात काय काय मिळेल?", extra: "वेगळा खर्च कोणता?", hosting: "होस्टिंग समाविष्ट आहे का?", domain: "डोमेन समाविष्ट आहे का?", design: "कोणती डिझाइन आहेत?", demo: "डेमो पाहता येईल का?", ranking: "Google रँकिंगची हमी आहे का?", cheaper: "यापेक्षा स्वस्त दाखवा", bigger: "यापेक्षा मोठं दाखवा", compare: "दोन्हींची तुलना करा" },
  greeting: "नमस्कार! मी सूत्रधार, म्हणजे ज्याच्या हातात धागा आहे तो. प्रॉडक्ट, किंमत किंवा ऑर्डरबद्दल मराठी, हिंदी किंवा English मध्ये विचारा. मी एक ऑटोमॅटिक मार्गदर्शक आहे. बाकी प्रश्नांसाठी आमची टीम WhatsApp वर आहे.",
  greetingOn: (name) => `नमस्कार! मी सूत्रधार, म्हणजे ज्याच्या हातात धागा आहे तो. ${name} बद्दल मराठी, हिंदी किंवा English मध्ये विचारा. मी एक ऑटोमॅटिक मार्गदर्शक आहे. बाकी प्रश्नांसाठी आमची टीम WhatsApp वर आहे.`,
  hello: "नमस्कार! तुम्हाला काय जाणून घ्यायचंय?", switched: "नक्की, आता मराठीत बोलूया. तुम्हाला काय जाणून घ्यायचंय?", thanks: "धन्यवाद. आणखी काही विचारायचं असेल तर विचारा, किंवा तयार असाल तेव्हा ऑर्डर करा.", okay: "नक्की. तुम्हाला काय जाणून घ्यायचंय?", noProblem: "काही हरकत नाही. मग तुम्हाला काय जाणून घ्यायचंय?",
  prices: "ही आमची सर्व प्रॉडक्ट आणि त्यांच्या सुरुवातीच्या किमती. किंमत एकदाच द्यायची असते. होस्टिंग, डोमेन आणि इतर कंपन्यांचे शुल्क वेगळे आहेत.",
  websites: "आमच्याकडे चार प्रकारच्या वेबसाइट आहेत. या एकदाच द्यायच्या सुरुवातीच्या किमती आहेत.",
  software: "आमचं सॉफ्टवेअर स्टॉक, ग्राहक आणि कामं एकाच ठिकाणी ठेवतं. एका मॉड्यूलपासून सुरुवात करा किंवा पूर्ण ERP घ्या.",
  sells: "आम्ही वेबसाइट, बिझनेस कार्ड, ऑटोमेशन आणि ERP सॉफ्टवेअर विकतो. प्रत्येकाची सुरुवातीची किंमत इथे आहे.",
  priceOf: (name, price, upTo) => `${name} ची किंमत ${price} पासून सुरू होते${upTo ? ` आणि ${upTo} पर्यंत जाऊ शकते` : ""}. ही एकदाच द्यायची किंमत आहे, आणि अंतिम रक्कम आम्ही काम सुरू होण्याआधी सांगतो.`,
  notIncluded: (what) => `वेगळा खर्च: ${what}`, includes: (name) => `${name} मध्ये हे मिळतं:`, sizes: "हे या आकारांत मिळतं:",
  wantIncluded: "यात काय काय मिळतं ते सांगू का?", wantOrder: "हे ऑर्डर कसं करायचं ते सांगू का?",
  askBusiness: "तुमचा व्यवसाय कोणत्या प्रकारचा आहे?", askGoal: "तुम्हाला यातून सर्वात आधी काय हवंय?", askGoalFor: (business) => `समजलं: ${business}. तुम्हाला सर्वात आधी काय करायचंय?`,
  goals: { online: "लोकांनी मला शोधावं आणि चौकशी करावी", sell: "ऑनलाइन वस्तू विकायच्या आहेत", manage: "स्टॉक, ग्राहक आणि कामं सांभाळायची आहेत", automate: "तेच तेच काम आपोआप व्हावं" },
  recommend: ({ business, goal, budget, name }) => business || goal || budget ? `तुम्ही सांगितल्याप्रमाणे (${[business, goal, budget && `${budget} पर्यंत`].filter(Boolean).join(", ")}), ${name} पासून सुरुवात करणं योग्य ठरेल.` : `सुरुवातीसाठी ${name} योग्य ठरेल.`,
  also: "हेही पाहा:", over: ({ budget, name, price }) => `या कामासाठी ${budget} च्या आत काही नाही. सर्वात जवळचा पर्याय ${name} आहे, ${price} पासून.`,
  inBudget: (budget) => `हे ${budget} किंवा त्यापेक्षा कमीत सुरू होतात. अंतिम किंमत कामावर अवलंबून असते आणि आम्ही ती काम सुरू होण्याआधी सांगतो.`, lowest: (budget, price) => `${budget} किंवा त्यापेक्षा कमीत काही नाही. आमची सर्वात कमी सुरुवातीची किंमत ${price} आहे.`,
  cheaperIs: (name, was) => `${was} पेक्षा स्वस्त पर्याय ${name} आहे.`, cheapest: (name) => `या प्रकारात ${name} ची किंमत आधीच सर्वात कमी आहे.`,
  biggerIs: (name, was) => `${was} पेक्षा मोठा पर्याय ${name} आहे.`, biggest: (name) => `या प्रकारात ${name} आधीच सर्वात मोठा पर्याय आहे. यापेक्षा मोठ्या कामाचं नियोजन आमची टीम तुमच्यासोबत करू शकते.`,
  compare: "त्यांच्यात हा फरक आहे:", compareWhich: "कोणत्या दोघांची तुलना करू? उदाहरणार्थ: “landing page की business website”.", compareHelp: "तुमच्या व्यवसायाबद्दल सांगा, मी एक सुचवतो.",
  cardPrint: "आम्ही कार्ड छापत नाही, छपाईचा खर्च वेगळा आहे. ही किंमत फक्त डिझाइनची आहे. तुम्हाला छपाईसाठी तयार PDF मिळते. कार्ड कोणत्याही प्रिंटिंगच्या दुकानातून छापून घ्या आणि छपाईचे पैसे थेट त्यांना द्या.", cardAnd: "हो, तुम्ही दोन्ही घेऊ शकता. दोन्हींची सुरुवातीची किंमत वेगळी आहे, आणि अंतिम रक्कम आम्ही काम सुरू होण्याआधी सांगतो.",
  order: "ऑर्डर फॉर्ममध्ये तीन छोट्या प्रश्नांची उत्तरं द्या. त्यातून एक WhatsApp मेसेज तयार होतो, जो तुम्ही तपासून पाठवता. आम्ही कामाची व्याप्ती आणि अंतिम किंमत सांगतो, त्यानंतर निर्णय तुमचा.",
  orderOf: (name) => `${name} ऑर्डर करण्यासाठी ऑर्डर फॉर्ममध्ये तीन छोट्या प्रश्नांची उत्तरं द्या. हे प्रॉडक्ट आधीच निवडलेलं आहे. आम्ही WhatsApp वर कामाची व्याप्ती आणि अंतिम किंमत सांगतो, त्यानंतर निर्णय तुमचा.`,
  person: (phone) => `आमची टीम WhatsApp वर ${phone} या नंबरवर उत्तर देते. खाली टॅप करा, आपलं आतापर्यंतचं बोलणं मेसेजमध्ये येईल.`,
  contactSafe: "मी इथे फोन नंबर किंवा ईमेल सेव्ह करू शकत नाही, आणि तो कोणी पाहणारही नाही. कृपया ऑर्डर फॉर्म किंवा WhatsApp वापरा, म्हणजे आमची टीम उत्तर देऊ शकेल.",
  unknown: "याचं उत्तर वेबसाइटवर नाही. हा प्रश्न WhatsApp वर आमच्या टीमला पाठवा, कोणीतरी नक्की उत्तर देईल.",
  unknownAbout: (name) => `${name} बद्दलची ही माहिती माझ्याकडे नाही. हा प्रश्न WhatsApp वर आमच्या टीमला पाठवा, कोणीतरी उत्तर देईल.`,
  topics: {
    siteOnly: "हो. वेबसाइटची किंमत फक्त ती बनवण्याची आहे. तुम्ही तुमचं स्वतःचं डोमेन आणि होस्टिंग वापरू शकता आणि मासिक SEO शिवायही सुरू करू शकता.",
    domain: "नाही, डोमेन किमतीत समाविष्ट नाही. डोमेन तुमच्या व्यवसायाच्या नावावर नोंदवलेलं असावं, आणि नोंदणी व नूतनीकरणाचे पैसे थेट रजिस्ट्रारला जातात. सेटअपमध्ये आम्ही मदत करू शकतो.",
    hosting: "होस्टिंग कंपनीचं शुल्क किमतीत समाविष्ट नाही. तुमचं सध्याचं होस्टिंग प्रोजेक्टसाठी योग्य असेल तर ते वापरता येतं. तुमच्या अकाउंटवर नेहमीच्या पद्धतीने वेबसाइट लावणं समाविष्ट आहे, पण गुंतागुंतीच्या सेटअपचं शुल्क वेगळं असू शकतं.",
    seo: "Landing page मध्ये पेजचं शीर्षक आणि वर्णन अशा मूलभूत गोष्टी आहेत. Business website आणि Online store मध्ये ठरलेल्या पेजसाठी शीर्षक, वर्णन, हेडिंग आणि सोशल माहितीही आहे. दर महिन्याचं SEO, लिंक बनवणं आणि लोकल SEO या वेगळ्या सेवा आहेत.",
    ranking: "नाही. Google वरचं स्थान स्पर्धा, ठिकाण, मजकूर आणि Google च्या बदलांवर अवलंबून असतं. आम्ही योग्य तांत्रिक काम करू शकतो, पण कोणतीही प्रामाणिक कंपनी ठरावीक स्थानाची किंवा तारखेची हमी देऊ शकत नाही.",
    softwarePrice: "किंमत कामाची पद्धत, वापरकर्ते, स्क्रीन, डेटा, इंटिग्रेशन, रिपोर्ट आणि टेस्टिंगवर अवलंबून असते, फक्त पेजच्या संख्येवर नाही. मोठ्या सिस्टीम टप्प्याटप्प्याने बनतात, आणि काय समाविष्ट आहे ते कामाआधी लिहिलं जातं.",
    ownership: "डोमेन, होस्टिंग आणि इतर अकाउंट तुमच्या व्यवसायाच्या नावावर असावेत, ही आमची पसंतीची पद्धत आहे. कोड, डेटा आणि हँडओव्हरच्या गोष्टी प्रस्तावात लिहिल्या जातात.",
    after: "तुम्हाला ठरलेलं हँडओव्हर मिळतं आणि तुम्ही प्रोजेक्ट स्वतः चालवू शकता. देखभाल, बदल आणि सपोर्ट ऐच्छिक आहेत आणि वेगळे लिहिले जातात.",
    fees: "नाही. Shopify, ऑटोमेशन टूल, WhatsApp किंवा ईमेल सेवा, क्लाउड आणि AI यांचं शुल्क वेगळं आहे आणि ते तुम्ही थेट देता. काय काय लागेल ते आम्ही काम सुरू करण्याआधी सांगतो.",
    time: "कामाची व्याप्ती समजल्यावर वेळ तुमच्या प्रस्तावात निश्चित केली जाते. तुमच्या प्रोजेक्टच्या तारखेसाठी WhatsApp वर विचारा.",
    payment: "पेमेंट कधी आणि कसं करायचं ते तुमच्या प्रस्तावात निश्चित केलं जातं. मोठं सॉफ्टवेअर आणि ऑटोमेशनचं काम साधारणपणे टप्प्यांत विभागलं जातं. या वेबसाइटवर पैसे घेतले जात नाहीत.",
    design: "तुम्ही आमच्या तयार वेबसाइट डिझाइनपासून सुरुवात करू शकता. रंग, मजकूर आणि विभाग आम्ही तुमच्या व्यवसायानुसार बदलतो.",
    demo: "तुम्ही ERP software डेमोमध्ये वापरून पाहू शकता आणि दोन पूर्ण वेबसाइट उघडू शकता. हे आमचे स्वतःचे डेमो आहेत, ग्राहकांचे प्रोजेक्ट नाहीत.",
    discount: "इथे दिलेल्या किमती सुरुवातीच्या आहेत. मी या चॅटमध्ये सवलत ठरवू शकत नाही, त्यामुळे कृपया आमच्या टीमला विचारा.",
    custom: "हो, आम्ही गरजेनुसारही बनवतो: वेब ॲप्लिकेशन, डॅशबोर्ड, डेटाबेस आणि सध्याच्या कामात AI. तुम्हाला काय हवं ते आमच्या टीमला सांगा.",
    app: "Play Store किंवा App Store चे मोबाइल ॲप आमच्या प्रॉडक्टमध्ये नाहीत. आम्ही फोनवर चालणाऱ्या वेबसाइट आणि वेब ॲप्लिकेशन बनवतो. आम्ही मदत करू शकतो का ते आमची टीम सांगेल.",
    chatbot: "चॅट सहाय्यक आमच्या प्रॉडक्टमध्ये नाही, पण आम्ही गरजेनुसार काम करतो. तुमचा प्रश्न WhatsApp वर पाठवा.",
    notListed: "हे आमच्या प्रॉडक्टमध्ये नाही. आम्ही वेबसाइट, बिझनेस कार्ड, ऑटोमेशन आणि ERP सॉफ्टवेअर विकतो. आम्ही मदत करू शकतो का ते आमची टीम सांगेल.",
    language: "आम्ही मराठी, हिंदी आणि English मध्ये काम करतो. तुम्ही मला तिन्हीपैकी कोणत्याही भाषेत लिहू शकता.",
    location: "आम्ही एक स्वतंत्र स्टुडिओ आहोत आणि संपूर्ण भारतातल्या व्यवसायांसोबत काम करतो. ऑर्डर आणि प्रश्न WhatsApp वर हाताळले जातात.",
    bot: "मी सूत्रधार, एक ऑटोमॅटिक सहाय्यक, माणूस नाही. जुन्या संस्कृत नाटकांत सूत्रधाराच्या हातात धागा असायचा: तोच गोष्ट सुरू करायचा आणि प्रेक्षकांना सोबत न्यायचा. या वेबसाइटवर मी तेच करतो. उत्तर लिहिण्यासाठी तुमचा प्रश्न AI सेवेकडे जाऊ शकतो, त्यामुळे इथे खासगी माहिती लिहू नका. WhatsApp वर एक व्यक्ती उत्तर देते.",
  },
  care: (price) => `मासिक वेबसाइट देखभालीत ठरलेले अपडेट, तपासणी आणि छोटे बदल येतात, दरमहा ${price}.`,
  businesses: {
    retail: { name: "रिटेल आणि लोकल दुकान", need: "स्टॉकमध्ये काय आहे, काय मागवायचं आहे आणि कोणत्या ग्राहकाशी बोलायचं आहे ते जाणून घ्या." },
    garages: { name: "गॅरेज आणि सर्व्हिस सेंटर", need: "ग्राहकांची गाडी, जॉब कार्ड, वापरलेले पार्ट्स आणि पुढच्या सर्व्हिसची आठवण एकत्र ठेवा." },
    salons: { name: "सलून आणि अपॉइंटमेंट", need: "बुकिंग, स्टाफचं वेळापत्रक, ग्राहकांची आवड आणि पुन्हा येणारे ग्राहक सांभाळा." },
    restaurants: { name: "रेस्टॉरंट आणि कॅफे", need: "मेन्यू स्पष्ट दाखवा, बुकिंग घ्या आणि लोकांना संपर्क करणं सोपं करा." },
    distributors: { name: "डिस्ट्रिब्युटर आणि होलसेलर", need: "प्रॉडक्ट, सप्लायर, ऑर्डर, डिलिव्हरी आणि बाकी पेमेंटचा हिशोब ठेवा." },
    professional: { name: "व्यावसायिक सेवा", need: "चौकशी, कोटेशन, कामं, फाइल आणि ग्राहकांशी संवाद व्यवस्थित ठेवा." },
  },
  products: {
    "operations-suite": {
      line: "स्टॉक, ग्राहक, जॉब कार्ड आणि ऑटोमेशन एकाच ठिकाणी.", summary: "स्टॉक, ग्राहक, जॉब कार्ड आणि त्यांना जोडणारे नियम यांसाठी एकच जागा. तुमची टीम जशी काम करते, त्यानुसार आम्ही लागणारे मॉड्यूल लावतो.",
      includes: ["स्टॉकची आवक-जावक, पुन्हा मागवण्याची मर्यादा आणि परचेस ऑर्डरचा मसुदा", "ग्राहकाची स्थिती, रक्कम आणि पुढचं काम", "स्थिती, पार्ट्स आणि वेळ असलेले जॉब कार्ड", "ऑटोमेशन, जसं कमी स्टॉकची सूचना आणि फॉलो-अपची आठवण", "स्टाफच्या भूमिका, शोध, फिल्टर आणि सूचना", "एक्सपोर्ट आणि मॅनेजमेंट रिपोर्ट"],
      separate: "अकाउंटिंग आणि पेरोल यात समाविष्ट नाही. होस्टिंग, डेटाबेस, ईमेल किंवा SMS सेवा, बॅकअप आणि पुढचा सपोर्ट, प्रस्तावात वेगळं लिहिलं नसेल तर.",
    },
    "one-module-tool": {
      line: "एकच काम, नीट केलेलं: स्टॉक यादी, बुकिंग शीट किंवा ग्राहक नोंदवही.", summary: "ERP मधला तुम्हाला सर्वात जास्त गरजेचा भाग. एक मुख्य काम, लॉगिन, नोंदी, शोध आणि छोट्या डॅशबोर्डसह.",
      includes: ["एक मुख्य काम, जसं स्टॉक, बुकिंग, जॉब कार्ड किंवा चौकशी", "सुरक्षित लॉगिन", "नोंदी तयार करणं, बदलणं आणि शोधणं", "एक साधा डॅशबोर्ड", "काही ठरलेले रिपोर्ट"],
      separate: "जास्तीचे मॉड्यूल, इंटिग्रेशन, जुना डेटा आणणं आणि सर्व्हरचा खर्च. नंतर टप्प्याटप्प्याने पूर्ण ERP पर्यंत वाढता येतं.",
    },
    "landing-page": {
      line: "एक पेज आणि संपर्काचा एक स्पष्ट मार्ग.", summary: "फोनवरही छान चालणारं एक पेज, जे तुम्ही काय करता ते सांगतं आणि लोकांना संपर्काचा एक स्पष्ट मार्ग देतं.",
      includes: ["प्रत्येक स्क्रीनवर चालणारं एक पेज", "व्यवसायाची ओळख, सेवा आणि संपर्क", "WhatsApp चॅट बटण आणि चौकशीचं एक मुख्य बटण", "मोबाइल आणि डेस्कटॉप लेआउट", "पेजचं शीर्षक, वर्णन आणि सोशल शेअरची मूलभूत माहिती", "बदलांची एक फेरी आणि तुमच्या अकाउंटवर वेबसाइट लावणं"],
      separate: "यात वेगळा डेटाबेस, CMS, ऑनलाइन पेमेंट किंवा दर महिन्याचं SEO नाही.",
    },
    "business-website": {
      line: "पाच पेजपर्यंत, जी तुमच्या सेवा समजावतात आणि चौकशी आणतात.", summary: "अनेक पेजची वेबसाइट, ज्या व्यवसायाला विश्वास निर्माण करायचा आहे, सेवा समजावायच्या आहेत आणि चौकशी आणायची आहे त्यासाठी.",
      includes: ["पाच पेजपर्यंत: Home, About, Services, Work आणि Contact", "तुमच्यासाठी ठरवलेलं डिझाइन आणि पुन्हा वापरता येणारे विभाग", "मोबाइल लक्षात घेऊन बनवलेला मेन्यू आणि लेआउट", "चौकशी फॉर्म किंवा WhatsApp", "पेजचं मूलभूत SEO आणि सोशल माहिती", "Analytics आणि Search Console लावण्यात मदत", "बदलांच्या दोन फेऱ्या, वेबसाइट लावणं आणि हँडओव्हर"],
      separate: "यात ऑनलाइन खरेदी, वेगळा ॲडमिन डॅशबोर्ड किंवा दर महिन्याचं SEO नाही.",
    },
    "online-store": {
      line: "सुरुवातीला 25 प्रॉडक्टपर्यंत कॅटलॉग, कार्ट आणि चेकआउट.", summary: "ऑनलाइन विक्री सुरू करण्यासाठी वेबसाइट, सांभाळायला सोपा कॅटलॉग आणि ठरलेल्या चेकआउटसह.",
      includes: ["सुरुवातीला तुम्ही दिलेली 25 प्रॉडक्टपर्यंत", "कॅटेगरी आणि प्रॉडक्टची पेज", "कार्ट आणि चेकआउट", "पेमेंट गेटवे जोडणं", "ऑर्डरची मूलभूत सूचना आणि स्टॉकची माहिती", "ॲडमिन समजावणं, हँडओव्हर आणि बदलांच्या दोन फेऱ्या"],
      separate: "पेमेंट गेटवेचं शुल्क, डिलिव्हरीचा खर्च, मोठा कॅटलॉग भरणं आणि ERP शी जोडणं.",
    },
    "shopify-store": {
      line: "तुमच्या ब्रँडचं Shopify स्टोअर, जे तुमची टीम स्वतः चालवू शकते.", summary: "आम्ही तुमच्या ब्रँडनुसार थीम लावतो, कॅटलॉग मांडतो आणि खरेदीचा पूर्ण मार्ग सेट करतो, म्हणजे नंतर तुमची टीम प्रॉडक्ट आणि ऑर्डर स्वतः सांभाळू शकते.",
      includes: ["थीम लावणं आणि ब्रँडनुसार बदलणं", "तुम्ही दिलेली 25 प्रॉडक्टपर्यंत, कलेक्शन आणि मेन्यूसह", "स्टोअरची मुख्य पेज, संपर्क आणि पॉलिसी पेजची रचना", "जिथे शक्य असेल तिथे पेमेंट, शिपिंग आणि टॅक्सची सेटिंग", "मोबाइल तपासणी, मूलभूत SEO आणि हँडओव्हर"],
      separate: "Shopify चा प्लॅन, पेड थीम आणि ॲप, गेटवे आणि कुरिअर शुल्क, प्रॉडक्टचे फोटो, मोठा कॅटलॉग आणि खास ॲप इंटिग्रेशन.",
    },
    "business-card": {
      line: "तुमचं कार्ड, छपाईसाठी तयार.", summary: "आम्ही तुमचं नाव, नंबर आणि लोगो वापरून कार्ड डिझाइन करतो आणि छपाईसाठी तयार फाइल पाठवतो. ती तुम्ही तुमच्या आवडीच्या प्रिंटिंगच्या दुकानातून छापून घ्या.",
      includes: ["एका बिझनेस कार्डचं डिझाइन", "तुमचं नाव, पद, फोन नंबर, पत्ता आणि असल्यास लोगो", "छपाईसाठी तयार PDF, जी प्रिंटिंगच्या दुकानात देता येते"],
      separate: "छपाई, कागद आणि डिलिव्हरी वेगळी आहे आणि त्याचे पैसे तुम्ही थेट प्रिंटिंगच्या दुकानाला देता. लोगोचं डिझाइनही वेगळं आहे.",
    },
    automation: {
      line: "एक काम झालं की पुढचं काम आपोआप होतं.", summary: "फॉर्म, स्प्रेडशीट, ईमेल, WhatsApp Business आणि तुमची टूल जोडा, म्हणजे अपडेट आणि फॉलो-अप लक्षात न ठेवताही जातात.",
      includes: ["तुमच्या कामानुसार ठरवलेली सुरुवात आणि पुढची पावलं", "तुमच्या टूलमधल्या माहितीची जुळवणी", "सुरू करण्याआधी चाचणी", "तुमच्या टीमसाठी हँडओव्हर नोट", "अनेक पावलांच्या कामात चूक हाताळणं आणि पुन्हा प्रयत्न"],
      separate: "ऑटोमेशन टूल, WhatsApp किंवा ईमेल सेवा, क्लाउड आणि AI यांचं शुल्क. हे तुमच्या स्वतःच्या अकाउंटमध्ये राहतं.",
    },
  },
  message: { start: "नमस्कार Knotframe Studio, मला एक गोष्ट विचारायची आहे.", question: "प्रश्न", product: "प्रॉडक्ट", business: "व्यवसाय", budget: "बजेट" },
};

export const words: Record<Lang, Words> = { en, hi, mr };
