/* What each kind of business starts with. Only the dates and the wording differ, and all of it can be edited in the app.
   Details sit on their own lines ("Amount: …") so no language has to bend its grammar around a name or a number. */

const T = (en, hi, mr) => ({ en, hi, mr });
/** `on` is installment, payment, cleared, or the key of one of the preset's dates. */
const rule = (on, days, kind, text, more = {}) => ({ on, days, kind, text, every: 0, times: 0, enabled: true, ...more });

const money = [
  rule("installment", -3, "service", T(
    "Hello {name}, this is a reminder about the next installment for {plan} ({person}).\nAmount: {amount}\nDue on: {due}\nPaid so far: {paid}\nTotal balance: {remaining}\n{pay}\nThank you, {business}",
    "नमस्ते {name} जी, यह मैसेज आपकी अगली किस्त की याद दिलाने के लिए है।\nविवरण: {plan} ({person})\nकिस्त की रकम: {amount}\nजमा करने की तारीख: {due}\nअब तक जमा: {paid}\nकुल बाकी: {remaining}\n{pay}\nधन्यवाद, {business}",
    "नमस्कार {name}, तुमच्या पुढच्या हप्त्याची आठवण करून देण्यासाठी हा मेसेज आहे.\nतपशील: {plan} ({person})\nहप्त्याची रक्कम: {amount}\nभरण्याची तारीख: {due}\nआतापर्यंत भरलेली रक्कम: {paid}\nएकूण बाकी: {remaining}\n{pay}\nधन्यवाद, {business}")),
  rule("installment", 0, "service", T(
    "Hello {name}, the installment for {plan} ({person}) is due today, {due}.\nAmount: {amount}\nTotal balance: {remaining}\n{pay}\nIf you have already paid, please ignore this message.\nThank you, {business}",
    "नमस्ते {name} जी, आपकी किस्त जमा करने की तारीख आज ({due}) है।\nविवरण: {plan} ({person})\nकिस्त की रकम: {amount}\nकुल बाकी: {remaining}\n{pay}\nअगर भुगतान हो चुका है, तो कृपया इस मैसेज पर ध्यान न दें।\nधन्यवाद, {business}",
    "नमस्कार {name}, तुमचा हप्ता आज, {due} रोजी भरायचा आहे.\nतपशील: {plan} ({person})\nहप्त्याची रक्कम: {amount}\nएकूण बाकी: {remaining}\n{pay}\nतुम्ही आधीच पैसे भरले असतील, तर कृपया या मेसेजकडे दुर्लक्ष करा.\nधन्यवाद, {business}")),
  rule("installment", 3, "service", T(
    "Hello {name}, we have not yet received the amount due by {due} for {plan} ({person}).\nAmount: {amount}\nPaid so far: {paid}\nTotal balance: {remaining}\n{pay}\nIf you have already paid or need a little more time, just reply here and we will help.\nThank you, {business}",
    "नमस्ते {name} जी, {due} तक की किस्त की रकम हमें अभी नहीं मिली है।\nविवरण: {plan} ({person})\nरकम: {amount}\nअब तक जमा: {paid}\nकुल बाकी: {remaining}\n{pay}\nअगर भुगतान हो चुका है या थोड़ा और समय चाहिए, तो यहीं लिखकर बता दें, हम मदद करेंगे।\nधन्यवाद, {business}",
    "नमस्कार {name}, तुमच्या हप्त्याची {due} पर्यंतची रक्कम आम्हाला अजून मिळालेली नाही.\nतपशील: {plan} ({person})\nरक्कम: {amount}\nआतापर्यंत भरलेली रक्कम: {paid}\nएकूण बाकी: {remaining}\n{pay}\nतुम्ही आधीच पैसे भरले असतील किंवा आणखी थोडा वेळ हवा असेल, तर इथेच लिहून कळवा, आम्ही मदत करू.\nधन्यवाद, {business}"),
    { every: 7 }),
  rule("payment", 0, "service", T(
    "Hello {name}, we have received your payment for {plan} ({person}). Thank you.\nAmount received: {received}\nDate: {date}\nPaid so far: {paid} out of {total}\nBalance: {remaining}\nNext installment: {next}\nPlease keep this message for your records.\n{business}",
    "नमस्ते {name} जी, आपका भुगतान मिल गया है, धन्यवाद।\nविवरण: {plan} ({person})\nमिली हुई रकम: {received}\nतारीख: {date}\nअब तक जमा: {paid} (कुल {total} में से)\nबाकी रकम: {remaining}\nअगली किस्त: {next}\nकृपया यह मैसेज संभालकर रखें।\n{business}",
    "नमस्कार {name}, तुम्ही भरलेले पैसे मिळाले, धन्यवाद.\nतपशील: {plan} ({person})\nमिळालेली रक्कम: {received}\nतारीख: {date}\nआतापर्यंत भरलेली रक्कम: {paid} (एकूण {total} पैकी)\nबाकी रक्कम: {remaining}\nपुढचा हप्ता: {next}\nकृपया हा मेसेज जपून ठेवा.\n{business}")),
  rule("cleared", 0, "service", T(
    "Hello {name}, we have received your payment of {received} on {date}. Everything for {plan} ({person}) is now fully paid.\nTotal paid: {total}\nNothing more is due. Please keep this message for your records.\nThank you, {business}",
    "नमस्ते {name} जी, आपका {received} का भुगतान हमें {date} को मिल गया है। अब पूरी रकम जमा हो चुकी है।\nविवरण: {plan} ({person})\nकुल जमा: {total}\nअब कुछ भी बाकी नहीं है। कृपया यह मैसेज संभालकर रखें।\nधन्यवाद, {business}",
    "नमस्कार {name}, तुम्ही भरलेले {received} आम्हाला {date} रोजी मिळाले. आता पूर्ण रक्कम भरून झाली आहे.\nतपशील: {plan} ({person})\nएकूण भरलेली रक्कम: {total}\nआता काहीही बाकी नाही. कृपया हा मेसेज जपून ठेवा.\nधन्यवाद, {business}")),
];

