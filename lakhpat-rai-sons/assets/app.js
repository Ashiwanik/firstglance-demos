/* Lakhpat Rai & Sons: demo site script. Vanilla JS, no libraries. */
(function(){
'use strict';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>Array.from(r.querySelectorAll(s));
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const store={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}},
 json(k,d){try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}},put(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const NF=new Intl.NumberFormat('en-IN',{maximumFractionDigits:0}),NF1=new Intl.NumberFormat('en-IN',{maximumFractionDigits:1,minimumFractionDigits:1}),NF2=new Intl.NumberFormat('en-IN',{maximumFractionDigits:2,minimumFractionDigits:2});
const rs=n=>'₹'+NF.format(Math.round(n));
const r100=n=>'₹'+NF.format(Math.round(n/100)*100);
const lakh=n=>{const hi=lang==='hi';if(n>=1e7)return '₹'+NF2.format(n/1e7)+(hi?' करोड़':' crore');if(n>=1e5)return '₹'+NF2.format(n/1e5)+(hi?' लाख':' lakh');return rs(n)};
const pad=n=>String(n).padStart(2,'0');
const dmy=d=>pad(d.getDate())+'/'+pad(d.getMonth()+1)+'/'+d.getFullYear();
const tm=(h,m)=>{const ap=h>=12?'pm':'am';const hh=h%12||12;return hh+':'+pad(m)+' '+ap};
const today=()=>{const d=new Date();d.setHours(0,0,0,0);return d};
document.body.classList.add('js');document.documentElement.classList.add('js');

/* ---------------- language ---------------- */
let lang=store.get('lrs-lang')==='hi'?'hi':'en';
const HI={
skip:'सीधे मुख्य हिस्से पर जाएँ',tkL:'आज का भाव',tkS:'सैंपल रेट',tkA:'आज का रेट बोर्ड खोलें',brandS:'ज्वेलर्स · करोल बाग़ · 1952 से',
nRates:'रेट',nCalcS:'कैलकुलेटर',nTrustS:'हॉलमार्क',nCalc:'कीमत कैलकुलेटर',nCat:'कैटलॉग',nBridal:'ब्राइडल',nTrust:'हॉलमार्क और एक्सचेंज',nVisit:'दुकान आइए',nBook:'विज़िट बुक करें',nScheme:'बचत योजना',nFaq:'सवाल-जवाब',menu:'मेनू',
hEy:'करोल बाग़, नई दिल्ली · तीसरी पीढ़ी',hH:'तीन पीढ़ियों का <em>खरा</em> सोना।',
hP:'1952 से करोल बाग़ की सर्राफ़ा गली में एक परिवार की दुकान। कुंदन, पोल्की, जड़ाऊ, 22 कैरेट सोना और सर्टिफ़ाइड डायमंड। आज का भाव और पूरा बिल, दुकान आने से पहले ही आपके सामने।',
hShip:'हम शिपिंग नहीं करते। आइए, देखिए, पहनकर देखिए, और साथ ले जाइए।',ctaBook:'शोरूम विज़िट बुक करें',ctaCalc:'कीमत निकालें',
pr1:'हर सोने के गहने पर BIS HUID',pr2:'काउंटर पर कैरेटोमीटर जाँच',pr3:'लाइफ़टाइम एक्सचेंज',hrL:'आज 22K, प्रति 10 ग्राम',hrS:'सैंपल',heroCap:'स्टॉक फ़ोटो (Pexels), हमारे ब्राइडल गहनों की जगह।',
rEy:'आज का भाव · रेट बोर्ड',rH:'वही बोर्ड जो हमारे <em>काउंटर पर</em> टँगा है।',
rP:'हर सुबह बुलियन बाज़ार खुलते ही अपडेट, और भाव बदले तो फिर से। सोना प्रति 10 ग्राम, चाँदी प्रति किलो, मेकिंग और GST से पहले। आपके घर में ग्राम या तोले (11.66 ग्राम) में गिनती होती है, तो वह चुन लीजिए।',
rCalc:'इसे पूरे बिल में बदलें',rWa:'भाव WhatsApp पर पाएँ',bH:'आज, करोल बाग़',unitL:'इकाई',u1:'1 ग्राम',uT:'1 तोला',
rWarn:'<b>यह डेमो के सैंपल रेट हैं, असली बाज़ार भाव नहीं।</b> असली बोर्ड सुबह के बुलियन रेट से अपडेट होगा; बिल के समय काउंटर का रेट लागू होता है।',
rUpd:'आख़िरी अपडेट',r7:'छोटा ग्राफ़ पिछले 7 दिन दिखाता है',
cEy:'असली कीमत, पहले से',cH:'बिल की हर लाइन, दुकान आने से <em>पहले।</em>',
cP:'कोई गहना या उसका प्रकार चुनिए, वज़न और मेकिंग चार्ज डालिए, और देखिए हमारा बिल क्या दिखाएगा: सोने की कीमत, मेकिंग, नग, हॉलमार्क और GST, लाइन-दर-लाइन। पुराना सोना ला रहे हैं? एक्सचेंज चुनिए और उसकी कीमत देखिए।',
cMode:'कैलकुलेटर मोड',tabNew:'नया गहना',tabEx:'नया गहना + पुराना सोना एक्सचेंज',cFrom:'कैटलॉग के किसी गहने से शुरू करें',cOpt:'ज़रूरी नहीं',cType:'या प्रकार चुनें',cKt:'शुद्धता',cWt:'सोने का वज़न',gram:'ग्राम',wtSl:'वज़न स्लाइडर',
cMk:'मेकिंग चार्ज',mkType:'मेकिंग चार्ज का तरीका',perg:'₹ / ग्राम',mkSl:'मेकिंग चार्ज स्लाइडर',cWst:'वेस्टेज',cWstH:'सिर्फ़ हाथ के काम में',cSt:'नग, कुंदन या डायमंड',
exH:'आपका पुराना सोना',exP:'न कुछ पिघलाया जाता है, न खरोंचा जाता है। कैरेटोमीटर आपके सामने लगभग एक मिनट में शुद्धता बता देता है।',eWt:'पुराने सोने का वज़न',eWtH:'नग निकालने के बाद',eKt:'कैरेटोमीटर रीडिंग',ePurSl:'शुद्धता प्रतिशत',eHm:'पुराने गहने पर हॉलमार्क',
gstx:'<b>हमारे बिल पर GST कैसे दिखता है:</b> तैयार गहना खरीदने पर पूरे बिल पर 3% GST लगता है: सोना, वेस्टेज, मेकिंग, नग और हॉलमार्क चार्ज, सब मिलाकर। 5% सिर्फ़ जॉब वर्क पर लगता है, जब आप अपना सोना देकर गहना बनवाते हैं। (सामान्य जानकारी, टैक्स सलाह नहीं।) एक्सचेंज किए गए पुराने सोने पर दोबारा टैक्स नहीं लगता, और उससे नए गहने का GST कम नहीं होता।',
billH:'बिल पर आप यह देखेंगे',billS:'अनुमान, टैक्स इनवॉइस नहीं',smpl:'सैंपल',totL:'कुल देय राशि',saveEst:'अनुमान सेव करें',sendWa:'WhatsApp पर भेजें',bringEst:'यह दुकान पर लेकर आएँ',savedH:'सेव किए अनुमान',
kEy:'देखो, पसंद करो, दुकान आओ',kH:'घर पर चुनिए। <em>काउंटर पर</em> पहनकर देखिए।',
kP:'हर गहने के साथ उसका वज़न, शुद्धता और आज के सैंपल रेट पर अंदाज़न कीमत। दिल पर टैप करके विज़िट लिस्ट में जोड़िए, और आपके आने तक वह ट्रे पर तैयार मिलेगा।',
fCatL:'श्रेणी',fBud:'बजट',fOcc:'मौक़ा',kStock:'फ़ोटो: Pexels की स्टॉक तस्वीरें, हमारे गहनों की जगह। वज़न, शुद्धता और कीमतें इस डेमो के सैंपल हैं।',
fEy:'शगुन · शुभ शुरुआत',fH:'रोके की अँगूठी से <em>विदाई</em> के कड़े तक।',fP:'हमारी ज़्यादातर दुल्हनें पहली बार माँ का हाथ पकड़कर इस काउंटर पर आई थीं। पूरा गहना यहाँ प्लान कीजिए, फिर परिवार के साथ ब्राइडल रूम में बैठिए।',fCap:'स्टॉक फ़ुटेज (Pexels), हमारी ग्राहक नहीं',scroll:'स्क्रॉल करें',
bpEy:'दुल्हन का गहना · ट्रूसो प्लानर',bpH:'आपका गहना, <em>हर रस्म के हिसाब से।</em>',bpP:'बजट, रस्में और पसंदीदा लुक बताइए। हम हर रस्म के लिए गहनों की लिस्ट, वज़न और कीमत की रेंज सुझाते हैं, आज के सैंपल रेट पर, और आपके परिवार के लिए ब्राइडल रूम तैयार रखते हैं।',
pBud:'गहनों का कुल बजट',pBudH:'₹5 लाख से ₹1.5 करोड़ तक। आज के सोने के भाव पर पूरा 22K कुंदन सेट आम तौर पर ₹30–60 लाख का बनता है; हल्के सेट इससे काफ़ी कम में आते हैं।',pFn:'रस्में',pFnH:'जोड़ने के लिए टैप करें',pSt:'आपको कौन-सा लुक पसंद है',pFam:'ब्राइडल रूम में आने वाले परिवारजन',
roomH:'ब्राइडल रूम',roomP:'मेन फ़्लोर से अलग एक प्राइवेट कमरा, 12 लोगों तक बैठने की जगह, दिन की रोशनी वाला बड़ा आईना, चाय और मिठाई। घंटे के हिसाब से बुक, कोई जल्दी नहीं।',roomCap:'स्टॉक फ़ोटो (Pexels)।',
plEy:'सुझाई गई लिस्ट',plTot:'अनुमानित कुल',plNote:'रेंज आज के सैंपल रेट, आम मेकिंग चार्ज और नग की कीमतों पर है। लुक बदले बिना काउंटर पर वज़न कम-ज़्यादा किया जा सकता है।',plBook:'ब्राइडल रूम बुक करें',
tEy:'भरोसा · जिसे आप ख़ुद जाँच सकें',tH:'हमारी बात मत मानिए। <em>जाँच लीजिए।</em>',tP:'एक ही गली में चौहत्तर साल, यह नाम की बात है। पर नाम के भरोसे जाँच छोड़नी नहीं चाहिए, इसलिए हम जाँच आसान बनाते हैं।',
t1H:'BIS हॉलमार्क + HUID',t1P:'हर सोने के गहने पर BIS का निशान, उसकी शुद्धता (22K916, 18K750) और 6 अक्षरों का HUID कोड, जिसे आप ख़ुद देख सकते हैं।',
t2H:'काउंटर पर कैरेटोमीटर',t2P:'XRF कैरेटोमीटर आपके सामने लगभग एक मिनट में शुद्धता पढ़ता है। आपका कोई भी सोना, हमसे ख़रीदा हो या नहीं, मुफ़्त जाँच।',
t3H:'लाइफ़टाइम एक्सचेंज और बायबैक',t3P:'हमारे HUID गहने: एक्सचेंज पर सोने की पूरी 100% कीमत, नकद बायबैक पर 97%, उस दिन के भाव पर (सैंपल शर्तें)। नग की कीमत अलग।',
t4H:'सर्टिफ़ाइड डायमंड',t4P:'0.30 कैरेट से बड़े सॉलिटेयर के साथ स्वतंत्र लैब का सर्टिफ़िकेट। सर्टिफ़िकेट नंबर हीरे के किनारे पर लेज़र से लिखा होता है (सैंपल)।',
hvH:'दो मिनट में HUID कैसे जाँचें',hv1:'मुफ़्त BIS Care ऐप डाउनलोड करें (Android या iPhone), जिसे भारतीय मानक ब्यूरो ने बनाया है।',hv2:'ऐप खोलें और “Verify HUID” चुनें।',hv3:'BIS निशान के पास खुदा 6 अक्षरों का कोड टाइप करें। पढ़ने के लिए हम आपको लूप (मैग्निफ़ायर) देते हैं।',
hv4:'ऐप शुद्धता, ज्वेलर का रजिस्ट्रेशन नंबर, हॉलमार्किंग सेंटर, तारीख़ और गहने का प्रकार दिखाता है। कुछ भी गहने से मेल न खाए तो मत ख़रीदिए, और उसी ऐप से शिकायत कर सकते हैं।',
hcL:'यहाँ फ़ॉर्मेट आज़माइए',demo:'डेमो',hcPh:'जैसे 7KQ2AX',hcGo:'जाँचें',hcHint:'HUID 6 अक्षरों और अंकों का होता है। यह डेमो सिर्फ़ फ़ॉर्मेट जाँचता है; असली जाँच BIS Care ऐप में होती है।',
kgCap:'स्टॉक फ़ोटो (Pexels), हमारे कारीगर की बेंच की जगह।',lgEy:'1952 से',lgH:'वही गली, वही परिवार, वही तराज़ू (कैलिब्रेट करके)।',lgP:'1947 में लाहौर की सर्राफ़ा गलियाँ छोड़ने के बाद हमारे दादाजी ने यहाँ शीशे का एक काउंटर लगाया। आज उनके पोते-पोती दुकान संभालते हैं, और कारीगरों की वर्कशॉप अब भी ऊपर ही है।',
tl1:'लाला लखपत राय ने करोल बाग़ में पीतल के तराज़ू के साथ एक काउंटर खोला।',tl2:'उनके बेटे हरबंस लाल जयपुर से कुंदन के कारीगर लाए और ब्राइडल रूम खोला।',tl3:'काउंटर पर कैरेटोमीटर आया, हर ग्राहक के सोने के लिए मुफ़्त।',tl4:'सोने के साथ सर्टिफ़ाइड डायमंड। हर सॉलिटेयर के साथ लैब सर्टिफ़िकेट।',tl5:'हर सोने के गहने पर HUID। तीसरी पीढ़ी, सिमरन और कबीर, आज दुकान संभालते हैं।',tlNote:'परिवार का इतिहास काल्पनिक है, इस डेमो के लिए लिखा गया।',
sEy:'सोना संचय 11 + 1 · बचत योजना',sH:'ग्यारह महीने आप भरिए। <em>बारहवाँ हमारी तरफ़ से।</em>',sP:'परिवार शादी या धनतेरस की तैयारी साल भर पहले से करते हैं। हर महीने तय रकम जमा कीजिए और कुल रकम, हमारी बोनस किस्त के साथ, उस दिन के भाव पर किसी भी गहने पर लगाइए।',
sr1:'12वें महीने से सोने, डायमंड या चाँदी के गहनों पर। सिक्कों या नकद पर नहीं।',sr2:'सोने का भाव ख़रीद वाले दिन का; वज़न पहले से तय नहीं होता।',sr3:'मेकिंग चार्ज सामान्य लगेगा। तुलना ज़रूर कीजिए, क्योंकि ज़्यादा मेकिंग चार्ज बोनस को बेअसर कर सकता है।',sr4:'जल्दी बंद करने पर आपकी किस्तें गहने के रूप में मिलेंगी, बोनस के बिना।',sr5:'एक महीना छूटने पर मैच्योरिटी एक महीना आगे खिसक जाती है।',
sNote:'डेमो के लिए सैंपल शर्तें। नियम लागू; असली योजना में लिखित शर्तें और हर किस्त की रसीद मिलती है।',sAmt:'मासिक किस्त',sYou:'आप भरते हैं (11 महीने)',sUs:'हम जोड़ते हैं (12वाँ)',sTot:'गहनों पर ख़र्च के लिए',sJoin:'काउंटर पर जुड़ने के लिए पूछें',
rvS:'1,240 Google रिव्यू से · सैंपल आँकड़े',rvH:'परिवार जो <em>लौटकर</em> आते हैं।',
q1:'“हमने पूरा गहना उनकी साइट पर प्लान किया, फिर ब्राइडल रूम में तीन घंटे बिताए। पापा ने हर HUID ख़ुद ऐप में जाँचा, और वे इंतज़ार करते रहे।”',
q2:'“मेरी माँ के पुराने कंगन तौलने से पहले ही उन्होंने एक्सचेंज की कटौती बता दी। बिल वेबसाइट के अनुमान से मेल खाया, बस उस दिन का भाव अलग था।”',
q3:'“टोरंटो से हमारे समय रात 9 बजे वीडियो कॉल। कॉल पर कड़ा चुना और दिल्ली ट्रिप पर ले लिया। न शिपिंग, न टेंशन।”',smplR:'सैंपल रिव्यू',
vEy:'पधारिए · दुकान आइए',vH:'आइए, बैठिए, <em>सब पहनकर देखिए।</em>',vP:'स्लॉट बुक कीजिए और आपकी विज़िट लिस्ट के गहने आपके नाम वाली मख़मली ट्रे पर इंतज़ार करेंगे। या पहले वीडियो कॉल पर देख लीजिए, कहीं से भी।',
mapL:'बना हुआ नक्शा: हमारा शोरूम बैंक स्ट्रीट के पास गली सर्राफ़ान में है, ब्लू लाइन के करोल बाग़ मेट्रो स्टेशन से 6 मिनट पैदल, और अजमल ख़ाँ रोड की तरफ़ मल्टी-लेवल पार्किंग।',mapCap:'सरल चित्र, स्केल पर नहीं। पता काल्पनिक है।',
iAddrH:'पता',iAddr:'गली सर्राफ़ान, बैंक स्ट्रीट के पास, करोल बाग़, नई दिल्ली 110005 (काल्पनिक पता)',demoNum:'(डेमो नंबर)',iHrsH:'समय',iGetH:'कैसे पहुँचें',
iMetro:'करोल बाग़ मेट्रो, ब्लू लाइन: पैदल 6 मिनट।',iPark:'पेड मल्टी-लेवल पार्किंग 4 मिनट दूर। 2 घंटे का पार्किंग हम देते हैं (सैंपल)।',iAcc:'ग्राउंड फ़्लोर शोरूम, बिना सीढ़ी का रास्ता, माँगने पर व्हीलचेयर।',iLangH:'हम बोलते हैं',iLang:'हिंदी, पंजाबी और अंग्रेज़ी। पूरे परिवार को लाइए; चाय तैयार है।',
festH:'त्योहारों का समय (सैंपल)',fe1:'धनतेरस',fe1t:'सुबह 9:00 – रात 11:00',fe2:'अक्षय तृतीया',fe2t:'सुबह 9:00 – रात 10:00',fe3:'शादियों का सीज़न (नवंबर–फ़रवरी)',fe3t:'सोमवार अपॉइंटमेंट से',
bkH:'विज़िट या वीडियो कॉल बुक करें',st1:'क्या',st2:'कब',st3:'कौन',st4:'पक्का करें',bkTypeL:'अपॉइंटमेंट का प्रकार',bkDate:'दिन चुनें',smplAv:'सैंपल उपलब्धता',bkTimeL:'समय',
bName:'आपका नाम',bPhone:'मोबाइल नंबर (WhatsApp)',bPpl:'कितने लोग आएँगे',bLang:'पसंदीदा भाषा',oHi:'हिंदी',oPa:'पंजाबी',oEn:'अंग्रेज़ी',bNote:'हम कुछ तैयार रखें?',bNotePh:'साइज़, बजट, पुराना सोना जो आप ला रहे हैं…',
bkRisk:'कभी भी मुफ़्त में बदलें या रद्द करें। कोई एडवांस नहीं, ख़रीदने की कोई मजबूरी नहीं। विज़िट के बाद आपके गहने 3 दिन तक रोककर रखते हैं।',
okH:'आपकी विज़िट नोट हो गई',okDemo:'यह एक डेमो है। कुछ भी भेजा नहीं गया।',bkAgain:'एक और बुक करें',back:'पीछे',next:'आगे',
qEy:'सवाल-जवाब',qH:'परिवार हमसे <em>क्या पूछते हैं।</em>',
ftP:'1952 से परिवार के ज्वेलर। सोना, कुंदन, पोल्की, जड़ाऊ, डायमंड और चाँदी। सिर्फ़ शोरूम और वीडियो-कॉल अपॉइंटमेंट; हम ऑनलाइन न बेचते हैं, न शिप करते हैं।',ftC:'संपर्क',ftGst:'GSTIN',smplP:'(सैंपल)',ftH:'मंगलवार से रविवार, सुबह 11:00 – रात 8:30। सोमवार बंद।',
ftDemo:'डेमो कॉन्सेप्ट साइट। काल्पनिक बिज़नेस: इस पेज से कुछ भी कहीं नहीं भेजा जाता, फ़ोन नंबर असली नहीं है, और रेट, रिव्यू, कीमतें और शर्तें सैंपल हैं।',
ftCred:'फ़ोटो और वीडियो: Pexels (स्टॉक, हमारे गहने या ग्राहक नहीं)। संगीत: “Indian Meditations”, Ahjay Stelino, Mixkit Stock Music Free License।',
mbarL:'तुरंत संपर्क',call:'कॉल',waH:'WhatsApp प्रीव्यू',close:'बंद करें',waNote:'असली साइट पर यह WhatsApp खोलकर मैसेज तैयार रखेगा। यहाँ कुछ भी पेज से बाहर नहीं जाता।',waSend:'WhatsApp खोलें',copy:'टेक्स्ट कॉपी करें',
vlH:'मेरी विज़िट लिस्ट',vlEmpty:'अभी कुछ नहीं। कैटलॉग में किसी गहने पर दिल टैप कीजिए, वह यहाँ आ जाएगा।',vlTot:'आज के सैंपल रेट पर अंदाज़न कुल',vlRef:'यह काउंटर पर दिखाइए',vlQr:'डेमो पैटर्न, स्कैन होने वाला QR कोड नहीं।',vlBook:'इस लिस्ट के साथ विज़िट बुक करें',vlCounter:'काउंटर व्यू',
brH:'यह दुकान पर लेकर आएँ',brP:'यह कोड काउंटर पर दिखाइए। हम आपका अनुमान खोलेंगे, आज का भाव लगाएँगे और असली गहना आपके सामने तौलेंगे।',brRef:'अनुमान का रेफ़रेंस',brBook:'इस अनुमान के साथ विज़िट बुक करें'
};
const T={
up:['up','बढ़ा'],down:['down','घटा'],flat:['no change','स्थिर'],vsY:['vs yesterday','कल से'],
k24:['24K fine gold','24K शुद्ध सोना'],k24s:['999, coins and bars','999, सिक्के और बिस्कुट'],k22:['22K jewellery gold','22K गहनों का सोना'],k22s:['916, most jewellery','916, ज़्यादातर गहने'],k18:['18K gold','18K सोना'],k18s:['750, diamond settings','750, डायमंड के गहने'],ag:['Silver','चाँदी'],ags:['999, per kilo','999, प्रति किलो'],agsg:['999, per gram','999, प्रति ग्राम'],agst:['999, per tola','999, प्रति तोला'],
today:['today','आज'],per10:['/10 g','/10 ग्राम'],
mkPctU:['% of gold value','% सोने की कीमत का'],mkPgU:['per gram','प्रति ग्राम'],typical:['Typical for','आम तौर पर'],or:['or','या'],
tola:['tola','तोला'],
lGold:['Gold value','सोने की कीमत'],lWst:['Wastage','वेस्टेज'],lMk:['Making charges','मेकिंग चार्ज'],lSt:['Stones, kundan or diamonds','नग, कुंदन या डायमंड'],lHm:['Hallmark & HUID charge','हॉलमार्क और HUID चार्ज'],
lG3:['GST 3% on the full bill','GST 3%: पूरे बिल पर'],lG5:['GST 5% on making charges','GST 5%: मेकिंग चार्ज'],lNew:['New piece total','नए गहने का कुल'],
lEx:['Old gold exchange value','पुराने सोने की एक्सचेंज कीमत'],lDed:['deduction','कटौती'],net:['Net payable','कुल देय राशि'],weOwe:['Balance in your favour','आपकी तरफ़ बकाया'],
at:['at','पर'],purity:['purity','शुद्धता'],perPiece:['per piece, BIS rate','प्रति गहना, BIS दर'],ofGold:['of gold value','सोने की कीमत का'],onlyHand:['for handmade work','हाथ के काम के लिए'],
roundN:['Rounded to the nearest rupee. Weight is confirmed on our scale in front of you; the counter rate at billing applies.','नज़दीकी रुपये तक। वज़न आपके सामने हमारे तराज़ू पर पक्का होता है; बिल के समय का काउंटर रेट लागू होता है।'],
exN:['Exchange value uses the 24K sample rate × tested purity, minus the deduction shown. GST on the new piece stays on its full value.','एक्सचेंज कीमत = 24K सैंपल रेट × जाँची गई शुद्धता, ऊपर दिखाई कटौती घटाकर। नए गहने का GST उसकी पूरी कीमत पर रहता है।'],
hmOurs:['Our HUID piece','हमारा HUID गहना'],hmOther:['Other hallmark','दूसरा हॉलमार्क'],hmNone:['No hallmark','हॉलमार्क नहीं'],
dedTxt:['Deduction: {d}% (sample). Ours 0%, other hallmarked 2%, unhallmarked 4% after testing.','कटौती: {d}% (सैंपल)। हमारा 0%, दूसरा हॉलमार्क 2%, बिना हॉलमार्क जाँच के बाद 4%।'],
custom:['Custom: pick below','अपनी पसंद: नीचे चुनें'],ktOnly24:['coins and bars only','सिर्फ़ सिक्के और बिस्कुट'],ktDia:['diamonds are set in 18K','डायमंड 18K में जड़े जाते हैं'],
saved:['Estimate saved on this device.','अनुमान इस डिवाइस पर सेव हो गया।'],load:['Open','खोलें'],del:['Remove','हटाएँ'],
all:['All','सभी'],any:['Any','कोई भी'],shown:['{n} pieces','{n} गहने'],shown1:['1 piece','1 गहना'],none:['Nothing matches these filters. Try a wider budget.','इन फ़िल्टर से कुछ नहीं मिला। बजट थोड़ा बढ़ाकर देखिए।'],
approx:['approx.','अंदाज़न'],todayRate:['at today’s sample rate','आज के सैंपल रेट पर'],addVl:['Add to my visit list','विज़िट लिस्ट में जोड़ें'],inVl:['In my visit list','विज़िट लिस्ट में है'],
added:['Added to your visit list','विज़िट लिस्ट में जुड़ गया'],removed:['Removed from your visit list','विज़िट लिस्ट से हटाया'],
reserve:['Reserve to see in store','दुकान में देखने के लिए रिज़र्व करें'],calcThis:['Work out this bill','इसका बिल निकालें'],
pdNote:['Price is approximate at today’s sample rate with typical making charges. Weighed and billed in front of you at the counter.','कीमत आज के सैंपल रेट और आम मेकिंग चार्ज पर अंदाज़न है। काउंटर पर आपके सामने तौलकर बिल बनता है।'],
silver:['Silver','चाँदी'],weight:['Weight','वज़न'],kt:['Purity','शुद्धता'],stones:['Stones','नग'],making:['Making','मेकिंग'],
fnN:{roka:['Roka','रोका'],sagan:['Sagan','शगुन'],mehndi:['Mehndi','मेहंदी'],shaadi:['Shaadi','शादी'],reception:['Reception','रिसेप्शन']},
fnS:{roka:['ring ceremony','अँगूठी की रस्म'],sagan:['blessings','आशीर्वाद'],mehndi:['henna day','मेहंदी का दिन'],shaadi:['the wedding','शादी'],reception:['the party','पार्टी']},
stN:{kundan:['Kundan & polki','कुंदन और पोल्की'],jadau:['Jadau','जड़ाऊ'],gold:['Classic 22K gold','क्लासिक 22K सोना'],diamond:['Diamond-led','डायमंड वाला'],punjabi:['Punjabi: chooda & kaleere','पंजाबी: चूड़ा और कलीरे']},
fnsCount:['{n} functions','{n} रस्में'],fns1:['1 function','1 रस्म'],pickFn:['Pick at least one function to see a set list.','लिस्ट देखने के लिए कम से कम एक रस्म चुनिए।'],
within:['Within budget','बजट के अंदर'],close:['Close to budget','बजट के क़रीब'],over:['Over budget: we’ll suggest lighter options','बजट से ऊपर: हम हल्के विकल्प सुझाएँगे'],
grams:['g','ग्राम'],people:['{n} people','{n} लोग'],person1:['1 person','1 व्यक्ति'],
huidOk:['Format looks right. In the BIS Care app you would now see:','फ़ॉर्मेट सही लगता है। BIS Care ऐप में अब आप देखेंगे:'],huidBad:['A HUID is exactly 6 characters, letters A–Z and numbers 0–9.','HUID ठीक 6 अक्षरों का होता है, A–Z अक्षर और 0–9 अंक।'],
hP:['Purity','शुद्धता'],hJ:['Jeweller registration','ज्वेलर रजिस्ट्रेशन'],hC:['Hallmarking centre','हॉलमार्किंग सेंटर'],hD:['Date','तारीख़'],hA:['Article','गहना'],hDemoV:['Demo values, not a real lookup','डेमो जानकारी, असली जाँच नहीं'],
sEq:['At today’s 22K sample rate, {r} buys about {g} g of gold before making charges and GST.','आज के 22K सैंपल रेट पर {r} में मेकिंग और GST से पहले लगभग {g} ग्राम सोना।'],
bt:{visit:['Showroom visit','शोरूम विज़िट'],bridal:['Private bridal room','प्राइवेट ब्राइडल रूम'],video:['Video call','वीडियो कॉल'],exchange:['Old gold exchange & testing','पुराना सोना एक्सचेंज और जाँच'],repair:['Repair & polish','रिपेयर और पॉलिश']},
bs:{visit:['Try pieces at the counter · about 45 minutes','काउंटर पर गहने पहनकर देखें · लगभग 45 मिनट'],bridal:['Family seating for up to 12 · 2 hours','12 लोगों तक बैठने की जगह · 2 घंटे'],video:['See pieces live on WhatsApp video · 30 minutes','WhatsApp वीडियो पर लाइव देखें · 30 मिनट'],exchange:['Karatometer test while you watch · 20 minutes','आपके सामने कैरेटोमीटर जाँच · 20 मिनट'],repair:['Re-polish, re-string, resize · 15 minutes','पॉलिश, धागा, साइज़ ठीक करना · 15 मिनट']},
mon:['Mon','सोम'],days:[['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],['सोम','मंगल','बुध','गुरु','शुक्र','शनि','रवि']],closed:['closed','बंद'],full:['full','भरा'],
calN:['Mondays closed for the showroom; video calls still run. Struck-out days and times are booked (sample).','सोमवार शोरूम बंद; वीडियो कॉल चालू रहती हैं। कटे हुए दिन और समय बुक हैं (सैंपल)।'],
eDate:['Please pick a day.','कृपया दिन चुनें।'],eTime:['Please pick a time.','कृपया समय चुनें।'],eName:['Please tell us your name.','कृपया अपना नाम बताइए।'],ePhone:['Enter a 10-digit Indian mobile number starting with 6, 7, 8 or 9.','6, 7, 8 या 9 से शुरू होने वाला 10 अंकों का मोबाइल नंबर डालिए।'],
stepOf:['Step {n} of 4','स्टेप {n} / 4'],confirm:['Confirm booking','बुकिंग पक्की करें'],
rType:['Appointment','अपॉइंटमेंट'],rWhen:['When','कब'],rWho:['Name','नाम'],rPhone:['Mobile','मोबाइल'],rPpl:['People','लोग'],rLang:['Language','भाषा'],rList:['Visit list','विज़िट लिस्ट'],rNote:['Notes','नोट'],
listOn:['Bring my visit list ({n} pieces) to the tray','मेरी विज़िट लिस्ट ({n} गहने) ट्रे पर तैयार रखें'],listNone:['Your visit list is empty; you can add pieces from the catalogue','आपकी विज़िट लिस्ट ख़ाली है; कैटलॉग से गहने जोड़ सकते हैं'],
okP:['{t} on {d} at {h}. Reference {r}. We would confirm on WhatsApp within the hour.','{t}, {d} को {h} बजे। रेफ़रेंस {r}। हम एक घंटे के अंदर WhatsApp पर पक्का करते।'],
sndOn:['Soft flute music is playing. Use the sound button to turn it off.','हल्का बाँसुरी संगीत चल रहा है। बंद करने के लिए साउंड बटन दबाइए।'],sndTap:['Tap anywhere to start soft music, or switch it off with the sound button.','हल्का संगीत शुरू करने के लिए कहीं भी टैप करें, या साउंड बटन से बंद करें।'],
sndBtnOn:['Music on, turn off','संगीत चालू, बंद करें'],sndBtnOff:['Music off, turn on','संगीत बंद, चालू करें'],sndErr:['The music could not load. Everything else works.','संगीत लोड नहीं हुआ। बाकी सब काम करता है।'],
waDemo:['Demo: WhatsApp was not opened and nothing was sent.','डेमो: WhatsApp नहीं खुला और कुछ भी नहीं भेजा गया।'],copied:['Copied','कॉपी हो गया'],callT:['Demo number: +91 00000 00000. Calls do not connect.','डेमो नंबर: +91 00000 00000। कॉल नहीं लगती।'],igT:['Handle copied: @lakhpatrai.karolbagh (demo, not a real account)','हैंडल कॉपी हुआ: @lakhpatrai.karolbagh (डेमो, असली अकाउंट नहीं)'],
langT:['English selected','हिंदी चुनी गई'],joinT:['Noted for your visit: ask about Sona Sanchay at the counter.','विज़िट के लिए नोट: काउंटर पर सोना संचय के बारे में पूछिए।'],
mapT:{mPusa:['Pusa Road','पूसा रोड'],mBank:['Bank Street','बैंक स्ट्रीट'],mAjmal:['Ajmal Khan Rd side','अजमल ख़ाँ रोड की ओर'],mArya:['Arya Samaj Road','आर्य समाज रोड'],mMetro:['Karol Bagh metro (Blue Line)','करोल बाग़ मेट्रो (ब्लू लाइन)'],mPark:['Multi-level parking','मल्टी-लेवल पार्किंग'],mUs:['Lakhpat Rai & Sons','लखपत राय एंड संस'],mGali:['Gali Sarafan','गली सर्राफ़ान'],mWalk:['6 min walk','6 मिनट पैदल']},
hrs:['Closed','बंद'],todayL:['today','आज'],
estWord:['Estimate','अनुमान'],
updAt:['{d}, 10:30 am','{d}, सुबह 10:30'],
w:['Namaste Lakhpat Rai & Sons,','नमस्ते लखपत राय एंड संस,']
};
const t=k=>{const v=T[k];if(v)return v[lang==='hi'?1:0];if(lang==='hi'&&HI[k]!=null)return HI[k];return (EN&&EN[k])||k};
const L=a=>a[lang==='hi'?1:0];
const fill=(s,o)=>s.replace(/\{(\w+)\}/g,(_,k)=>o[k]);

/* ---------------- rates (sample) ---------------- */
const S24=[127880,128650,128120,129010,128740,129960,129420];
const SAG=[194200,195600,195100,197300,196400,198900,197800];
const ser={24:S24,22:S24.map(v=>Math.round(v*.9166/10)*10),18:S24.map(v=>Math.round(v*.75/10)*10),ag:SAG};
const R={24:S24[6],22:ser[22][6],18:ser[18][6],ag:SAG[6]};
const perG=k=>k==='ag'?R.ag/1000:R[k]/10;
const TOLA=11.6638;
let unit='10';
function unitVal(k,v){ // v per 10g (gold) or per kg (silver)
 if(k==='ag'){return unit==='10'?v:unit==='1'?v/1000:v/1000*TOLA}
 return unit==='10'?v:unit==='1'?v/10:v/10*TOLA}
function spark(arr){const w=92,h=36,mn=Math.min(...arr),mx=Math.max(...arr),sp=mx-mn||1;const pts=arr.map((v,i)=>[i*(w/(arr.length-1)),h-4-(v-mn)/sp*(h-8)]);
 const d=pts.map((p,i)=>(i?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)).join(' ');const last=pts[pts.length-1];
 return '<svg viewBox="0 0 92 36" preserveAspectRatio="none" aria-hidden="true"><path d="'+d+' L92 36 L0 36Z" fill="rgba(240,207,134,.12)"/><path d="'+d+'" fill="none" stroke="#f0cf86" stroke-width="1.6" vector-effect="non-scaling-stroke"/><circle cx="'+last[0]+'" cy="'+last[1]+'" r="2.6" fill="#f0cf86"/></svg>'}
function chg(k){const a=ser[k],d=a[6]-a[5],p=d/a[5]*100;return {d,p}}
function chgTxt(k,short){const c=chg(k);const cls=c.d>0?'up':c.d<0?'dn':'';const arrow=c.d>0?'▲':c.d<0?'▼':'•';
 const amt=k==='ag'?unitVal('ag',Math.abs(c.d)):unitVal(k,Math.abs(c.d));
 return '<span class="'+cls+'">'+arrow+' '+(short?NF1.format(Math.abs(c.p))+'%':rs(amt)+' ('+NF1.format(Math.abs(c.p))+'%)')+'</span>'}
function rRates(){
 const rows=[['24',t('k24'),t('k24s')],['22',t('k22'),t('k22s')],['18',t('k18'),t('k18s')],['ag',t('ag'),unit==='10'?t('ags'):unit==='1'?t('agsg'):t('agst')]];
 const uLab=k=>k==='ag'?(unit==='10'?(lang==='hi'?'/किलो':'/kg'):unit==='1'?(lang==='hi'?'/ग्राम':'/g'):(lang==='hi'?'/तोला':'/tola')):(unit==='10'?t('per10'):unit==='1'?(lang==='hi'?'/ग्राम':'/g'):(lang==='hi'?'/तोला':'/tola'));
 const h=rows.map(([k,n,s])=>'<li class="rrow"><div class="k"><b>'+esc(n)+'</b><span>'+esc(s)+'</span></div><div class="v"><b>'+rs(unitVal(k,R[k]))+'<small style="font-size:.45em;color:#dcc6b0;font-family:var(--fb)"> '+uLab(k)+'</small></b>'+chgTxt(k)+' <span style="color:#cbb49b">'+t('vsY')+'</span></div>'+spark(ser[k])+'</li>').join('');
 $('#rows').innerHTML=h;$('#rows2').innerHTML=h;
 const upd=fill(t('updAt'),{d:dmy(new Date())});$('#rUpd').textContent=upd;$('#rUpd2').textContent=upd;
 $('#tk22').textContent=rs(R[22]);$('#tk24').textContent=rs(R[24]);$('#tk18').textContent=rs(R[18]);$('#tk22c').innerHTML=chgTxt('22',true);
 $('#tkT').textContent=tm(10,30);$('#hr22').textContent=rs(R[22]);$('#hrC').innerHTML=chgTxt('22',true).replace('class="up"','style="color:#9fe0b8"').replace('class="dn"','style="color:#ffb4a8"');
 $('#mb22').textContent='';
 $$('.seg button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.u===unit))}
$$('.seg button').forEach(b=>b.addEventListener('click',()=>{unit=b.dataset.u;rRates();SFX.tick()}));

/* ---------------- calculator ---------------- */
const TYPES={
 chain:{n:['Chain','चेन'],pct:[6,10,8],pg:[400,800,550],wst:0,st:0,k:['22','18'],w:18},
 bangle:{n:['Bangles & kada','कंगन और कड़ा'],pct:[8,12,10],pg:[600,1200,850],wst:0,st:0,k:['22','18'],w:30},
 necklace:{n:['Necklace','हार'],pct:[10,14,12],pg:[900,1500,1100],wst:0,st:0,k:['22','18'],w:40},
 earring:{n:['Earrings & jhumkas','झुमके और बालियाँ'],pct:[12,18,14],pg:[900,1600,1200],wst:0,st:0,k:['22','18'],w:12},
 ring:{n:['Ring','अँगूठी'],pct:[10,14,12],pg:[700,1200,900],wst:0,st:0,k:['22','18'],w:6},
 mangalsutra:{n:['Mangalsutra','मंगलसूत्र'],pct:[10,14,12],pg:[800,1300,1000],wst:0,st:0,k:['22','18'],w:12},
 bridal:{n:['Kundan / polki bridal','कुंदन / पोल्की ब्राइडल'],pct:[16,25,20],pg:[1800,3000,2300],wst:3,st:150000,k:['22'],w:90},
 diamond:{n:['Diamond jewellery','डायमंड ज्वेलरी'],pct:[14,20,16],pg:[1100,1700,1350],wst:0,st:85000,k:['18','22'],w:8},
 coin:{n:['Coin / bar','सिक्का / बिस्कुट'],pct:[3,5,4],pg:[150,300,220],wst:0,st:0,k:['24'],w:10}
};
const C={type:'necklace',k:'22',wt:40,mode:'pct',mk:12,wst:0,st:0,piece:'',tab:'new',ewt:25,pur:91.6,hm:'other'};
function calcBill(o){const rg=perG(o.k);const gold=o.wt*rg;const wst=gold*(o.wst||0)/100;const mk=o.mode==='pct'?gold*o.mk/100:o.wt*o.mk;const st=+o.st||0;const hm=o.k==='ag'?0:45;
 const g3=.03*(gold+wst+mk+st+hm),g5=0;return {rg,gold,wst,mk,st,hm,g3,g5,total:gold+wst+mk+st+hm+g3+g5}}
const DED={ours:0,other:2,none:4};
function exVal(){return C.ewt*(C.pur/100)*perG('24')*(1-DED[C.hm]/100)}
function setRange(r){const p=(r.value-r.min)/(r.max-r.min)*100;r.style.setProperty('--p',p+'%')}
function rTypes(){$('#cTypes').innerHTML=Object.entries(TYPES).map(([k,v])=>'<button type="button" class="chip" data-ty="'+k+'" aria-pressed="'+(C.type===k)+'">'+esc(L(v.n))+'</button>').join('')}
function rKts(){const ty=TYPES[C.type];$('#cKts').innerHTML=['22','18','24'].map(k=>'<button type="button" class="chip" data-kt="'+k+'" aria-pressed="'+(C.k===k)+'"'+(ty.k.includes(k)?'':' disabled')+'>'+k+'K <small style="opacity:.75">'+(k==='22'?'916':k==='18'?'750':'999')+'</small></button>').join('');
 $('#ktHint').textContent=C.type==='coin'?t('ktOnly24'):C.type==='diamond'?t('ktDia'):''}
function rPieceSel(){const v=C.piece;$('#cPiece').innerHTML='<option value="">'+esc(t('custom'))+'</option>'+P.filter(p=>p.k!=='ag').map(p=>'<option value="'+p.id+'"'+(p.id===v?' selected':'')+'>'+esc(L(p.n))+' · '+p.k+'K · '+NF1.format(p.wt)+' g</option>').join('')}
function mkHint(){const ty=TYPES[C.type];$('#mkHint').textContent=t('typical')+' '+L(ty.n).toLowerCase()+': '+ty.pct[0]+'–'+ty.pct[1]+'% '+t('or')+' ₹'+NF.format(ty.pg[0])+'–'+NF.format(ty.pg[1])+'/g'+(C.type==='bridal'?' · '+t('lWst')+' 2–4% '+t('onlyHand'):'')+' (sample)';
 const r=$('#cMkR');if(C.mode==='pct'){r.min=0;r.max=30;r.step=.5}else{r.min=0;r.max=4000;r.step=50}r.value=C.mk;setRange(r);
 $('#mkU').textContent=C.mode==='pct'?t('mkPctU'):t('mkPgU');$('#mkPre').hidden=C.mode==='pct';$('#cMk').step=C.mode==='pct'?.5:50;
 $('#mkPct').setAttribute('aria-pressed',C.mode==='pct');$('#mkPg').setAttribute('aria-pressed',C.mode==='pg')}
function li(label,val,small,cls){return '<li'+(cls?' class="'+cls+'"':'')+'><span>'+label+'</span><b>'+val+'</b>'+(small?'<small>'+small+'</small>':'')+'</li>'}
let lastBill=null;
function rCalc(){
 const b=calcBill(C);lastBill=b;const hi=lang==='hi';
 $('#wtTola').textContent='= '+NF2.format(C.wt/TOLA)+' '+t('tola');
 $('#billD').textContent=dmy(new Date());
 let h=li(t('lGold'),rs(b.gold),NF1.format(C.wt)+' g × '+rs(b.rg)+'/g ('+C.k+'K '+t('todayRate')+')');
 if(C.wst>0)h+=li(t('lWst')+' '+NF1.format(C.wst)+'%',rs(b.wst),t('onlyHand'));
 h+=li(t('lMk'),rs(b.mk),C.mode==='pct'?NF1.format(C.mk)+'% '+t('ofGold'):'₹'+NF.format(C.mk)+'/g × '+NF1.format(C.wt)+' g');
 if(b.st>0)h+=li(t('lSt'),rs(b.st));
 h+=li(t('lHm'),rs(b.hm),t('perPiece'));
 h+=li(t('lG3'),rs(b.g3),'','gst');
 let total=b.total;
 if(C.tab==='ex'){const ev=exVal();h+=li('<b style="font-weight:600">'+t('lNew')+'</b>','<b style="font-weight:600">'+rs(b.total)+'</b>');
  h+=li(t('lEx'),'− '+rs(ev),NF1.format(C.ewt)+' g × '+NF1.format(C.pur)+'% '+t('purity')+' × '+rs(perG('24'))+'/g · '+DED[C.hm]+'% '+t('lDed'),'ex');total=b.total-ev}
 $('#bl').innerHTML=h;
 $('#totL').textContent=C.tab==='ex'?(total<0?t('weOwe'):t('net')):t('totL');
 $('#tot').textContent=rs(Math.abs(total));
 $('#bnote').textContent=t('roundN')+(C.tab==='ex'?' '+t('exN'):'');
 // exchange UI
 $('#ePurL').textContent=NF1.format(C.pur)+'% ≈ '+NF1.format(C.pur/100*24)+'K';
 $('#eKts').innerHTML=[['22',91.6],['20',83.3],['18',75],['14',58.5]].map(([k,p])=>'<button type="button" class="chip" data-ep="'+p+'" aria-pressed="'+(Math.abs(C.pur-p)<.05)+'">'+k+'K · '+p+'%</button>').join('');
 $('#eHms').innerHTML=['ours','other','none'].map(k=>'<button type="button" class="chip" data-hm="'+k+'" aria-pressed="'+(C.hm===k)+'">'+t('hm'+k[0].toUpperCase()+k.slice(1))+'</button>').join('');
 $('#eDedH').textContent=fill(t('dedTxt'),{d:DED[C.hm]});
 const pr=$('#ePur');pr.value=C.pur;setRange(pr);
 const wr=$('#cWtR');wr.value=Math.min(250,C.wt);setRange(wr);
}
function syncInputs(){$('#cWt').value=C.wt;$('#cMk').value=C.mk;$('#cWst').value=C.wst;$('#cSt').value=C.st;$('#eWt').value=C.ewt;rTypes();rKts();mkHint();rCalc()}
function setType(k,keepPiece){const ty=TYPES[k];C.type=k;if(!ty.k.includes(C.k))C.k=ty.k[0];C.mk=C.mode==='pct'?ty.pct[2]:ty.pg[2];C.wst=ty.wst;C.st=ty.st;C.wt=ty.w;if(!keepPiece){C.piece='';$('#cPiece').value=''}syncInputs()}
$('#cTypes').addEventListener('click',e=>{const b=e.target.closest('[data-ty]');if(!b)return;setType(b.dataset.ty);SFX.tick()});
$('#cKts').addEventListener('click',e=>{const b=e.target.closest('[data-kt]');if(!b||b.disabled)return;C.k=b.dataset.kt;rKts();rCalc();SFX.tick()});
const num=(v,d)=>{const n=parseFloat(v);return isFinite(n)?n:d};
$('#cWt').addEventListener('input',e=>{C.wt=clamp(num(e.target.value,0),0,1000);rCalc()});
$('#cWt').addEventListener('change',e=>{C.wt=clamp(num(e.target.value,1),.5,1000);e.target.value=C.wt;rCalc()});
$('#cWtR').addEventListener('input',e=>{C.wt=+e.target.value;$('#cWt').value=C.wt;rCalc()});
$('#cMk').addEventListener('input',e=>{C.mk=clamp(num(e.target.value,0),0,C.mode==='pct'?60:10000);$('#cMkR').value=C.mk;setRange($('#cMkR'));rCalc()});
$('#cMkR').addEventListener('input',e=>{C.mk=+e.target.value;$('#cMk').value=C.mk;setRange(e.target);rCalc()});
$('#cWst').addEventListener('input',e=>{C.wst=clamp(num(e.target.value,0),0,10);rCalc()});
$('#cSt').addEventListener('input',e=>{C.st=clamp(num(e.target.value,0),0,1e8);rCalc()});
$('#eWt').addEventListener('input',e=>{C.ewt=clamp(num(e.target.value,0),0,2000);rCalc()});
$('#ePur').addEventListener('input',e=>{C.pur=+e.target.value;setRange(e.target);rCalc()});
$('#eKts').addEventListener('click',e=>{const b=e.target.closest('[data-ep]');if(!b)return;C.pur=+b.dataset.ep;rCalc();SFX.tick()});
$('#eHms').addEventListener('click',e=>{const b=e.target.closest('[data-hm]');if(!b)return;C.hm=b.dataset.hm;rCalc();SFX.tick()});
function setMode(m){if(m===C.mode)return;const rg=perG(C.k);if(m==='pg'){C.mk=Math.round(C.mk/100*rg/50)*50}else{C.mk=Math.round(C.mk/rg*100*2)/2}C.mode=m;$('#cMk').value=C.mk;mkHint();rCalc();SFX.tick()}
$('#mkPct').addEventListener('click',()=>setMode('pct'));$('#mkPg').addEventListener('click',()=>setMode('pg'));
function setTab(tb){C.tab=tb;$('#tabNew').setAttribute('aria-selected',tb==='new');$('#tabEx').setAttribute('aria-selected',tb==='ex');$('#exBox').hidden=tb!=='ex';$('#calcIn').setAttribute('aria-labelledby',tb==='new'?'tabNew':'tabEx');rCalc()}
$('#tabNew').addEventListener('click',()=>{setTab('new');SFX.tick()});$('#tabEx').addEventListener('click',()=>{setTab('ex');SFX.tick()});
$('.tabs').addEventListener('keydown',e=>{if(e.key!=='ArrowRight'&&e.key!=='ArrowLeft')return;const n=C.tab==='new'?'ex':'new';setTab(n);$(n==='new'?'#tabNew':'#tabEx').focus();e.preventDefault()});
$('#cPiece').addEventListener('change',e=>{const p=P.find(x=>x.id===e.target.value);if(p)loadPiece(p,false);else{C.piece=''}});
function loadPiece(p,scroll){C.piece=p.id;C.type=p.c;C.k=p.k;C.wt=p.wt;C.mode='pct';C.mk=p.mk;C.wst=p.wst||0;C.st=p.st||0;$('#cPiece').value=p.id;syncInputs();if(scroll)$('#calc').scrollIntoView({behavior:reduce?'auto':'smooth'})}
function estSummary(){const b=lastBill;const ty=C.piece?L(P.find(x=>x.id===C.piece).n):L(TYPES[C.type].n);
 const lines=[ty+', '+C.k+'K, '+NF1.format(C.wt)+' g',t('lGold')+': '+rs(b.gold),(b.wst?t('lWst')+': '+rs(b.wst)+'\n':'')+t('lMk')+': '+rs(b.mk)+(C.mode==='pct'?' ('+C.mk+'%)':' (₹'+C.mk+'/g)'),(b.st?t('lSt')+': '+rs(b.st)+'\n':'')+t('lHm')+': '+rs(b.hm),'GST: '+rs(b.g3+b.g5),t('lNew')+': '+rs(b.total)];
 if(C.tab==='ex'){const ev=exVal();lines.push(t('lEx')+': − '+rs(ev)+' ('+NF1.format(C.ewt)+' g, '+NF1.format(C.pur)+'%)');lines.push(t('net')+': '+rs(b.total-ev))}
 return lines.join('\n')}
function estCode(){let h=2166136261;const s=JSON.stringify([C.type,C.k,C.wt,C.mk,C.st,C.wst,C.tab,C.ewt,C.pur]);for(const ch of s){h^=ch.charCodeAt(0);h=Math.imul(h,16777619)}return code4(h)}
function code4(h){const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';let o='';h=h>>>0;for(let i=0;i<5;i++){o+=A[h%32];h=Math.floor(h/32)}return 'LRS-'+o.slice(0,2)+o.slice(2)}
let EST=store.json('lrs-est',[]);if(!Array.isArray(EST))EST=[];
function rSaved(){const w=$('#saved');w.hidden=!EST.length;$('#savedL').innerHTML=EST.map((e,i)=>'<li><span><b>'+esc(e.code)+'</b> · '+esc(e.label)+' · '+rs(e.total)+'</span><span class="x"><button type="button" class="btn ghost sm" data-ld="'+i+'">'+t('load')+'</button><button type="button" class="btn ghost sm" data-dl="'+i+'" aria-label="'+t('del')+' '+esc(e.code)+'">×</button></span></li>').join('')}
$('#saveEst').addEventListener('click',()=>{const code=estCode();const label=(C.piece?L(P.find(x=>x.id===C.piece).n):L(TYPES[C.type].n))+', '+C.k+'K, '+NF1.format(C.wt)+' g';
 EST=EST.filter(e=>e.code!==code);EST.unshift({code,label,total:Math.round(lastBill.total-(C.tab==='ex'?exVal():0)),c:Object.assign({},C),d:dmy(new Date())});EST=EST.slice(0,6);store.put('lrs-est',EST);rSaved();toast(t('saved')+' '+code);SFX.pick()});
$('#savedL').addEventListener('click',e=>{const l=e.target.closest('[data-ld]'),d=e.target.closest('[data-dl]');
 if(l){const s=EST[+l.dataset.ld];if(s){Object.assign(C,s.c);setTab(C.tab);syncInputs();if(C.piece)$('#cPiece').value=C.piece}}
 if(d){EST.splice(+d.dataset.dl,1);store.put('lrs-est',EST);rSaved()}});
$('#bringEst').addEventListener('click',()=>{const code=estCode();$('#brCode').textContent=code;qr($('#qr2'),code);$('#brL').innerHTML=$('#bl').innerHTML+'<li><span><b style="font-weight:600">'+esc($('#totL').textContent)+'</b></span><b style="font-weight:600">'+esc($('#tot').textContent)+'</b></li>';openD('dBring');SFX.pick()});
$('#brBook').addEventListener('click',()=>{closeD();prefillBook({type:C.tab==='ex'?'exchange':'visit',note:t('estWord')+' '+estCode()+': '+estSummary().split('\n')[0]+', '+$('#tot').textContent})});

/* ---------------- catalogue ---------------- */
const P=[
 {id:'kundan',img:'kundan',n:['Kundan-polki bridal set with matha patti','माथा पट्टी के साथ कुंदन-पोल्की ब्राइडल सेट'],f:'bridal',c:'bridal',k:'22',wt:86,st:165000,mk:20,wst:3,o:['shaadi']},
 {id:'haar',img:'haar',n:['Antique-finish long haar & choker','एंटीक फ़िनिश लंबा हार और चोकर'],f:'bridal',c:'necklace',k:'22',wt:92,st:6000,mk:14,o:['shaadi','festive']},
 {id:'tikka',img:'tikka',n:['Kundan maang tikka','कुंदन माँग टीका'],f:'tikka',c:'bridal',k:'22',wt:24,st:28000,mk:18,wst:2,o:['shaadi','sagan']},
 {id:'nath',img:'nath',n:['Rajasthani-style gold nath','राजस्थानी स्टाइल सोने की नथ'],f:'tikka',c:'earring',k:'22',wt:6.5,st:2500,mk:16,o:['shaadi']},
 {id:'jhumka',img:'jhumka',n:['Temple-dome gold jhumkas','मंदिर गुंबद वाले सोने के झुमके'],f:'ear',c:'earring',k:'22',wt:14.2,st:0,mk:14,o:['festive','sagan','gift']},
 {id:'kangan',img:'kangan',n:['Meenakari kangan for the chooda','चूड़े के लिए मीनाकारी कंगन'],f:'chooda',c:'bangle',k:'22',wt:38,st:4500,mk:12,o:['shaadi']},
 {id:'chooda',img:'chooda',n:['Gold kaleere, pair','सोने के कलीरे, जोड़ी'],f:'chooda',c:'bridal',k:'22',wt:26,st:0,mk:16,wst:0,o:['shaadi']},
 {id:'bangles',img:'bangles',n:['Daily-wear gold bangles, set of 4','रोज़ पहनने वाली सोने की चूड़ियाँ, 4 का सेट'],f:'bangle',c:'bangle',k:'22',wt:34,st:0,mk:9,o:['daily','gift']},
 {id:'dkada',img:'dkada',n:['Diamond-studded kada for her','डायमंड जड़ा कड़ा'],f:'diamond',c:'diamond',k:'18',wt:14.5,st:62000,mk:16,o:['gift','sagan']},
 {id:'dhoops',img:'dhoops',n:['Diamond huggie hoops','डायमंड हगी बालियाँ'],f:'diamond',c:'diamond',k:'18',wt:4.8,st:38000,mk:16,o:['daily','gift','sagan']},
 {id:'solitaire',img:'solitaire',n:['Oval solitaire ring, 0.70 ct','ओवल सॉलिटेयर अँगूठी, 0.70 कैरेट'],f:'diamond',c:'diamond',k:'18',wt:3.6,st:245000,mk:18,o:['sagan']},
 {id:'dset',img:'dset',n:['Diamond necklace & earring set','डायमंड हार और टॉप्स सेट'],f:'diamond',c:'diamond',k:'18',wt:28,st:385000,mk:16,o:['reception','shaadi']},
 {id:'chain',img:'chain',n:['Men’s 22K link chain','पुरुषों की 22K चेन'],f:'men',c:'chain',k:'22',wt:42,st:0,mk:8,o:['gift','daily','sagan']},
 {id:'drops',img:'drops',n:['Lightweight gold drops','हल्के सोने के ड्रॉप'],f:'daily',c:'earring',k:'18',wt:5.6,st:1800,mk:14,o:['daily','gift']},
 {id:'gift',img:'gift',n:['Baby’s first pendant & ring','बच्चे का पहला पेंडेंट और अँगूठी'],f:'daily',c:'ring',k:'18',wt:4.2,st:0,mk:14,o:['gift']},
 {id:'dailychain',img:'dailychain',n:['Delicate everyday bead chain','रोज़ की बारीक मोती चेन'],f:'daily',c:'chain',k:'18',wt:3.8,st:0,mk:10,o:['daily','gift']},
 {id:'sjhumka',img:'silver-jhumka',n:['Oxidised silver meena jhumkas','ऑक्सीडाइज़्ड चाँदी के मीना झुमके'],f:'silver',c:'earring',k:'ag',wt:32,st:0,mkg:90,o:['daily','gift','festive']},
 {id:'payal',img:'payal',n:['Silver payal, pair','चाँदी की पायल, जोड़ी'],f:'silver',c:'ring',k:'ag',wt:48,st:0,mkg:70,o:['shaadi','daily','gift']},
 {id:'bichiya',img:'bichiya',n:['Silver bichiya with chain payal','चेन पायल के साथ चाँदी के बिछिया'],f:'silver',c:'ring',k:'ag',wt:22,st:0,mkg:110,o:['shaadi']},
 {id:'katori',img:'katori',n:['Engraved silver pooja katori','नक्काशीदार चाँदी की पूजा कटोरी'],f:'silver',c:'ring',k:'ag',wt:120,st:0,mkg:55,o:['festive','gift']}
];
const FC=[['all',['All','सभी']],['bridal',['Bridal sets','ब्राइडल सेट']],['tikka',['Tikka & nath','टीका और नथ']],['ear',['Jhumkas & earrings','झुमके और बालियाँ']],['bangle',['Bangles & kada','चूड़ियाँ और कड़ा']],['chooda',['Chooda & kaleere','चूड़ा और कलीरे']],['diamond',['Diamond','डायमंड']],['men',['Men','पुरुष']],['silver',['Silver','चाँदी']],['daily',['Daily wear & kids','रोज़ाना और बच्चे']]];
const FB=[['any',['Any budget','कोई भी बजट'],0,1e12],['u50',['Under ₹50,000','₹50,000 से कम'],0,50000],['u150',['₹50,000 – 1.5 lakh','₹50,000 – 1.5 लाख'],50000,150000],['u400',['₹1.5 – 4 lakh','₹1.5 – 4 लाख'],150000,400000],['o400',['Above ₹4 lakh','₹4 लाख से ऊपर'],400000,1e12]];
const FO=[['any',['Any occasion','कोई भी मौक़ा']],['shaadi',['Shaadi','शादी']],['sagan',['Roka & sagan','रोका और शगुन']],['reception',['Reception','रिसेप्शन']],['daily',['Daily wear','रोज़ाना']],['gift',['Gifting','तोहफ़ा']],['festive',['Festive & pooja','त्योहार और पूजा']]];
const F={c:'all',b:'any',o:'any'};
function priceOf(p){if(p.k==='ag'){const metal=p.wt*perG('ag');const mk=p.wt*p.mkg;return metal+mk+.03*metal+.05*mk}return calcBill({k:p.k,wt:p.wt,mode:'pct',mk:p.mk,wst:p.wst||0,st:p.st}).total}
let VL=store.json('lrs-visit',[]);if(!Array.isArray(VL))VL=[];VL=VL.filter(id=>P.some(p=>p.id===id));
const heart='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-9.3-9.1C1.4 8 3.6 4.5 7.1 4.5c2 0 3.5 1.1 4.9 2.8 1.4-1.7 2.9-2.8 4.9-2.8 3.5 0 5.7 3.5 4.4 6.9-1.8 4.5-9.3 9.1-9.3 9.1z" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>';
function ktLabel(p){return p.k==='ag'?(lang==='hi'?'चाँदी 925':'Silver 925'):p.k+'K'}
function rFilters(){$('#fCat').innerHTML=FC.map(([k,n])=>'<button type="button" class="chip" data-fc="'+k+'" aria-pressed="'+(F.c===k)+'">'+esc(L(n))+'</button>').join('');
 $('#fBud').innerHTML=FB.map(([k,n])=>'<option value="'+k+'"'+(F.b===k?' selected':'')+'>'+esc(L(n))+'</option>').join('');
 $('#fOcc').innerHTML=FO.map(([k,n])=>'<option value="'+k+'"'+(F.o===k?' selected':'')+'>'+esc(L(n))+'</option>').join('')}
function rGrid(){const bud=FB.find(x=>x[0]===F.b);const list=P.filter(p=>{if(F.c!=='all'&&p.f!==F.c)return false;const pr=priceOf(p);if(pr<bud[2]||pr>=bud[3])return false;if(F.o!=='any'&&!p.o.includes(F.o))return false;return true});
 $('#grid').innerHTML=list.length?list.map(p=>{const on=VL.includes(p.id);return '<article class="card"><div class="ph"><img src="assets/p/'+p.img+'.webp" width="640" height="800" alt="'+esc(L(p.n))+' (stock photo)" loading="lazy" decoding="async"><span class="kt">'+ktLabel(p)+'</span></div>'+
  '<button type="button" class="heart" data-heart="'+p.id+'" aria-pressed="'+on+'" aria-label="'+esc((on?t('inVl'):t('addVl'))+': '+L(p.n))+'">'+heart+'</button>'+
  '<div class="bd"><h3><button type="button" class="open" data-open="'+p.id+'" aria-label="'+esc(L(p.n))+'"></button>'+esc(L(p.n))+'</h3><p class="meta num">'+ktLabel(p)+' · '+NF1.format(p.wt)+' g'+(p.st>10000?' · '+t('stones'):'')+'</p><p class="pr"><b class="num">'+r100(priceOf(p))+'</b><small>'+t('approx')+'</small></p></div></article>'}).join(''):'<p class="empty">'+t('none')+'</p>';
 $('#fCount').textContent=list.length===1?t('shown1'):fill(t('shown'),{n:list.length})}
$('#fCat').addEventListener('click',e=>{const b=e.target.closest('[data-fc]');if(!b)return;F.c=b.dataset.fc;$$('#fCat .chip').forEach(x=>x.setAttribute('aria-pressed',x===b));rGrid();SFX.tick()});
$('#fBud').addEventListener('change',e=>{F.b=e.target.value;rGrid()});$('#fOcc').addEventListener('change',e=>{F.o=e.target.value;rGrid()});
function toggleVL(id){const i=VL.indexOf(id);if(i>=0)VL.splice(i,1);else VL.push(id);store.put('lrs-visit',VL);rVLBadge();
 $$('[data-heart="'+id+'"]').forEach(b=>{const on=VL.includes(id);b.setAttribute('aria-pressed',on);const p=P.find(x=>x.id===id);b.setAttribute('aria-label',(on?t('inVl'):t('addVl'))+': '+L(p.n))});
 toast(VL.includes(id)?t('added'):t('removed'));SFX.pick();if($('#dVl').open)rVL();if($('#dPiece').open)rPiece(id)}
document.addEventListener('click',e=>{const h=e.target.closest('[data-heart]');if(h){toggleVL(h.dataset.heart);return}const o=e.target.closest('[data-open]');if(o){rPiece(o.dataset.open);openD('dPiece');SFX.tick()}});
function rVLBadge(){const n=$('#vlN');n.textContent=VL.length;n.dataset.n=VL.length;$('#vlBtn').setAttribute('aria-label',(lang==='hi'?'मेरी विज़िट लिस्ट, ':'My visit list, ')+VL.length)}
let curPiece=null;
function rPiece(id){const p=P.find(x=>x.id===id);if(!p)return;curPiece=id;const on=VL.includes(id);const pr=priceOf(p);const fl=FC.find(x=>x[0]===p.f);$('#pdCat').textContent=L(fl[1]);
 let rows='<li><span>'+t('kt')+'</span><b>'+ktLabel(p)+'</b></li><li><span>'+t('weight')+'</span><b class="num">'+NF1.format(p.wt)+' g ('+NF2.format(p.wt/TOLA)+' '+t('tola')+')</b></li>'+(p.k==='ag'?'<li><span>'+t('making')+'</span><b class="num">₹'+p.mkg+'/g</b></li>':'<li><span>'+t('making')+'</span><b class="num">'+p.mk+'%</b></li>')+(p.st?'<li><span>'+t('stones')+'</span><b class="num">'+rs(p.st)+'</b></li>':'');
 $('#pdBody').innerHTML='<img src="assets/p/'+p.img+'.webp" width="640" height="800" alt="'+esc(L(p.n))+' (stock photo)"><h3 id="pdH">'+esc(L(p.n))+'</h3><p class="ptot" style="margin:6px 0 4px"><span class="sub" style="margin:0">'+t('approx')+' '+t('todayRate')+'</span><b class="num" style="color:var(--mar)">'+r100(pr)+'</b></p><ul class="bl">'+rows+'</ul><p class="bnote">'+t('pdNote')+'</p><p class="cap" style="margin-top:6px">'+(lang==='hi'?'स्टॉक फ़ोटो (Pexels), हमारा गहना नहीं।':'Stock photo (Pexels), not our piece.')+'</p>'+
  '<div class="cta"><button type="button" class="btn" data-heart="'+p.id+'" aria-pressed="'+on+'">'+heart.replace('<svg','<svg style="width:20px;height:20px"')+(on?t('inVl'):t('reserve'))+'</button>'+(p.k!=='ag'?'<button type="button" class="btn ghost sm" id="pdCalc">'+t('calcThis')+'</button>':'')+'</div>';
 const pc=$('#pdCalc');if(pc)pc.addEventListener('click',()=>{closeD();setTab('new');loadPiece(p,true)});}
function vlCode(){let h=2166136261;for(const ch of VL.slice().sort().join('|')){h^=ch.charCodeAt(0);h=Math.imul(h,16777619)}return code4(h)}
function rVL(){const items=VL.map(id=>P.find(p=>p.id===id)).filter(Boolean);$('#vlEmpty').hidden=!!items.length;$('#vlMore').hidden=!items.length;
 $('#vlL').innerHTML=items.map(p=>'<li><img src="assets/p/'+p.img+'.webp" alt="" width="64" height="80" loading="lazy"><div><b>'+esc(L(p.n))+'</b><small class="num">'+ktLabel(p)+' · '+NF1.format(p.wt)+' g · '+r100(priceOf(p))+'</small></div><button type="button" class="ib" data-heart="'+p.id+'" aria-pressed="true" aria-label="'+t('del')+': '+esc(L(p.n))+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button></li>').join('');
 const tot=items.reduce((a,p)=>a+priceOf(p),0);$('#vlTot').textContent=r100(tot);const c=vlCode();$('#vlCode').textContent=c;qr($('#qr'),c)}
$('#vlBtn').addEventListener('click',()=>{rVL();openD('dVl');SFX.tick()});
$('#vlCounter').addEventListener('click',()=>{$('#vlBody').classList.toggle('counter-mode');SFX.tick()});
$('#vlBook').addEventListener('click',()=>{closeD();prefillBook({type:'visit',list:true})});
/* QR-like pattern (decorative, deterministic) */
function qr(cv,code){const n=29,x=cv.getContext('2d');if(!x)return;let h=0;for(const ch of code){h=Math.imul(h^ch.charCodeAt(0),2654435761)>>>0}
 const rnd=()=>{h^=h<<13;h>>>=0;h^=h>>17;h^=h<<5;h>>>=0;return h/4294967296};x.fillStyle='#fff';x.fillRect(0,0,n,n);x.fillStyle='#2a160f';
 for(let i=0;i<n;i++)for(let j=0;j<n;j++){const inF=(a,b)=>i>=a&&i<a+8&&j>=b&&j<b+8;if(inF(0,0)||inF(0,n-8)||inF(n-8,0))continue;if(rnd()<.47)x.fillRect(i,j,1,1)}
 const fd=(a,b)=>{x.fillStyle='#2a160f';x.fillRect(a,b,7,7);x.fillStyle='#fff';x.fillRect(a+1,b+1,5,5);x.fillStyle='#6e1222';x.fillRect(a+2,b+2,3,3)};fd(0,0);fd(n-7,0);fd(0,n-7)}

/* ---------------- bridal planner ---------------- */
const FNS=['roka','sagan','mehndi','shaadi','reception'];
const PL={fns:new Set(['roka','shaadi','reception']),style:'kundan',bud:4500000,fam:5};
function planLines(fn,s){const k22='22',dia=s==='diamond';
 const set={kundan:[['Kundan-polki bridal set: necklace, rani haar, tikka, nath, jhumkas','कुंदन-पोल्की ब्राइडल सेट: हार, रानी हार, टीका, नथ, झुमके'],110,160,k22,20,250000,500000],
  jadau:[['Jadau bridal set: necklace, rani haar, tikka, nath, jhumkas','जड़ाऊ ब्राइडल सेट: हार, रानी हार, टीका, नथ, झुमके'],120,170,k22,22,350000,700000],
  gold:[['Classic 22K bridal set: rani haar, choker, tikka, nath, jhumkas','क्लासिक 22K ब्राइडल सेट: रानी हार, चोकर, टीका, नथ, झुमके'],140,200,k22,14,10000,40000],
  diamond:[['Diamond & polki bridal set: necklace, tikka, earrings','डायमंड और पोल्की ब्राइडल सेट: हार, टीका, ईयररिंग'],70,110,'18',16,600000,1200000],
  punjabi:[['Kundan bridal set: necklace, tikka, nath, jhumkas','कुंदन ब्राइडल सेट: हार, टीका, नथ, झुमके'],100,140,k22,18,200000,400000]}[s];
 const M={
  roka:dia?[[['Solitaire ring, 0.5–0.7 ct, certified','सॉलिटेयर अँगूठी, 0.5–0.7 कैरेट, सर्टिफ़ाइड'],3,4,'18',18,160000,260000]]:[[['Gold ring for the roka','रोके की सोने की अँगूठी'],5,8,k22,12,0,0],[['Light chain with pendant','हल्की चेन और पेंडेंट'],10,15,k22,10,0,0]],
  sagan:[[['Light necklace set with jhumkas','झुमकों के साथ हल्का हार सेट'],35,55,dia?'18':k22,14,dia?150000:s==='gold'?0:40000,dia?300000:s==='gold'?10000:80000]],
  mehndi:[[['Floral gold jhumkas','फूलों वाले सोने के झुमके'],10,16,k22,14,0,5000],[['Haath-phool or kangan pair','हाथफूल या कंगन की जोड़ी'],18,28,k22,12,0,8000]],
  shaadi:[set].concat(s==='punjabi'?[[['Gold kaleere, pair','सोने के कलीरे, जोड़ी'],20,30,k22,16,0,0],[['Meenakari kangan for the chooda','चूड़े के लिए मीनाकारी कंगन'],30,45,k22,12,3000,8000]]:dia?[[['Diamond bangles, pair','डायमंड चूड़ियाँ, जोड़ी'],22,30,'18',16,180000,320000]]:[[['Kada pair','कड़े की जोड़ी'],40,60,k22,10,0,0]]),
  reception:dia?[[['Diamond necklace set','डायमंड हार सेट'],25,35,'18',16,300000,500000]]:s==='gold'?[[['Antique gold choker set','एंटीक सोने का चोकर सेट'],50,75,k22,15,0,15000]]:[[['Polki choker with drops','ड्रॉप्स के साथ पोल्की चोकर'],45,70,k22,18,150000,300000]]};
 return M[fn]}
function lineCost(l,hi){const wt=hi?l[2]:l[1],st=hi?l[6]:l[5];return calcBill({k:l[3],wt,mode:'pct',mk:l[4],wst:0,st}).total}
function rPlanIn(){$('#pFns').innerHTML=FNS.map(f=>'<button type="button" class="chip" data-fn="'+f+'" aria-pressed="'+PL.fns.has(f)+'">'+esc(L(T.fnN[f]))+'<small>'+esc(L(T.fnS[f]))+'</small></button>').join('');
 $('#pSts').innerHTML=Object.keys(T.stN).map(s=>'<button type="button" class="chip" role="radio" data-st="'+s+'" aria-checked="'+(PL.style===s)+'" tabindex="'+(PL.style===s?0:-1)+'">'+esc(L(T.stN[s]))+'</button>').join('')}
let planTxt='';
function rPlan(){const b=$('#pBud'),f=$('#pFam');PL.bud=+b.value;PL.fam=+f.value;setRange(b);setRange(f);$('#pBudV').textContent=lakh(PL.bud);$('#pFamV').textContent=PL.fam===1?t('person1'):fill(t('people'),{n:PL.fam});
 const fns=FNS.filter(x=>PL.fns.has(x));let lo=0,hi=0,glo=0,ghi=0;const out=[];const txt=[];
 fns.forEach(fn=>{const ls=planLines(fn,PL.style);let a=0,z=0,g1=0,g2=0;ls.forEach(l=>{a+=lineCost(l,0);z+=lineCost(l,1);g1+=l[1];g2+=l[2]});lo+=a;hi+=z;glo+=g1;ghi+=g2;
  out.push('<li><div class="fh"><b>'+esc(L(T.fnN[fn]))+'</b><span>'+g1+'–'+g2+' g · '+lakh(a)+' – '+lakh(z)+'</span></div><ul>'+ls.map(l=>'<li>'+esc(L(l[0]))+' <span class="num" style="color:var(--mut)">('+l[3]+'K, '+l[1]+'–'+l[2]+' g)</span></li>').join('')+'</ul></li>');
  txt.push(L(T.fnN[fn])+': '+ls.map(l=>L(l[0])).join('; ')+' ('+g1+'–'+g2+' g, '+lakh(a)+'–'+lakh(z)+')')});
 $('#plH').textContent=L(T.stN[PL.style])+' · '+(fns.length===1?t('fns1'):fill(t('fnsCount'),{n:fns.length}));
 $('#plist').innerHTML=fns.length?out.join(''):'<li><p class="sub">'+t('pickFn')+'</p></li>';
 $('#plTot').textContent=fns.length?lakh(lo)+' – '+lakh(hi):'–';
 const pill=$('#plPill');if(!fns.length){pill.textContent='';pill.className='pill'}else if(hi<=PL.bud){pill.textContent=t('within');pill.className='pill ok'}else if(lo<=PL.bud){pill.textContent=t('close');pill.className='pill mid'}else{pill.textContent=t('over');pill.className='pill over'}
 const mx=Math.max(PL.bud*1.35,hi*1.08,1);$('#gBand').style.left=(lo/mx*100)+'%';$('#gBand').style.width=Math.max(1,(hi-lo)/mx*100)+'%';$('#gBud').style.left=(PL.bud/mx*100)+'%';
 planTxt=(lang==='hi'?'बजट: ':'Budget: ')+lakh(PL.bud)+' · '+L(T.stN[PL.style])+'\n'+txt.join('\n')+'\n'+t('plTotW')+': '+(fns.length?lakh(lo)+' – '+lakh(hi):'–')+' ('+glo+'–'+ghi+' g)'}
T.plTotW=['Estimated total','अनुमानित कुल'];
$('#pFns').addEventListener('click',e=>{const b=e.target.closest('[data-fn]');if(!b)return;const f=b.dataset.fn;if(PL.fns.has(f))PL.fns.delete(f);else PL.fns.add(f);b.setAttribute('aria-pressed',PL.fns.has(f));rPlan();SFX.tick()});
$('#pSts').addEventListener('click',e=>{const b=e.target.closest('[data-st]');if(!b)return;PL.style=b.dataset.st;rPlanIn();rPlan();$('[data-st="'+PL.style+'"]').focus();SFX.tick()});
$('#pSts').addEventListener('keydown',e=>{const ks=Object.keys(T.stN);let i=ks.indexOf(PL.style);if(e.key==='ArrowRight'||e.key==='ArrowDown')i=(i+1)%ks.length;else if(e.key==='ArrowLeft'||e.key==='ArrowUp')i=(i+ks.length-1)%ks.length;else return;e.preventDefault();PL.style=ks[i];rPlanIn();rPlan();$('[data-st="'+PL.style+'"]').focus()});
$('#pBud').addEventListener('input',rPlan);$('#pFam').addEventListener('input',rPlan);
$('#plBook').addEventListener('click',()=>{const fns=FNS.filter(x=>PL.fns.has(x)).map(f=>L(T.fnN[f])).join(', ');prefillBook({type:'bridal',ppl:Math.min(12,PL.fam),note:(lang==='hi'?'ब्राइडल प्लान: ':'Bridal plan: ')+L(T.stN[PL.style])+'; '+fns+'; '+(lang==='hi'?'बजट ':'budget ')+lakh(PL.bud)+'; '+$('#plTot').textContent})});

/* ---------------- HUID demo ---------------- */
function huid(){const v=$('#huidIn').value.trim().toUpperCase();$('#huidIn').value=v;const r=$('#huidRes');
 if(!/^[A-Z0-9]{6}$/.test(v)){r.innerHTML=esc(t('huidBad'));SFX.warn();return}
 r.innerHTML=esc(t('huidOk'))+'<dl><dt>HUID</dt><dd class="num">'+esc(v)+'</dd><dt>'+t('hP')+'</dt><dd>22K916</dd><dt>'+t('hJ')+'</dt><dd class="num">HIN/0000/0000 (sample)</dd><dt>'+t('hC')+'</dt><dd>'+(lang==='hi'?'सैंपल हॉलमार्किंग सेंटर, नई दिल्ली':'Sample hallmarking centre, New Delhi')+'</dd><dt>'+t('hD')+'</dt><dd class="num">'+dmy(new Date(Date.now()-86400000*41))+'</dd><dt>'+t('hA')+'</dt><dd>'+(lang==='hi'?'हार':'Necklace')+'</dd></dl><p class="cap" style="margin-top:8px">'+t('hDemoV')+'</p>';SFX.pick()}
$('#huidGo').addEventListener('click',huid);$('#huidIn').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();huid()}});

/* ---------------- scheme ---------------- */
function rScheme(){const r=$('#sAmt'),m=+r.value;setRange(r);$('#sAmtV').textContent=rs(m);$('#sYou').textContent=rs(m*11);$('#sUs').textContent=rs(m);$('#sTot').textContent=rs(m*12);
 $('#sEq').textContent=fill(t('sEq'),{r:rs(m*12),g:NF1.format(m*12/perG('22'))});
 const hh=40+m/50000*60;$('#bars').innerHTML=Array.from({length:12},(_,i)=>'<i style="height:'+hh+'%"></i>').join('')}
$('#sAmt').addEventListener('input',rScheme);$('#sJoin').addEventListener('click',()=>{prefillBook({type:'visit',note:lang==='hi'?'सोना संचय योजना, '+rs(+$('#sAmt').value)+' प्रति माह':'Sona Sanchay scheme, '+rs(+$('#sAmt').value)+' per month'})});

/* ---------------- booking ---------------- */
const BT=['visit','bridal','video','exchange','repair'];
const BI={visit:'<path d="M4 11l8-6 8 6v9H4z" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M10 20v-5h4v5" fill="none" stroke="currentColor" stroke-width="1.6"/>',bridal:'<circle cx="12" cy="9" r="4" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M4 21c1-5 4-7 8-7s7 2 8 7" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M8 6l4-3 4 3" fill="none" stroke="currentColor" stroke-width="1.6"/>',video:'<rect x="3" y="6" width="13" height="12" rx="2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M16 10l5-3v10l-5-3" fill="none" stroke="currentColor" stroke-width="1.6"/>',exchange:'<path d="M5 9h13l-3-3M19 15H6l3 3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>',repair:'<path d="M14 4a5 5 0 0 0-4.5 7L4 16.5 7.5 20l5.5-5.5A5 5 0 0 0 20 10l-3 1-2-2 1-3z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>'};
const B={step:1,type:'visit',date:null,time:null,list:false,ref:''};
function slotsFor(type){const base=[[11,0],[12,30],[14,0],[15,30],[17,0],[18,30]];if(type==='bridal')return [[11,0],[14,0],[17,0]];if(type==='video')return base.concat([[20,0],[21,0]]);return base}
function hash(s){let h=2166136261;for(const ch of s){h^=ch.charCodeAt(0);h=Math.imul(h,16777619)}return (h>>>0)/4294967296}
const iso=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
function dayOpen(d,type){return type==='video'||d.getDay()!==1}
function slotTaken(d,s){return hash(iso(d)+s[0]+':'+s[1]+B.type)<.28}
function rTypesB(){$('#bkTypes').innerHTML=BT.map(k=>'<button type="button" class="opt" role="radio" data-bt="'+k+'" aria-checked="'+(B.type===k)+'" tabindex="'+(B.type===k?0:-1)+'"><svg viewBox="0 0 24 24" aria-hidden="true">'+BI[k]+'</svg><span><b>'+esc(L(T.bt[k]))+'</b><small>'+esc(L(T.bs[k]))+'</small></span></button>').join('')}
$('#bkTypes').addEventListener('click',e=>{const b=e.target.closest('[data-bt]');if(!b)return;B.type=b.dataset.bt;B.time=null;rTypesB();$('[data-bt="'+B.type+'"]').focus();SFX.tick()});
$('#bkTypes').addEventListener('keydown',e=>{let i=BT.indexOf(B.type);if(e.key==='ArrowDown'||e.key==='ArrowRight')i=(i+1)%BT.length;else if(e.key==='ArrowUp'||e.key==='ArrowLeft')i=(i+BT.length-1)%BT.length;else return;e.preventDefault();B.type=BT[i];B.time=null;rTypesB();$('[data-bt="'+B.type+'"]').focus()});
function rCal(){const d0=today();const dows=T.days[lang==='hi'?1:0];let h=dows.map(x=>'<span class="dh">'+x+'</span>').join('');const off=(d0.getDay()+6)%7;for(let i=0;i<off;i++)h+='<span></span>';
 for(let i=0;i<21;i++){const d=new Date(d0);d.setDate(d0.getDate()+i);const open=dayOpen(d,B.type);const all=slotsFor(B.type).every(s=>slotTaken(d,s));const dis=!open||all;const sel=B.date&&iso(B.date)===iso(d);
  h+='<button type="button" data-d="'+iso(d)+'" aria-pressed="'+!!sel+'"'+(dis?' disabled':'')+' aria-label="'+dmy(d)+(dis?' '+(open?t('full'):t('closed')):'')+'">'+d.getDate()+'<small>'+(i===0?t('todayL'):!open?t('closed'):all?t('full'):(d.getDate()===1||i===0?d.toLocaleDateString(lang==='hi'?'hi-IN':'en-IN',{month:'short'}):''))+'</small></button>'}
 $('#cal').innerHTML=h;$('#calNote').textContent=t('calN');rSlots()}
function rSlots(){const el=$('#slots');if(!B.date){el.innerHTML='';return}const now=new Date();
 el.innerHTML=slotsFor(B.type).map(s=>{const k=s[0]+':'+s[1];let dis=slotTaken(B.date,s);if(iso(B.date)===iso(today())&&(s[0]*60+s[1])<now.getHours()*60+now.getMinutes()+60)dis=true;return '<button type="button" class="chip num'+(dis?' taken':'')+'" data-tm="'+k+'" aria-pressed="'+(B.time===k)+'"'+(dis?' disabled':'')+'>'+tm(s[0],s[1])+'</button>'}).join('')}
$('#cal').addEventListener('click',e=>{const b=e.target.closest('[data-d]');if(!b||b.disabled)return;const [y,m,d]=b.dataset.d.split('-').map(Number);B.date=new Date(y,m-1,d);B.time=null;rCal();$('[data-d="'+b.dataset.d+'"]').focus();$('#e2').textContent='';SFX.tick()});
$('#slots').addEventListener('click',e=>{const b=e.target.closest('[data-tm]');if(!b||b.disabled)return;B.time=b.dataset.tm;rSlots();$('#e2').textContent='';SFX.tick()});
function rPpl(){const v=$('#bPpl').value||'2';$('#bPpl').innerHTML=Array.from({length:12},(_,i)=>'<option value="'+(i+1)+'"'+(String(i+1)===v?' selected':'')+'>'+(i===0?t('person1'):fill(t('people'),{n:i+1}))+'</option>').join('')}
function rListL(){$('#bListL').textContent=VL.length?fill(t('listOn'),{n:VL.length}):t('listNone');$('#bList').disabled=!VL.length;if(!VL.length)$('#bList').checked=false}
function timeLabel(){if(!B.time)return '';const [h,m]=B.time.split(':').map(Number);return tm(h,m)}
function rReview(){const ph=$('#bPhone').value.replace(/\D/g,'');const rows=[[t('rType'),L(T.bt[B.type])],[t('rWhen'),B.date?dmy(B.date)+', '+B.date.toLocaleDateString(lang==='hi'?'hi-IN':'en-IN',{weekday:'long'})+', '+timeLabel():''],[t('rWho'),$('#bName').value.trim()],[t('rPhone'),'+91 '+ph.slice(0,5)+' '+ph.slice(5)],[t('rPpl'),$('#bPpl').selectedOptions[0].textContent],[t('rLang'),$('#bLang').selectedOptions[0].textContent]];
 if($('#bList').checked)rows.push([t('rList'),VL.length+' · '+vlCode()]);const n=$('#bNote').value.trim();if(n)rows.push([t('rNote'),n]);
 $('#revL').innerHTML=rows.map(r=>'<dt>'+esc(r[0])+'</dt><dd>'+esc(r[1])+'</dd>').join('')}
function showStep(n,focus){B.step=n;$$('.bstep').forEach(s=>s.hidden=+s.dataset.s!==n);$$('#steps li').forEach((li,i)=>{li.className=i+1<n?'done':i+1===n?'on':''});
 $('#bnav').hidden=n===5;$('#bkBack').style.visibility=n===1?'hidden':'visible';$('#bkNextL').textContent=n===4?t('confirm'):t('next');
 if(n===2)rCal();if(n===3){rListL()}if(n===4)rReview();
 $('#bkLive').textContent=n<5?fill(t('stepOf'),{n}):'';
 if(focus){const s=$('.bstep[data-s="'+n+'"]');const f=s.querySelector('[aria-checked=true],[aria-pressed=true]:not([disabled]),input,button:not([disabled]),h3');if(f)f.focus({preventScroll:true});const top=$('#book').getBoundingClientRect().top;if(top<0||top>innerHeight*.5)$('#book').scrollIntoView({behavior:reduce?'auto':'smooth',block:'start'})}}
function valid(n){if(n===2){if(!B.date){$('#e2').textContent=t('eDate');return false}if(!B.time){$('#e2').textContent=t('eTime');return false}}
 if(n===3){let ok=true;const nm=$('#bName').value.trim();$('#eName').textContent=nm.length<2?t('eName'):'';if(nm.length<2){ok=false;$('#bName').setAttribute('aria-invalid','true')}else $('#bName').removeAttribute('aria-invalid');
  const ph=$('#bPhone').value.replace(/\D/g,'');const pok=/^[6-9]\d{9}$/.test(ph);$('#ePhone').textContent=pok?'':t('ePhone');if(!pok){$('#bPhone').setAttribute('aria-invalid','true');if(ok)$('#bPhone').focus();ok=false}else $('#bPhone').removeAttribute('aria-invalid');if(nm.length<2)$('#bName').focus();return ok}
 return true}
$('#bName').setAttribute('aria-describedby','eName');$('#bPhone').setAttribute('aria-describedby','ePhone');
$('#bPhone').addEventListener('input',e=>{const v=e.target.value.replace(/\D/g,'').slice(0,10);e.target.value=v.length>5?v.slice(0,5)+' '+v.slice(5):v;if($('#ePhone').textContent&&/^[6-9]\d{9}$/.test(v)){$('#ePhone').textContent='';e.target.removeAttribute('aria-invalid')}});
$('#bkForm').addEventListener('submit',e=>{e.preventDefault();if(!valid(B.step)){SFX.warn();return}
 if(B.step<4){showStep(B.step+1,true);SFX.tick();return}
 B.ref='LRS-'+(B.date.getDate()+'').padStart(2,'0')+code4(Math.floor(hash(Date.now()+'')*4294967296)).slice(4,8);
 $('#okP').textContent=fill(t('okP'),{t:L(T.bt[B.type]),d:dmy(B.date),h:timeLabel(),r:B.ref});showStep(5,false);$('#okP').closest('.okbox').querySelector('h3').setAttribute('tabindex','-1');$('#okP').closest('.okbox').querySelector('h3').focus();SFX.done()});
$('#bkBack').addEventListener('click',()=>{if(B.step>1){showStep(B.step-1,true);SFX.tick()}});
$('#bkAgain').addEventListener('click',()=>{B.date=null;B.time=null;$('#bkForm').reset();showStep(1,true)});
function prefillBook(o){if(o.type){B.type=o.type;rTypesB()}if(o.ppl){rPpl();$('#bPpl').value=String(o.ppl)}if(o.note){$('#bNote').value=o.note}if(o.list&&VL.length){$('#bList').checked=true}
 B.date=null;B.time=null;showStep(2,false);setTimeout(()=>{$('#book').scrollIntoView({behavior:reduce?'auto':'smooth',block:'start'});setTimeout(()=>{const f=$('#cal button:not([disabled])');if(f)f.focus({preventScroll:true})},reduce?0:700)},60);if(o.list&&VL.length)setTimeout(()=>{$('#bList').checked=true},0);SFX.pick()}
$$('[data-cta="book"],#navBook').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();showStep(1,false);$('#book').scrollIntoView({behavior:reduce?'auto':'smooth',block:'start'});setTimeout(()=>{const f=$('[data-bt][aria-checked=true]');if(f)f.focus({preventScroll:true})},reduce?0:700)}));

/* ---------------- hours + FAQ ---------------- */
function rHours(){const names=lang==='hi'?['रविवार','सोमवार','मंगलवार','बुधवार','गुरुवार','शुक्रवार','शनिवार']:['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];const td=new Date().getDay();
 $('#hours').innerHTML=[2,3,4,5,6,0,1].map(d=>'<li class="'+(d===1?'closed ':'')+(d===td?'today':'')+'"><span>'+names[d]+(d===td?' · '+t('todayL'):'')+'</span><span class="num">'+(d===1?t('hrs'):(lang==='hi'?'11:00 – 8:30':'11:00 am – 8:30 pm'))+'</span></li>').join('')}
const FAQ=[
 [['How are making charges worked out?','मेकिंग चार्ज कैसे लगता है?'],['Either as a percentage of the gold value or as a fixed amount per gram, and we write which one on the bill. Machine-made chains sit around 6–10%, bangles 8–12%, handmade kundan and jadau 16–25% (sample ranges). The calculator above shows both methods so you can compare with any other shop.','या तो सोने की कीमत के प्रतिशत में या प्रति ग्राम तय रकम में, और बिल पर लिखा होता है कि कौन-सा। मशीन की चेन लगभग 6–10%, चूड़ियाँ 8–12%, हाथ का कुंदन और जड़ाऊ 16–25% (सैंपल रेंज)। ऊपर का कैलकुलेटर दोनों तरीके दिखाता है ताकि आप किसी भी दुकान से तुलना कर सकें।']],
 [['What is HUID, and how do I check it?','HUID क्या है, और इसे कैसे जाँचें?'],['HUID is a 6-character code the BIS hallmarking centre engraves on each gold piece, next to the BIS mark and the purity (for example 22K916). Type it into the free BIS Care app under “Verify HUID” and you see the purity, the jeweller and the hallmarking centre. Every gold piece we sell carries one.','HUID 6 अक्षरों का कोड है जो BIS हॉलमार्किंग सेंटर हर सोने के गहने पर BIS निशान और शुद्धता (जैसे 22K916) के पास खोदता है। मुफ़्त BIS Care ऐप में “Verify HUID” में डालिए, शुद्धता, ज्वेलर और हॉलमार्किंग सेंटर दिख जाएँगे। हमारा हर सोने का गहना HUID के साथ आता है।']],
 [['How does old gold exchange work here?','यहाँ पुराने सोने का एक्सचेंज कैसे होता है?'],['We test your gold with the karatometer in front of you, weigh it after removing stones, and value it at the day’s 24K rate times the tested purity. Deduction is 0% on our own HUID pieces, 2% on other hallmarked gold and 4% on unhallmarked gold (sample terms). You see the number before you decide.','हम आपके सामने कैरेटोमीटर से सोना जाँचते हैं, नग निकालकर तौलते हैं, और उस दिन के 24K रेट × जाँची गई शुद्धता पर कीमत लगाते हैं। कटौती: हमारे HUID गहनों पर 0%, दूसरे हॉलमार्क वाले सोने पर 2% और बिना हॉलमार्क पर 4% (सैंपल शर्तें)। फ़ैसला करने से पहले आप रकम देख लेते हैं।']],
 [['Why don’t you ship or sell online?','आप ऑनलाइन क्यों नहीं बेचते या शिप करते?'],['Because jewellery this personal should be seen, tried on and weighed in front of you. A kada has to sit right on the wrist, and a bridal set has to be seen against the lehenga in daylight. So the website does the planning, and the buying happens at the counter or on a video call followed by a visit.','क्योंकि इतने निजी गहने देखकर, पहनकर और सामने तौलकर ही लेने चाहिए। कड़ा कलाई पर ठीक बैठना चाहिए, और ब्राइडल सेट लहंगे के साथ दिन की रोशनी में देखना चाहिए। इसलिए वेबसाइट पर प्लानिंग, और ख़रीद काउंटर पर या वीडियो कॉल के बाद विज़िट में।']],
 [['Can you make a custom piece?','क्या आप अपनी पसंद का गहना बनाते हैं?'],['Yes. Our karigars work upstairs. Bring a photo or an old family piece to redesign; we sketch it, quote the weight band and making charge in writing, and most custom work takes 3 to 6 weeks (bridal sets longer in wedding season).','हाँ। हमारे कारीगर ऊपर ही काम करते हैं। फ़ोटो या परिवार का पुराना गहना लाइए; हम स्केच बनाते हैं, वज़न की रेंज और मेकिंग चार्ज लिखकर देते हैं, और ज़्यादातर काम 3 से 6 हफ़्ते में (शादी के सीज़न में ब्राइडल सेट में ज़्यादा)।']],
 [['Do you repair and polish?','क्या आप रिपेयर और पॉलिश करते हैं?'],['Polishing and cleaning of anything bought from us is free for life. Re-stringing, resizing, clasp and screw repairs are done in-house, usually the same day or within a week. Book a repair slot so a karigar is free when you come.','हमसे ख़रीदे गहनों की पॉलिश और सफ़ाई ज़िंदगी भर मुफ़्त। धागा बदलना, साइज़ ठीक करना, हुक और पेच की मरम्मत दुकान में ही, आम तौर पर उसी दिन या एक हफ़्ते में। रिपेयर स्लॉट बुक कीजिए ताकि आपके आने पर कारीगर ख़ाली हो।']],
 [['How much GST is on jewellery?','गहनों पर कितना GST लगता है?'],['When you buy a finished piece, GST is 3% on the whole bill: gold, wastage, making, stones and the hallmark charge together. 5% applies only to job work, when you give your own gold to be made into a piece. Either way, GST should be printed on the bill, not quietly folded into the price. (General information, not tax advice.)','तैयार गहना खरीदने पर पूरे बिल पर 3% GST लगता है: सोना, वेस्टेज, मेकिंग, नग और हॉलमार्क चार्ज, सब मिलाकर। 5% सिर्फ़ जॉब वर्क पर लगता है, जब आप अपना सोना देकर गहना बनवाते हैं। जो भी हो, GST बिल पर छपा होना चाहिए, कीमत में चुपचाप मिला हुआ नहीं। (सामान्य जानकारी, टैक्स सलाह नहीं।)']],
 [['Is the website rate the rate I will pay?','क्या वेबसाइट का रेट ही मैं दूँगा?'],['The rate at the time of billing applies, and it can move during the day. On this demo the rates are samples. On a real site the board would update each morning and whenever the market moves, and we would honour the board rate for a reserved piece on the day of your visit.','बिल के समय का रेट लागू होता है, और यह दिन में बदल सकता है। इस डेमो में रेट सैंपल हैं। असली साइट पर बोर्ड हर सुबह और बाज़ार बदलने पर अपडेट होता, और आपकी विज़िट वाले दिन रिज़र्व गहने पर बोर्ड का रेट ही लगता।']]
];
function rFaq(){const open=$$('#fq details').map(d=>d.open);$('#fq').innerHTML=FAQ.map((q,i)=>'<details'+(open[i]?' open':'')+'><summary>'+esc(L(q[0]))+'<i aria-hidden="true"></i></summary><div class="ans"><p>'+esc(L(q[1]))+'</p></div></details>').join('');
 $$('#fq details').forEach(d=>{const s=d.querySelector('summary'),a=d.querySelector('.ans');s.addEventListener('click',e=>{if(reduce)return;e.preventDefault();if(d.open){const h=a.scrollHeight;a.animate([{height:h+'px'},{height:'0px'}],{duration:260,easing:'ease'}).onfinish=()=>{d.open=false};}else{d.open=true;const h=a.scrollHeight;a.animate([{height:'0px'},{height:h+'px'}],{duration:300,easing:'ease'})}SFX.tick()})})}

/* ---------------- WhatsApp sheet ---------------- */
let waTxt='',waKind='';
function waMsg(kind){const hi=lang==='hi';const head=t('w');
 if(kind==='rates')return head+'\n'+(hi?'करोल बाग़ में आज का 22K और 24K भाव भेज दीजिए।':'please send today’s 22K and 24K rate in Karol Bagh.')+'\n'+(hi?'(वेबसाइट पर देखा: 22K ':'(seen on the website: 22K ')+rs(R[22])+'/10 g, '+(hi?'सैंपल)':'sample)');
 if(kind==='est')return head+'\n'+(hi?'मैंने आपकी साइट पर यह अनुमान बनाया है (':'I made this estimate on your website (')+estCode()+'):\n'+estSummary()+'\n'+(hi?'क्या इस हफ़्ते आकर देख सकते हैं?':'Can we come and see it this week?');
 if(kind==='list'){const items=VL.map(id=>P.find(p=>p.id===id)).filter(Boolean);return head+'\n'+(hi?'मेरी विज़िट लिस्ट (':'My visit list (')+vlCode()+'):\n'+items.map((p,i)=>(i+1)+'. '+L(p.n)+', '+ktLabel(p)+', '+NF1.format(p.wt)+' g, ~'+r100(priceOf(p))).join('\n')+'\n'+(hi?'कृपया ये ट्रे पर तैयार रखिए।':'Please keep these ready on a tray.')}
 if(kind==='plan')return head+'\n'+(hi?'हमने आपकी साइट पर ब्राइडल प्लान बनाया:':'we made a bridal plan on your website:')+'\n'+planTxt+'\n'+(hi?'ब्राइडल रूम के लिए समय बताइए।':'Please suggest a time for the bridal room.');
 return head+'\n'+(hi?'मैं शोरूम आना चाहता/चाहती हूँ। आज का भाव और आने का अच्छा समय बता दीजिए।':'I’d like to visit the showroom. Could you share today’s rate and a good time to come?')}
document.addEventListener('click',e=>{const w=e.target.closest('[data-wa]');if(!w)return;waKind=w.dataset.wa;waTxt=waMsg(waKind);$('#waMsg').textContent=waTxt;openD('dWa');SFX.tick()});
$('#waSend').addEventListener('click',()=>{toast(t('waDemo'));SFX.pick()});
$('#waCopy').addEventListener('click',()=>{copy(waTxt);toast(t('copied'))});
function copy(s){try{navigator.clipboard.writeText(s).catch(()=>{})}catch(e){}}
$('#mbCall').addEventListener('click',()=>{toast(t('callT'));SFX.tick()});
$('#igCopy').addEventListener('click',()=>{copy('@lakhpatrai.karolbagh');toast(t('igT'))});
$('#mbRates').addEventListener('click',()=>{openD('dRates');SFX.tick()});
$('#tkBtn').addEventListener('click',()=>{if(innerWidth<=760)openD('dRates');else $('#rates').scrollIntoView({behavior:reduce?'auto':'smooth'});SFX.tick()});
$('#menuBtn').addEventListener('click',()=>{openD('dMenu');SFX.tick()});

/* ---------------- sheets ---------------- */
let lastFocus=null;
function openD(id){const d=$('#'+id);if(!d||d.open)return;$$('dialog[open]').forEach(x=>x.close());lastFocus=document.activeElement;try{d.showModal()}catch(e){d.setAttribute('open','')}mbarSync()}
function closeD(){$$('dialog[open]').forEach(d=>d.close())}
$$('dialog.sh').forEach(d=>{d.addEventListener('click',e=>{if(e.target===d){d.close();return}const c=e.target.closest('[data-close]');if(c){d.close()}});
 d.addEventListener('close',()=>{if(d.id==='dVl')$('#vlBody').classList.remove('counter-mode');mbarSync();if(lastFocus&&document.contains(lastFocus)&&!lastFocus.closest('dialog'))lastFocus.focus({preventScroll:true})})});

/* ---------------- mobile bar ---------------- */
const busy=new Set();
const mio=new IntersectionObserver(es=>{es.forEach(e=>{if(e.isIntersecting)busy.add(e.target);else busy.delete(e.target)});mbarSync()},{rootMargin:'-15% 0px -15% 0px'});
['#calc .calc-grid','#bridal .pl-grid','#book','.foot'].forEach(s=>{const el=$(s);if(el)mio.observe(el)});
function mbarSync(){const hide=busy.size>0||!!$('dialog[open]');$('#mbar').classList.toggle('hide',hide);$('#mbar').toggleAttribute('inert',hide)}

/* ---------------- toast ---------------- */
let tT=0;function toast(s){const el=$('#toast');el.textContent=s;el.classList.add('on');clearTimeout(tT);tT=setTimeout(()=>el.classList.remove('on'),2800)}

/* ---------------- scroll: progress, nav, film ---------------- */
const secs=['rates','calc','catalogue','bridal','trust','visit'].map(id=>$('#'+id));
const navA=$$('#navl a');
const fsec=$('#film'),fsvg=$('#fmask'),ftxt=$('#fmt'),fbg=$('#fbg'),fmsg=$('#fmsg'),fscr=$('#fscr'),fcap=$('#fcap'),fhint=$('#fhint');
function filmSize(){const w=innerWidth,h=innerHeight;fsvg.setAttribute('viewBox','0 0 '+w+' '+h);ftxt.setAttribute('x',w/2);ftxt.setAttribute('y',h/2);ftxt.setAttribute('font-size',Math.min(w*.3,h*.52))}
function film(){if(reduce)return;const r=fsec.getBoundingClientRect(),tot=r.height-innerHeight;if(r.bottom<-50||r.top>innerHeight+50)return;const p=clamp(-r.top/tot);
 const z=ease(clamp(p/.7));const s=1+z*z*14;const w=innerWidth,h=innerHeight;
 ftxt.setAttribute('transform','translate('+w/2+' '+h*.47+') scale('+s.toFixed(3)+') translate('+(-w/2)+' '+(-h/2)+')');
 fbg.setAttribute('opacity',(1-ease(clamp((p-.3)/.35))).toFixed(3));
 const m=clamp((p-.62)/.2);fmsg.style.opacity=m;fmsg.style.transform='translateY('+((1-m)*24).toFixed(1)+'px)';fscr.style.opacity=m;fcap.style.opacity=clamp((p-.45)/.2);fhint.style.opacity=1-clamp(p/.12)}
let ticking=false;
function onScroll(){if(ticking)return;ticking=true;requestAnimationFrame(()=>{ticking=false;const H=document.documentElement.scrollHeight-innerHeight;$('#prog').style.transform='scaleX('+clamp(scrollY/H)+')';
 let cur=null;secs.forEach(s=>{if(s&&s.getBoundingClientRect().top<innerHeight*.4)cur=s.id});navA.forEach(a=>a.setAttribute('aria-current',a.getAttribute('href')==='#'+cur?'true':'false'));film()})}
addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',()=>{filmSize();onScroll();sizeGlint();sizeGlow()});
filmSize();
/* film video: load SD on small screens, play only when visible */
const fv=$('#filmV');let fvLoaded=false;
new IntersectionObserver(es=>{es.forEach(e=>{if(e.isIntersecting){if(!fvLoaded){fvLoaded=true;fv.src=innerWidth<760?fv.dataset.sd:fv.dataset.hd}if(!reduce){const p=fv.play();if(p&&p.catch)p.catch(()=>{})}}else fv.pause()})},{rootMargin:'200px'}).observe(fsec);

/* ---------------- reveals (content stays visible if this never runs) ---------------- */
const rio=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('shown');rio.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px'});
$$('.rv-in').forEach((el,i)=>{el.style.transitionDelay=(i%4)*90+'ms';rio.observe(el)});
setTimeout(()=>$$('.rv-in').forEach(el=>el.classList.add('shown')),6000);

/* ---------------- hero glints: light catching the kundan ---------------- */
const gc=$('#glint'),gx=gc.getContext('2d');let gw=0,gh=0,gRun=false,gVis=true;
const GL=[[.18,.06],[.36,.04],[.5,.06],[.64,.05],[.8,.08],[.27,.12],[.72,.13],[.62,.47],[.7,.5],[.33,.72],[.52,.78],[.44,.86],[.66,.83],[.2,.9]].map((p,i)=>({x:p[0],y:p[1],ph:i*1.7,sp:.6+(i%5)*.17,sz:.7+(i%3)*.25}));
const DU=Array.from({length:26},(_,i)=>({x:hash('x'+i),y:hash('y'+i),r:.6+hash('r'+i)*1.6,v:.004+hash('v'+i)*.01,ph:hash('p'+i)*6}));
function sizeGlint(){const r=gc.getBoundingClientRect(),dp=Math.min(2,devicePixelRatio||1);gw=r.width;gh=r.height;gc.width=Math.round(gw*dp);gc.height=Math.round(gh*dp);gx.setTransform(dp,0,0,dp,0,0)}
function star(x,y,s,a){const g=gx.createRadialGradient(x,y,0,x,y,s*5);g.addColorStop(0,'rgba(255,246,214,'+a+')');g.addColorStop(1,'rgba(255,220,150,0)');gx.fillStyle=g;gx.beginPath();gx.arc(x,y,s*5,0,7);gx.fill();
 gx.strokeStyle='rgba(255,250,232,'+a+')';gx.lineWidth=.9;gx.beginPath();gx.moveTo(x-s*9,y);gx.lineTo(x+s*9,y);gx.moveTo(x,y-s*9);gx.lineTo(x,y+s*9);gx.stroke();gx.lineWidth=.6;gx.beginPath();gx.moveTo(x-s*4,y-s*4);gx.lineTo(x+s*4,y+s*4);gx.moveTo(x+s*4,y-s*4);gx.lineTo(x-s*4,y+s*4);gx.stroke()}
function glint(ts){if(!gRun)return;const tt=ts/1000;gx.clearRect(0,0,gw,gh);gx.globalCompositeOperation='lighter';
 GL.forEach(g=>{const v=Math.sin(tt*g.sp+g.ph);const a=Math.pow(clamp(v),8);if(a>.01)star(g.x*gw,g.y*gh,g.sz*(1+a*.6),a*.95)});
 DU.forEach(d=>{const y=((d.y-tt*d.v)%1+1)%1,x=d.x+Math.sin(tt*.4+d.ph)*.02;const a=.25+.25*Math.sin(tt+d.ph);gx.fillStyle='rgba(255,224,160,'+a.toFixed(3)+')';gx.beginPath();gx.arc(x*gw,y*gh,d.r,0,7);gx.fill()});
 gx.globalCompositeOperation='source-over';requestAnimationFrame(glint)}
function gSync(){const on=gVis&&!document.hidden&&!reduce;if(on&&!gRun){gRun=true;requestAnimationFrame(glint)}else if(!on)gRun=false}
new IntersectionObserver(es=>{gVis=es[0].isIntersecting;gSync()}).observe(gc);document.addEventListener('visibilitychange',()=>{gSync();glSync();favSync()});
sizeGlint();
if(reduce){gx.globalCompositeOperation='lighter';GL.slice(0,5).forEach(g=>star(g.x*gw,g.y*gh,g.sz,.6))}

/* ---------------- dark section: diya light flicker ---------------- */
const lc=$('#glow'),lx=lc.getContext('2d');let lw=0,lh=0,lRun=false,lVis=false;
function sizeGlow(){const r=lc.getBoundingClientRect(),dp=Math.min(1.5,devicePixelRatio||1);lw=r.width;lh=r.height;lc.width=Math.round(lw*dp);lc.height=Math.round(lh*dp);lx.setTransform(dp,0,0,dp,0,0)}
const EM=Array.from({length:30},(_,i)=>({x:hash('ex'+i),s:hash('es'+i),r:.8+hash('er'+i)*1.8,v:.02+hash('ev'+i)*.03}));
function glow(ts){if(!lRun)return;const tt=ts/1000;lx.clearRect(0,0,lw,lh);
 const f=.82+.1*Math.sin(tt*7.1)+.06*Math.sin(tt*13.7+1)+.04*Math.sin(tt*3.3);
 [[.9,.12,.55],[.08,.95,.4]].forEach(([x,y,R],i)=>{const g=lx.createRadialGradient(x*lw,y*lh,0,x*lw,y*lh,Math.max(lw,lh)*R*(i?f:1.6-f*.6));g.addColorStop(0,'rgba(255,170,70,'+(.22*f)+')');g.addColorStop(.5,'rgba(200,90,30,'+(.08*f)+')');g.addColorStop(1,'rgba(0,0,0,0)');lx.fillStyle=g;lx.fillRect(0,0,lw,lh)});
 EM.forEach(e=>{const y=1-((e.s+tt*e.v)%1);const x=e.x+Math.sin(tt*.7+e.s*9)*.015;const a=Math.sin(Math.PI*(1-y))*.55;lx.fillStyle='rgba(255,200,120,'+a.toFixed(3)+')';lx.beginPath();lx.arc(x*lw,y*lh,e.r,0,7);lx.fill()});
 requestAnimationFrame(glow)}
function glSync(){const on=lVis&&!document.hidden&&!reduce;if(on&&!lRun){lRun=true;requestAnimationFrame(glow)}else if(!on)lRun=false}
new IntersectionObserver(es=>{lVis=es[0].isIntersecting;if(lVis&&!lw)sizeGlow();glSync()}).observe(lc);

/* ---------------- sound: on by default, low, one bus ---------------- */
const AU={ctx:null};const TR={on:store.get('lrs-sound')!=='0',live:false,starting:false,src:null};
const sndBtn=$('#snd');let hintT=0;
function hint(s){const h=$('#sndHint');h.textContent=s;h.classList.add('on');clearTimeout(hintT);hintT=setTimeout(()=>h.classList.remove('on'),4200)}
function sndUI(){sndBtn.setAttribute('aria-pressed',TR.on);sndBtn.classList.toggle('live',TR.live&&!reduce);sndBtn.setAttribute('aria-label',TR.on?t('sndBtnOn'):t('sndBtnOff'))}
function auInit(){if(AU.ctx)return true;const Cx=window.AudioContext||window.webkitAudioContext;if(!Cx)return false;const c=AU.ctx=new Cx();
 AU.out=c.createGain();AU.out.gain.value=.12;const lim=c.createDynamicsCompressor();lim.threshold.value=-14;lim.ratio.value=6;AU.out.connect(lim);lim.connect(c.destination);
 AU.lp=c.createBiquadFilter();AU.lp.type='lowpass';AU.lp.frequency.value=18000;AU.lp.connect(AU.out);
 AU.cue=c.createGain();AU.cue.gain.value=.8;AU.cue.connect(AU.out);AU.mus=c.createGain();AU.mus.gain.value=0;AU.mus.connect(AU.lp);return true}
function tone(f,dur,peak,when){const c=AU.ctx,t0=c.currentTime+(when||0),o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.setValueAtTime(f,t0);g.gain.setValueAtTime(.0001,t0);g.gain.exponentialRampToValueAtTime(peak,t0+.006);g.gain.exponentialRampToValueAtTime(.0001,t0+dur);o.connect(g);g.connect(AU.cue);o.start(t0);o.stop(t0+dur+.05)}
const SFX={l:0,ok(){if(!TR.live||!AU.ctx)return false;const n=performance.now();if(n-this.l<50)return false;this.l=n;return true},
 tick(){if(this.ok())tone(1760,.12,.018)},pick(){if(this.ok()){tone(1568,.5,.03);tone(2349,.4,.012,.02)}},warn(){if(this.ok()){tone(392,.22,.04);tone(370,.22,.03,.07)}},
 done(){if(!TR.live||!AU.ctx)return;[1047,1319,1568,2093].forEach((f,i)=>tone(f,1.1,.03,i*.09))}};
let ab=null;function fetchTrack(){if(ab)return ab;const a=document.createElement('audio'),op=a.canPlayType('audio/webm; codecs="opus"');const list=op?['assets/track.webm','assets/track.mp3']:['assets/track.mp3'];
 ab=(async()=>{for(const u of list){try{const r=await fetch(u);if(!r.ok)continue;const buf=await r.arrayBuffer();return await new Promise((res,rej)=>{const p=AU.ctx.decodeAudioData(buf,res,rej);if(p&&p.catch)p.catch(rej)})}catch(e){}}throw new Error('no audio')})();ab.catch(()=>{ab=null});return ab}
function begin(){if(!auInit())return;const c=AU.ctx;const p=c.resume();if(c.state==='running')go();else if(p&&p.then)p.then(()=>{if(c.state==='running')go()}).catch(()=>{})}
function go(){if(!TR.on||TR.live||TR.starting)return;TR.starting=true;const c=AU.ctx;
 fetchTrack().then(b=>{if(!TR.on){TR.starting=false;return}
  const d=b.getChannelData(0);let lead=0;while(lead<6000&&Math.abs(d[lead])<1e-4)lead++;const ls=lead/b.sampleRate,le=Math.min(b.duration,ls+45.276);
  const s=c.createBufferSource();s.buffer=b;s.loop=true;s.loopStart=ls;s.loopEnd=le;s.connect(AU.mus);s.start(c.currentTime+.05,ls);TR.src=s;
  const g=AU.mus.gain;g.cancelScheduledValues(c.currentTime);g.setValueAtTime(g.value,c.currentTime);g.setTargetAtTime(1,c.currentTime,reduce?.2:1.8);
  TR.starting=false;TR.live=true;sndUI();disarm();hint(t('sndOn'));mixSync()})
 .catch(()=>{TR.starting=false;hint(t('sndErr'))})}
function stop(){TR.on=false;store.set('lrs-sound','0');TR.live=false;TR.starting=false;sndUI();if(!AU.ctx||!TR.src)return;const c=AU.ctx,g=AU.mus.gain,s=TR.src;g.cancelScheduledValues(c.currentTime);g.setValueAtTime(g.value,c.currentTime);g.setTargetAtTime(0,c.currentTime,.25);setTimeout(()=>{try{s.stop()}catch(e){}if(TR.src===s)TR.src=null},1500)}
sndBtn.addEventListener('click',()=>{if(TR.on){stop()}else{TR.on=true;store.set('lrs-sound','1');sndUI();begin()}});
const GEV=['pointerdown','touchend','keydown','click'];
function first(e){if(!TR.on||TR.live){if(TR.live)disarm();return}if(e.type==='pointerdown'&&e.pointerType!=='mouse')return;if(e.type==='keydown'&&(e.key==='Tab'||e.key==='Escape'))return;if(e.target&&e.target.closest&&e.target.closest('[data-snd]'))return;begin()}
function disarm(){GEV.forEach(ty=>removeEventListener(ty,first,true))}
GEV.forEach(ty=>addEventListener(ty,first,true));
function tryAuto(){if(!TR.on)return;let pol='';try{pol=navigator.getAutoplayPolicy?navigator.getAutoplayPolicy('audiocontext'):''}catch(e){}
 if(pol==='allowed'){begin();return}if(pol==='disallowed'||pol==='allowed-muted'){setTimeout(()=>{if(!TR.live&&TR.on)hint(t('sndTap'))},1500);return}
 try{const sr=8000,n=800,b=new ArrayBuffer(44+n*2),v=new DataView(b),w=(o,x)=>[...x].forEach((ch,i)=>v.setUint8(o+i,ch.charCodeAt(0)));
  w(0,'RIFF');v.setUint32(4,36+n*2,true);w(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,sr,true);v.setUint32(28,sr*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,n*2,true);
  const url=URL.createObjectURL(new Blob([b],{type:'audio/wav'})),a=new Audio(url);a.volume=.01;const done=()=>setTimeout(()=>URL.revokeObjectURL(url),4000);
  const p=a.play();if(p&&p.then)p.then(()=>{a.pause();done();if(TR.on&&!TR.live&&!TR.starting)begin()}).catch(()=>{done();setTimeout(()=>{if(!TR.live&&TR.on)hint(t('sndTap'))},1200)})}catch(e){}}
/* scroll mix: duck while working in a tool, warmer and darker in the trust section */
let mixK='';function mixSync(){if(!AU.ctx||!TR.live)return;const c=AU.ctx;const mid=innerHeight/2;let k='base';
 const inn=el=>{const r=el.getBoundingClientRect();return r.top<mid&&r.bottom>mid};if(inn($('#trust')))k='dark';else if(inn($('#calc'))||inn($('#bridal'))||inn($('#visit')))k='work';else if(inn($('#film')))k='film';
 if(k===mixK)return;mixK=k;const f={base:16000,dark:1400,work:5200,film:20000}[k],g={base:1,dark:.85,work:.6,film:1.15}[k];
 AU.lp.frequency.setTargetAtTime(f,c.currentTime,.6);AU.mus.gain.setTargetAtTime(g,c.currentTime,.8)}
addEventListener('scroll',()=>{if(TR.live)mixSync()},{passive:true});
document.addEventListener('visibilitychange',()=>{if(!AU.ctx)return;if(document.hidden)AU.ctx.suspend().catch(()=>{});else if(TR.live)AU.ctx.resume().catch(()=>{})});

/* ---------------- animated tab icon: a gold coin that catches the light ---------------- */
const fav=$('#fav'),fc=document.createElement('canvas');fc.width=fc.height=64;let favT=0;
function favDraw(){const x=fc.getContext('2d');if(!x)return;const tt=performance.now()/1000;x.clearRect(0,0,64,64);
 x.fillStyle='#6e1222';x.beginPath();x.roundRect?x.roundRect(0,0,64,64,14):x.rect(0,0,64,64);x.fill();
 const sx=Math.abs(Math.cos(tt*1.4))*.85+.15;x.save();x.translate(32,32);x.scale(sx,1);
 const g=x.createLinearGradient(-19,-19,19,19);g.addColorStop(0,'#f6dc97');g.addColorStop(.5,'#d9a648');g.addColorStop(1,'#a8741f');x.fillStyle=g;x.beginPath();x.arc(0,0,19,0,7);x.fill();
 x.strokeStyle='#6e1222';x.lineWidth=2;x.beginPath();x.arc(0,0,14,0,7);x.stroke();
 if(sx>.45){x.lineWidth=2.6;x.lineCap='round';x.beginPath();x.moveTo(-7,-7);x.lineTo(7,-7);x.moveTo(-7,-1);x.lineTo(7,-1);x.moveTo(-3,-7);x.bezierCurveTo(4,-7,4,-1,-3,-1);x.lineTo(6,8);x.stroke()}
 x.restore();const sh=(tt*.9)%2.4-.7;if(sh>-.5&&sh<1.2){x.save();x.beginPath();x.arc(32,32,19*sx,0,7);x.clip();x.fillStyle='rgba(255,255,240,.55)';x.translate(32+sh*40-20,32);x.rotate(.5);x.fillRect(-3,-30,6,60);x.restore()}
 try{fav.setAttribute('href',fc.toDataURL('image/png'))}catch(e){}}
function favSync(){const on=!reduce&&!document.hidden;if(on&&!favT)favT=setInterval(favDraw,180);else if(!on&&favT){clearInterval(favT);favT=0}}

/* ---------------- language apply ---------------- */
var EN={},ENP={},ENA={};
$$('[data-t]').forEach(el=>{EN[el.dataset.t]=EN[el.dataset.t]||el.innerHTML});
$$('[data-tp]').forEach(el=>{ENP[el.dataset.tp]=el.getAttribute('placeholder')});
$$('[data-ta]').forEach(el=>{ENA[el.dataset.ta]=el.getAttribute('aria-label')});
$('#tkBtn').dataset.ta='tkA';ENA.tkA=$('#tkBtn').getAttribute('aria-label');
function applyLang(l,user){lang=l;if(user)store.set('lrs-lang',l);const hi=l==='hi';
 document.documentElement.lang=hi?'hi':'en-IN';document.body.classList.toggle('hi',hi);
 $('#lEn').setAttribute('aria-pressed',!hi);$('#lHi').setAttribute('aria-pressed',hi);
 $$('[data-t]').forEach(el=>{const k=el.dataset.t;el.innerHTML=hi&&HI[k]!=null?HI[k]:EN[k]});
 $$('[data-tp]').forEach(el=>{const k=el.dataset.tp;el.setAttribute('placeholder',hi&&HI[k]?HI[k]:ENP[k])});
 $$('[data-ta]').forEach(el=>{const k=el.dataset.ta;el.setAttribute('aria-label',hi&&HI[k]?HI[k]:ENA[k])});
 Object.entries(T.mapT).forEach(([id,v])=>{const el=document.getElementById(id);if(el)el.textContent=L(v)});
 rRates();rTypes();rKts();rPieceSel();mkHint();rCalc();rSaved();rFilters();rGrid();rVLBadge();rPlanIn();rPlan();rScheme();rTypesB();rPpl();rHours();rFaq();sndUI();
 rCal();rListL();if(B.step>=4)rReview();$('#bkNextL').textContent=B.step===4?t('confirm'):t('next');
 if($('#dVl').open)rVL();if($('#dPiece').open&&curPiece)rPiece(curPiece);if($('#dWa').open&&waKind){waTxt=waMsg(waKind);$('#waMsg').textContent=waTxt}
 const hr=$('#huidRes');if(hr.querySelector('dl'))huid();
 filmSize();onScroll()}
$$('.lang button').forEach(b=>b.addEventListener('click',()=>{if(b.dataset.lang!==lang){applyLang(b.dataset.lang,true);SFX.tick();toast(t('langT'))}}));

/* ---------------- start ---------------- */
setType('necklace');rPpl();applyLang(lang,false);showStep(1,false);rSaved();favDraw();favSync();mbarSync();onScroll();tryAuto();
window.__lrs={C,B,PL,VL:()=>VL,R,calcBill,exVal,priceOf,TR,lang:()=>lang,P};
})();
