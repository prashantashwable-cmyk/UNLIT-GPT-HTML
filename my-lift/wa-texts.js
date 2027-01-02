/* wa-texts.js: the four messages that go to a customer on WhatsApp, in three languages. The server sends them by itself through Meta; the owner's page puts the same words into the WhatsApp button.
   Meta approves each text once under its name. Whoever changes a text here gives it a new number in NAME, so that it is approved anew. {1}, {2} ... are filled in; a text never begins or ends with one. */
export const NAME = k => `aiec_${k}_1`, KINDS = ['got', 'visit', 'remind', 'won'], LANGS = ['en', 'hi', 'mr'];
const CO = 'ALL INDIA ELEVATORS COMPANY', END = { en: 'To stop these messages, reply STOP.', hi: 'ये संदेश बंद करने के लिए STOP लिखकर भेजें।', mr: 'हे मेसेज बंद करण्यासाठी STOP लिहून पाठवा.' };
const TEXT = {
  got: {
    en: `Namaste {1}, your lift enquiry number {2} has reached ${CO}. We will call you {3}. You can also call us on {4}.`,
    hi: `नमस्ते {1}, आपकी लिफ्ट की पूछताछ नंबर {2} ${CO} तक पहुँच गई है। हम आपको {3} फ़ोन करेंगे। आप भी हमें {4} पर फ़ोन कर सकते हैं।`,
    mr: `नमस्कार {1}, तुमची लिफ्टची चौकशी क्रमांक {2} ${CO} कडे पोहोचली आहे. आम्ही तुम्हाला {3} फोन करू. तुम्हीही आम्हाला {4} वर फोन करू शकता.`
  },
  visit: {
    en: `Namaste {1}, the site check for your lift enquiry number {2} at ${CO} is fixed for {3}. Please have someone there who can show the place. To change the day, call {4}.`,
    hi: `नमस्ते {1}, ${CO} में आपकी लिफ्ट की पूछताछ नंबर {2} के लिए जगह की जाँच {3} को तय हुई है। कृपया वहाँ कोई रहे जो जगह दिखा सके। दिन बदलना हो तो {4} पर फ़ोन करें।`,
    mr: `नमस्कार {1}, ${CO} कडील तुमच्या लिफ्टच्या चौकशी क्रमांक {2} साठी जागेची तपासणी {3} रोजी ठरली आहे. कृपया जागा दाखवू शकेल असं कोणीतरी तिथे असावं. दिवस बदलायचा असेल तर {4} वर फोन करा.`
  },
  remind: {
    en: `Namaste {1}, a reminder from ${CO}: the site check for your lift enquiry number {2} is tomorrow, {3}. To change the day, call {4}.`,
    hi: `नमस्ते {1}, ${CO} की ओर से याद दिला रहे हैं: आपकी लिफ्ट की पूछताछ नंबर {2} के लिए जगह की जाँच कल, {3} को है। दिन बदलना हो तो {4} पर फ़ोन करें।`,
    mr: `नमस्कार {1}, ${CO} कडून आठवण: तुमच्या लिफ्टच्या चौकशी क्रमांक {2} साठी जागेची तपासणी उद्या, {3} रोजी आहे. दिवस बदलायचा असेल तर {4} वर फोन करा.`
  },
  won: {
    en: `Namaste {1}, thank you. Your order for lift enquiry number {2} is confirmed with ${CO}. Our office tells you the next step. For questions call {3}.`,
    hi: `नमस्ते {1}, धन्यवाद। लिफ्ट की पूछताछ नंबर {2} का आपका ऑर्डर ${CO} में पक्का हो गया है। अगला कदम हमारा दफ़्तर बताएगा। सवाल हो तो {3} पर फ़ोन करें।`,
    mr: `नमस्कार {1}, धन्यवाद. लिफ्टच्या चौकशी क्रमांक {2} ची तुमची ऑर्डर ${CO} कडे पक्की झाली आहे. पुढची पायरी आमचं ऑफिस सांगेल. प्रश्न असेल तर {3} वर फोन करा.`
  }
};
const CALL = { any: ['soon', 'जल्दी', 'लवकरच'], m: ['in the morning', 'सुबह', 'सकाळी'], a: ['in the afternoon', 'दोपहर में', 'दुपारी'], e: ['in the evening', 'शाम को', 'संध्याकाळी'] };
const MONTH = { en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], hi: ['जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'], mr: ['जानेवारी', 'फेब्रुवारी', 'मार्च', 'एप्रिल', 'मे', 'जून', 'जुलै', 'ऑगस्ट', 'सप्टेंबर', 'ऑक्टोबर', 'नोव्हेंबर', 'डिसेंबर'] };
const WEEK = { en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], hi: ['रविवार', 'सोमवार', 'मंगलवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'], mr: ['रविवार', 'सोमवार', 'मंगळवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'] };
const dayIn = (s, l) => { const d = new Date(s + 'T00:00:00Z'); return `${WEEK[l][d.getUTCDay()]} ${d.getUTCDate()} ${MONTH[l][d.getUTCMonth()]}`; };
const say = n => `+91 ${n.slice(0, 5)} ${n.slice(5)}`, langOf = l => LANGS.includes(l) ? l : 'en';
/* somebody who left only a number: the greeting has a word in place of the name, Meta takes no empty place */
export const nameOf = (q, l) => q.name || { en: 'Sir/Madam', hi: 'जी', mr: 'सर/मॅडम' }[l];
/* what is filled in, in the order of the text. q: the enquiry, tel: the number that customers call */
export function values(k, q, tel) { const l = langOf(q.lang), first = [nameOf(q, l), q.no]; return k === 'got' ? [...first, (CALL[q.when] || CALL.any)[LANGS.indexOf(l)], say(tel)] : k === 'won' ? [...first, say(tel)] : [...first, dayIn(q.visit, l), say(tel)]; }
export const words = (k, q, tel) => { const v = values(k, q, tel); return TEXT[k][langOf(q.lang)].replace(/\{(\d)\}/g, (_, i) => v[i - 1]); };
/* the same text as Meta wants it for approval, with an example */
const EX = { no: '48213', name: 'Asha Patil', when: 'e', visit: '2027-01-09' };
export const forMeta = (k, l) => ({ name: NAME(k), language: l, category: 'UTILITY', components: [{ type: 'BODY', text: TEXT[k][l].replace(/\{(\d)\}/g, '{{$1}}') + ' ' + END[l], example: { body_text: [values(k, { ...EX, lang: l }, '9800000000')] } }] });