const wish = rule("birthday", 0, "offers", T(
  "Happy birthday, {person}! 🎂\nWishing you a wonderful year ahead.\nFrom all of us at {business}",
  "जन्मदिन की हार्दिक शुभकामनाएं, {person}! 🎂\nआने वाला साल खुशियों से भरा हो।\n{business} परिवार की ओर से",
  "वाढदिवसाच्या हार्दिक शुभेच्छा, {person}! 🎂\nयेणारे वर्ष खूप आनंदाचे जावो.\n{business} परिवाराकडून"));

const cake = (on, en, hi, mr) => rule(on, -5, "offers", T(
  `Hello {name}, ${en} ({person}) is coming up on {date}. Shall we keep a cake ready for you?\nReply with the flavour and weight, and we will tell you the price.\n{business}\nReply STOP if you do not want these messages.`,
  `नमस्ते {name} जी, {date} को ${hi} है ({person})। क्या आपके लिए केक तैयार रखें?\nफ्लेवर और वज़न लिखकर भेजें, हम कीमत बता देंगे।\n{business}\nअगर ऐसे मैसेज नहीं चाहिए, तो STOP लिखकर भेजें।`,
  `नमस्कार {name}, येत्या {date} रोजी ${mr} आहे ({person}). तुमच्यासाठी केक तयार ठेवू का?\nफ्लेवर आणि वजन लिहून पाठवा, आम्ही किंमत सांगू.\n{business}\nअसे मेसेज नको असतील, तर STOP लिहून पाठवा.`));

