// What to do about each kind of farm problem in Jharkhand, and who to call.
// Keys match the API's report categories, so "Report this" opens the report form pre-filled.
// Helplines: Kisan Call Centre 1800-180-1551 (free), emergency 112, anti-corruption 1064.

export const HELPLINES = [
  { key: 'kcc', number: '1800-180-1551', en: 'Kisan Call Centre (free, every day)', hi: 'किसान कॉल सेंटर (निःशुल्क, हर दिन)' },
  { key: 'emergency', number: '112', en: 'Emergency: police, fire, ambulance', hi: 'आपातकाल: पुलिस, फ़ायर, एम्बुलेंस' },
  { key: 'acb', number: '1064', en: 'Anti Corruption Bureau, Jharkhand', hi: 'भ्रष्टाचार निरोधक ब्यूरो, झारखंड' },
  { key: 'pmkisan', number: '155261', en: 'PM-KISAN helpline', hi: 'पीएम-किसान हेल्पलाइन' },
];

export const RISKS = [
  {
    key: 'pest', icon: 'bug', en: 'Pests', hi: 'कीट',
    sum: { en: 'Insects eating leaves, stems, pods or grain.', hi: 'पत्ती, तना, फली या दाना खाने वाले कीट।' },
    steps: {
      en: ['Walk the field twice a week; check 10 plants in different spots.', 'Use yellow sticky traps and pheromone traps (stem borer, pod borer) before spraying.',
        'Spray only when damage crosses the threshold your KVK gives; use neem oil (1500 ppm) first.', 'Follow the label dose, wear a mask and gloves, never spray in wind or before rain.'],
      hi: ['हफ़्ते में दो बार खेत घूमें; अलग-अलग जगह 10 पौधे देखें।', 'छिड़काव से पहले पीले चिपचिपे ट्रैप और फेरोमोन ट्रैप (तना छेदक, फली छेदक) लगाएँ।',
        'नुकसान KVK की बताई सीमा से ज़्यादा हो तभी छिड़काव करें; पहले नीम तेल (1500 ppm) आज़माएँ।', 'लेबल के अनुसार मात्रा, मास्क और दस्ताने पहनें; हवा में या बारिश से पहले छिड़काव न करें।'],
    },
    contacts: ['kcc'], ai: { en: 'How do I control stem borer in paddy without wasting money?', hi: 'धान में तना छेदक को कम खर्च में कैसे रोकें?' },
  },
  {
    key: 'disease', icon: 'leaf', en: 'Crop diseases', hi: 'फसल रोग',
    sum: { en: 'Spots, blight, wilting, rot or yellowing.', hi: 'धब्बे, झुलसा, मुरझाना, सड़न या पीलापन।' },
    steps: {
      en: ['Take clear photos of affected leaves and the whole plant, and note how much of the field is hit.', 'Remove and burn badly infected plants; do not compost them.',
        'Stop extra urea and improve drainage — wet, crowded fields spread disease.', 'Use certified, treated seed next season (Trichoderma or fungicide seed treatment).'],
      hi: ['प्रभावित पत्तियों और पूरे पौधे की साफ़ फ़ोटो लें, और कितना खेत प्रभावित है लिखें।', 'बहुत ज़्यादा रोगी पौधे उखाड़कर जला दें; खाद में न डालें।',
        'अतिरिक्त यूरिया रोकें और जल-निकास सुधारें — गीले, घने खेत में रोग फैलता है।', 'अगले मौसम प्रमाणित, उपचारित बीज लें (ट्राइकोडर्मा या फफूंदनाशक से बीजोपचार)।'],
    },
    contacts: ['kcc'], ai: { en: 'My tomato leaves have brown spots with rings. What is it and what should I do?', hi: 'टमाटर की पत्तियों पर छल्लेदार भूरे धब्बे हैं, यह क्या है और क्या करें?' },
  },
  {
    key: 'weather', icon: 'rain', en: 'Weather damage', hi: 'मौसम से नुकसान',
    sum: { en: 'Dry spells, heavy rain, hail, cold or heat stress.', hi: 'सूखा, भारी बारिश, ओले, ठंड या गर्मी का असर।' },
    steps: {
      en: ['Check the Weather tab before sowing, spraying and irrigating.', 'In a dry spell: light irrigation at flowering and grain filling, mulch, and weed control.',
        'After heavy rain: open drainage channels within 24 hours; top-dress nitrogen once the field drains.', 'Register for Jharkhand Rajya Fasal Rahat Yojana each season so losses can be compensated.'],
      hi: ['बुवाई, छिड़काव और सिंचाई से पहले मौसम टैब देखें।', 'सूखे में: फूल और दाना भरने के समय हल्की सिंचाई, मल्चिंग और निराई करें।',
        'भारी बारिश के बाद: 24 घंटे में जल-निकास नालियाँ खोलें; पानी निकलने पर नाइट्रोजन दें।', 'हर मौसम झारखंड राज्य फसल राहत योजना में पंजीकरण करें ताकि नुकसान की भरपाई हो सके।'],
    },
    contacts: ['kcc'], ai: { en: 'Heavy rain flooded my maize field. What should I do now?', hi: 'भारी बारिश से मक्के के खेत में पानी भर गया, अब क्या करें?' },
  },
  {
    key: 'soil_climate', icon: 'soil', en: 'Soil problems', hi: 'मिट्टी की समस्या',
    sum: { en: 'Acidic or poor soil, erosion, low yield year after year.', hi: 'अम्लीय या कमज़ोर मिट्टी, कटाव, हर साल कम उपज।' },
    steps: {
      en: ['Get a free Soil Health Card test from the block office or KVK and follow its fertiliser dose.', 'Most Jharkhand upland soils are acidic: apply lime only when the card recommends it.',
        'Add compost or vermicompost every season; grow a pulse after rice.', 'On slopes: make field bunds and sow across the slope to stop erosion.'],
      hi: ['प्रखंड कार्यालय या KVK से निःशुल्क मृदा स्वास्थ्य कार्ड जाँच कराएँ और उसकी खाद मात्रा अपनाएँ।', 'झारखंड की ज़्यादातर ऊपरी ज़मीन अम्लीय है: कार्ड कहे तभी चूना डालें।',
        'हर मौसम कम्पोस्ट या वर्मी कम्पोस्ट डालें; धान के बाद दलहन लगाएँ।', 'ढलान पर: मेड़ बनाएँ और ढलान के आर-पार बुवाई करें ताकि कटाव रुके।'],
    },
    contacts: ['kcc'], ai: { en: 'How do I get a soil health card and use it?', hi: 'मृदा स्वास्थ्य कार्ड कैसे बनवाएँ और उसका उपयोग कैसे करें?' },
  },
  {
    key: 'natural_calamity', icon: 'water', en: 'Flood, drought, hailstorm', hi: 'बाढ़, सूखा, ओलावृष्टि',
    sum: { en: 'Large crop loss from a natural calamity.', hi: 'प्राकृतिक आपदा से फसल का बड़ा नुकसान।' },
    steps: {
      en: ['Stay safe first. In danger, call 112.', 'Take dated photos of the damage and tell the block agriculture office / Circle Officer within 72 hours.',
        'Keep your land record (khatiyan / rasid), Aadhaar and bank passbook ready for the crop loss survey.', 'Claim relief under Jharkhand Rajya Fasal Rahat Yojana if you registered this season.'],
      hi: ['पहले अपनी सुरक्षा। ख़तरे में 112 पर फ़ोन करें।', 'नुकसान की तारीख वाली फ़ोटो लें और 72 घंटे में प्रखंड कृषि कार्यालय / अंचल अधिकारी को बताएँ।',
        'फसल क्षति सर्वे के लिए खतियान / रसीद, आधार और बैंक पासबुक तैयार रखें।', 'इस मौसम पंजीकरण किया है तो झारखंड राज्य फसल राहत योजना में राहत का दावा करें।'],
    },
    contacts: ['emergency', 'kcc'], ai: { en: 'Hail destroyed my crop. How do I claim relief in Jharkhand?', hi: 'ओलावृष्टि से फसल बर्बाद हो गई, झारखंड में राहत कैसे मिलेगी?' },
  },
  {
    key: 'economic', icon: 'money', en: 'Money, loans and prices', hi: 'पैसा, कर्ज़ और भाव',
    sum: { en: 'Low prices, debt, no access to credit or subsidies.', hi: 'कम भाव, कर्ज़, ऋण या अनुदान न मिलना।' },
    steps: {
      en: ['Check mandi prices on agmarknet.gov.in before selling; sell paddy at MSP through LAMPS/PACS in the procurement season.', 'Get a Kisan Credit Card from your bank for low-interest crop loans instead of moneylenders.',
        'Check if your crop loan is covered by Jharkhand Krishi Rin Mafi Yojana.', 'Keep PM-KISAN e-KYC done so instalments keep coming.'],
      hi: ['बेचने से पहले agmarknet.gov.in पर मंडी भाव देखें; खरीद मौसम में धान LAMPS/PACS के ज़रिए MSP पर बेचें।', 'साहूकार की जगह बैंक से किसान क्रेडिट कार्ड लें, कम ब्याज पर फसल ऋण मिलेगा।',
        'देखें कि आपका फसल ऋण झारखंड कृषि ऋण माफ़ी योजना में आता है या नहीं।', 'पीएम-किसान की किस्त आती रहे इसके लिए ई-केवाईसी पूरा रखें।'],
    },
    contacts: ['pmkisan', 'kcc'], ai: { en: 'How do I sell my paddy at MSP in Jharkhand?', hi: 'झारखंड में धान MSP पर कैसे बेचें?' },
  },
  {
    key: 'tools', icon: 'tools', en: 'Tools and machinery', hi: 'औज़ार और मशीनें',
    sum: { en: 'Broken pumps, no access to tractors or sprayers.', hi: 'ख़राब पंप, ट्रैक्टर या स्प्रेयर न मिलना।' },
    steps: {
      en: ['Ask the block office about Custom Hiring Centres where machines are rented at low cost.', 'Clean sprayers after every use and store pumps dry to avoid breakdowns.',
        'Ask about subsidies on farm machinery and solar pumps (PM-KUSUM) at the district agriculture office.', 'Share machines through your FPO or SHG to cut costs.'],
      hi: ['प्रखंड कार्यालय से कस्टम हायरिंग सेंटर के बारे में पूछें जहाँ मशीनें कम किराए पर मिलती हैं।', 'हर बार स्प्रेयर साफ़ करें और पंप सूखी जगह रखें ताकि ख़राब न हों।',
        'ज़िला कृषि कार्यालय में कृषि यंत्र और सोलर पंप (पीएम-कुसुम) अनुदान के बारे में पूछें।', 'लागत घटाने के लिए FPO या स्वयं सहायता समूह से मशीनें साझा करें।'],
    },
    contacts: ['kcc'], ai: { en: 'How can I get a solar pump with subsidy in Jharkhand?', hi: 'झारखंड में अनुदान पर सोलर पंप कैसे मिलेगा?' },
  },
  {
    key: 'transport', icon: 'truck', en: 'Transport and storage', hi: 'ढुलाई और भंडारण',
    sum: { en: 'Produce spoiling, no transport to the mandi.', hi: 'उपज ख़राब होना, मंडी तक ढुलाई न मिलना।' },
    steps: {
      en: ['Dry grain to 12–14% moisture before storing; store in clean, raised bags or bins.', 'Pool transport with neighbours or your FPO to cut the cost per quintal.',
        'Use e-NAM or nearby haat days to sell vegetables quickly; harvest them in the cool morning.', 'Ask about cold storage near your block for potato and vegetables.'],
      hi: ['भंडारण से पहले दाना 12–14% नमी तक सुखाएँ; साफ़, ऊँचाई पर रखी बोरियों या कोठी में रखें।', 'प्रति क्विंटल खर्च घटाने के लिए पड़ोसियों या FPO के साथ मिलकर ढुलाई करें।',
        'सब्ज़ी जल्दी बेचने के लिए e-NAM या पास के हाट का दिन चुनें; ठंडी सुबह तोड़ें।', 'आलू और सब्ज़ियों के लिए प्रखंड के पास कोल्ड स्टोरेज के बारे में पूछें।'],
    },
    contacts: ['kcc'], ai: { en: 'How should I store paddy so it does not get spoiled?', hi: 'धान का भंडारण कैसे करें ताकि ख़राब न हो?' },
  },
  {
    key: 'local_people', icon: 'people', en: 'Land or community disputes', hi: 'ज़मीन या गाँव के विवाद',
    sum: { en: 'Boundary disputes, cattle grazing, water sharing.', hi: 'मेड़ विवाद, मवेशी चराई, पानी का बँटवारा।' },
    steps: {
      en: ['Talk it through in the Gram Sabha first; keep a written record of what was agreed.', 'For boundary or record errors, apply to the Circle Office (anchal) with your khatiyan.',
        'For threats or violence, call 112.', 'Free legal help: District Legal Services Authority (DLSA) at the district court.'],
      hi: ['पहले ग्राम सभा में बात करें; जो तय हुआ उसका लिखित रिकॉर्ड रखें।', 'मेड़ या रिकॉर्ड की गलती के लिए खतियान के साथ अंचल कार्यालय में आवेदन करें।',
        'धमकी या हिंसा हो तो 112 पर फ़ोन करें।', 'निःशुल्क क़ानूनी मदद: ज़िला न्यायालय में ज़िला विधिक सेवा प्राधिकार (DLSA)।'],
    },
    contacts: ['emergency'], ai: { en: 'How do I correct an error in my land record (khatiyan) in Jharkhand?', hi: 'झारखंड में खतियान की गलती कैसे सुधरवाएँ?' },
  },
  {
    key: 'bribery', icon: 'gavel', en: 'Bribe demanded', hi: 'रिश्वत की माँग',
    sum: { en: 'Someone asks for money for a scheme, subsidy or document.', hi: 'योजना, अनुदान या कागज़ के लिए पैसा माँगना।' },
    steps: {
      en: ['Government schemes are free to apply for. Do not pay anyone to get them.', 'Note the name, office, date and amount asked; keep any messages.',
        'Call the Anti Corruption Bureau helpline 1064, or report it here — the report goes to an agriculture officer.', 'Apply yourself at a Pragya Kendra (CSC) or the official portal and keep the receipt.'],
      hi: ['सरकारी योजनाओं में आवेदन निःशुल्क है। इसके लिए किसी को पैसा न दें।', 'नाम, कार्यालय, तारीख और माँगी गई रक़म लिखें; कोई संदेश हो तो सँभाल कर रखें।',
        'भ्रष्टाचार निरोधक ब्यूरो हेल्पलाइन 1064 पर फ़ोन करें, या यहाँ शिकायत दर्ज करें — यह कृषि अधिकारी तक जाएगी।', 'प्रज्ञा केंद्र (CSC) या आधिकारिक पोर्टल पर ख़ुद आवेदन करें और रसीद रखें।'],
    },
    contacts: ['acb'], ai: { en: 'Someone is asking money to approve my PM-KISAN. What should I do?', hi: 'पीएम-किसान मंज़ूर कराने के लिए कोई पैसे माँग रहा है, क्या करूँ?' },
  },
  {
    key: 'wildfire', icon: 'fire', en: 'Forest and field fires', hi: 'जंगल और खेत में आग',
    sum: { en: 'Fires from burning stubble or mahua collection spreading to fields.', hi: 'पराली जलाने या महुआ बीनने की आग का खेतों तक फैलना।' },
    steps: {
      en: ['Do not burn crop stubble; mix it into the soil or use it as mulch or fodder.', 'Clear dry leaves around field edges near forests in February–May.',
        'If a fire spreads, move people and cattle away and call 112; inform the forest range office.', 'Report crop loss from fire with photos so it is recorded.'],
      hi: ['पराली न जलाएँ; मिट्टी में मिलाएँ या मल्च / चारे में इस्तेमाल करें।', 'फरवरी–मई में जंगल के पास खेत की मेड़ से सूखी पत्तियाँ हटाएँ।',
        'आग फैले तो लोगों और मवेशियों को दूर करें और 112 पर फ़ोन करें; वन क्षेत्र कार्यालय को बताएँ।', 'आग से फसल नुकसान की फ़ोटो के साथ शिकायत करें ताकि रिकॉर्ड बने।'],
    },
    contacts: ['emergency'], ai: { en: 'What can I do with paddy straw instead of burning it?', hi: 'पराली जलाने की जगह उसका क्या करें?' },
  },
  {
    key: 'forest', icon: 'tree', en: 'Forest land and wild animals', hi: 'वन भूमि और जंगली जानवर',
    sum: { en: 'Elephant or wild boar damage, forest rights.', hi: 'हाथी या जंगली सूअर से नुकसान, वन अधिकार।' },
    steps: {
      en: ['Never chase elephants; keep away and alert the village. Inform the forest range office at once.', 'Crop and house damage by wild animals can be compensated: apply to the Divisional Forest Officer with photos within the time limit.',
        'For forest land you have farmed for years, ask the Gram Sabha about a claim under the Forest Rights Act.', 'Grow crops animals avoid (e.g. chilli, ginger) on forest edges.'],
      hi: ['हाथियों को कभी न भगाएँ; दूर रहें और गाँव को सावधान करें। तुरंत वन क्षेत्र कार्यालय को बताएँ।', 'जंगली जानवरों से फसल और घर के नुकसान का मुआवज़ा मिलता है: समय सीमा में फ़ोटो के साथ वन प्रमंडल पदाधिकारी को आवेदन दें।',
        'सालों से जोती जा रही वन भूमि के लिए ग्राम सभा से वन अधिकार अधिनियम के तहत दावे के बारे में पूछें।', 'जंगल के किनारे ऐसी फसल लगाएँ जिसे जानवर कम खाते हैं (जैसे मिर्च, अदरक)।'],
    },
    contacts: ['emergency'], ai: { en: 'Elephants damaged my crop. How do I get compensation in Jharkhand?', hi: 'हाथियों ने फसल नुकसान किया, झारखंड में मुआवज़ा कैसे मिलेगा?' },
  },
  {
    key: 'biohazard', icon: 'hazard', en: 'Chemicals and animal disease', hi: 'रसायन और पशु रोग',
    sum: { en: 'Pesticide poisoning, contaminated water, sick livestock.', hi: 'कीटनाशक विषाक्तता, दूषित पानी, बीमार पशु।' },
    steps: {
      en: ['Pesticide poisoning: move the person to fresh air, wash skin, keep the label and call 112 or go to the nearest hospital.', 'Store pesticides locked, away from food, children and water sources; never reuse empty containers.',
        'Sick or dying animals: isolate them and call the block veterinary officer; do not sell or eat meat of dead animals.', 'Report spills or dumping near water sources.'],
      hi: ['कीटनाशक विषाक्तता: व्यक्ति को खुली हवा में ले जाएँ, त्वचा धोएँ, लेबल साथ रखें और 112 पर फ़ोन करें या नज़दीकी अस्पताल जाएँ।', 'कीटनाशक ताले में, खाने, बच्चों और पानी से दूर रखें; ख़ाली डिब्बे दोबारा इस्तेमाल न करें।',
        'बीमार या मरते पशु: उन्हें अलग करें और प्रखंड पशु चिकित्सा पदाधिकारी को बुलाएँ; मरे पशु का मांस न बेचें न खाएँ।', 'पानी के स्रोत के पास रसायन फैलने या फेंकने की शिकायत करें।'],
    },
    contacts: ['emergency'], ai: { en: 'How should I store pesticides safely at home?', hi: 'घर पर कीटनाशक सुरक्षित कैसे रखें?' },
  },
];
