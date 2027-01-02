/* help-words.mjs: what every page says about itself at its foot, and reads aloud. The first line says what the page is for, the others what to do there.
   A name in “ ” is a button or heading of the app, letter for letter (tests/mylift-help.test.js looks it up). After a change: node my-lift/source/help.mjs, and new recordings (README, "The voice").
   Only what the page really does. No amounts and no days that the owner can move, and never a word that the seller itself holds a lift licence: that is the firm's. */
import { withWhy } from './help-why.mjs';
export const HELP = {
  /* ---------- the lift and its price ---------- */
  home: {
    en: ['Here you see what a lift costs, without giving your name or number.', 'First tap “My house” or “Our society”.', 'With plus and minus you set how many floors stand above the ground floor. Then say how many people ride together. For a society, set the flats on one floor.', 'The price changes at once. Tap the price to see everything about the lift.', 'With the green button you send the lift and its price on WhatsApp. Everything else is under “More”.'],
    hi: ['यहाँ आप देखते हैं कि लिफ्ट कितने की है, नाम या नंबर दिए बिना।', 'पहले “मेरा घर” या “हमारी सोसायटी” दबाएँ।', 'प्लस और माइनस से भरें कि ग्राउंड के ऊपर कितनी मंज़िलें हैं। फिर चुनें कि एक बार में कितने लोग जाएँगे। सोसायटी के लिए एक मंज़िल पर कितने घर हैं, यह भरें।', 'कीमत तुरंत बदलती है। लिफ्ट की पूरी जानकारी के लिए कीमत दबाएँ।', 'हरे बटन से लिफ्ट और उसकी कीमत WhatsApp पर भेजें। बाकी सब “और देखें” में है।'],
    mr: ['इथे तुम्हाला लिफ्टची किंमत दिसते, नाव किंवा नंबर न देता.', 'आधी “माझं घर” किंवा “आमची सोसायटी” दाबा.', 'तळमजल्याच्या वर किती मजले आहेत ते अधिक आणि उणे या बटणांनी भरा. मग एका वेळी किती जण जाणार ते निवडा. सोसायटीसाठी एका मजल्यावर किती घरं आहेत ते भरा.', 'किंमत लगेच बदलते. लिफ्टची पूर्ण माहिती पाहायला किंमत दाबा.', 'हिरव्या बटणाने लिफ्ट आणि तिची किंमत WhatsApp वर पाठवा. बाकी सगळं “आणखी पहा” मध्ये आहे.']
  },
  more: {
    en: ['Here is everything that does not stand on the first page.', 'At the top are six large pictures: the quotation as a paper, the vote of a society, the check of an old lift, the papers, things to send, and who we are.', 'Below them are cards, films and a quiz that you can make and send.', 'Further down you see how an order goes, and how much electricity a lift takes.'],
    hi: ['पहले पेज पर जो नहीं है, वह सब यहाँ है।', 'सबसे ऊपर छह बड़ी तस्वीरें हैं: काग़ज़ पर कोटेशन, सोसायटी का वोट, पुरानी लिफ्ट की जाँच, काग़ज़ात, भेजने की चीज़ें, और हम कौन हैं।', 'उनके नीचे कार्ड, फ़िल्में और क्विज़ हैं, जो आप बनाकर भेज सकते हैं।', 'और नीचे दिखता है कि ऑर्डर कैसे चलता है, और लिफ्ट कितनी बिजली लेती है।'],
    mr: ['पहिल्या पानावर जे नाही, ते सगळं इथे आहे.', 'सगळ्यात वर सहा मोठी चित्रं आहेत: कागदावर कोटेशन, सोसायटीचं मतदान, जुन्या लिफ्टची तपासणी, कागदपत्रं, पाठवायच्या गोष्टी, आणि आम्ही कोण.', 'त्यांच्या खाली कार्ड, फिल्म आणि क्विझ आहेत, जे तुम्ही बनवून पाठवू शकता.', 'आणखी खाली ऑर्डर कशी चालते, आणि लिफ्ट किती वीज घेते ते दिसतं.']
  },
  lift: {
    en: ['This page shows the full price of the lift you chose, with GST, fitted and running.', 'Choose the cabin and the door. The price changes at once.', 'Under “Make it cheaper” there are three ways to pay less. “In this price” and “Not in this price” tell you what you get.', 'If it suits you, tap “Book the engineer”. They measure the place, check if a lift is allowed and give the final price.'],
    hi: ['यह पेज आपकी चुनी हुई लिफ्ट की पूरी कीमत दिखाता है: GST के साथ, लगाकर और चालू करके।', 'केबिन और दरवाज़ा चुनें। कीमत तुरंत बदलती है।', '“कीमत कम करें” में कम पैसे देने के तीन तरीके हैं। “इस कीमत में” और “इस कीमत में नहीं” से पता चलता है कि आपको क्या मिलेगा।', 'पसंद आए तो “इंजीनियर बुलाएँ” दबाएँ। इंजीनियर जगह नापेगा, देखेगा कि लिफ्ट की इजाज़त है या नहीं, और अंतिम कीमत देगा।'],
    mr: ['हे पान तुम्ही निवडलेल्या लिफ्टची पूर्ण किंमत दाखवतं: GST सह, बसवून आणि चालू करून.', 'कॅबिन आणि दरवाजा निवडा. किंमत लगेच बदलते.', '“किंमत कमी करा” मध्ये कमी पैसे देण्याचे तीन मार्ग आहेत. “या किमतीत” आणि “या किमतीत नाही” यातून तुम्हाला काय मिळेल ते कळतं.', 'पसंत असेल तर “इंजिनिअर बोलवा” दाबा. इंजिनिअर जागा मोजतो, लिफ्टला परवानगी मिळेल का ते पाहतो, आणि अंतिम किंमत देतो.']
  },
  doors: {
    en: ['Here you see every kind of lift door and choose yours.', 'Tap the big door: it opens and closes like a real one. Then tap another kind and compare.', 'Below, choose the glass, the metal and the colour. The change in price stands beside each one.', 'Tap “See the lift with this door” to put it on your lift.'],
    hi: ['यहाँ आप लिफ्ट के हर तरह के दरवाज़े देखते हैं और अपना चुनते हैं।', 'बड़े दरवाज़े को छुएँ: वह असली की तरह खुलता और बंद होता है। फिर दूसरा प्रकार छूकर तुलना करें।', 'नीचे काँच, धातु और रंग चुनें। कीमत में कितना फ़र्क पड़ेगा, यह हर एक के साथ लिखा है।', 'अपनी लिफ्ट में यही लगाने के लिए “इस दरवाज़े वाली लिफ्ट देखें” दबाएँ।'],
    mr: ['इथे तुम्ही लिफ्टचे सगळ्या प्रकारचे दरवाजे पाहता आणि तुमचा निवडता.', 'मोठ्या दरवाजाला हात लावा: तो खऱ्यासारखा उघडतो आणि बंद होतो. मग दुसरा प्रकार दाबून तुलना करा.', 'खाली काच, धातू आणि रंग निवडा. किमतीत किती फरक पडेल ते प्रत्येकाजवळ लिहिलं आहे.', 'तुमच्या लिफ्टला हाच दरवाजा हवा असेल तर “या दरवाजाची लिफ्ट पहा” दाबा.']
  },
  quo: {
    en: ['Somebody has sent you this quotation for a lift.', 'Tap the paper to read it large. The green line says that it is genuine and until when the price holds.', 'Tap “Book the engineer at this price” if you want this lift.', 'If your building is different, tap “Make my own quotation”.'],
    hi: ['यह लिफ्ट का कोटेशन आपको किसी ने भेजा है।', 'बड़ा पढ़ने के लिए काग़ज़ को छुएँ। हरी लाइन बताती है कि यह असली है और कीमत कब तक पक्की है।', 'यही लिफ्ट चाहिए तो “इसी कीमत पर इंजीनियर बुलाएँ” दबाएँ।', 'आपकी इमारत अलग है तो “अपना कोटेशन बनाएँ” दबाएँ।'],
    mr: ['लिफ्टचं हे कोटेशन तुम्हाला कोणीतरी पाठवलं आहे.', 'मोठं वाचायला कागदाला हात लावा. हिरवी ओळ सांगते की ते खरं आहे आणि किंमत कधीपर्यंत पक्की आहे.', 'हीच लिफ्ट हवी असेल तर “याच किमतीत इंजिनिअर बोलवा” दाबा.', 'तुमची इमारत वेगळी असेल तर “माझं कोटेशन बनवा” दाबा.']
  },
  quo_bad: {
    en: ['This quotation can no longer be used. Its time is over, or a part of the link is missing.', 'Prices change, so every quotation holds only for some time.', 'Tap the yellow button to make a new quotation with today’s price.'],
    hi: ['यह कोटेशन अब काम नहीं करता। इसका समय निकल गया है, या लिंक का कोई हिस्सा छूट गया है।', 'कीमतें बदलती हैं, इसलिए हर कोटेशन कुछ समय तक ही पक्का रहता है।', 'आज की कीमत वाला नया कोटेशन बनाने के लिए पीला बटन दबाएँ।'],
    mr: ['हे कोटेशन आता चालत नाही. त्याची मुदत संपली आहे, किंवा लिंकचा काही भाग राहून गेला आहे.', 'किमती बदलतात, म्हणून प्रत्येक कोटेशन काही काळच पक्कं असतं.', 'आजच्या किमतीचं नवीन कोटेशन बनवायला पिवळं बटण दाबा.']
  },
  book_off: {
    en: ['On this page you can usually call the engineer. Just now no new visits are taken.', 'The reason stands at the top.', 'You can still see the price of your lift and send it to the family. Please try again later.'],
    hi: ['इस पेज से आम तौर पर इंजीनियर को बुलाया जाता है। अभी नई विज़िट नहीं ली जा रहीं।', 'कारण ऊपर लिखा है।', 'आप अपनी लिफ्ट की कीमत अब भी देख सकते हैं और घरवालों को भेज सकते हैं। बाद में फिर कोशिश करें।'],
    mr: ['या पानावरून एरवी इंजिनिअरला बोलावता येतं. आत्ता नवीन भेटी घेतल्या जात नाहीत.', 'कारण वर लिहिलं आहे.', 'तुमच्या लिफ्टची किंमत तुम्ही अजूनही पाहू शकता आणि घरच्यांना पाठवू शकता. नंतर पुन्हा प्रयत्न करा.']
  },
  book: {
    en: ['On this page you call the engineer to your building.', 'Choose a day, then morning or afternoon. Write the address, your name and your mobile number.', 'The engineer measures the place, checks if a lift is allowed and gives you the final price.', 'Tap the yellow button at the bottom. If there is a check fee, it stands on that button before you pay anything.'],
    hi: ['इस पेज से आप इंजीनियर को अपनी इमारत पर बुलाते हैं।', 'दिन चुनें, फिर सुबह या दोपहर। पता, अपना नाम और मोबाइल नंबर लिखें।', 'इंजीनियर जगह नापेगा, देखेगा कि लिफ्ट की इजाज़त है या नहीं, और आपको अंतिम कीमत देगा।', 'सबसे नीचे का पीला बटन दबाएँ। जाँच फ़ीस हो तो पैसे देने से पहले ही उस बटन पर लिखी होती है।'],
    mr: ['या पानावरून तुम्ही इंजिनिअरला तुमच्या इमारतीवर बोलावता.', 'दिवस निवडा, मग सकाळ किंवा दुपार. पत्ता, तुमचं नाव आणि मोबाइल नंबर लिहा.', 'इंजिनिअर जागा मोजतो, लिफ्टला परवानगी मिळेल का ते पाहतो, आणि तुम्हाला अंतिम किंमत देतो.', 'सगळ्यात खालचं पिवळं बटण दाबा. तपासणी फी असेल तर पैसे देण्याआधीच ती त्या बटणावर लिहिलेली असते.']
  },

  /* ---------- the order, step by step ---------- */
  o_pay: {
    en: ['This is the page of your order. Now there is one payment to make.', 'The amount stands on the yellow button. Tap it and pay.', 'Below, under “Your money”, you see what is paid and what comes later.', 'If anything is not clear, tap “Help” before you pay.'],
    hi: ['यह आपकी ऑर्डर का पेज है। अभी एक भुगतान करना है।', 'रकम पीले बटन पर लिखी है। उसे दबाकर पैसे भरें।', 'नीचे “आपके पैसे” में दिखता है कि कितने भरे और कितने बाद में देने हैं।', 'कुछ समझ न आए तो पैसे भरने से पहले “मदद” दबाएँ।'],
    mr: ['हे तुमच्या ऑर्डरचं पान आहे. आता एक रक्कम भरायची आहे.', 'रक्कम पिवळ्या बटणावर लिहिली आहे. ते दाबून पैसे भरा.', 'खाली “तुमचे पैसे” मध्ये किती भरले आणि किती नंतर द्यायचे ते दिसतं.', 'काही समजलं नाही तर पैसे भरण्याआधी “मदत” दाबा.']
  },
  o_visit: {
    en: ['This is the page of your order. Now it is about the engineer’s visit.', 'The day and the time stand at the top. If they do not suit you, choose another time.', 'On that day somebody should be there to show the place. It takes about an hour.', 'Keep this page: every next step shows up here by itself.'],
    hi: ['यह आपकी ऑर्डर का पेज है। अभी इंजीनियर के आने की बात है।', 'दिन और समय सबसे ऊपर लिखे हैं। ठीक न हों तो दूसरा समय चुनें।', 'उस दिन जगह दिखाने के लिए वहाँ कोई होना चाहिए। क़रीब एक घंटा लगता है।', 'यह पेज सँभालकर रखें: हर अगला कदम यहाँ अपने आप दिखेगा।'],
    mr: ['हे तुमच्या ऑर्डरचं पान आहे. आता इंजिनिअरच्या भेटीबद्दल आहे.', 'दिवस आणि वेळ सगळ्यात वर लिहिली आहे. जमत नसेल तर दुसरी वेळ निवडा.', 'त्या दिवशी जागा दाखवायला तिथे कोणीतरी असायला हवं. साधारण एक तास लागतो.', 'हे पान जपून ठेवा: प्रत्येक पुढची पायरी इथे आपोआप दिसेल.']
  },
  o_offer: {
    en: ['The engineer has measured the place. This page shows your final price.', 'Read what was found on the site and the price, line by line.', 'Tap “Read and sign” to read the whole agreement. You sign with your finger, on the phone.', 'Nothing is agreed until you sign. For a question tap “Help”.'],
    hi: ['इंजीनियर ने जगह नाप ली है। यह पेज आपकी अंतिम कीमत दिखाता है।', 'साइट पर क्या मिला और कीमत कैसे बनी, यह एक-एक लाइन में पढ़ें।', 'पूरा करार पढ़ने के लिए “पढ़ें और सही करें” दबाएँ। सही फ़ोन पर ही उँगली से होती है।', 'आपके सही करने तक कुछ भी तय नहीं होता। सवाल हो तो “मदद” दबाएँ।'],
    mr: ['इंजिनिअरने जागा मोजली आहे. हे पान तुमची अंतिम किंमत दाखवतं.', 'जागेवर काय आढळलं आणि किंमत कशी झाली, ते एकेका ओळीत वाचा.', 'पूर्ण करार वाचायला “वाचा आणि सही करा” दाबा. सही फोनवरच बोटाने होते.', 'तुम्ही सही करेपर्यंत काहीही ठरत नाही. प्रश्न असेल तर “मदत” दाबा.']
  },
  o_draw: {
    en: ['The licensed firm is making the drawings of your lift.', 'You do not have to do anything now. When the drawings are ready, they show up on this page.', 'Below you see how far the lift has come, and your money.', 'Tap “Let the family watch” to send them a link that shows every step.'],
    hi: ['लाइसेंस वाली फ़र्म आपकी लिफ्ट के नक्शे बना रही है।', 'अभी आपको कुछ नहीं करना। नक्शे बन जाएँगे तो इसी पेज पर दिखेंगे।', 'नीचे दिखता है कि लिफ्ट कहाँ तक पहुँची, और आपके पैसे।', '“घरवालों को दिखाएँ” दबाकर उन्हें लिंक भेजें, जिसमें हर कदम दिखता है।'],
    mr: ['लायसन्सधारक फर्म तुमच्या लिफ्टचे नकाशे बनवत आहे.', 'आत्ता तुम्हाला काही करायचं नाही. नकाशे तयार झाले की याच पानावर दिसतील.', 'लिफ्ट कुठपर्यंत आली, आणि तुमचे पैसे, ते खाली दिसतं.', '“घरच्यांना दाखवा” दाबून त्यांना लिंक पाठवा, त्यात प्रत्येक पायरी दिसते.']
  },
  o_look: {
    en: ['The drawings of your lift are ready. Now you decide if they are right.', 'Tap a picture to see it large. Look at the place of the lift, the side of the door and the sizes.', 'If all is well, tap “The drawings are right”. Then the papers go to the government.', 'If not, tap “Something must change” and write what is wrong.'],
    hi: ['आपकी लिफ्ट के नक्शे तैयार हैं। अब आप बताएँ कि वे सही हैं या नहीं।', 'बड़ा देखने के लिए तस्वीर को छुएँ। लिफ्ट की जगह, दरवाज़े की दिशा और माप देखें।', 'सब ठीक हो तो “नक्शे सही हैं” दबाएँ। फिर काग़ज़ सरकार के पास जाते हैं।', 'ठीक न हो तो “कुछ बदलना है” दबाएँ और लिखें कि क्या ग़लत है।'],
    mr: ['तुमच्या लिफ्टचे नकाशे तयार आहेत. ते बरोबर आहेत का हे आता तुम्ही सांगायचं.', 'मोठं पाहायला चित्राला हात लावा. लिफ्टची जागा, दरवाजाची बाजू आणि मापं पहा.', 'सगळं ठीक असेल तर “नकाशे बरोबर आहेत” दाबा. मग कागद सरकारकडे जातात.', 'ठीक नसेल तर “काहीतरी बदलायचं आहे” दाबा आणि काय चुकलं ते लिहा.']
  },
  o_gov: {
    en: ['Now the papers of your lift are with the firm or with the government.', 'There is nothing for you to do. The lift inspector decides, and that can take some weeks.', 'The government number shows up here as soon as there is one.', 'Until the lift licence has come, nobody may ride in the lift.'],
    hi: ['अभी आपकी लिफ्ट के काग़ज़ फ़र्म या सरकार के पास हैं।', 'आपको कुछ नहीं करना। फ़ैसला लिफ्ट इंस्पेक्टर करते हैं, और इसमें कुछ हफ़्ते लग सकते हैं।', 'सरकारी नंबर मिलते ही यहाँ दिखता है।', 'जब तक लिफ्ट का लाइसेंस नहीं आता, कोई लिफ्ट में न बैठे।'],
    mr: ['आत्ता तुमच्या लिफ्टचे कागद फर्मकडे किंवा सरकारकडे आहेत.', 'तुम्हाला काही करायचं नाही. निर्णय लिफ्ट इन्स्पेक्टर घेतात, आणि त्याला काही आठवडे लागू शकतात.', 'सरकारी क्रमांक मिळाला की लगेच इथे दिसतो.', 'लिफ्टचं लायसन्स येईपर्यंत कोणीही लिफ्टमध्ये बसायचं नाही.']
  },
  o_fit: {
    en: ['Your lift is being fitted now.', 'The tower below shows how far it has come: rails, doors, motor and cabin, then five safety tests.', 'The firm’s photos from the site show up on this page. Tap one to see it large.', 'Keep children away from the shaft. If you see something wrong, tap “Help”.'],
    hi: ['अब आपकी लिफ्ट लग रही है।', 'नीचे का टावर दिखाता है कि काम कहाँ तक पहुँचा: रेल, दरवाज़े, मोटर और केबिन, फिर पाँच सुरक्षा जाँच।', 'साइट से फ़र्म के फ़ोटो इसी पेज पर दिखते हैं। बड़ा देखने के लिए छुएँ।', 'बच्चों को शाफ़्ट से दूर रखें। कुछ ग़लत दिखे तो “मदद” दबाएँ।'],
    mr: ['आता तुमची लिफ्ट बसवली जात आहे.', 'काम कुठपर्यंत आलं ते खालचा टॉवर दाखवतो: रेल्स, दारं, मोटर आणि कॅबिन, मग पाच सुरक्षा चाचण्या.', 'साइटवरचे फर्मचे फोटो याच पानावर दिसतात. मोठा पाहायला फोटोला हात लावा.', 'मुलांना शाफ्टपासून दूर ठेवा. काही चुकीचं दिसलं तर “मदत” दाबा.']
  },
  o_hand: {
    en: ['Your lift is ready, and now you get the key.', 'The four numbers on this page are for the engineer only.', 'Read them out only when you hold the key in your hand. Never tell them to anybody on the phone.', 'Then the order is finished, and the warranty stands on this page.'],
    hi: ['आपकी लिफ्ट तैयार है, और अब चाबी आपको मिलेगी।', 'इस पेज के चार अंक सिर्फ़ इंजीनियर के लिए हैं।', 'ये अंक तभी पढ़कर सुनाएँ जब चाबी आपके हाथ में हो। फ़ोन पर किसी को न बताएँ।', 'फिर ऑर्डर पूरी हो जाती है, और वारंटी इसी पेज पर दिखती है।'],
    mr: ['तुमची लिफ्ट तयार आहे, आणि आता किल्ली तुम्हाला मिळेल.', 'या पानावरचे चार अंक फक्त इंजिनिअरसाठी आहेत.', 'किल्ली तुमच्या हातात आली की मगच ते वाचून दाखवा. फोनवर कोणालाही सांगू नका.', 'मग ऑर्डर पूर्ण होते, आणि वॉरंटी याच पानावर दिसते.']
  },
  o_done: {
    en: ['Your lift is finished. Keep this page: it is the file of your lift.', 'Here stand the warranty, the agreement, the photos and all payments.', 'For any fault, tap “Help” here.', 'You can also make a film of your lift, tell your friends that the key is yours, or order the same lift for the next building.'],
    hi: ['आपकी लिफ्ट पूरी हो गई। यह पेज सँभालकर रखें: यही आपकी लिफ्ट की फ़ाइल है।', 'यहाँ वारंटी, करार, फ़ोटो और सारे भुगतान हैं।', 'कोई भी ख़राबी हो तो यहीं “मदद” दबाएँ।', 'आप अपनी लिफ्ट की फ़िल्म भी बना सकते हैं, दोस्तों को बता सकते हैं कि चाबी मिल गई, या अगली इमारत के लिए यही लिफ्ट मँगा सकते हैं।'],
    mr: ['तुमची लिफ्ट पूर्ण झाली. हे पान जपून ठेवा: हीच तुमच्या लिफ्टची फाइल आहे.', 'इथे वॉरंटी, करार, फोटो आणि सगळे भरलेले पैसे आहेत.', 'कोणताही बिघाड झाला तर इथेच “मदत” दाबा.', 'तुम्ही तुमच्या लिफ्टची फिल्म बनवू शकता, किल्ली मिळाल्याचं मित्रांना सांगू शकता, किंवा पुढच्या इमारतीसाठी हीच लिफ्ट मागवू शकता.']
  },
  o_closed: {
    en: ['This order has ended. This page tells you why.', 'If money goes back to you, the amount stands on this page.', 'Tap “Start again” if you want another lift.', 'The refund rules stand on the page “Who we are and our rules”. Tap the company’s name at the very bottom.'],
    hi: ['यह ऑर्डर बंद हो गई है। यह पेज बताता है कि क्यों।', 'आपको पैसे वापस मिलने हों तो रकम इसी पेज पर लिखी है।', 'दूसरी लिफ्ट चाहिए तो “फिर से शुरू करें” दबाएँ।', 'पैसे वापसी के नियम “हम कौन हैं और हमारे नियम” पेज पर हैं। सबसे नीचे कंपनी का नाम दबाएँ।'],
    mr: ['ही ऑर्डर बंद झाली आहे. का, ते हे पान सांगतं.', 'तुम्हाला पैसे परत मिळणार असतील तर रक्कम याच पानावर लिहिली आहे.', 'दुसरी लिफ्ट हवी असेल तर “पुन्हा सुरू करा” दाबा.', 'पैसे परत करण्याचे नियम “आम्ही कोण आणि आमचे नियम” या पानावर आहेत. सगळ्यात खाली कंपनीचं नाव दाबा.']
  },
  o_us: {
    en: ['This order needs a decision, so our office is looking at it.', 'You do not have to do anything now. Somebody calls you.', 'Your money and all steps so far still stand on this page.', 'If you want to add something, tap “Help” and write it.'],
    hi: ['इस ऑर्डर में एक फ़ैसला लेना है, इसलिए हमारा ऑफ़िस इसे देख रहा है।', 'अभी आपको कुछ नहीं करना। कोई आपको फ़ोन करेगा।', 'आपके पैसे और अब तक के सारे कदम इसी पेज पर दिखते हैं।', 'कुछ और बताना हो तो “मदद” दबाकर लिखें।'],
    mr: ['या ऑर्डरमध्ये एक निर्णय घ्यायचा आहे, म्हणून आमचं ऑफिस ती पाहत आहे.', 'आत्ता तुम्हाला काही करायचं नाही. तुम्हाला फोन येईल.', 'तुमचे पैसे आणि आतापर्यंतच्या सगळ्या पायऱ्या याच पानावर दिसतात.', 'आणखी काही सांगायचं असेल तर “मदत” दाबून लिहा.']
  },
  o_film: {
    en: ['This page makes a short film of your lift, from the bare wall to the finished cabin.', 'It uses the photos that the firm took on your site.', 'Write a name for the film if you want one.', 'Then make the video and send it to family and friends.'],
    hi: ['यह पेज आपकी लिफ्ट की छोटी फ़िल्म बनाता है: ख़ाली दीवार से तैयार केबिन तक।', 'इसमें वही फ़ोटो हैं जो फ़र्म ने आपकी साइट पर खींचे।', 'चाहें तो फ़िल्म के लिए एक नाम लिखें।', 'फिर वीडियो बनाएँ और घरवालों और दोस्तों को भेजें।'],
    mr: ['हे पान तुमच्या लिफ्टची छोटी फिल्म बनवतं: रिकाम्या भिंतीपासून तयार कॅबिनपर्यंत.', 'त्यात फर्मने तुमच्या साइटवर काढलेले फोटो आहेत.', 'हवं असेल तर फिल्मसाठी एक नाव लिहा.', 'मग व्हिडिओ बनवा आणि घरच्यांना आणि मित्रांना पाठवा.']
  },

  /* ---------- pages that open from a link ---------- */
  t: {
    en: ['Here you watch a lift being built, step by step.', 'There are ten steps, from measuring the site to the key. The lift in the picture stands at today’s step.', 'You need not do anything. The page changes by itself when a step is finished.', 'You can send this page to the family, or make a card for your own floor.'],
    hi: ['यहाँ आप एक लिफ्ट को कदम-कदम पर बनते देखते हैं।', 'जगह नापने से चाबी तक दस कदम हैं। तस्वीर में लिफ्ट आज के कदम पर खड़ी है।', 'आपको कुछ नहीं करना। कदम पूरा होते ही पेज अपने आप बदलता है।', 'यह पेज घरवालों को भेजें, या अपनी मंज़िल का कार्ड बनाएँ।'],
    mr: ['इथे तुम्ही एक लिफ्ट पायरी-पायरीने तयार होताना पाहता.', 'जागा मोजण्यापासून किल्लीपर्यंत दहा पायऱ्या आहेत. चित्रातली लिफ्ट आजच्या पायरीवर उभी आहे.', 'तुम्हाला काही करायचं नाही. पायरी पूर्ण झाली की पान आपोआप बदलतं.', 'हे पान घरच्यांना पाठवा, किंवा तुमच्या मजल्याचं कार्ड बनवा.']
  },
  x: {
    en: ['This is the page of the lift you are standing in, or that somebody showed you.', 'It says how many floors and people the lift is for, and which licensed firm fitted it.', 'Read the three safety lines: what to do in a power cut, when the lift is stuck, and in a fire.', 'If you want a lift for your own building, tap “What would my lift cost?”.'],
    hi: ['यह उस लिफ्ट का पेज है जिसमें आप खड़े हैं, या जो किसी ने आपको दिखाई है।', 'यह बताता है कि लिफ्ट कितनी मंज़िलों और लोगों के लिए है, और किस लाइसेंस वाली फ़र्म ने लगाई है।', 'सुरक्षा की तीन बातें पढ़ें: बिजली जाने पर, लिफ्ट अटकने पर और आग लगने पर क्या करें।', 'अपनी इमारत के लिए लिफ्ट चाहिए तो “मेरी लिफ्ट कितने की होगी?” दबाएँ।'],
    mr: ['हे त्या लिफ्टचं पान आहे जिच्यात तुम्ही उभे आहात, किंवा जी तुम्हाला कोणीतरी दाखवली आहे.', 'लिफ्ट किती मजल्यांसाठी आणि किती जणांसाठी आहे, आणि कोणत्या लायसन्सधारक फर्मने बसवली, ते इथे कळतं.', 'सुरक्षेच्या तीन गोष्टी वाचा: वीज गेल्यावर, लिफ्ट अडकल्यावर आणि आग लागल्यावर काय करायचं.', 'तुमच्या इमारतीसाठी लिफ्ट हवी असेल तर “माझी लिफ्ट केवढ्याला पडेल?” दाबा.']
  },
  n: {
    en: ['A neighbour in your lane is getting a lift and has sent you this page.', 'If you take a lift too, both of you pay less, because the firm works in the same lane.', 'The engineer checks on the visit that it really is the same lane.', 'Tap “What would my lift cost?” to see your own price.'],
    hi: ['आपकी गली का एक पड़ोसी लिफ्ट लगवा रहा है और उसने यह पेज भेजा है।', 'आप भी लिफ्ट लें तो दोनों को कम पैसे देने पड़ते हैं, क्योंकि फ़र्म एक ही गली में काम करती है।', 'गली एक ही है, यह इंजीनियर आकर देखता है।', 'अपनी कीमत देखने के लिए “मेरी लिफ्ट कितने की होगी?” दबाएँ।'],
    mr: ['तुमच्या गल्लीतले एक शेजारी लिफ्ट बसवत आहेत आणि त्यांनी हे पान पाठवलं आहे.', 'तुम्हीही लिफ्ट घेतली तर दोघांनाही कमी पैसे पडतात, कारण फर्म एकाच गल्लीत काम करते.', 'गल्ली एकच आहे का ते इंजिनिअर भेटीत पाहतो.', 'तुमची किंमत पाहायला “माझी लिफ्ट केवढ्याला पडेल?” दाबा.']
  },
  got: {
    en: ['Somebody who knows you made this card and sent it to you.', 'Look at the picture. It was worked out with their own numbers.', 'With the yellow button you make the same card with your numbers.', 'Tap “What would my lift cost?” to see the price of a lift for your building.'],
    hi: ['यह कार्ड आपके किसी जानने वाले ने बनाकर भेजा है।', 'तस्वीर देखिए। यह उनके अपने आँकड़ों से बनी है।', 'पीले बटन से आप अपने आँकड़ों से ऐसा ही कार्ड बना सकते हैं।', 'अपनी इमारत की लिफ्ट की कीमत देखने के लिए “मेरी लिफ्ट कितने की होगी?” दबाएँ।'],
    mr: ['हे कार्ड तुमच्या ओळखीच्या कोणीतरी बनवून तुम्हाला पाठवलं आहे.', 'चित्र पहा. ते त्यांच्या स्वतःच्या आकड्यांवरून बनलं आहे.', 'पिवळ्या बटणाने तुम्ही तुमच्या आकड्यांचं असंच कार्ड बनवू शकता.', 'तुमच्या इमारतीच्या लिफ्टची किंमत पाहायला “माझी लिफ्ट केवढ्याला पडेल?” दाबा.']
  },
  d: {
    en: ['Somebody has sent you a message inside a lift.', 'Tap “Call the lift”. The lift comes, the door opens, and the message stands behind it.', 'The words come from the person who sent you the link.', 'Afterwards you can make a door like this for your own invitation.'],
    hi: ['किसी ने आपको लिफ्ट के अंदर एक संदेश भेजा है।', '“लिफ्ट बुलाएँ” दबाएँ। लिफ्ट आएगी, दरवाज़ा खुलेगा, और संदेश उसके पीछे दिखेगा।', 'ये शब्द उन्हीं के हैं जिन्होंने आपको लिंक भेजा।', 'उसके बाद आप अपने न्योते के लिए भी ऐसा ही दरवाज़ा बना सकते हैं।'],
    mr: ['कोणीतरी तुम्हाला लिफ्टमधून एक निरोप पाठवला आहे.', '“लिफ्ट बोलवा” दाबा. लिफ्ट येईल, दार उघडेल, आणि निरोप त्याच्या मागे दिसेल.', 'हे शब्द तुम्हाला लिंक पाठवणाऱ्यानेच लिहिले आहेत.', 'त्यानंतर तुम्ही तुमच्या आमंत्रणासाठीही असंच दार बनवू शकता.']
  },

  /* ---------- society and family decide ---------- */
  vnew: {
    en: ['With this page the whole society votes on the lift, with one link.', 'Set the floors and the flats, and write the name of the society.', 'Below you see what each flat pays when the price is shared equally.', 'Tap “Make the vote link” and send it to the society’s group. Nobody needs to sign up.'],
    hi: ['इस पेज से पूरी सोसायटी एक ही लिंक पर लिफ्ट के लिए वोट करती है।', 'मंज़िलें और घर भरें, और सोसायटी का नाम लिखें।', 'कीमत बराबर बाँटने पर हर घर को कितना देना होगा, यह नीचे दिखता है।', '“वोट का लिंक बनाएँ” दबाएँ और सोसायटी के ग्रुप में भेजें। किसी को रजिस्टर नहीं करना पड़ता।'],
    mr: ['या पानाने संपूर्ण सोसायटी एकाच लिंकवर लिफ्टसाठी मत देते.', 'मजले आणि घरं भरा, आणि सोसायटीचं नाव लिहा.', 'किंमत सारखी वाटली तर प्रत्येक घराला किती द्यावं लागेल ते खाली दिसतं.', '“मतदानाची लिंक बनवा” दाबा आणि ती सोसायटीच्या ग्रुपवर पाठवा. कोणालाही नोंदणी करावी लागत नाही.']
  },
  v: {
    en: ['Your society is asking every flat: do we want a lift?', 'First tap the window of your own flat in the picture. Then answer yes, no, or that you have a question.', 'A lit window means that this flat says yes. Below you see the count and the share of each flat.', 'Then send the page on, so that every flat answers.'],
    hi: ['आपकी सोसायटी हर घर से पूछ रही है: क्या हमें लिफ्ट चाहिए?', 'पहले तस्वीर में अपने घर की खिड़की दबाएँ। फिर हाँ, नहीं या सवाल है, इनमें से एक चुनें।', 'जिस खिड़की में बत्ती जली है, उस घर ने हाँ कहा है। नीचे गिनती और हर घर का हिस्सा दिखता है।', 'फिर यह पेज आगे भेजें, ताकि हर घर जवाब दे।'],
    mr: ['तुमची सोसायटी प्रत्येक घराला विचारत आहे: आपल्याला लिफ्ट हवी का?', 'आधी चित्रात तुमच्या घराची खिडकी दाबा. मग हो, नको किंवा प्रश्न आहे, यातलं एक निवडा.', 'ज्या खिडकीत दिवा लागला आहे, त्या घराने हो म्हटलं आहे. खाली मोजणी आणि प्रत्येक घराचा वाटा दिसतो.', 'मग हे पान पुढे पाठवा, म्हणजे प्रत्येक घर उत्तर देईल.']
  },
  fam0: {
    en: ['With this page your family chooses the cabin together.', 'You see three cabins and what each one costs more.', 'Tap “Ask the family” and send the link to your family group.', 'Everybody taps the cabin they like, and you see the result at once.'],
    hi: ['इस पेज से आपका परिवार मिलकर केबिन चुनता है।', 'तीन केबिन दिखती हैं, और हर एक के लिए कितना ज़्यादा लगेगा।', '“घर वालों से पूछें” दबाएँ और लिंक परिवार के ग्रुप में भेजें।', 'हर कोई अपनी पसंद की केबिन छूता है, और नतीजा आपको तुरंत दिखता है।'],
    mr: ['या पानाने तुमचं कुटुंब मिळून कॅबिन निवडतं.', 'तीन कॅबिन दिसतात, आणि प्रत्येकीला किती जास्त लागतील तेही.', '“घरच्यांना विचारा” दाबा आणि लिंक घरच्या ग्रुपवर पाठवा.', 'प्रत्येक जण आवडलेल्या कॅबिनला हात लावतो, आणि निकाल तुम्हाला लगेच दिसतो.']
  },
  fam: {
    en: ['Your family is choosing the cabin of the lift, and you may choose too.', 'First tap who you are, then the cabin you like.', 'The small faces show who has chosen which cabin.', 'Tap “Send to family” so that the others choose as well.'],
    hi: ['आपका परिवार लिफ्ट की केबिन चुन रहा है, और आप भी चुन सकते हैं।', 'पहले बताएँ कि आप कौन हैं, फिर अपनी पसंद की केबिन दबाएँ।', 'छोटे चेहरे दिखाते हैं कि किसने कौन सी केबिन चुनी।', '“घरवालों को भेजें” दबाएँ, ताकि बाकी लोग भी चुनें।'],
    mr: ['तुमचं कुटुंब लिफ्टची कॅबिन निवडत आहे, आणि तुम्हीही निवडू शकता.', 'आधी तुम्ही कोण ते दाबा, मग आवडलेली कॅबिन दाबा.', 'छोटे चेहरे दाखवतात की कोणी कोणती कॅबिन निवडली.', '“घरच्यांना पाठवा” दाबा, म्हणजे बाकीचेही निवडतील.']
  },
  poll: {
    en: ['This is one question on which every society argues.', 'Tap your answer. Only then you see what the others say.', 'It is an opinion, not a rule. Your society decides for itself.', 'Tap “Send the question on” to hear what your friends think.'],
    hi: ['यह एक सवाल है जिस पर हर सोसायटी में बहस होती है।', 'अपना जवाब दबाएँ। उसके बाद ही दिखता है कि बाकी क्या कहते हैं।', 'यह राय है, नियम नहीं। फ़ैसला आपकी सोसायटी ही करती है।', 'दोस्त क्या सोचते हैं, यह जानने के लिए “सवाल आगे भेजें” दबाएँ।'],
    mr: ['हा एक प्रश्न आहे ज्यावर प्रत्येक सोसायटीत वाद होतो.', 'तुमचं उत्तर दाबा. त्यानंतरच बाकीचे काय म्हणतात ते दिसतं.', 'हे मत आहे, नियम नाही. निर्णय तुमची सोसायटीच घेते.', 'मित्रांना काय वाटतं ते जाणून घ्यायला “प्रश्न पुढे पाठवा” दाबा.']
  },

  /* ---------- for builders ---------- */
  b: {
    en: ['This page has all the tools for builders. They are free, and you need not sign up.', 'Tap a picture to open a tool: sizes of the shaft, waiting time, cost, drawings, papers, electricity, solar.', 'Each tool gives an answer that you can send to your architect or your friends.', 'Tap “Friend, family, site team: what to send?” if you want ideas for each person.'],
    hi: ['इस पेज पर बिल्डरों के लिए सारे औज़ार हैं। ये मुफ़्त हैं, और रजिस्टर नहीं करना पड़ता।', 'औज़ार खोलने के लिए तस्वीर दबाएँ: शाफ़्ट के माप, इंतज़ार का समय, ख़र्च, नक्शे, काग़ज़, बिजली, सोलर।', 'हर औज़ार एक जवाब देता है, जो आप आर्किटेक्ट या दोस्तों को भेज सकते हैं।', 'किसे क्या भेजें, यह जानने के लिए “दोस्त, परिवार, साइट टीम: क्या भेजें?” दबाएँ।'],
    mr: ['या पानावर बिल्डरसाठी सगळी साधनं आहेत. ती मोफत आहेत, आणि नोंदणी करावी लागत नाही.', 'साधन उघडायला चित्र दाबा: शाफ्टची मापं, थांबण्याची वेळ, खर्च, नकाशे, कागद, वीज, सोलर.', 'प्रत्येक साधन एक उत्तर देतं, जे तुम्ही आर्किटेक्टला किंवा मित्रांना पाठवू शकता.', 'कोणाला काय पाठवायचं ते पाहायला “मित्र, घरचे, साइट टीम: काय पाठवायचं?” दाबा.']
  },
  b_all: {
    en: ['Here are all the lifts that you ordered from this phone.', 'A new order shows up here by itself. Tap one to see how far it has come.', 'With one link you can send the whole list to your partner or your buyers.', 'If the list is empty, tap “See my lift” and begin with the first one.'],
    hi: ['यहाँ इस फ़ोन से मँगाई हुई आपकी सारी लिफ्ट हैं।', 'नई ऑर्डर यहाँ अपने आप आ जाती है। काम कहाँ तक पहुँचा, यह देखने के लिए उसे दबाएँ।', 'एक ही लिंक से आप पूरी सूची पार्टनर या ख़रीदारों को भेज सकते हैं।', 'सूची ख़ाली हो तो “लिफ्ट देखें” दबाकर पहली से शुरू करें।'],
    mr: ['इथे या फोनवरून मागवलेल्या तुमच्या सगळ्या लिफ्ट आहेत.', 'नवीन ऑर्डर इथे आपोआप येते. काम कुठपर्यंत आलं ते पाहायला ती दाबा.', 'एकाच लिंकने तुम्ही पूर्ण यादी पार्टनरला किंवा ग्राहकांना पाठवू शकता.', 'यादी रिकामी असेल तर “लिफ्ट पहा” दाबून पहिलीपासून सुरू करा.']
  },
  b_box: {
    en: ['With this page your own website can show lift prices.', 'Above you see the box as your visitors will see it.', 'Tap “Copy” and give the line to the person who makes your website.', 'The prices in the box change by themselves when ours change.'],
    hi: ['इस पेज से आपकी अपनी वेबसाइट पर लिफ्ट की कीमत दिख सकती है।', 'ऊपर वही डिब्बा है जो आपके लोगों को दिखेगा।', '“कॉपी करें” दबाएँ और यह लाइन अपनी वेबसाइट बनाने वाले को दें।', 'हमारी कीमत बदले तो डिब्बे में भी अपने आप बदलती है।'],
    mr: ['या पानाने तुमच्या स्वतःच्या वेबसाइटवर लिफ्टची किंमत दिसू शकते.', 'वर दिसते तीच चौकट तुमच्या लोकांना दिसेल.', '“कॉपी करा” दाबा आणि ही ओळ तुमची वेबसाइट बनवणाऱ्याला द्या.', 'आमची किंमत बदलली की चौकटीतही आपोआप बदलते.']
  },
  docs: {
    en: ['This page tells you which papers a lift needs by the Maharashtra lift rules.', 'Choose whose building it is, new or old, and before or after the work.', 'For each paper you see who has to make it. Tick what you already have.', 'Tap “Fill the sample” to write a paper on your phone. Let the firm or a lawyer check it before you hand it in.'],
    hi: ['यह पेज बताता है कि महाराष्ट्र के लिफ्ट नियमों के हिसाब से कौन से काग़ज़ चाहिए।', 'इमारत किसकी है, नई है या पुरानी, और काम से पहले या बाद में, यह चुनें।', 'हर काग़ज़ के साथ लिखा है कि उसे कौन बनाता है। जो आपके पास है, उस पर टिक करें।', '“नमूना भरें” दबाकर काग़ज़ फ़ोन पर ही लिखें। जमा करने से पहले फ़र्म या वकील से जाँच करवाएँ।'],
    mr: ['महाराष्ट्राच्या लिफ्ट नियमांनुसार कोणते कागद लागतात ते हे पान सांगतं.', 'इमारत कोणाची, नवी की जुनी, आणि कामाआधी की नंतर, ते निवडा.', 'प्रत्येक कागद कोणी बनवायचा ते त्याच्याजवळ लिहिलं आहे. तुमच्याकडे जे आहे त्यावर खूण करा.', '“नमुना भरा” दाबून कागद फोनवरच लिहा. देण्याआधी तो फर्मकडून किंवा वकिलाकडून तपासून घ्या.']
  },
  legal: {
    en: ['This page shows whether a lift that already runs has what the law asks for.', 'First answer the three new questions: camera, rescue device, overload protection. The last day for them is the twenty-eighth of October, twenty twenty-seven.', 'Then come six things that the law asks today. Where you are not sure, tap “Don’t know”.', 'Tap “Tell the group” for a card on WhatsApp, or “Notice for the board” for a paper to print.'],
    hi: ['यह पेज दिखाता है कि पहले से चल रही लिफ्ट में वह सब है या नहीं, जो क़ानून माँगता है।', 'पहले तीन नए सवालों के जवाब दें: कैमरा, बचाव यंत्र और ओवरलोड सुरक्षा। इनकी आख़िरी तारीख़ अट्ठाईस अक्टूबर दो हज़ार सत्ताईस है।', 'फिर छह बातें आती हैं, जो क़ानून आज ही माँगता है। जहाँ पक्का न हो, वहाँ “पता नहीं” दबाएँ।', 'WhatsApp के कार्ड के लिए “ग्रुप को बताएँ” दबाएँ, या छापने वाले काग़ज़ के लिए “बोर्ड के लिए सूचना”।'],
    mr: ['आधीच चालू असलेल्या लिफ्टमध्ये कायदा मागतो ते सगळं आहे का, ते या पानावर दिसतं.', 'आधी तीन नव्या प्रश्नांची उत्तरं द्या: कॅमेरा, बचाव यंत्र आणि ओव्हरलोड संरक्षण. त्यांची शेवटची तारीख अठ्ठावीस ऑक्टोबर दोन हजार सत्तावीस आहे.', 'मग सहा गोष्टी येतात, ज्या कायदा आजच मागतो. खात्री नसेल तिथे “माहीत नाही” दाबा.', 'WhatsApp च्या कार्डसाठी “ग्रुपला सांगा” दाबा, किंवा छापायच्या कागदासाठी “बोर्डसाठी सूचना” दाबा.']
  },
  legal_in: {
    en: ['Somebody has checked a lift and sent you the answers.', 'A green tick means that it is there. A red cross means that it is missing. A question mark means that nobody knows yet.', 'Tap “Check your own lift” to do the same for your building. It takes one minute.', '“Tell the group” sends these answers on.'],
    hi: ['किसी ने एक लिफ्ट की जाँच करके उसके जवाब आपको भेजे हैं।', 'हरा टिक यानी वह चीज़ है। लाल निशान यानी नहीं है। सवाल का निशान यानी अभी किसी को पता नहीं।', '“अपनी लिफ्ट जाँचें” दबाकर अपनी इमारत की लिफ्ट भी जाँचें। एक मिनट लगता है।', '“ग्रुप को बताएँ” दबाने से यही जवाब आगे जाते हैं।'],
    mr: ['कोणीतरी एक लिफ्ट तपासून तिची उत्तरं तुम्हाला पाठवली आहेत.', 'हिरवी खूण म्हणजे ती गोष्ट आहे. लाल फुली म्हणजे नाही. प्रश्नचिन्ह म्हणजे अजून कोणाला माहीत नाही.', '“तुमची लिफ्ट तपासा” दाबून तुमच्या इमारतीची लिफ्टही तपासा. एक मिनिट लागतं.', '“ग्रुपला सांगा” दाबलं की हीच उत्तरं पुढे जातात.']
  },
  legalcard: {
    en: ['This is a picture with your answers for the WhatsApp group.', 'At the top you see how many days are left. Below that stands each thing with a tick or a cross.', 'Tap “For Status” for a taller picture. It names all nine things, if you have answered them.', 'Tap “Send”. The words go along, so everybody can read them without opening the link.'],
    hi: ['यह WhatsApp ग्रुप के लिए आपके जवाबों की तस्वीर है।', 'ऊपर लिखा है कि कितने दिन बाक़ी हैं। उसके नीचे हर चीज़ के साथ टिक या लाल निशान है।', 'तस्वीर के नीचे दूसरा बटन दबाने से लंबी तस्वीर बनती है। आपने जवाब दिए हों, तो उसमें नौ की नौ बातें दिखती हैं।', '“भेजें” दबाएँ। साथ में लिखा हुआ संदेश भी जाता है, इसलिए लिंक खोले बिना भी सब पढ़ सकते हैं।'],
    mr: ['हे WhatsApp ग्रुपसाठी तुमच्या उत्तरांचं चित्र आहे.', 'वर किती दिवस बाकी आहेत ते दिसतं. त्याखाली प्रत्येक गोष्टीसमोर खूण किंवा फुली आहे.', 'चित्राखालचं दुसरं बटण दाबलं की उंच चित्र बनतं. तुम्ही उत्तरं दिली असतील, तर त्यात नऊच्या नऊ गोष्टी दिसतात.', '“पाठवा” दाबा. सोबत लिहिलेला मजकूरही जातो, म्हणून लिंक न उघडताही सगळे वाचू शकतात.']
  },
  lboard: {
    en: ['This is a notice for the board of your society. It has all nine things, and the rule behind each of them.', 'Write the name of the society below. It stays on your phone and on the paper.', 'After printing, write the date by which the committee gets the work done. Then two people sign.', 'Tap “Print” and hang it up, or “Send” to share it as a picture.'],
    hi: ['यह आपकी सोसायटी के बोर्ड के लिए सूचना है। इसमें नौ की नौ बातें हैं, और हर एक के साथ उसका नियम।', 'नीचे सोसायटी का नाम लिखें। वह आपके फ़ोन में और काग़ज़ पर ही रहता है।', 'छापने के बाद वह तारीख़ लिखें, जब तक कमिटी काम करवाएगी। फिर दो लोग सही करें।', '“प्रिंट करें” दबाकर इसे लगाएँ, या “भेजें” दबाकर तस्वीर की तरह भेजें।'],
    mr: ['ही तुमच्या सोसायटीच्या बोर्डसाठी सूचना आहे. तिच्यात नऊच्या नऊ गोष्टी आहेत, आणि प्रत्येकीसोबत तिचा नियम.', 'खाली सोसायटीचं नाव लिहा. ते तुमच्या फोनवर आणि कागदावरच राहतं.', 'छापल्यावर कमिटी कोणत्या तारखेपर्यंत काम करून घेईल ते लिहा. मग दोघांनी सही करा.', '“प्रिंट करा” दाबून ती लावा, किंवा “पाठवा” दाबून चित्र म्हणून पाठवा.']
  },
  ask_law: {
    en: ['On this page you ask our office to call you about a lift that already runs.', 'Write your name, your mobile number and your area. Then say how many lifts there are, and how many floors they serve.', 'Your answers go along, so we know at once what is missing.', 'Tap “Send enquiry”. It is free. A licensed firm looks at the lift first, and then you get the price in writing.'],
    hi: ['इस पेज से आप कहते हैं कि हमारा दफ़्तर आपकी चालू लिफ्ट के बारे में आपको फ़ोन करे।', 'अपना नाम, मोबाइल नंबर और इलाक़ा लिखें। फिर बताएँ कि कितनी लिफ्ट हैं और कितनी मंज़िलों पर रुकती हैं।', 'आपके जवाब साथ जाते हैं, इसलिए हमें तुरंत पता चलता है कि क्या नहीं है।', '“पूछताछ भेजें” दबाएँ। यह मुफ़्त है। पहले लाइसेंस वाली फ़र्म लिफ्ट देखती है, फिर कीमत लिखकर मिलती है।'],
    mr: ['या पानावरून तुम्ही आमच्या ऑफिसला तुमच्या चालू लिफ्टबद्दल फोन करायला सांगता.', 'तुमचं नाव, मोबाइल नंबर आणि भाग लिहा. मग किती लिफ्ट आहेत आणि त्या किती मजल्यांवर थांबतात ते सांगा.', 'तुमची उत्तरं सोबत जातात, म्हणून काय नाही ते आम्हाला लगेच कळतं.', '“चौकशी पाठवा” दाबा. हे मोफत आहे. आधी लायसन्सधारक फर्म लिफ्ट पाहते, मग किंमत लेखी मिळते.']
  },
  pass: {
    en: ['This page helps you choose what to send to whom.', 'Find the person: your site team, builder friends, family, or flat buyers.', 'Tap a line to open that thing. You can change it with your own numbers before you send it.', 'The app sends nothing by itself. You choose the person every time.'],
    hi: ['यह पेज बताता है कि किसे क्या भेजना अच्छा रहेगा।', 'पहले व्यक्ति चुनें: साइट टीम, बिल्डर दोस्त, परिवार या फ़्लैट ख़रीदार।', 'खोलने के लिए लाइन दबाएँ। भेजने से पहले उसमें अपने आँकड़े डाल सकते हैं।', 'ऐप अपने आप कुछ नहीं भेजता। हर बार आप ही व्यक्ति चुनते हैं।'],
    mr: ['कोणाला काय पाठवायचं ते निवडायला हे पान मदत करतं.', 'आधी माणूस शोधा: साइट टीम, बिल्डर मित्र, घरचे किंवा फ्लॅट घेणारे.', 'उघडायला ओळ दाबा. पाठवण्याआधी त्यात तुमचे आकडे टाकू शकता.', 'ॲप स्वतःहून काहीही पाठवत नाही. प्रत्येक वेळी माणूस तुम्हीच निवडता.']
  },
  all: {
    en: ['Here is everything you can make and send with this app.', 'Tap a picture that you like. The page asks only a few numbers.', 'You get a card, a film or a paper with your own numbers.', 'You send it on WhatsApp to whom you want. The app sends nothing by itself.'],
    hi: ['इस ऐप से जो कुछ भी बनाकर भेजा जा सकता है, वह सब यहाँ है।', 'जो तस्वीर पसंद आए, उसे दबाएँ। पेज सिर्फ़ थोड़े से आँकड़े पूछता है।', 'आपके आँकड़ों से एक कार्ड, फ़िल्म या काग़ज़ बनता है।', 'उसे WhatsApp पर जिसे चाहें भेजें। ऐप अपने आप कुछ नहीं भेजता।'],
    mr: ['या ॲपने जे काही बनवून पाठवता येतं, ते सगळं इथे आहे.', 'आवडलेलं चित्र दाबा. पान फक्त थोडे आकडे विचारतं.', 'तुमच्या आकड्यांचं एक कार्ड, फिल्म किंवा कागद तयार होतो.', 'ते WhatsApp वर हव्या त्या माणसाला पाठवा. ॲप स्वतःहून काहीही पाठवत नाही.']
  },
  about: {
    en: ['This page says who sells the lift, who fits it, and which rules hold for you.', '“Who sells” names the seller and the licensed firm that checks, fits and signs.', '“Money back” says when you get your money back, before and after signing.', 'Below stand how to complain and what happens to your name and phone number.'],
    hi: ['यह पेज बताता है कि लिफ्ट कौन बेचता है, कौन लगाता है, और आपके लिए क्या नियम हैं।', '“कौन बेचता है” में बेचने वाले का नाम है, और उस लाइसेंस वाली फ़र्म का, जो जाँचती, लगाती और सही करती है।', '“पैसे वापस” बताता है कि सही से पहले और बाद में पैसे कब वापस मिलते हैं।', 'नीचे लिखा है कि शिकायत कैसे करें, और आपके नाम और फ़ोन नंबर का क्या होता है।'],
    mr: ['लिफ्ट कोण विकतं, कोण बसवतं, आणि तुमच्यासाठी कोणते नियम आहेत, ते हे पान सांगतं.', '“कोण विकतं” मध्ये विकणाऱ्याचं नाव आहे, आणि तपासणाऱ्या, बसवणाऱ्या व सही करणाऱ्या लायसन्सधारक फर्मचं नाव आहे.', '“पैसे परत” सांगतं की सही करण्याआधी आणि नंतर पैसे कधी परत मिळतात.', 'तक्रार कशी करायची, आणि तुमच्या नावाचं व फोन नंबरचं काय होतं, ते खाली लिहिलं आहे.']
  },

  /* ---------- play ---------- */
  film: {
    en: ['This page makes a short film about somebody who climbs the stairs every day.', 'Choose the person, the floor, how often they go up in a day, and for how many years.', 'The film shows how high they have climbed, compared with Mount Everest.', 'Tap “Make the video”, then send it to the family.'],
    hi: ['यह पेज घर के उस सदस्य की छोटी फ़िल्म बनाता है जो रोज़ सीढ़ियाँ चढ़ता है।', 'व्यक्ति, मंज़िल, दिन में कितनी बार और कितने सालों से, यह चुनें।', 'फ़िल्म दिखाती है कि वे माउंट एवरेस्ट के मुक़ाबले कितना ऊपर चढ़ चुके हैं।', '“वीडियो बनाएँ” दबाएँ, फिर घरवालों को भेजें।'],
    mr: ['रोज जिना चढणाऱ्या घरातल्या माणसाची छोटी फिल्म हे पान बनवतं.', 'माणूस, मजला, दिवसातून किती वेळा आणि किती वर्षांपासून, ते निवडा.', 'माउंट एव्हरेस्टच्या तुलनेत ते किती उंच चढले आहेत ते फिल्म दाखवते.', '“व्हिडिओ बनवा” दाबा, मग घरच्यांना पाठवा.']
  },
  door: {
    en: ['Here you make an invitation that comes out of a lift.', 'Choose what it is for: house-warming, birthday, shop opening and more. Then write the name, the day and the place.', 'Tap the picture to try it.', 'Send it as a link, then the door opens on their phone, or as a video for your status.'],
    hi: ['यहाँ आप ऐसा न्योता बनाते हैं जो लिफ्ट में से निकलता है।', 'किस लिए है, यह चुनें: गृह प्रवेश, जन्मदिन, दुकान का उद्घाटन और भी। फिर नाम, दिन और जगह लिखें।', 'देखने के लिए तस्वीर को छुएँ।', 'लिंक भेजें तो दरवाज़ा उनके फ़ोन पर खुलता है, या स्टेटस के लिए वीडियो भेजें।'],
    mr: ['इथे तुम्ही लिफ्टमधून बाहेर येणारं आमंत्रण बनवता.', 'कशासाठी ते निवडा: वास्तुशांती, वाढदिवस, दुकानाचं उद्घाटन आणि आणखी. मग नाव, दिवस आणि ठिकाण लिहा.', 'करून पाहायला चित्राला हात लावा.', 'लिंक पाठवली तर दार त्यांच्या फोनवर उघडतं, किंवा स्टेटससाठी व्हिडिओ पाठवा.']
  },
  guess: {
    en: ['A small game: how much electricity does a lift take in a month?', 'Slide the bar to the amount you think is right.', 'Then tap “Show the answer” and see how close you are.', 'Send it to your friends and see who comes closest.'],
    hi: ['एक छोटा खेल: लिफ्ट महीने में कितने की बिजली लेती है?', 'जो रकम आपको सही लगे, वहाँ तक पट्टी खिसकाएँ।', 'फिर “जवाब दिखाएँ” दबाएँ और देखें कि आप कितने क़रीब हैं।', 'दोस्तों को भेजें और देखें कि सबसे क़रीब कौन है।'],
    mr: ['एक छोटा खेळ: लिफ्ट महिन्याला कितीची वीज घेते?', 'तुम्हाला बरोबर वाटेल त्या रकमेपर्यंत पट्टी सरकवा.', 'मग “उत्तर दाखवा” दाबा आणि तुम्ही किती जवळ आहात ते पहा.', 'मित्रांना पाठवा आणि सगळ्यात जवळ कोण येतं ते पहा.']
  },
  quiz: {
    en: ['A quick quiz about lifts, with the new lift rules of Maharashtra.', 'Tap “Start” and choose one answer for each question. You see at once if it is right, and why.', 'At the end you get your score as a card.', 'You can also make a score board for your group and see who knows the most.'],
    hi: ['लिफ्ट के बारे में एक छोटी क्विज़, महाराष्ट्र के नए लिफ्ट नियमों के साथ।', '“शुरू करें” दबाएँ और हर सवाल का एक जवाब चुनें। सही है या नहीं, और क्यों, यह तुरंत दिखता है।', 'आख़िर में आपका स्कोर एक कार्ड पर मिलता है।', 'अपने ग्रुप के लिए स्कोर बोर्ड भी बना सकते हैं और देख सकते हैं कि सबसे ज़्यादा कौन जानता है।'],
    mr: ['लिफ्टबद्दल एक छोटी क्विझ, महाराष्ट्राच्या नव्या लिफ्ट नियमांसह.', '“सुरू करा” दाबा आणि प्रत्येक प्रश्नाचं एक उत्तर निवडा. ते बरोबर आहे का, आणि का, ते लगेच दिसतं.', 'शेवटी तुमचे गुण एका कार्डवर मिळतात.', 'तुमच्या ग्रुपसाठी स्कोअर बोर्डही बनवू शकता आणि सगळ्यात जास्त कोणाला माहीत आहे ते पाहू शकता.']
  },
  board: {
    en: ['This is the score board of your group for the lift quiz.', 'Tap “Play now” to answer the questions. Your name comes on the board only if you want it.', 'The first try counts. Only people with this link see the board.', 'Tap “Send it to the group” so that more people play.'],
    hi: ['यह लिफ्ट क्विज़ के लिए आपके ग्रुप का स्कोर बोर्ड है।', 'सवालों के जवाब देने के लिए “अभी खेलें” दबाएँ। आपका नाम बोर्ड पर तभी आता है जब आप चाहें।', 'पहली कोशिश ही गिनी जाती है। बोर्ड सिर्फ़ इस लिंक वालों को दिखता है।', '“ग्रुप में भेजें” दबाएँ, ताकि और लोग खेलें।'],
    mr: ['हा लिफ्ट क्विझसाठी तुमच्या ग्रुपचा स्कोअर बोर्ड आहे.', 'प्रश्नांची उत्तरं द्यायला “आता खेळा” दाबा. तुमचं नाव तुम्हाला हवं असेल तरच बोर्डवर येतं.', 'पहिलाच प्रयत्न धरला जातो. बोर्ड फक्त ही लिंक असलेल्यांना दिसतो.', '“ग्रुपवर पाठवा” दाबा, म्हणजे आणखी लोक खेळतील.']
  },

  /* ---------- cards ---------- */
  stairs: {
    en: ['This card shows how high somebody has climbed on the stairs at home.', 'Choose the person and the floor. Then set how often they go up in a day, and for how many years.', 'The app works out how many times that is Mount Everest.', 'Tap “Send” and choose the family group, or make the tall picture for your status.'],
    hi: ['यह कार्ड दिखाता है कि कोई घर की सीढ़ियों से कितना ऊपर चढ़ चुका है।', 'व्यक्ति और मंज़िल चुनें। फिर भरें कि दिन में कितनी बार चढ़ते हैं और कितने सालों से।', 'ऐप हिसाब लगाता है कि यह माउंट एवरेस्ट के कितने बराबर हुआ।', '“भेजें” दबाकर परिवार का ग्रुप चुनें, या स्टेटस के लिए लंबी तस्वीर बनाएँ।'],
    mr: ['घरातलं कोणी जिन्याने किती उंच चढलं आहे ते हे कार्ड दाखवतं.', 'माणूस आणि मजला निवडा. मग दिवसातून किती वेळा चढतात आणि किती वर्षांपासून, ते भरा.', 'ते माउंट एव्हरेस्टच्या किती पट झालं याचा हिशोब ॲप करतं.', '“पाठवा” दाबून घरचा ग्रुप निवडा, किंवा स्टेटससाठी उंच चित्र बनवा.']
  },
  carry: {
    en: ['This card counts what your family has carried up the stairs, in elephants.', 'Set the water cans, gas cylinders and heavy bags, and for how many years.', 'The app adds up the weight and shows it as elephants.', 'Tap “Send” and ask your friends what their stairs have carried.'],
    hi: ['यह कार्ड गिनता है कि आपके घरवालों ने सीढ़ियों से कितने हाथियों जितना वज़न ऊपर पहुँचाया।', 'पानी के कैन, गैस सिलेंडर और भारी थैले भरें, और कितने सालों से।', 'ऐप सारा वज़न जोड़कर हाथियों में दिखाता है।', '“भेजें” दबाएँ और दोस्तों से पूछें कि उनकी सीढ़ियों ने कितना उठाया।'],
    mr: ['तुमच्या घरच्यांनी जिन्याने किती हत्तींइतकं वजन वर नेलं ते हे कार्ड मोजतं.', 'पाण्याचे कॅन, गॅस सिलेंडर आणि जड पिशव्या भरा, आणि किती वर्षांपासून तेही.', 'ॲप सगळं वजन मिळवून हत्तींमध्ये दाखवतं.', '“पाठवा” दाबा आणि मित्रांना विचारा की त्यांच्या जिन्याने किती उचललं.']
  },
  paati: {
    en: ['This is a funny Puneri board for a building without a lift.', 'Tap “Another board” until you find one that makes you laugh.', 'You need not write anything.', 'Then tap “Send”.'],
    hi: ['यह बिना लिफ्ट की इमारत के लिए मज़ेदार पुणेरी पाटी है।', 'जब तक हँसी न आए, “दूसरी पाटी” दबाते रहें।', 'आपको कुछ लिखना नहीं है।', 'फिर “भेजें” दबाएँ।'],
    mr: ['लिफ्ट नसलेल्या इमारतीसाठी ही एक मजेदार पुणेरी पाटी आहे.', 'हसू येईपर्यंत “दुसरी पाटी” दाबत राहा.', 'तुम्हाला काही लिहायचं नाही.', 'मग “पाठवा” दाबा.']
  },
  ride: {
    en: ['This card shows what one ride in the lift really costs.', 'Set how many flats there are and how many rides one flat makes in a day.', 'The app divides the price of the lift and its service over many years of rides. Electricity is extra.', 'Tap “Send” and show it to those who say that a lift is too expensive.'],
    hi: ['यह कार्ड दिखाता है कि लिफ्ट की एक फेरी असल में कितने की पड़ती है।', 'कितने घर हैं और एक घर से दिन में कितनी फेरियाँ होती हैं, यह भरें।', 'ऐप लिफ्ट की कीमत और सर्विस का ख़र्च कई सालों की फेरियों में बाँटता है। बिजली अलग है।', '“भेजें” दबाएँ और उन्हें दिखाएँ जो कहते हैं कि लिफ्ट महँगी है।'],
    mr: ['लिफ्टची एक फेरी खरं म्हणजे केवढ्याला पडते ते हे कार्ड दाखवतं.', 'किती घरं आहेत आणि एका घरातून दिवसाला किती फेऱ्या होतात ते भरा.', 'लिफ्टची किंमत आणि सर्व्हिसचा खर्च ॲप अनेक वर्षांच्या फेऱ्यांमध्ये वाटतं. वीज वेगळी आहे.', '“पाठवा” दाबा आणि लिफ्ट महाग आहे म्हणणाऱ्यांना दाखवा.']
  },
  button: {
    en: ['Here the buttons of your lift carry names instead of numbers.', 'Set the floors of your house. Then tap a button in the picture and choose who lives there.', 'Grandparents, uncle, office, terrace: every floor gets its own name.', 'Tap “Send” and show it to the family.'],
    hi: ['यहाँ आपकी लिफ्ट के बटनों पर नंबर की जगह नाम होते हैं।', 'घर की मंज़िलें भरें। फिर तस्वीर में बटन दबाएँ और चुनें कि वहाँ कौन रहता है।', 'दादा-दादी, चाचा, ऑफ़िस, छत: हर मंज़िल को अपना नाम मिलता है।', '“भेजें” दबाएँ और घरवालों को दिखाएँ।'],
    mr: ['इथे तुमच्या लिफ्टच्या बटणांवर आकड्यांऐवजी नावं असतात.', 'घराचे मजले भरा. मग चित्रातलं बटण दाबा आणि तिथे कोण राहतं ते निवडा.', 'आजी-आजोबा, काका, ऑफिस, गच्ची: प्रत्येक मजल्याला स्वतःचं नाव मिळतं.', '“पाठवा” दाबा आणि घरच्यांना दाखवा.']
  },
  draw: {
    en: ['This page hangs your child’s drawing in the lift.', 'Tap “Photo of the drawing” and take a photo of it, or choose one.', 'You see at once how it looks on the wall of the cabin.', 'The photo stays on your phone. Only the picture that you send goes out.'],
    hi: ['यह पेज आपके बच्चे का चित्र लिफ्ट में लगाकर दिखाता है।', '“चित्र का फ़ोटो” दबाएँ और फ़ोटो खींचें या चुनें।', 'केबिन की दीवार पर वह कैसा दिखेगा, यह तुरंत दिखता है।', 'फ़ोटो आपके फ़ोन में ही रहता है। बस वही तस्वीर बाहर जाती है जो आप भेजते हैं।'],
    mr: ['हे पान तुमच्या मुलाचं चित्र लिफ्टमध्ये लावून दाखवतं.', '“चित्राचा फोटो” दाबा आणि फोटो काढा किंवा निवडा.', 'कॅबिनच्या भिंतीवर ते कसं दिसेल ते लगेच दिसतं.', 'फोटो तुमच्या फोनमध्येच राहतो. तुम्ही पाठवाल तेच चित्र बाहेर जातं.']
  },
  farewell: {
    en: ['When the lift comes, the stairs retire. This is their certificate.', 'Set the floors in the house and for how many years the stairs have served.', 'The certificate changes with your numbers.', 'Tap “Send” and make the family smile.'],
    hi: ['लिफ्ट आती है तो सीढ़ियाँ रिटायर होती हैं। यह उनका प्रमाणपत्र है।', 'घर में कितनी मंज़िलें हैं और सीढ़ियों ने कितने साल सेवा की, यह भरें।', 'आपके आँकड़ों से प्रमाणपत्र बदलता है।', '“भेजें” दबाएँ और घरवालों को हँसाएँ।'],
    mr: ['लिफ्ट आली की जिना निवृत्त होतो. हे त्याचं प्रमाणपत्र आहे.', 'घरात किती मजले आहेत आणि जिन्याने किती वर्षं सेवा केली ते भरा.', 'तुमच्या आकड्यांनुसार प्रमाणपत्र बदलतं.', '“पाठवा” दाबा आणि घरच्यांना हसवा.']
  },
  fest: {
    en: ['This page makes a festival greeting with a lift in it.', 'Choose the festival. The picture changes at once.', 'Choose the shape: for a group, or tall for your status.', 'Tap “Send” and choose whom you want to greet.'],
    hi: ['यह पेज लिफ्ट वाला त्योहार का शुभकामना कार्ड बनाता है।', 'त्योहार चुनें। तस्वीर तुरंत बदलती है।', 'आकार चुनें: ग्रुप के लिए, या स्टेटस के लिए लंबा।', '“भेजें” दबाएँ और चुनें कि किसे शुभकामना देनी है।'],
    mr: ['हे पान लिफ्ट असलेलं सणाचं शुभेच्छा कार्ड बनवतं.', 'सण निवडा. चित्र लगेच बदलतं.', 'आकार निवडा: ग्रुपसाठी, किंवा स्टेटससाठी उंच.', '“पाठवा” दाबा आणि कोणाला शुभेच्छा द्यायच्या ते निवडा.']
  },
  liftcard: {
    en: ['This is a card of the lift you chose, with its price.', 'Send it to the family and ask what they think.', 'The link in the message opens this card on their phone. From there they can also see the price of a lift of their own.', 'Go back if you want to change the lift first.'],
    hi: ['यह आपकी चुनी हुई लिफ्ट का कार्ड है, कीमत के साथ।', 'इसे घरवालों को भेजें और पूछें कि उन्हें कैसी लगी।', 'संदेश के लिंक से यह कार्ड उनके फ़ोन पर खुलता है। वहीं से वे अपनी लिफ्ट की कीमत भी देख सकते हैं।', 'पहले लिफ्ट बदलनी हो तो पीछे जाएँ।'],
    mr: ['हे तुम्ही निवडलेल्या लिफ्टचं कार्ड आहे, किमतीसह.', 'ते घरच्यांना पाठवा आणि त्यांना कशी वाटते ते विचारा.', 'संदेशातल्या लिंकने हे कार्ड त्यांच्या फोनवर उघडतं. तिथूनच ते स्वतःच्या लिफ्टची किंमतही पाहू शकतात.', 'आधी लिफ्ट बदलायची असेल तर मागे जा.']
  },
  doorcard: {
    en: ['This card shows the lift door that you chose.', 'Send it to the family. On their phone the door opens when they tap it.', 'They can also choose another door and send it back to you.', 'Tap “Choose another door” if you want to change it first.'],
    hi: ['यह कार्ड आपका चुना हुआ लिफ्ट का दरवाज़ा दिखाता है।', 'इसे घरवालों को भेजें। उनके फ़ोन पर दरवाज़ा छूते ही खुलता है।', 'वे दूसरा दरवाज़ा चुनकर आपको वापस भी भेज सकते हैं।', 'पहले बदलना हो तो “दूसरा दरवाज़ा चुनें” दबाएँ।'],
    mr: ['हे कार्ड तुम्ही निवडलेला लिफ्टचा दरवाजा दाखवतं.', 'ते घरच्यांना पाठवा. त्यांच्या फोनवर हात लावताच दरवाजा उघडतो.', 'ते दुसरा दरवाजा निवडून तुम्हाला परतही पाठवू शकतात.', 'आधी बदलायचा असेल तर “दुसरा दरवाजा निवडा” दाबा.']
  },
  near: {
    en: ['With this card you tell a neighbour that a lift is coming to your lane.', 'If they take one too, both of you pay less.', 'Tap “Send” and choose the neighbour.', 'The engineer checks later that it is the same lane.'],
    hi: ['इस कार्ड से आप पड़ोसी को बताते हैं कि आपकी गली में लिफ्ट आ रही है।', 'वे भी लें तो दोनों को कम पैसे देने पड़ते हैं।', '“भेजें” दबाएँ और पड़ोसी को चुनें।', 'गली एक ही है या नहीं, यह बाद में इंजीनियर देखता है।'],
    mr: ['या कार्डने तुम्ही शेजाऱ्याला सांगता की तुमच्या गल्लीत लिफ्ट येत आहे.', 'त्यांनीही घेतली तर दोघांनाही कमी पैसे पडतात.', '“पाठवा” दाबा आणि शेजाऱ्याला निवडा.', 'गल्ली एकच आहे का ते नंतर इंजिनिअर पाहतो.']
  },
  floor: {
    en: ['This card shows your own floor in the building where the lift is being built.', 'Choose the floor on which you live.', 'The picture shows your floor and how far the work has come.', 'Tap “Send”. Whoever opens the link can watch the lift too.'],
    hi: ['जिस इमारत में लिफ्ट बन रही है, उसमें यह कार्ड आपकी अपनी मंज़िल दिखाता है।', 'आप जिस मंज़िल पर रहते हैं, उसे चुनें।', 'तस्वीर में आपकी मंज़िल दिखती है, और काम कहाँ तक पहुँचा।', '“भेजें” दबाएँ। जो लिंक खोलेगा, वह भी लिफ्ट को बनते देख सकेगा।'],
    mr: ['ज्या इमारतीत लिफ्ट तयार होत आहे, तिथला तुमचा मजला हे कार्ड दाखवतं.', 'तुम्ही ज्या मजल्यावर राहता तो निवडा.', 'चित्रात तुमचा मजला दिसतो, आणि काम कुठपर्यंत आलं तेही.', '“पाठवा” दाबा. जो लिंक उघडेल, त्यालाही लिफ्ट तयार होताना दिसेल.']
  },
  done: {
    en: ['Your lift is ready, and this card tells everybody.', 'It shows your building with the finished lift and the key.', 'Tap “Send” and share the good news with family and friends.', 'There is nothing to fill in.'],
    hi: ['आपकी लिफ्ट तैयार है, और यह कार्ड सबको बताता है।', 'इसमें तैयार लिफ्ट वाली आपकी इमारत और चाबी दिखती है।', '“भेजें” दबाएँ और यह ख़ुशी घरवालों और दोस्तों से बाँटें।', 'कुछ भरना नहीं है।'],
    mr: ['तुमची लिफ्ट तयार आहे, आणि हे कार्ड सगळ्यांना सांगतं.', 'त्यात तयार लिफ्ट असलेली तुमची इमारत आणि किल्ली दिसते.', '“पाठवा” दाबा आणि ही आनंदाची बातमी घरच्यांना आणि मित्रांना सांगा.', 'काही भरायचं नाही.']
  },
  pollcard: {
    en: ['This card shows the question and how people have answered so far.', 'Send it to your society or your friends and let them answer too.', 'Whoever opens the link taps one answer and then sees the result.', 'It is an opinion, not a decision of your society.'],
    hi: ['यह कार्ड सवाल दिखाता है, और अब तक लोगों ने क्या जवाब दिए।', 'इसे अपनी सोसायटी या दोस्तों को भेजें, ताकि वे भी जवाब दें।', 'जो लिंक खोलता है, वह एक जवाब दबाता है और फिर नतीजा देखता है।', 'यह राय है, आपकी सोसायटी का फ़ैसला नहीं।'],
    mr: ['हे कार्ड प्रश्न दाखवतं, आणि आतापर्यंत लोकांनी काय उत्तरं दिली तेही.', 'ते तुमच्या सोसायटीला किंवा मित्रांना पाठवा, म्हणजे तेही उत्तर देतील.', 'जो लिंक उघडतो, तो एक उत्तर दाबतो आणि मग निकाल पाहतो.', 'हे मत आहे, तुमच्या सोसायटीचा निर्णय नाही.']
  },
  photo: {
    en: ['This page shows how a lift would look on your own building.', 'Tap “Photo of my building” and take a photo from the front.', 'Move the lift with your finger to the right place. Set its size and the number of floors.', 'The photo stays on your phone. Send the picture to the society and ask what they think.'],
    hi: ['यह पेज दिखाता है कि आपकी अपनी बिल्डिंग पर लिफ्ट कैसी दिखेगी।', '“मेरी बिल्डिंग का फ़ोटो” दबाएँ और सामने से फ़ोटो खींचें।', 'लिफ्ट को उँगली से सही जगह ले जाएँ। उसका साइज़ और मंज़िलें भरें।', 'फ़ोटो आपके फ़ोन में ही रहता है। तस्वीर सोसायटी को भेजें और पूछें कि कैसी लगी।'],
    mr: ['तुमच्या स्वतःच्या इमारतीला लिफ्ट कशी दिसेल ते हे पान दाखवतं.', '“माझ्या इमारतीचा फोटो” दाबा आणि समोरून फोटो काढा.', 'लिफ्ट बोटाने योग्य जागी सरकवा. तिचा आकार आणि मजले भरा.', 'फोटो तुमच्या फोनमध्येच राहतो. चित्र सोसायटीला पाठवा आणि कसं वाटतं ते विचारा.']
  },
  quocard: {
    en: ['This page makes a quotation for your lift, as a paper that you can keep or send.', 'Write the name and the place that should stand on it. If something about the lift must change, change it here.', 'The date below the price says until when this price holds.', 'Tap “Save the PDF” or “Send the PDF”. If you are ready, tap “Book the engineer”.'],
    hi: ['यह पेज आपकी लिफ्ट का कोटेशन बनाता है: एक काग़ज़, जो आप रख या भेज सकते हैं।', 'जिनका नाम और जगह लिखनी है, वह भरें। लिफ्ट में कुछ बदलना हो तो यहीं बदलें।', 'कीमत के नीचे लिखा है कि यह कीमत कब तक पक्की है।', '“PDF सेव करें” या “PDF भेजें” दबाएँ। तैयार हों तो “इंजीनियर बुलाएँ” दबाएँ।'],
    mr: ['हे पान तुमच्या लिफ्टचं कोटेशन बनवतं: एक कागद, जो तुम्ही ठेवू किंवा पाठवू शकता.', 'ज्यांचं नाव आणि ठिकाण लिहायचं ते भरा. लिफ्टमध्ये काही बदलायचं असेल तर इथेच बदला.', 'ही किंमत कधीपर्यंत पक्की आहे ते किमतीखाली लिहिलं आहे.', '“PDF सेव्ह करा” किंवा “PDF पाठवा” दाबा. तयार असाल तर “इंजिनिअर बोलवा” दाबा.']
  },

  /* ---------- builders' cards ---------- */
  rush: {
    en: ['This page answers one question: is one lift enough, or do you need two?', 'Set the floors, the flats on one floor and how many people ride together.', 'Tap the nine o’clock button and watch the queue in the morning, with one lift and with two.', 'The waiting time stands below. Send the card to your architect or your partner.'],
    hi: ['यह पेज एक सवाल का जवाब देता है: एक लिफ्ट काफ़ी है, या दो चाहिए?', 'मंज़िलें, एक मंज़िल पर घर, और एक बार में कितने लोग, यह भरें।', 'नौ बजे वाला बटन दबाएँ और सुबह की कतार देखें, एक लिफ्ट के साथ और दो के साथ।', 'इंतज़ार का समय नीचे लिखा है। कार्ड आर्किटेक्ट या पार्टनर को भेजें।'],
    mr: ['हे पान एका प्रश्नाचं उत्तर देतं: एक लिफ्ट पुरेशी आहे, की दोन लागतील?', 'मजले, एका मजल्यावरची घरं, आणि एका वेळी किती जण, ते भरा.', 'नऊ वाजवण्याचं बटण दाबा आणि सकाळची रांग पहा, एका लिफ्टसह आणि दोन लिफ्टसह.', 'थांबण्याची वेळ खाली लिहिली आहे. कार्ड आर्किटेक्टला किंवा पार्टनरला पाठवा.']
  },
  date: {
    en: ['This page tells you by which day you must order the lift.', 'Choose the day on which you hand over the flats.', 'The app counts back: tests, fitting, government permission, drawings and measuring.', 'The days are samples; the licensed firm gives you the real ones. Tap “Put it in my calendar” so that you do not forget.'],
    hi: ['यह पेज बताता है कि लिफ्ट किस दिन तक मँगानी चाहिए।', 'घर सौंपने का दिन चुनें।', 'ऐप उल्टा गिनता है: जाँच, फिटिंग, सरकारी अनुमति, नक्शे और नाप।', 'ये नमूना दिन हैं; असली दिन लाइसेंस वाली फ़र्म बताएगी। भूल न जाएँ, इसलिए “कैलेंडर में डालें” दबाएँ।'],
    mr: ['लिफ्ट कोणत्या दिवसापर्यंत मागवायला हवी ते हे पान सांगतं.', 'घरांचा ताबा द्यायचा दिवस निवडा.', 'ॲप त्या दिवसापासून मागे मोजतं: चाचण्या, फिटिंग, लिफ्टची परवानगी, नकाशे आणि मोजणी.', 'हे नमुना दिवस आहेत; खरे दिवस लायसन्सधारक फर्म सांगेल. विसरू नये म्हणून “कॅलेंडरमध्ये टाका” दाबा.']
  },
  sqft: {
    en: ['This page shows how little a lift adds to the price of each square foot.', 'Set the floors, the flats, the size of one flat and the number of lifts.', 'You see the cost for each square foot and for each flat.', 'Building the shaft is extra. Send the card to your partner.'],
    hi: ['यह पेज दिखाता है कि लिफ्ट से हर वर्ग फुट की कीमत कितनी कम बढ़ती है।', 'मंज़िलें, घर, एक घर का साइज़ और लिफ्ट की संख्या भरें।', 'हर वर्ग फुट का और हर घर का ख़र्च दिखता है।', 'शाफ़्ट बनाने का ख़र्च अलग है। कार्ड पार्टनर को भेजें।'],
    mr: ['लिफ्टमुळे प्रत्येक चौरस फुटाची किंमत किती कमी वाढते ते हे पान दाखवतं.', 'मजले, घरं, एका घराचं क्षेत्रफळ आणि लिफ्टची संख्या भरा.', 'प्रत्येक चौरस फुटाचा आणि प्रत्येक घराचा खर्च दिसतो.', 'शाफ्ट बांधण्याचा खर्च वेगळा आहे. कार्ड पार्टनरला पाठवा.']
  },
  quote: {
    en: ['With this page you check a lift quotation from any company.', 'Take your quotation in your hand and tick everything that is written in it.', 'What stays without a tick is missing. The page writes the questions for you.', 'Ask for these things in writing before you sign anything.'],
    hi: ['इस पेज से आप किसी भी कंपनी का लिफ्ट कोटेशन जाँचते हैं।', 'अपना कोटेशन हाथ में लें और जो-जो उसमें लिखा है, उस पर टिक करें।', 'जिस पर टिक नहीं है, वह छूटा हुआ है। उसके सवाल यह पेज लिख देता है।', 'कुछ भी सही करने से पहले ये बातें लिखकर माँगें।'],
    mr: ['या पानाने तुम्ही कोणत्याही कंपनीचं लिफ्ट कोटेशन तपासता.', 'तुमचं कोटेशन हातात घ्या आणि त्यात जे जे लिहिलं आहे त्यावर खूण करा.', 'ज्यावर खूण नाही, ते राहून गेलं आहे. त्याचे प्रश्न हे पान लिहून देतं.', 'कशावरही सही करण्याआधी या गोष्टी लेखी मागा.']
  },
  job: {
    en: ['This page makes a separate sheet for each person on your site.', 'Set the sizes of the lift and the shaft once.', 'Then choose the person above: architect, engineer, RCC, electrician, partner or flat buyers. Each sheet has only what that person needs.', 'Tap “Send” for each one. The names that you write stay on the picture only.'],
    hi: ['यह पेज आपकी साइट के हर व्यक्ति के लिए अलग शीट बनाता है।', 'लिफ्ट और शाफ़्ट के माप एक बार भरें।', 'फिर ऊपर व्यक्ति चुनें: आर्किटेक्ट, इंजीनियर, आरसीसी, इलेक्ट्रीशियन, पार्टनर या फ़्लैट वाले। हर शीट में सिर्फ़ उसके काम की बात है।', 'हर एक के लिए “भेजें” दबाएँ। जो नाम आप लिखते हैं, वे सिर्फ़ तस्वीर पर रहते हैं।'],
    mr: ['हे पान तुमच्या साइटवरच्या प्रत्येक माणसासाठी वेगळी शीट बनवतं.', 'लिफ्टची आणि शाफ्टची मापं एकदाच भरा.', 'मग वर माणूस निवडा: आर्किटेक्ट, इंजिनिअर, आरसीसी, इलेक्ट्रिशियन, पार्टनर किंवा फ्लॅटवाले. प्रत्येक शीटमध्ये फक्त त्याच्या कामाचं आहे.', 'प्रत्येकासाठी “पाठवा” दाबा. तुम्ही लिहिलेली नावं फक्त चित्रावर राहतात.']
  },
  fit: {
    en: ['Your shaft is already built? This page tells you which lift goes into it.', 'Measure the shaft inside, from wall to wall: the width, and the depth from the door side to the back.', 'Write both numbers. The app shows the biggest cabin that fits.', 'The licensed firm confirms the sizes on the site before anything is ordered.'],
    hi: ['शाफ़्ट बन चुका है? यह पेज बताता है कि उसमें कौन सी लिफ्ट बैठेगी।', 'शाफ़्ट को अंदर से नापें, दीवार से दीवार तक: चौड़ाई, और दरवाज़े से पीछे तक गहराई।', 'दोनों माप लिखें। ऐप सबसे बड़ी केबिन दिखाता है जो उसमें बैठती है।', 'कुछ भी मँगाने से पहले लाइसेंस वाली फ़र्म साइट पर माप पक्के करती है।'],
    mr: ['शाफ्ट आधीच बांधून झाला आहे? त्यात कोणती लिफ्ट बसेल ते हे पान सांगतं.', 'शाफ्ट आतून मोजा, भिंतीपासून भिंतीपर्यंत: रुंदी, आणि दारापासून मागेपर्यंत खोली.', 'दोन्ही मापं लिहा. त्यात बसणारी सगळ्यात मोठी कॅबिन ॲप दाखवतं.', 'काहीही मागवण्याआधी लायसन्सधारक फर्म साइटवर मापं पक्की करते.']
  },
  arch: {
    en: ['This is a one-page sheet for your architect: shaft, pit and the room above.', 'Set the floors and how many people ride together. The sizes on the sheet follow.', 'Tap “Send” or “Print”. For the architect’s computer there is also a CAD file.', 'These are the usual sizes. The licensed firm confirms them for your building.'],
    hi: ['यह आपके आर्किटेक्ट के लिए एक पेज की शीट है: शाफ़्ट, नीचे का गड्ढा और ऊपर की जगह।', 'मंज़िलें और एक बार में कितने लोग, यह भरें। शीट के माप अपने आप बदलते हैं।', '“भेजें” या “प्रिंट करें” दबाएँ। आर्किटेक्ट के कंप्यूटर के लिए CAD फ़ाइल भी है।', 'ये आम माप हैं। आपकी इमारत के लिए लाइसेंस वाली फ़र्म इन्हें पक्का करती है।'],
    mr: ['ही तुमच्या आर्किटेक्टसाठी एका पानाची शीट आहे: शाफ्ट, खालचा खड्डा आणि वरची जागा.', 'मजले आणि एका वेळी किती जण ते भरा. शीटवरची मापं आपोआप बदलतात.', '“पाठवा” किंवा “प्रिंट करा” दाबा. आर्किटेक्टच्या संगणकासाठी CAD फाइलही आहे.', 'ही नेहमीची मापं आहेत. तुमच्या इमारतीसाठी लायसन्सधारक फर्म ती पक्की करते.']
  },
  plan: {
    en: ['This page draws your lift with your own sizes.', 'The buttons above change the drawing: plan, section, cabin, door and power.', 'Write the sizes of your shaft below. If something does not fit, the page says so.', 'Tap “Save the PDF” for all five sheets, or take the CAD file for your architect. The licensed firm must confirm the drawings before work starts.'],
    hi: ['यह पेज आपके माप से आपकी लिफ्ट के नक्शे बनाता है।', 'ऊपर के बटनों से नक्शा बदलता है: ऊपर से, काट, केबिन, दरवाज़ा और बिजली।', 'नीचे अपने शाफ़्ट के माप लिखें। कुछ न बैठे तो पेज बता देता है।', 'पाँचों शीट के लिए “PDF सेव करें” दबाएँ, या आर्किटेक्ट के लिए CAD फ़ाइल लें। काम शुरू होने से पहले लाइसेंस वाली फ़र्म नक्शे पक्के करती है।'],
    mr: ['हे पान तुमच्या मापांनी तुमच्या लिफ्टचे नकाशे काढतं.', 'वरच्या बटणांनी नकाशा बदलतो: वरून, छेद, कॅबिन, दरवाजा आणि वीज.', 'खाली तुमच्या शाफ्टची मापं लिहा. काही बसत नसेल तर पान तसं सांगतं.', 'पाचही शीटसाठी “PDF सेव्ह करा” दाबा, किंवा आर्किटेक्टसाठी CAD फाइल घ्या. काम सुरू होण्याआधी लायसन्सधारक फर्म नकाशे पक्के करते.']
  },
  form: {
    en: ['This is a sample of an official lift paper that you can fill on your phone.', 'Write below: name, address, building. The sheet above fills itself.', 'What you write stays on this phone.', 'Tap “Save the PDF”, print it and sign it. Let the firm or a lawyer check it before you hand it in.'],
    hi: ['यह लिफ्ट के सरकारी काग़ज़ का नमूना है, जो आप फ़ोन पर ही भर सकते हैं।', 'नीचे नाम, पता और इमारत लिखें। ऊपर की शीट अपने आप भरती है।', 'आप जो लिखते हैं, वह इसी फ़ोन में रहता है।', '“PDF सेव करें” दबाएँ, प्रिंट करें और सही करें। जमा करने से पहले फ़र्म या वकील से जाँच करवाएँ।'],
    mr: ['हा लिफ्टच्या सरकारी कागदाचा नमुना आहे, जो तुम्ही फोनवरच भरू शकता.', 'खाली नाव, पत्ता आणि इमारत लिहा. वरची शीट आपोआप भरते.', 'तुम्ही जे लिहिता ते याच फोनमध्ये राहतं.', '“PDF सेव्ह करा” दाबा, प्रिंट काढा आणि सही करा. देण्याआधी तो फर्मकडून किंवा वकिलाकडून तपासून घ्या.']
  },
  bill: {
    en: ['This page works out what the lift adds to your electricity bill each month.', 'Set the floors, how many people ride together, the kind of machine and how often it rides in a day.', 'For a better answer write the units and the price of one unit from your own bill.', 'Below you see where the electricity goes and how you can pay less. It is an estimate; your meter decides.'],
    hi: ['यह पेज हिसाब लगाता है कि लिफ्ट से हर महीने बिजली का बिल कितना बढ़ेगा।', 'मंज़िलें, एक बार में कितने लोग, मशीन का प्रकार और दिन में कितनी फेरियाँ, यह भरें।', 'ज़्यादा सही जवाब के लिए अपने बिल से यूनिट और एक यूनिट का दाम लिखें।', 'नीचे दिखता है कि बिजली कहाँ जाती है और कम पैसे कैसे भरें। यह अंदाज़ा है; असली हिसाब आपका मीटर करेगा।'],
    mr: ['लिफ्टमुळे दर महिन्याला विजेचं बिल किती वाढेल त्याचा हिशोब हे पान करतं.', 'मजले, एका वेळी किती जण, मशीनचा प्रकार आणि दिवसाला किती फेऱ्या, ते भरा.', 'जास्त अचूक उत्तरासाठी तुमच्या बिलावरचे युनिट आणि एका युनिटचा दर लिहा.', 'वीज कुठे जाते आणि कमी पैसे कसे भरायचे ते खाली दिसतं. हा अंदाज आहे; खरा हिशोब तुमचा मीटर करेल.']
  },
  sun: {
    en: ['This page works out how many solar panels your lift needs, and which inverter and battery.', 'Fill in the lift, and the units from your electricity bill.', 'Then choose what the sun should pay for, and how long the lift must run in a power cut.', 'You see the panels, the roof space, the saving in a year and when the money comes back. Ask two dealers for the real price.'],
    hi: ['यह पेज हिसाब लगाता है कि आपकी लिफ्ट के लिए कितने सोलर पैनल चाहिए, और कौन सा इन्वर्टर और बैटरी।', 'लिफ्ट की जानकारी और अपने बिजली के बिल से यूनिट भरें।', 'फिर चुनें कि सूरज किसका ख़र्च उठाए, और बिजली जाने पर लिफ्ट कितनी देर चले।', 'पैनल, छत की जगह, साल की बचत और पैसा कब वसूल होगा, यह सब दिखता है। असली दाम के लिए दो डीलरों से पूछें।'],
    mr: ['तुमच्या लिफ्टसाठी किती सोलर पॅनेल लागतील, आणि कोणता इन्व्हर्टर व बॅटरी, याचा हिशोब हे पान करतं.', 'लिफ्टची माहिती आणि तुमच्या विजेच्या बिलावरचे युनिट भरा.', 'मग सूर्याने कशाचा खर्च उचलायचा, आणि वीज गेल्यावर लिफ्ट किती वेळ चालायला हवी, ते निवडा.', 'पॅनेल, गच्चीवरची जागा, वर्षाची बचत आणि पैसे कधी वसूल होतील, हे सगळं दिसतं. खऱ्या किमतीसाठी दोन डीलरना विचारा.']
  },
  ac: {
    en: ['Lift or AC: this page shows which one takes more electricity in your home.', 'Set for how many hours the AC runs and for how many minutes the geyser runs in a day.', 'The yearly units stand on the star label of the AC and the fridge. Write them for a better answer.', 'Send the card and end the argument at home.'],
    hi: ['लिफ्ट या AC: यह पेज दिखाता है कि आपके घर में ज़्यादा बिजली कौन लेता है।', 'AC दिन में कितने घंटे और गीज़र कितने मिनट चलता है, यह भरें।', 'साल के यूनिट AC और फ़्रिज के स्टार लेबल पर लिखे होते हैं। ज़्यादा सही जवाब के लिए उन्हें लिखें।', 'कार्ड भेजें और घर की बहस ख़त्म करें।'],
    mr: ['लिफ्ट की AC: तुमच्या घरात जास्त वीज कोण घेतं ते हे पान दाखवतं.', 'AC दिवसाला किती तास आणि गीझर किती मिनिटं चालतो ते भरा.', 'वर्षाचे युनिट AC च्या आणि फ्रीजच्या स्टार लेबलवर लिहिलेले असतात. जास्त अचूक उत्तरासाठी ते लिहा.', 'कार्ड पाठवा आणि घरातला वाद मिटवा.']
  },
  steps: {
    en: ['These paper strips make every floor of your staircase a bit of Mount Everest.', 'Set the floors in the house.', 'Tap “Print” and stick one strip on each floor.', 'Whoever climbs the stairs reads how high they are, and thinks of a lift.'],
    hi: ['काग़ज़ की ये पट्टियाँ आपकी सीढ़ियों की हर मंज़िल को माउंट एवरेस्ट का एक हिस्सा बना देती हैं।', 'घर में कितनी मंज़िलें हैं, यह भरें।', '“प्रिंट करें” दबाएँ और हर मंज़िल पर एक पट्टी चिपकाएँ।', 'जो सीढ़ियाँ चढ़ता है, वह पढ़ता है कि कितना ऊपर पहुँचा, और लिफ्ट के बारे में सोचता है।'],
    mr: ['कागदाच्या या पट्ट्या तुमच्या जिन्याचा प्रत्येक मजला माउंट एव्हरेस्टचा एक भाग बनवतात.', 'घरात किती मजले आहेत ते भरा.', '“प्रिंट करा” दाबा आणि प्रत्येक मजल्यावर एक पट्टी चिकटवा.', 'जिना चढणारा प्रत्येक जण आपण किती उंच आलो ते वाचतो, आणि लिफ्टचा विचार करतो.']
  },
  notice: {
    en: ['This is a paper for the notice board of your society.', 'It shows the lift, the price, the share of each flat, and a code to vote with the phone.', 'Below there is a line for every flat, for the signature.', 'Tap “Print” and hang it up, or “Send” it to the society’s group.'],
    hi: ['यह आपकी सोसायटी के नोटिस बोर्ड के लिए काग़ज़ है।', 'इसमें लिफ्ट, कीमत, हर घर का हिस्सा, और फ़ोन से वोट करने का कोड है।', 'नीचे हर घर के लिए सही की जगह है।', '“प्रिंट करें” दबाकर इसे लगाएँ, या “भेजें” दबाकर सोसायटी के ग्रुप में भेजें।'],
    mr: ['हा तुमच्या सोसायटीच्या नोटीस बोर्डसाठी कागद आहे.', 'त्यात लिफ्ट, किंमत, प्रत्येक घराचा वाटा, आणि फोनवरून मत देण्यासाठी कोड आहे.', 'खाली प्रत्येक घरासाठी सहीची जागा आहे.', '“प्रिंट करा” दाबून तो लावा, किंवा “पाठवा” दाबून सोसायटीच्या ग्रुपवर पाठवा.']
  },
  gate: {
    en: ['This is a poster for the gate of your site: a lift is being built here.', 'Whoever points a phone at the code can watch the lift grow, step by step.', 'Tap “Print” and hang it where people pass.', 'The poster does not show your name, your phone number or the price.'],
    hi: ['यह आपकी साइट के गेट के लिए पोस्टर है: यहाँ लिफ्ट बन रही है।', 'जो कोड पर फ़ोन दिखाएगा, वह लिफ्ट को कदम-कदम पर बनते देख सकता है।', '“प्रिंट करें” दबाएँ और वहाँ लगाएँ जहाँ लोग गुज़रते हैं।', 'पोस्टर पर आपका नाम, फ़ोन नंबर या कीमत नहीं दिखती।'],
    mr: ['हे तुमच्या साइटच्या गेटसाठी पोस्टर आहे: इथे लिफ्ट बसत आहे.', 'जो कोडवर फोन धरेल, त्याला लिफ्ट पायरी-पायरीने तयार होताना दिसते.', '“प्रिंट करा” दाबा आणि लोक जिथून जातात तिथे लावा.', 'पोस्टरवर तुमचं नाव, फोन नंबर किंवा किंमत दिसत नाही.']
  },
  plate: {
    en: ['This is the plate that hangs inside your finished lift.', 'It has three safety lines, and a code that opens the page of this lift.', 'Tap “Print”, cover it with plastic and fix it in the cabin.', 'Every visitor then knows what to do in a power cut, when the lift is stuck, and in a fire.'],
    hi: ['यह पट्टी आपकी तैयार लिफ्ट के अंदर लगती है।', 'इस पर सुरक्षा की तीन बातें हैं, और एक कोड जिससे इस लिफ्ट का पेज खुलता है।', '“प्रिंट करें” दबाएँ, प्लास्टिक चढ़वाएँ और केबिन में लगाएँ।', 'फिर हर मेहमान जानता है कि बिजली जाने पर, लिफ्ट अटकने पर और आग लगने पर क्या करना है।'],
    mr: ['ही पाटी तुमच्या तयार लिफ्टच्या आत लावतात.', 'तिच्यावर सुरक्षेच्या तीन गोष्टी आहेत, आणि एक कोड ज्याने या लिफ्टचं पान उघडतं.', '“प्रिंट करा” दाबा, वर प्लास्टिक लावा आणि कॅबिनमध्ये बसवा.', 'मग प्रत्येक पाहुण्याला कळतं की वीज गेल्यावर, लिफ्ट अडकल्यावर आणि आग लागल्यावर काय करायचं.']
  },
  guesscard: {
    en: ['This card shows your guess: how much electricity a lift takes in a month.', 'Send it to your friends and let them guess too.', 'The link in the message opens the game for them.', 'Then you all see who came closest.'],
    hi: ['यह कार्ड आपका अंदाज़ दिखाता है: लिफ्ट महीने में कितने की बिजली लेती है।', 'इसे दोस्तों को भेजें और उन्हें भी अंदाज़ लगाने दें।', 'संदेश के लिंक से उनके लिए यही खेल खुलता है।', 'फिर पता चलता है कि सबसे क़रीब कौन था।'],
    mr: ['हे कार्ड तुमचा अंदाज दाखवतं: लिफ्ट महिन्याला कितीची वीज घेते.', 'ते मित्रांना पाठवा आणि त्यांनाही अंदाज लावू द्या.', 'संदेशातल्या लिंकने त्यांच्यासाठी हाच खेळ उघडतो.', 'मग कळतं की सगळ्यात जवळ कोण होतं.']
  },
  quizcard: {
    en: ['This card shows your score in the lift quiz.', 'Send it to your friends and ask who can beat you.', 'The link in the message opens the same questions for them.', 'You can play again whenever you like.'],
    hi: ['यह कार्ड लिफ्ट क्विज़ में आपका स्कोर दिखाता है।', 'इसे दोस्तों को भेजें और पूछें कि आपसे आगे कौन निकलेगा।', 'संदेश के लिंक से उनके लिए वही सवाल खुलते हैं।', 'आप जब चाहें फिर खेल सकते हैं।'],
    mr: ['हे कार्ड लिफ्ट क्विझमधले तुमचे गुण दाखवतं.', 'ते मित्रांना पाठवा आणि तुम्हाला कोण हरवतं ते विचारा.', 'संदेशातल्या लिंकने त्यांच्यासाठी तेच प्रश्न उघडतात.', 'तुम्ही हवं तेव्हा पुन्हा खेळू शकता.']
  },

  /* ---------- the licensed firm's page ---------- */
  f_list: {
    en: ['This is the page of your firm. All your jobs from this app are here.', 'Tap a job to see what has to be done now. A late job is marked.', 'New jobs come here by themselves.', 'Keep the link of this page to yourself. Whoever has it can open your jobs.'],
    hi: ['यह आपकी फ़र्म का पेज है। इस ऐप के आपके सारे काम यहाँ हैं।', 'अभी क्या करना है, यह देखने के लिए काम को दबाएँ। देर वाले काम पर निशान होता है।', 'नए काम यहाँ अपने आप आते हैं।', 'इस पेज का लिंक किसी को न दें। जिसके पास लिंक है, वह आपके काम खोल सकता है।'],
    mr: ['हे तुमच्या फर्मचं पान आहे. या ॲपमधली तुमची सगळी कामं इथे आहेत.', 'आता काय करायचं ते पाहायला काम दाबा. उशीर झालेल्या कामावर खूण असते.', 'नवीन कामं इथे आपोआप येतात.', 'या पानाची लिंक कोणालाही देऊ नका. ज्याच्याकडे लिंक आहे तो तुमची कामं उघडू शकतो.']
  },
  f_ask: {
    en: ['A customer wants your engineer to come. This page asks if you can go.', 'The day, the time and the address stand at the top. “Way there” opens the map and “Call” rings the customer.', 'Tap “I will come”, or say that the time or the area does not suit you.', 'Please answer soon, also when you cannot go, so that the customer does not wait.'],
    hi: ['एक ग्राहक आपके इंजीनियर को बुला रहा है। यह पेज पूछता है कि क्या आप जा सकते हैं।', 'दिन, समय और पता सबसे ऊपर हैं। “रास्ता” से नक्शा खुलता है, और “फ़ोन” से ग्राहक को फ़ोन लगता है।', '“मैं आऊँगा” दबाएँ, या बताएँ कि समय या इलाक़ा ठीक नहीं है।', 'न जा सकें तब भी जल्दी जवाब दें, ताकि ग्राहक को इंतज़ार न करना पड़े।'],
    mr: ['एका ग्राहकाला तुमचा इंजिनिअर हवा आहे. तुम्ही जाऊ शकता का, ते हे पान विचारतं.', 'दिवस, वेळ आणि पत्ता सगळ्यात वर आहे. “रस्ता” ने नकाशा उघडतो, आणि “फोन” ने ग्राहकाला फोन लागतो.', '“मी येतो” दाबा, किंवा वेळ किंवा भाग जमत नाही असं सांगा.', 'जमत नसेल तरी लवकर उत्तर द्या, म्हणजे ग्राहकाला थांबावं लागणार नाही.']
  },
  f_set: {
    en: ['On this page you write what you measure on the site.', 'First answer if a lift can get permission here. If not, say why.', 'If yes, write the width, the depth, the pit and the room above. Then set the floors, the people and the door.', 'Tick what else is needed, take the photos and send. The app makes the final price by itself.'],
    hi: ['इस पेज पर आप साइट के माप लिखते हैं।', 'पहले बताएँ कि यहाँ लिफ्ट को अनुमति मिल सकती है या नहीं। नहीं, तो कारण बताएँ।', 'हाँ, तो चौड़ाई, गहराई, नीचे का गड्ढा और ऊपर की जगह लिखें। फिर मंज़िलें, लोग और दरवाज़ा भरें।', 'और क्या चाहिए, वह चुनें, फ़ोटो खींचें और भेजें। अंतिम कीमत ऐप ख़ुद बनाता है।'],
    mr: ['या पानावर तुम्ही साइटची मापं लिहिता.', 'आधी सांगा की इथे लिफ्टला परवानगी मिळू शकते का. नाही, तर कारण सांगा.', 'हो, तर रुंदी, खोली, खालचा खड्डा आणि वरची जागा लिहा. मग मजले, माणसं आणि दरवाजा भरा.', 'आणखी काय लागेल ते निवडा, फोटो काढा आणि पाठवा. अंतिम किंमत ॲप स्वतः काढतं.']
  },
  f_draw: {
    en: ['The customer has signed. Now they need your drawings.', 'Take a photo of each page of the drawing. That is enough.', 'Tap “Send the drawings”. The customer looks at them and says yes or what must change.', 'If something must change, their words stand here at the top.'],
    hi: ['ग्राहक ने सही कर दी है। अब उन्हें आपके नक्शे चाहिए।', 'नक्शे के हर पेज का फ़ोटो खींचें। इतना काफ़ी है।', '“नक्शे भेजें” दबाएँ। ग्राहक उन्हें देखकर हाँ कहता है, या बताता है कि क्या बदलना है।', 'कुछ बदलना हो तो उनके शब्द यहीं ऊपर दिखते हैं।'],
    mr: ['ग्राहकाने सही केली आहे. आता त्यांना तुमचे नकाशे हवे आहेत.', 'नकाशाच्या प्रत्येक पानाचा फोटो काढा. तेवढं पुरेसं आहे.', '“नकाशे पाठवा” दाबा. ग्राहक ते पाहून हो म्हणतात, किंवा काय बदलायचं ते सांगतात.', 'काही बदलायचं असेल तर त्यांचे शब्द इथेच वर दिसतात.']
  },
  f_gov: {
    en: ['This page is about the government papers for this lift.', 'Send in the form at the lift inspector’s office, and write here the number that you get.', 'When the permission or the licence has come, write its number and take a photo of the paper.', 'If the office asks for something more, write that here. Do not start the work without the permission.'],
    hi: ['यह पेज इस लिफ्ट के सरकारी काग़ज़ों के लिए है।', 'लिफ्ट इंस्पेक्टर के ऑफ़िस में फ़ॉर्म जमा करें, और जो नंबर मिले उसे यहाँ लिखें।', 'अनुमति या लाइसेंस आ जाए तो उसका नंबर लिखें और काग़ज़ का फ़ोटो खींचें।', 'ऑफ़िस कुछ और माँगे तो वह यहाँ लिखें। अनुमति के बिना काम शुरू न करें।'],
    mr: ['हे पान या लिफ्टच्या सरकारी कागदांसाठी आहे.', 'लिफ्ट इन्स्पेक्टरच्या ऑफिसमध्ये फॉर्म जमा करा, आणि मिळालेला क्रमांक इथे लिहा.', 'परवानगी किंवा लायसन्स आलं की त्याचा क्रमांक लिहा आणि कागदाचा फोटो काढा.', 'ऑफिसने आणखी काही मागितलं तर ते इथे लिहा. परवानगीशिवाय काम सुरू करू नका.']
  },
  f_fit: {
    en: ['Now the lift is being fitted. This page asks for one step at a time.', 'Finish the step that stands at the top: rails, then doors, then motor and cabin.', 'Take the photos on the site. The customer sees them on their page.', 'Then tap “It is fitted”. After that the next step opens.'],
    hi: ['अब लिफ्ट लग रही है। यह पेज एक बार में एक ही कदम पूछता है।', 'जो कदम सबसे ऊपर लिखा है उसे पूरा करें: रेल, फिर दरवाज़े, फिर मोटर और केबिन।', 'साइट पर फ़ोटो खींचें। ग्राहक उन्हें अपने पेज पर देखता है।', 'फिर “लग गया” दबाएँ। उसके बाद अगला कदम खुलता है।'],
    mr: ['आता लिफ्ट बसवली जात आहे. हे पान एका वेळी एकच पायरी विचारतं.', 'सगळ्यात वर लिहिलेली पायरी पूर्ण करा: रेल्स, मग दारं, मग मोटर आणि कॅबिन.', 'साइटवर फोटो काढा. ग्राहकाला ते त्यांच्या पानावर दिसतात.', 'मग “बसवलं” दाबा. त्यानंतर पुढची पायरी उघडते.']
  },
  f_tests: {
    en: ['Before anybody rides, this lift must pass five safety tests.', 'Do each test on the site: full load, power cut, doors, brake and alarm. Switch it on here only when it is really passed.', 'Take a photo and tap “All five are passed”.', 'Without all five the app does not go on, and nobody gets a key.'],
    hi: ['किसी के बैठने से पहले इस लिफ्ट को पाँच सुरक्षा जाँच पास करनी हैं।', 'हर जाँच साइट पर करें: पूरा वज़न, बिजली बंद, दरवाज़े, ब्रेक और अलार्म। सच में पास हो तभी यहाँ चालू करें।', 'फ़ोटो खींचें और “पाँचों पास” दबाएँ।', 'पाँचों के बिना ऐप आगे नहीं बढ़ता, और किसी को चाबी नहीं मिलती।'],
    mr: ['कोणी बसण्याआधी या लिफ्टला पाच सुरक्षा चाचण्या पास कराव्या लागतात.', 'प्रत्येक चाचणी साइटवर करा: पूर्ण वजन, वीज बंद, दारं, ब्रेक आणि अलार्म. खरंच पास झाली तरच इथे चालू करा.', 'फोटो काढा आणि “पाचही पास” दाबा.', 'पाचही झाल्याशिवाय ॲप पुढे जात नाही, आणि कोणालाही किल्ली मिळत नाही.']
  },
  f_hand: {
    en: ['Last step: the customer gets the key.', 'Give them the key and show them the alarm, and what happens in a power cut.', 'Then ask for the four numbers on their phone and type them here.', 'Tap “The key is given”. With that the job is finished.'],
    hi: ['आख़िरी कदम: ग्राहक को चाबी मिलती है।', 'उन्हें चाबी दें, और अलार्म और बिजली जाने पर क्या होता है, यह दिखाएँ।', 'फिर उनके फ़ोन के चार अंक पूछें और यहाँ लिखें।', '“चाबी दे दी” दबाएँ। इसके साथ काम पूरा होता है।'],
    mr: ['शेवटची पायरी: ग्राहकाला किल्ली मिळते.', 'त्यांना किल्ली द्या, आणि अलार्म आणि वीज गेल्यावर काय होतं ते दाखवा.', 'मग त्यांच्या फोनवरचे चार अंक विचारा आणि इथे लिहा.', '“किल्ली दिली” दाबा. इथे काम पूर्ण होतं.']
  },
  f_wait: {
    en: ['For this job there is nothing for you to do right now.', 'The line at the top says for whom the job is waiting.', 'When it is your turn again, this page changes by itself.', 'The sizes, the photos and your money for this job stand below.'],
    hi: ['इस काम में अभी आपको कुछ नहीं करना।', 'सबसे ऊपर लिखा है कि काम किसके लिए रुका है।', 'आपकी बारी आते ही यह पेज अपने आप बदलता है।', 'इस काम के माप, फ़ोटो और आपके पैसे नीचे हैं।'],
    mr: ['या कामात आत्ता तुम्हाला काही करायचं नाही.', 'काम कोणासाठी थांबलं आहे ते सगळ्यात वर लिहिलं आहे.', 'तुमची पाळी आली की हे पान आपोआप बदलतं.', 'या कामाची मापं, फोटो आणि तुमचे पैसे खाली आहेत.']
  },

  /* ---------- the owner's page and the order that plays by itself ---------- */
  w_in: {
    en: ['This door is only for the owner of the app.', 'The first time, type the code that you were given and choose a PIN of six numbers.', 'After that the PIN is enough.', 'Never give the code or the PIN to anybody. Customers do not need this page.'],
    hi: ['यह दरवाज़ा सिर्फ़ ऐप के मालिक के लिए है।', 'पहली बार मिला हुआ कोड लिखें और छह अंकों का पिन चुनें।', 'उसके बाद सिर्फ़ पिन काफ़ी है।', 'कोड या पिन किसी को न दें। ग्राहकों को इस पेज की ज़रूरत नहीं।'],
    mr: ['हे दार फक्त ॲपच्या मालकासाठी आहे.', 'पहिल्यांदा मिळालेला कोड लिहा आणि सहा अंकांचा पिन निवडा.', 'त्यानंतर फक्त पिन पुरेसा आहे.', 'कोड किंवा पिन कोणालाही देऊ नका. ग्राहकांना या पानाची गरज नाही.']
  },
  /* the same pages while real enquiries are on: no booking, no payment in the app */
  lift_ask: {
    en: ['This page shows the price of the lift you chose, with GST, fitted and running.', 'Choose the cabin and the door. The price changes at once.', 'Under “Make it cheaper” there are three ways to pay less. “In this price” and “Not in this price” tell you what you get.', 'If it suits you, tap “Send enquiry”. Our office calls you. The place is checked, and then you get the final price in writing.'],
    hi: ['यह पेज आपकी चुनी हुई लिफ्ट की कीमत दिखाता है: GST के साथ, लगाकर और चालू करके।', 'केबिन और दरवाज़ा चुनें। कीमत तुरंत बदलती है।', '“कीमत कम करें” में कम पैसे देने के तीन तरीके हैं। “इस कीमत में” और “इस कीमत में नहीं” से पता चलता है कि आपको क्या मिलेगा।', 'पसंद आए तो “पूछताछ भेजें” दबाएँ। हमारा दफ़्तर आपको फ़ोन करता है। जगह की जाँच होती है, फिर अंतिम कीमत लिखकर मिलती है।'],
    mr: ['हे पान तुम्ही निवडलेल्या लिफ्टची किंमत दाखवतं: GST सह, बसवून आणि चालू करून.', 'कॅबिन आणि दरवाजा निवडा. किंमत लगेच बदलते.', '“किंमत कमी करा” मध्ये कमी पैसे देण्याचे तीन मार्ग आहेत. “या किमतीत” आणि “या किमतीत नाही” यातून तुम्हाला काय मिळेल ते कळतं.', 'पसंत असेल तर “चौकशी पाठवा” दाबा. आमचं ऑफिस तुम्हाला फोन करतं. जागा तपासली जाते, मग अंतिम किंमत लेखी मिळते.']
  },
  quo_ask: {
    en: ['Somebody has sent you this quotation for a lift.', 'Tap the paper to read it large. The green line says that it really comes from us.', 'Tap “Send an enquiry for this lift” if you want this lift.', 'If your building is different, tap “Make my own quotation”.'],
    hi: ['यह लिफ्ट का कोटेशन आपको किसी ने भेजा है।', 'बड़ा पढ़ने के लिए काग़ज़ को छुएँ। हरी लाइन बताती है कि यह सच में हमारा है।', 'यही लिफ्ट चाहिए तो “इस लिफ्ट के लिए पूछताछ भेजें” दबाएँ।', 'आपकी इमारत अलग है तो “अपना कोटेशन बनाएँ” दबाएँ।'],
    mr: ['लिफ्टचं हे कोटेशन तुम्हाला कोणीतरी पाठवलं आहे.', 'मोठं वाचायला कागदाला हात लावा. हिरवी ओळ सांगते की ते खरंच आमचं आहे.', 'हीच लिफ्ट हवी असेल तर “या लिफ्टसाठी चौकशी पाठवा” दाबा.', 'तुमची इमारत वेगळी असेल तर “माझं कोटेशन बनवा” दाबा.']
  },
  quocard_ask: {
    en: ['This page makes a quotation for your lift, as a paper that you can keep or send.', 'Write the name and the place that should stand on it. If something about the lift must change, change it here.', 'The place is checked later. Then you get the final price in writing.', 'Tap “Save the PDF” or “Send the PDF”. If our office should call you, tap “Send enquiry”.'],
    hi: ['यह पेज आपकी लिफ्ट का कोटेशन बनाता है: एक काग़ज़, जो आप रख या भेज सकते हैं।', 'जिनका नाम और जगह लिखनी है, वह भरें। लिफ्ट में कुछ बदलना हो तो यहीं बदलें।', 'जगह की जाँच बाद में होती है। तब अंतिम कीमत लिखकर मिलती है।', '“PDF सेव करें” या “PDF भेजें” दबाएँ। हमारा दफ़्तर आपको फ़ोन करे, ऐसा चाहें तो “पूछताछ भेजें” दबाएँ।'],
    mr: ['हे पान तुमच्या लिफ्टचं कोटेशन बनवतं: एक कागद, जो तुम्ही ठेवू किंवा पाठवू शकता.', 'ज्यांचं नाव आणि ठिकाण लिहायचं ते भरा. लिफ्टमध्ये काही बदलायचं असेल तर इथेच बदला.', 'जागेची तपासणी नंतर होते. तेव्हा अंतिम किंमत लेखी मिळते.', '“PDF सेव्ह करा” किंवा “PDF पाठवा” दाबा. आमच्या ऑफिसने तुम्हाला फोन करावा असं वाटलं तर “चौकशी पाठवा” दाबा.']
  },
  about_ask: {
    en: ['This page says who takes your enquiry, who fits the lift, and which rules hold for you.', '“Who sells” names our company. A licensed firm checks, fits and signs. You get its name in writing before you sign.', 'This app takes no money. “Money” says where it is written what you pay and when.', 'Below stand how to complain and what happens to your name and phone number.'],
    hi: ['यह पेज बताता है कि आपकी पूछताछ कौन लेता है, लिफ्ट कौन लगाता है, और आपके लिए क्या नियम हैं।', '“कौन बेचता है” में हमारी कंपनी का नाम है। लाइसेंस वाली फ़र्म जाँचती, लगाती और सही करती है। सही करने से पहले आपको उसका नाम लिखकर मिलता है।', 'यह ऐप पैसे नहीं लेता। “पैसे” बताता है कि कितना और कब देना है, यह कहाँ लिखा होता है।', 'नीचे लिखा है कि शिकायत कैसे करें, और आपके नाम और फ़ोन नंबर का क्या होता है।'],
    mr: ['तुमची चौकशी कोण घेतं, लिफ्ट कोण बसवतं, आणि तुमच्यासाठी कोणते नियम आहेत, ते हे पान सांगतं.', '“कोण विकतं” मध्ये आमच्या कंपनीचं नाव आहे. लायसन्सधारक फर्म तपासते, बसवते आणि सही करते. तुम्ही सही करण्याआधी तिचं नाव तुम्हाला लेखी मिळतं.', 'हे ॲप पैसे घेत नाही. “पैसे” सांगतं की किती आणि कधी द्यायचे ते कुठे लिहिलेलं असतं.', 'तक्रार कशी करायची, आणि तुमच्या नावाचं व फोन नंबरचं काय होतं, ते खाली लिहिलं आहे.']
  },
  ask: {
    en: ['On this page you ask our office to call you about your lift.', 'Write your mobile number. Your name and area help us, but you may leave them empty. Then choose when we may call.', 'Your lift and its price go along, so you need not explain everything again.', 'Tap “Send enquiry”. It is free, and you buy nothing by sending it.'],
    hi: ['इस पेज से आप कहते हैं कि हमारा दफ़्तर आपकी लिफ्ट के बारे में आपको फ़ोन करे।', 'अपना मोबाइल नंबर लिखें। नाम और इलाक़े से हमें मदद मिलती है, पर वे ख़ाली छोड़ सकते हैं। फिर चुनें कि हम कब फ़ोन करें।', 'आपकी लिफ्ट और उसकी कीमत साथ जाती है, इसलिए सब कुछ दोबारा समझाना नहीं पड़ता।', '“पूछताछ भेजें” दबाएँ। यह मुफ़्त है, और भेजने से आप कुछ ख़रीदते नहीं।'],
    mr: ['या पानावरून तुम्ही आमच्या ऑफिसला तुमच्या लिफ्टबद्दल फोन करायला सांगता.', 'तुमचा मोबाइल नंबर लिहा. नाव आणि भाग लिहिलात तर आम्हाला मदत होते, पण ते रिकामे ठेवू शकता. मग आम्ही कधी फोन करायचा ते निवडा.', 'तुमची लिफ्ट आणि तिची किंमत सोबत जाते, म्हणून सगळं पुन्हा सांगावं लागत नाही.', '“चौकशी पाठवा” दाबा. हे मोफत आहे, आणि पाठवलं म्हणजे काही विकत घेतलं असं नाही.']
  },
  a: {
    en: ['This is the page of your enquiry. It has reached our office.', 'The steps show how far it has come. When a day for the site check is fixed, it stands here.', 'You can also call us or write on WhatsApp. Say the number of your enquiry.', 'If you have changed your mind, tap “Delete my name and number”.'],
    hi: ['यह आपकी पूछताछ का पेज है। वह हमारे दफ़्तर तक पहुँच गई है।', 'सीढ़ियाँ दिखाती हैं कि काम कहाँ तक पहुँचा। जगह की जाँच का दिन तय होते ही वह यहाँ दिखता है।', 'आप हमें फ़ोन भी कर सकते हैं या WhatsApp पर लिख सकते हैं। अपनी पूछताछ का नंबर बताएँ।', 'मन बदल गया हो तो “मेरा नाम और नंबर मिटाएँ” दबाएँ।'],
    mr: ['हे तुमच्या चौकशीचं पान आहे. ती आमच्या ऑफिसमध्ये पोहोचली आहे.', 'काम कुठपर्यंत आलं ते पायऱ्या दाखवतात. जागेच्या तपासणीचा दिवस ठरला की तो इथे दिसतो.', 'तुम्ही आम्हाला फोनही करू शकता किंवा WhatsApp वर लिहू शकता. तुमच्या चौकशीचा क्रमांक सांगा.', 'मन बदललं असेल तर “माझं नाव आणि नंबर काढून टाका” दाबा.']
  },
  a_gone: {
    en: ['This enquiry is not here any more.', 'Your name and number were deleted, by you or because the time was over.', 'If you want a lift later, you can send a new enquiry at any time.'],
    hi: ['यह पूछताछ अब यहाँ नहीं है।', 'आपका नाम और नंबर मिटा दिया गया है, आपने मिटाया या समय पूरा हो गया।', 'बाद में लिफ्ट चाहिए हो तो आप कभी भी नई पूछताछ भेज सकते हैं।'],
    mr: ['ही चौकशी आता इथे नाही.', 'तुमचं नाव आणि नंबर काढून टाकला आहे, तुम्ही काढला किंवा मुदत संपली.', 'नंतर लिफ्ट हवी असेल तर तुम्ही कधीही नवीन चौकशी पाठवू शकता.']
  },
  w: {
    en: ['This is your own page as the owner. Only you see it.', 'At the top stand the new enquiries and what you have to decide today. With one tap you call the customer, write on WhatsApp, or pass it to the firm.', 'Under “Real enquiries” you write your phone number once and start. Until then the app is only practice.', 'With the sliders you set your prices. A moved slider counts for new customers only.', 'Under “Before real money” you see what is still missing. The red button stops all new orders at once.'],
    hi: ['यह मालिक का, यानी आपका अपना पेज है। इसे सिर्फ़ आप देखते हैं।', 'नई पूछताछ और आज के फ़ैसले सबसे ऊपर हैं। एक बटन से आप ग्राहक को फ़ोन करते हैं, WhatsApp पर लिखते हैं, या फ़र्म को भेजते हैं।', '“असली पूछताछ” में आप एक बार अपना फ़ोन नंबर लिखकर शुरू करते हैं। तब तक ऐप सिर्फ़ अभ्यास है।', 'स्लाइडर से आप अपनी कीमत तय करते हैं। बदलाव सिर्फ़ नए ग्राहकों के लिए होता है।', '“असली पैसों से पहले” में दिखता है कि अभी क्या बाकी है। लाल बटन सारी नई ऑर्डर तुरंत रोक देता है।'],
    mr: ['हे मालकाचं, म्हणजे तुमचं स्वतःचं पान आहे. ते फक्त तुम्हाला दिसतं.', 'नवीन चौकशा आणि आजचे निर्णय सगळ्यात वर आहेत. एका बटणाने तुम्ही ग्राहकाला फोन करता, WhatsApp वर लिहिता, किंवा फर्मला पाठवता.', '“खऱ्या चौकशा” मध्ये तुम्ही एकदाच तुमचा फोन नंबर लिहून सुरू करता. तोपर्यंत ॲप फक्त सराव आहे.', 'स्लायडरने तुम्ही तुमची किंमत ठरवता. बदल फक्त नवीन ग्राहकांसाठी असतो.', '“खऱ्या पैशांआधी” मध्ये अजून काय राहिलं आहे ते दिसतं. लाल बटण सगळ्या नवीन ऑर्डर लगेच थांबवतं.']
  },
  watch: {
    en: ['This page plays one whole lift order by itself, like a film.', 'You see three phones: the customer, the lift firm and the owner. A finger shows who taps what.', 'The number at the top counts the owner’s taps. It stays at zero.', 'Everything here is practice. Tap the yellow button to start, or the other one to go faster.'],
    hi: ['यह पेज लिफ्ट की एक पूरी ऑर्डर अपने आप चलाकर दिखाता है, फ़िल्म की तरह।', 'तीन फ़ोन दिखते हैं: ग्राहक, लिफ्ट फ़र्म और मालिक। उँगली दिखाती है कि कौन क्या दबाता है।', 'ऊपर का नंबर गिनता है कि मालिक ने कितनी बार बटन दबाया। वह शून्य ही रहता है।', 'यहाँ सब कुछ अभ्यास है। शुरू करने के लिए पीला बटन दबाएँ, या तेज़ चलाने के लिए दूसरा।'],
    mr: ['हे पान लिफ्टची एक पूर्ण ऑर्डर आपोआप चालवून दाखवतं, फिल्मसारखी.', 'तीन फोन दिसतात: ग्राहक, लिफ्ट फर्म आणि मालक. कोण काय दाबतं ते बोट दाखवतं.', 'मालकाने किती वेळा बटण दाबलं ते वरचा आकडा मोजतो. तो शून्यच राहतो.', 'इथे सगळा सराव आहे. सुरू करायला पिवळं बटण दाबा, किंवा वेगाने चालवायला दुसरं.']
  }
};
/* how a sign or a foreign word is said */
/* the second line of every text: why the page is there */
withWhy(HELP);
export const SAY = {
  hi: { GST: 'जीएसटी', PDF: 'पीडीएफ़', CAD: 'कैड', WhatsApp: 'व्हाट्सऐप', AC: 'एसी', QR: 'क्यूआर' },
  mr: { GST: 'जीएसटी', PDF: 'पीडीएफ', CAD: 'कॅड', WhatsApp: 'व्हॉट्सअॅप', AC: 'एसी', QR: 'क्यूआर' },
  en: { GST: 'jee ess tee', PDF: 'pee dee eff', CAD: 'cad', WhatsApp: 'whats app', AC: 'ay see', QR: 'cue are', RCC: 'are see see', PIN: 'pin', licensed: 'lysensed', licence: 'lysense' }
};