const presets = {
  coaching: {
    name: "Coaching class", hint: "Fee installments, receipts and admission follow-up", person_label: "Student", plan_label: "Course or batch",
    types: [{ key: "enquiry", label: "Admission enquiry", repeat: "once", close: "Joined or not interested" }, { key: "birthday", label: "Birthday", repeat: "yearly" }],
    rules: [...money,
      rule("enquiry", 1, "service", T(
        "Hello {name}, thank you for your admission enquiry ({person}) at {business}.\nDo you have any questions about the batch, timings or fees? Reply here and we will help.",
        "नमस्ते {name} जी, {business} में एडमिशन ({person}) के बारे में पूछने के लिए धन्यवाद।\nक्या बैच, समय या फीस के बारे में कोई सवाल है? यहीं लिखकर भेजें, हम बता देंगे।",
        "नमस्कार {name}, {business} येथे प्रवेशासाठी ({person}) चौकशी केल्याबद्दल धन्यवाद.\nबॅच, वेळ किंवा फीबद्दल काही प्रश्न आहेत का? इथेच लिहून पाठवा, आम्ही माहिती देऊ.")),
      rule("enquiry", 4, "service", T(
        "Hello {name}, this is about your admission enquiry ({person}) at {business}.\nWould you like to visit us or attend a demo class? Reply with a day that suits you.\nIf you have decided otherwise, just tell us and we will not message about this again.",
        "नमस्ते {name} जी, आपने {business} में एडमिशन ({person}) के बारे में पूछा था, यह मैसेज उसी सिलसिले में है।\nआप हमसे मिलने आना या डेमो क्लास अटेंड करना चाहें, तो अपनी सुविधा का दिन लिखकर भेजें।\nअगर आपका विचार बदल गया है, तो बता दें। हम इस बारे में दोबारा मैसेज नहीं करेंगे।",
        "नमस्कार {name}, तुम्ही {business} येथे प्रवेशासाठी ({person}) चौकशी केली होती, त्याबद्दल हा मेसेज आहे.\nतुम्हाला आमच्याकडे यायला किंवा डेमो क्लासला बसायला आवडेल का? सोयीचा दिवस लिहून पाठवा.\nतुमचा विचार बदलला असेल, तर कळवा. आम्ही याबद्दल पुन्हा मेसेज करणार नाही."),
        { every: 7, times: 3 }),
      wish],
  },
  cakes: {
    name: "Cake shop", hint: "Birthday and anniversary wishes, with a cake reminder before", person_label: "Whose day it is", plan_label: "Order",
    types: [{ key: "birthday", label: "Birthday", repeat: "yearly" }, { key: "anniversary", label: "Anniversary", repeat: "yearly" }],
    rules: [
      cake("birthday", "a birthday", "जन्मदिन", "वाढदिवस"), wish,
      cake("anniversary", "an anniversary", "शादी की सालगिरह", "लग्नाचा वाढदिवस"),
      rule("anniversary", 0, "offers", T(
        "Happy anniversary, {person}! 💐\nWishing you many more happy years together.\nFrom all of us at {business}",
        "शादी की सालगिरह की हार्दिक शुभकामनाएं, {person}! 💐\nआप दोनों का साथ यूं ही बना रहे।\n{business} परिवार की ओर से",
        "लग्नाच्या वाढदिवसाच्या हार्दिक शुभेच्छा, {person}! 💐\nतुम्हा दोघांची साथ अशीच कायम राहो.\n{business} परिवाराकडून")),
      ...money],
  },
  other: {
    name: "Another business", hint: "Payments, renewals and birthdays. Change them to fit", person_label: "For whom", plan_label: "Plan or service",
    types: [{ key: "renewal", label: "Renewal", repeat: "once", close: "Renewed or left" }, { key: "birthday", label: "Birthday", repeat: "yearly" }],
    rules: [...money,
      rule("renewal", -7, "service", T(
        "Hello {name}, your plan with {business} ({person}) ends on {date}.\n{pay}\nReply here if you would like to renew it.",
        "नमस्ते {name} जी, {business} में आपका प्लान {date} को खत्म हो रहा है ({person})।\n{pay}\nप्लान आगे जारी रखना हो, तो यहीं लिखकर बता दें।",
        "नमस्कार {name}, {business} येथील तुमचा प्लॅन {date} रोजी संपत आहे ({person}).\n{pay}\nप्लॅन पुढे सुरू ठेवायचा असेल, तर इथेच लिहून कळवा.")),
      rule("renewal", 1, "service", T(
        "Hello {name}, your plan with {business} ({person}) ended on {date}.\nWould you like to continue? Reply here and we will help.",
        "नमस्ते {name} जी, {business} में आपका प्लान {date} को खत्म हो गया है ({person})।\nक्या इसे आगे जारी रखना है? यहीं लिखकर बता दें, हम मदद करेंगे।",
        "नमस्कार {name}, {business} येथील तुमचा प्लॅन {date} रोजी संपला आहे ({person}).\nतुम्हाला तो पुढे सुरू ठेवायचा आहे का? इथेच लिहून कळवा, आम्ही मदत करू."),
        { every: 7, times: 2 }),
      wish],
  },
};
export default presets;

/** The dates and rules for a new business, as database rows with new ids. */
export const build = (presetId) => {
  const preset = presets[presetId], ids = new Map(preset.types.map((t) => [t.key, crypto.randomUUID()]));
  return {
    types: preset.types.map(({ key, label, repeat, close }) => ({ id: ids.get(key), label, repeat, close: close ?? "Finished" })),
    rules: preset.rules.map(({ on, days, every, times, kind, enabled, text }) => ({
      id: crypto.randomUUID(), money: ids.has(on) ? null : on, type_id: ids.get(on) ?? null, days, every, times, kind, enabled, text: { ...text },
    })),
  };
};
