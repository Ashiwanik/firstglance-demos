(()=>{'use strict';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const DR=$('#dr');DR.classList.add('js');
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
const store={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}},del(k){try{localStorage.removeItem(k)}catch(e){}}};
let lang=store.get('drq-lang')==='ar'?'ar':'en';
const L=o=>o==null?'':(typeof o==='string'?o:(lang==='ar'&&o.ar!=null?o.ar:o.en));
const nf=new Intl.NumberFormat('en-US',{minimumFractionDigits:3,maximumFractionDigits:3});
const n0=new Intl.NumberFormat('en-US',{maximumFractionDigits:1});
const omr=v=>lang==='ar'?nf.format(v)+' ر.ع.':'OMR '+nf.format(v);
const omrR=(a,b)=>lang==='ar'?nf.format(a)+' – '+nf.format(b)+' ر.ع.':'OMR '+nf.format(a)+' – '+nf.format(b);
const r10=v=>Math.round(v/10)*10;

/* ---------------- strings ---------------- */
const T={
 smp:{en:'sample',ar:'مثال'},next:{en:'Continue',ar:'متابعة'},confirm:{en:'Confirm the viewing',ar:'تأكيد الموعد'},
 step:{en:(a,b)=>`Step ${a} of ${b}`,ar:(a,b)=>`الخطوة ${a} من ${b}`},
 sndOn:{en:'Music on, softly. Tap the bars to turn it off.',ar:'الموسيقى تعمل بهدوء. اضغطوا على الأشرطة لإيقافها.'},
 sndTap:{en:'Music is on. Tap anywhere to hear it, or tap the bars to turn it off.',ar:'الموسيقى مفعّلة. اضغطوا في أي مكان لسماعها، أو على الأشرطة لإيقافها.'},
 sndErr:{en:'Music could not load.',ar:'تعذّر تحميل الموسيقى.'},sndBtnOn:{en:'Music on. Turn off',ar:'الموسيقى تعمل. إيقاف'},sndBtnOff:{en:'Music off. Turn on',ar:'الموسيقى متوقفة. تشغيل'},
 copied:{en:'Copied',ar:'تم النسخ'},copiedH:{en:'Handle copied: @darrawnaq.muscat',ar:'تم نسخ الحساب: ‎@darrawnaq.muscat'},
 langT:{en:'English',ar:'العربية'},keepOne:{en:'Keep at least one piece on the tray.',ar:'أبقوا قطعة واحدة على الأقل في الصينية.'},
 saved:{en:'Saved on this device. It will be here when you come back.',ar:'تم الحفظ على هذا الجهاز، وسيبقى هنا عند عودتكم.'},
 restored:{en:'Your saved set is back on the tray.',ar:'أعدنا طقمكم المحفوظ إلى الصينية.'},
 preF:{en:'Your set is in the booking form.',ar:'أضفنا طقمكم إلى نموذج الحجز.'},
 ePick:{en:'Choose a day and a time.',ar:'اختاروا يومًا ووقتًا.'},eName:{en:'Please add your name.',ar:'يرجى كتابة الاسم.'},
 ePhone:{en:'Use an Omani mobile: 8 digits starting with 7 or 9.',ar:'أدخلوا رقم هاتف عُماني من 8 أرقام يبدأ بـ 7 أو 9.'},
 full:{en:'full',ar:'محجوز'},
 incl:{en:'incl. VAT',ar:'شامل الضريبة'},from:{en:'from',ar:'من'},
 g:{en:'g',ar:'غ'},approx:{en:'approx.',ar:'تقريبًا'},
 qvMetal:{en:'Metal',ar:'المعدن'},qvStones:{en:'Stones',ar:'الأحجار'},qvW:{en:'Approx. weight',ar:'الوزن التقريبي'},qvP:{en:'From, incl. VAT 5% (sample)',ar:'يبدأ من، شامل ضريبة 5% (مثال)'},
 qvAsk:{en:'Ask about it on WhatsApp',ar:'اسألوا عنها عبر واتساب'},qvBook:{en:'Add to my viewing',ar:'أضيفوها إلى موعدي'},qvComp:{en:'Start a set in this style',ar:'ابدأوا طقمًا بهذا الأسلوب'},
 qvCap:{en:'Stock photo (Pexels) standing in for our piece.',ar:'صورة من مكتبة Pexels تمثّل القطعة، وليست من صنعنا.'},
 all:{en:'All',ar:'الكل'},
 rDate:{en:'Sample rates for this demo, not live',ar:'أسعار تجريبية لهذا العرض، وليست مباشرة'},perG:{en:'per gram',ar:'للغرام'},
 rUpd:{en:'Board set at 10:00 today',ar:'حُدّثت اللوحة الساعة 10:00 اليوم'},
 revPur:{en:'Purpose',ar:'الغرض'},revWhere:{en:'Where',ar:'المكان'},revPref:{en:'Preferences',ar:'التفضيلات'},revG:{en:'Guests',ar:'عدد الحضور'},revWhen:{en:'When',ar:'الموعد'},revName:{en:'Name',ar:'الاسم'},revPh:{en:'Mobile',ar:'الجوال'},revLang:{en:'Language',ar:'اللغة'},revNote:{en:'Notes',ar:'ملاحظات'},
 none:{en:'None',ar:'لا يوجد'},ladies:{en:'Ladies-only viewing',ar:'معاينة للسيدات فقط'},fem:{en:'Female consultant',ar:'مستشارة'},
 salon:{en:'Salon majlis, Shatti Al Qurum',ar:'مجلس الصالون، شاطئ القرم'},home:{en:'Home visit',ar:'زيارة منزلية'},
 doneTx:{en:(n,d,t,p)=>`Thank you, ${n}. We have pencilled in ${d} at ${t} for ${p}. On a live site a consultant would now confirm by WhatsApp.`,ar:(n,d,t,p)=>`شكرًا لكم، ${n}. حجزنا مبدئيًا ${d} الساعة ${t} لـ${p}. في الموقع الحقيقي ستؤكد معكم إحدى المستشارات عبر واتساب.`},
 trayD:{en:(s)=>`Tray shows: ${s}.`,ar:(s)=>`الصينية تعرض: ${s}.`},
 setOf:{en:'Set',ar:'الطقم'},
 waComp:{en:(p,s,m,st,tot,w)=>`Salaam, I composed a set on your website.\n\nPieces: ${p}\nStyle: ${s}\nMetal: ${m}\nStones: ${st}\nApprox. metal weight: ${w}\nIllustrative total: ${tot}, incl. VAT 5% (sample)\n\nCould I book a private majlis viewing to see it?`,
  ar:(p,s,m,st,tot,w)=>`السلام عليكم، صمّمت طقمًا على موقعكم.\n\nالقطع: ${p}\nالأسلوب: ${s}\nالمعدن: ${m}\nالأحجار: ${st}\nالوزن التقريبي للمعدن: ${w}\nالسعر التقديري: ${tot} شامل ضريبة 5% (مثال)\n\nهل يمكنني حجز معاينة خاصة في المجلس؟`},
 waPiece:{en:(n,p)=>`Salaam, I’d like to know more about ${n} (${p}). Is it available to see in the salon this week?`,ar:(n,p)=>`السلام عليكم، أودّ معرفة المزيد عن ${n} (${p}). هل يمكن رؤيتها في الصالون هذا الأسبوع؟`},
 waVisit:{en:'Salaam, I’d like to book a private viewing at Dar Rawnaq. Which times are free this week?',ar:'السلام عليكم، أودّ حجز معاينة خاصة في دار رونق. ما الأوقات المتاحة هذا الأسبوع؟'},
 compNote:{en:(s)=>`Composed set: ${s}`,ar:(s)=>`طقم من تصميمي: ${s}`},pieceNote:{en:(n)=>`I’d like to see: ${n}`,ar:(n)=>`أودّ رؤية: ${n}`},
 sep:{en:', ',ar:'، '},
};
const t=(k,...a)=>{const v=T[k];if(!v)return k;const x=L(v);return typeof x==='function'?x(...a):x};

/* static text dictionary for [data-t] (English comes from the HTML) */
const AR={
 skip:'انتقل إلى المحتوى',nCol:'المجموعات',nComp:'طقم العروس',nHer:'الإرث والحرفة',nRate:'سعر الذهب',nSvc:'الخدمات',nVisit:'الزيارة',bkS:'احجزوا موعدًا',
 hEy:'مجوهرات راقية · شاطئ القرم، مسقط',hH:'إرثٌ <em>يُصاغ</em> في مسقط.',
 hLede:'تخريم عُماني ولؤلؤ خليجي وألماس معاصر، من دارٍ واحدة على البحر. أطقم العروس تبدأ من 1,850.000 ر.ع. <span class="sample">مثال</span>، نعرضها لكم بخصوصية في مجلسنا أو في منزلكم.',
 hCta:'احجزوا معاينة خاصة في المجلس',hCta2:'صمّموا طقم العروس',hProof:'4.9 من 212 تقييمًا',smp:'مثال',
 rcL:'سعر عيار 21 اليوم، للغرام',rcA:'سعر تجريبي، ليس مباشرًا',hCap:'لقطات من مكتبة Pexels: البحر وقت الغروب.',
 s1:'ذهب مدموغ عيار 22 و21 و18 (مثال)',s2:'ألماس مصنّف بشهادات (مثال)',s3:'معاينة للسيدات فقط عند الطلب',s4:'إعادة تصميم المجوهرات الموروثة في مشغلنا',
 cEy:'المجموعات',cH:'اثنتا عشرة قطعة، <em>ودارٌ</em> واحدة.',cP:'نظرة أولى على ما ينتظركم في الصالون. اضغطوا على أي قطعة لمعرفة التفاصيل، ثم اسألوا عنها عبر واتساب أو أضيفوها إلى موعدكم.',
 gNote:'الصور من مكتبة Pexels وتمثّل قطعنا. الأسعار أمثلة تقديرية بالريال العُماني وتشمل ضريبة القيمة المضافة 5% (مثال).',gBook:'شاهدوا المزيد في الصالون ←',
 fEy:'رونق · Rawnaq',fH:'الرونق هو <em>البريق</em> الذي يحتفظ به الذهب الجيد طوال العمر.',fP:'تغادر كل قطعة طاولة الصائغ مصقولة يدويًا ثلاث مرات، وتُفحص في ضوء النهار قبل أن تصل إلى أيديكم.',fCap:'لقطات من مكتبة Pexels: قلادة ذهبية عن قرب.',fHint:'مرّروا',
 kEy:'خدمتنا المميزة',kH:'صمّموا <em>طقم العروس</em>.',kP:'اختاروا القطع والأسلوب والذهب والأحجار. شاهدوا الطقم يكتمل على الصينية مع سعر تقديري بالريال، ثم أحضروه معكم إلى معاينة خاصة.',
 tLab:'رسم توضيحي',tCap:'رسم توضيحي، وليس صورة لقطعة جاهزة.',
 pW:'الوزن التقريبي للمعدن',pM:'المعدن والصنعة',pS:'الأحجار',pV:'ضريبة القيمة المضافة 5% (مثال)',pT:'السعر التقديري شامل الضريبة',
 pFine:'سعر تقديري؛ السعر النهائي حسب التصميم الذي تختارونه. يُسعَّر الذهب بسعر اليوم (الأسعار هنا تجريبية وليست مباشرة). تعتمد أسعار الأحجار على حجمها وجودتها، وتُؤكَّد بالشهادات أثناء المعاينة.',
 cBook:'احجزوا معاينة خاصة في المجلس',cSave:'حفظ',cWa:'إرسال عبر واتساب',
 lP:'1 · القطع',lS:'2 · الأسلوب',lM:'3 · المعدن',lSt:'4 · الأحجار',
 nP:'اختاروا قطعة أو أكثر. حلية الرأس مستوحاة من أطقم العروس العُمانية القديمة التي كانت تضمّ غالبًا عصابة للجبين تتدلّى منها حلية.',
 nSt:'نستخدم اللؤلؤ الخليجي الطبيعي متى توفّر، وإلا فاللؤلؤ المستزرع، ونذكر ذلك لكم كتابيًا دائمًا.',mT:'طقمكم، سعر تقديري',mA:'شاهدوا الصينية ↑',
 herEy:'الإرث والحرفة',herH:'من فضة الداخل إلى مشغلٍ في <em>مسقط</em>.',herP:'نعمل بالأشكال التي تزيّنت بها العائلات العُمانية جيلًا بعد جيل، وبأدوات طاولة الصياغة الحديثة.',
 ch1Cap:'صور من مكتبة Pexels: حصن من الطين، وسوار فضي محبّب.',ch1Ey:'الفضة',ch1H:'صاغة الداخل',
 ch1P1:'كانت نزوى طويلًا مركزًا لصياغة الحلي الفضية، وإلى جانبها إبراء وعبري وصور. ولكل مكان يده الخاصة: تُعرف نزوى باللوالب والأوراق التي تُقرأ كأرابيسك هادئ.',
 ch1P2:'التخريم، أي الأسلاك الرفيعة المجدولة كالدانتيل، والتحبيب، أي حبيبات الفضة الدقيقة التي توضع واحدة تلو الأخرى، يحتاجان سنوات من التعلّم. نخصّص لهما طاولة للحرف التراثية، ونعيد صياغة الأشكال القديمة، كالسوار ذي المفصل وعلبة الحرز، بالفضة أو بالذهب.',
 ch2Cap:'صورة من مكتبة Pexels: عقد لؤلؤ.',ch2Ey:'اللؤلؤ',ch2H:'ألف عام من الخليج',
 ch2P1:'يعود الغوص على اللؤلؤ في سواحل عُمان إلى أكثر من ألف عام، بغواصين من الباطنة وظفار وجبل سيفة ومسندم، وموانئ مثل مسقط وصحار وصلالة كانت تتاجر بالمحصول.',
 ch2P2:'اللؤلؤ الخليجي الطبيعي نادر اليوم. حين نجده نذكر ذلك في الشهادة، وحين تستخدم القطعة لؤلؤًا مستزرعًا نذكر ذلك أيضًا. ما نطابقه بالعين هو البريق، لا التسميات.',
 f1:'أكثر من ألف عام',f1t:'من الغوص على اللؤلؤ في عُمان',f2:'كتابيًا',f2t:'طبيعي أم مستزرع، دائمًا',
 ch3Cap:'صورة من مكتبة Pexels: طاولة صائغ.',ch3Ey:'المشغل',ch3H:'رسمٌ باليد، وفحصٌ مرتين',
 ch3P1:'تبدأ كل قطعة حسب الطلب برسم بالقلم على طاولة المجلس، ثم نموذج من الشمع أو بالطباعة ثلاثية الأبعاد تمسكونه بأيديكم قبل صبّ أي ذهب.',
 ch3P2:'يُدمغ الذهب بعياره، ويرافق الألماس الذي يزيد على 0.30 قيراط تقرير تصنيف من مختبر مستقل (سياسة تجريبية لهذا العرض).',
 mjEy:'المعاينة في المجلس',mjH:'ساعةٌ <em>لكم وحدكم</em>.',mjP:'لبان من ظفار، وقهوة عُمانية وتمر، وغرفة هادئة. أحضروا الوالدة والأخوات أو الخطيب، أو تعالوا وحدكم. لا عجلة، ولا بيع على الطاولة.',
 mj1:'في الصالون',mj1t:'مجلسنا الخاص في شاطئ القرم، لما يصل إلى ثمانية ضيوف.',mj2:'في منزلكم',mj2t:'تحضر مستشارتان صينية مختارة إليكم، في أي مكان في مسقط.',mj3:'للسيدات فقط',mj3t:'مستشارة وغرفة مغلقة، متى طلبتم ذلك.',
 mjCta:'احجزوا معاينة خاصة في المجلس',mjCap:'صورة من مكتبة Pexels: مبخرة لبان. الدخان المتصاعد رسم حيّ.',
 rEy:'سعر الذهب اليوم',rH:'السعر <em>على اللوحة</em>.',rP:'ننشر سعر اليوم قبل أن تسألوا. وتظهر المصنعية والأحجار دائمًا منفصلة في عرض السعر.',
 gcH:'قيمة المعدن',gcW:'الوزن بالغرام',gcK:'العيار',gcO:'قيمة المعدن بالسعر التجريبي',gcN:'لا تشمل المصنعية والأحجار. تُطبّق ضريبة 5% (مثال) على المجوهرات، أما سبائك الاستثمار فلها معاملة مختلفة، اسألونا.',
 svEy:'الخدمات',svH:'نصنع، <em>ونعيد</em> الصياغة، ونعتني.',svP:'الأسعار هنا «تبدأ من» لأغراض هذا العرض، وتشمل ضريبة 5% (مثال).',svCap:'صورة من مكتبة Pexels: أساور ذهبية.',
 wEy:'كلمات العملاء',wH:'قيلت <em>بعد</em> المعاينة.',smpR:'تقييمات للعرض فقط',
 vEy:'زوروا الصالون',vH:'على البحر في شاطئ القرم.',vA:'الصالون',vAd:'سكة 2601، شاطئ القرم، مسقط (عنوان وهمي)',vAt:'المشغل',vAtd:'كورنيش مطرح، بموعد مسبق (عنوان وهمي)',vH1:'الأوقات',vP:'الهاتف',demoNo:'(رقم للعرض)',waBtn:'راسلونا عبر واتساب',vCap:'صورة من مكتبة Pexels: مسقط بين الجبال والبحر.',
 bEy:'موعد خاص',bH:'احجزوا معاينتكم في المجلس.',bP:'أربع خطوات قصيرة. نؤكد الموعد عبر واتساب خلال ساعة في أوقات العمل.',
 r1:'لا عربون للمعاينة، أبدًا.',r2:'عربون التصميم الخاص فقط بعد موافقتكم على الرسم (سياسة تجريبية).',r3:'تغيير الموعد مجانًا حتى 24 ساعة قبله.',r4:'معاينة للسيدات فقط ومستشارة عند الطلب.',
 b1H:'ماذا تودّون أن تشاهدوا؟',bPur:'الغرض',bWhere:'المكان',wSalon:'مجلس الصالون',wHome:'زيارة منزلية في مسقط',bArea:'المنطقة',bPref:'التفضيلات',bLadies:'معاينة للسيدات فقط',bFem:'مستشارة',bGuests:'عدد الحضور بمن فيهم أنتم',
 b2H:'اختاروا اليوم والوقت.',calNote:'مواعيد تجريبية. أيام الجمعة من بعد الظهر.',b3H:'بياناتكم.',bName:'الاسم',bPhone:'الجوال (عُمان)',bLangL:'لغة المعاينة',bNote:'ملاحظات (القطع، الميزانية، المناسبة)',
 b4H:'راجعوا وأكّدوا.',b5H:'سجّلنا موعدكم مبدئيًا.',demoSent:'هذا موقع تجريبي. لم يُرسَل أي شيء.',bAgain:'البدء من جديد',back:'→ رجوع',
 qEy:'أسئلة',qH:'تُطرح في <em>كل</em> معاينة.',
 ft1:'دار رونق',ftAbout:'دار مجوهرات راقية في مسقط: حرفة عُمانية تراثية، ولؤلؤ خليجي، ومجوهرات فاخرة معاصرة.',ft2:'الصالون',ft3:'الأوقات',ft4:'استكشفوا',
 legal1:'موقع تجريبي لفكرة تصميم. نشاط تجاري وهمي: دار رونق غير موجودة، والعنوان ورقم الهاتف للعرض فقط. الأسعار وأسعار الذهب والتقييمات والمواعيد كلها أمثلة. ضريبة 5% معروضة كمثال.',
 legal2:'الصور والفيديو: Pexels (مواد من مكتبة صور، وليست قطعنا أو مقرّنا). الموسيقى: «Harp Relax» لفرانسيسكو ألفير، برخصة Mixkit المجانية للموسيقى. رسم الصينية مُنفّذ بالبرمجة.',
 waH:'معاينة رسالة واتساب',waTo:'إلى',waNote:'في الموقع الحقيقي يفتح هذا الزر واتساب والرسالة جاهزة. هنا لا يغادر أي شيء الصفحة.',waCopy:'نسخ الرسالة',close:'إغلاق',
};
const ARA={navA:'الرئيسية',menuA:'القائمة',closeA:'إغلاق'};

/* ---------------- data ---------------- */
const RATE={k24:49.2,k22:45.1,k21:43.05,k18:36.9,pt:19.8};
const METALS=[
 {k:'k22',en:'22K gold',ar:'ذهب عيار 22',sub:{en:'deepest colour',ar:'أعمق لونًا'},stops:['#fbe3a0','#d9a445','#9c6a1c','#f7d98a','#7a4f12']},
 {k:'k21',en:'21K gold',ar:'ذهب عيار 21',sub:{en:'the Gulf bridal favourite',ar:'المفضّل لأطقم العرائس في الخليج'},stops:['#f8e0a4','#d2a04e','#946623','#f3d79a','#714c16']},
 {k:'k18',en:'18K gold',ar:'ذهب عيار 18',sub:{en:'holds stones best',ar:'الأمتن لتثبيت الأحجار'},stops:['#f4e3b8','#c9a466','#8a6c38','#efdcae','#6c5228']},
 {k:'pt',en:'Platinum',ar:'بلاتين',sub:{en:'950, white and dense',ar:'950، أبيض وكثيف'},stops:['#fbfbf9','#c9cdcd','#8a9091','#eef0ef','#6a7172']},
];
const STYLES=[
 {k:'heritage',en:'Omani heritage filigree',ar:'تخريم عُماني تراثي',sub:{en:'old silver forms, remade in gold',ar:'أشكال الفضة القديمة بصياغة ذهبية'}},
 {k:'diamond',en:'Contemporary diamond',ar:'ألماس معاصر',sub:{en:'fine lines, more light',ar:'خطوط رفيعة وضوء أكثر'}},
 {k:'pearl',en:'Pearl',ar:'لؤلؤ',sub:{en:'strands and drops',ar:'عقود وقطرات'}},
 {k:'colour',en:'Coloured stones',ar:'أحجار ملوّنة',sub:{en:'set collars and cabochons',ar:'أطواق مرصّعة وأحجار مقبّبة'}},
];
const STONES=[
 {k:'diamond',en:'Diamonds',ar:'ألماس',c:'#eef4f7'},{k:'pearl',en:'Gulf-style pearls',ar:'لؤلؤ خليجي',c:'#f3eadb'},
 {k:'emerald',en:'Emeralds',ar:'زمرد',c:'#1f7a55'},{k:'ruby',en:'Rubies',ar:'ياقوت أحمر',c:'#a3142c'},
];
const PIECES=[
 {k:'necklace',en:'Necklace',ar:'قلادة'},{k:'earrings',en:'Earrings',ar:'أقراط'},{k:'bracelet',en:'Bangles',ar:'أساور'},{k:'ring',en:'Ring',ar:'خاتم'},{k:'hair',en:'Hair ornament',ar:'حلية الرأس'},
];
/* grams at 21K density, per piece and style */
const WT={necklace:{heritage:48,diamond:18,pearl:8,colour:30},earrings:{heritage:14,diamond:6,pearl:4,colour:9},bracelet:{heritage:36,diamond:12,pearl:6,colour:18},ring:{heritage:7,diamond:4,pearl:4,colour:5},hair:{heritage:16,diamond:8,pearl:6,colour:10}};
const MAKE={heritage:7.5,diamond:5,pearl:5,colour:5.5};
const SU={necklace:1,earrings:.45,bracelet:.55,ring:.3,hair:.4};
const SF={heritage:.35,diamond:1,pearl:.8,colour:1};
const SV={diamond:[2600,3900],pearl:[1400,2600],emerald:[1800,3000],ruby:[1700,2900]};
const VAT=.05;
function priceOf(s){let w=0,metal=0,make=0,lo=0,hi=0;const pt=s.metal==='pt',dens=pt?1.32:1;
 s.pieces.forEach(p=>{const g=WT[p][s.style]*dens;w+=g;metal+=g*RATE[s.metal];make+=g*MAKE[s.style]*(pt?1.2:1);const u=SU[p]*SF[s.style];lo+=u*SV[s.stone][0];hi+=u*SV[s.stone][1]});
 const mLo=metal+make,mHi=metal*1.04+make*1.1;const sLo=r10(lo),sHi=r10(hi);const subLo=r10(mLo)+sLo,subHi=r10(mHi)+sHi;
 return{w:Math.round(w*10)/10,mLo:r10(mLo),mHi:r10(mHi),sLo,sHi,vLo:subLo*VAT,vHi:subHi*VAT,tLo:subLo*(1+VAT),tHi:subHi*(1+VAT)}}

const CATS=[{k:'all'},{k:'bridal',en:'Bridal',ar:'العرائس'},{k:'high',en:'High jewellery',ar:'مجوهرات فاخرة'},{k:'pearls',en:'Pearls',ar:'اللؤلؤ'},{k:'silver',en:'Heritage silver',ar:'فضة تراثية'},{k:'gold',en:'Everyday gold',ar:'ذهب يومي'},{k:'men',en:'Men’s',ar:'للرجال'}];
const COL=[
 {id:'layali',cat:'bridal',img:'layali',en:'Layali Bridal Suite',ar:'طقم ليالي',ln:{en:'A diamond collar with chandelier drops, for the wedding night.',ar:'طوق من الألماس بأقراط متدلية، لليلة العرس.'},metal:{en:'21K yellow gold',ar:'ذهب أصفر عيار 21'},st:{en:'Diamonds, approx. 6.2 ct total',ar:'ألماس، نحو 6.2 قيراط إجمالًا'},w:{en:'approx. 58 g',ar:'نحو 58 غ'},p:4850,style:'diamond',m:'k21',s:'diamond'},
 {id:'hinna',cat:'bridal',img:'hinna',en:'Hinna Ring',ar:'خاتم الحناء',ln:{en:'A tall gold cocktail ring made to sit beside henna.',ar:'خاتم ذهبي مرتفع صُمّم ليجاور نقش الحناء.'},metal:{en:'21K gold',ar:'ذهب عيار 21'},st:{en:'Brilliant-cut diamond accents',ar:'ألماس صغير بقطع بريليانت'},w:{en:'approx. 9 g',ar:'نحو 9 غ'},p:385,style:'heritage',m:'k21',s:'diamond'},
 {id:'thuraya',cat:'high',img:'thuraya',en:'Thuraya Rivière',ar:'قلادة الثريا',ln:{en:'A cascade of white diamonds named for the Pleiades.',ar:'شلال من الألماس الأبيض باسم نجوم الثريا.'},metal:{en:'18K white gold',ar:'ذهب أبيض عيار 18'},st:{en:'Diamonds, approx. 14 ct total',ar:'ألماس، نحو 14 قيراطًا إجمالًا'},w:{en:'approx. 41 g',ar:'نحو 41 غ'},p:12600,style:'diamond',m:'k18',s:'diamond'},
 {id:'fajr',cat:'high',img:'fajr',en:'Fajr Solitaire',ar:'خاتم الفجر',ln:{en:'An emerald-cut diamond on a knife-edge band.',ar:'ماسة بقطع الزمرد على حلقة رفيعة الحافة.'},metal:{en:'Platinum 950',ar:'بلاتين 950'},st:{en:'Emerald-cut diamond from 1.50 ct, graded',ar:'ماسة بقطع الزمرد من 1.50 قيراط، بشهادة'},w:{en:'approx. 5 g',ar:'نحو 5 غ'},p:6900,style:'diamond',m:'pt',s:'diamond'},
 {id:'sadaf',cat:'pearls',img:'sadaf',en:'Sadaf Hair Ornament',ar:'حلية صدف للشعر',ln:{en:'Gold petals around a pearl, worn in the hair on the henna night.',ar:'بتلات ذهبية حول لؤلؤة، تُزيّن الشعر في ليلة الحناء.'},metal:{en:'18K gold',ar:'ذهب عيار 18'},st:{en:'Cultured pearls (disclosed)',ar:'لؤلؤ مستزرع (مُعلن)'},w:{en:'approx. 12 g',ar:'نحو 12 غ'},p:690,style:'pearl',m:'k18',s:'pearl'},
 {id:'ghaws',cat:'pearls',img:'ghaws',en:'Ghaws Strand and Drops',ar:'عقد الغوص',ln:{en:'A graduated strand with matching drops, named for the dive.',ar:'عقد متدرّج مع أقراط مطابقة، باسم الغوص.'},metal:{en:'18K gold clasp',ar:'قفل من ذهب عيار 18'},st:{en:'Natural Gulf pearls when available, else cultured',ar:'لؤلؤ خليجي طبيعي متى توفّر، وإلا فمستزرع'},w:{en:'approx. 6 g gold',ar:'نحو 6 غ من الذهب'},p:2150,style:'pearl',m:'k18',s:'pearl'},
 {id:'dana',cat:'pearls',img:'dana',en:'Dana Bracelet',ar:'سوار الدانة',ln:{en:'Blush pearls on a fine gold slider, for every day.',ar:'لؤلؤ وردي على سلسلة ذهبية رفيعة، لكل يوم.'},metal:{en:'18K gold',ar:'ذهب عيار 18'},st:{en:'Cultured pearls, diamond accents',ar:'لؤلؤ مستزرع مع ألماس صغير'},w:{en:'approx. 4 g',ar:'نحو 4 غ'},p:240,style:'pearl',m:'k18',s:'pearl'},
 {id:'nizwa',cat:'silver',img:'nizwa',en:'Nizwa Hinged Bangle',ar:'سوار نزوى',ln:{en:'Granulated silver on a hinged cuff, an interior form kept alive.',ar:'فضة محبّبة على سوار بمفصل، شكلٌ من الداخل العُماني نحافظ عليه.'},metal:{en:'Sterling silver',ar:'فضة إسترلينية'},st:{en:'None, hand granulation',ar:'لا أحجار، تحبيب يدوي'},w:{en:'approx. 62 g',ar:'نحو 62 غ'},p:165,style:'heritage',m:'k21',s:'diamond'},
 {id:'hilal',cat:'silver',img:'hilal',en:'Hilal Coin Necklace',ar:'قلادة الهلال',ln:{en:'A crescent collar hung with small silver discs that chime.',ar:'طوق هلالي تتدلّى منه أقراص فضية صغيرة ترنّ.'},metal:{en:'Sterling silver',ar:'فضة إسترلينية'},st:{en:'None',ar:'لا أحجار'},w:{en:'approx. 48 g',ar:'نحو 48 غ'},p:210,style:'heritage',m:'k21',s:'pearl'},
 {id:'qurum',cat:'gold',img:'qurum',en:'Qurum Bangle',ar:'سوار القرم',ln:{en:'A slim pavé bangle with one diamond at the clasp.',ar:'سوار رفيع مرصّع بماسة واحدة عند القفل.'},metal:{en:'18K gold',ar:'ذهب عيار 18'},st:{en:'Diamonds, approx. 0.40 ct',ar:'ألماس، نحو 0.40 قيراط'},w:{en:'approx. 11 g',ar:'نحو 11 غ'},p:520,style:'diamond',m:'k18',s:'diamond'},
 {id:'jamra',cat:'gold',img:'jamra',en:'Jamra Ring',ar:'خاتم جمرة',ln:{en:'A ruby like an ember, framed in ribbed gold.',ar:'ياقوتة كالجمرة في إطار من الذهب المضلّع.'},metal:{en:'21K gold',ar:'ذهب عيار 21'},st:{en:'Ruby, approx. 0.80 ct',ar:'ياقوت، نحو 0.80 قيراط'},w:{en:'approx. 7 g',ar:'نحو 7 غ'},p:410,style:'colour',m:'k21',s:'ruby'},
 {id:'majlis',cat:'men',img:'majlis',en:'Majlis Signet',ar:'خاتم المجلس',ln:{en:'A man’s silver ring with a grey agate. Misbaha with silver fittings to match, on request.',ar:'خاتم رجالي من الفضة بحجر عقيق رمادي، ومسبحة بزخارف فضية مطابقة عند الطلب.'},metal:{en:'Sterling silver (men’s pieces are made in silver)',ar:'فضة إسترلينية (نصنع قطع الرجال من الفضة)'},st:{en:'Agate',ar:'عقيق'},w:{en:'approx. 14 g',ar:'نحو 14 غ'},p:95,style:null},
];
const SVC=[
 {en:'Bespoke design',ar:'تصميم حسب الطلب',d:{en:'A sketch at the majlis table, a wax or 3D model in your hand, then gold. Six to ten weeks.',ar:'رسم على طاولة المجلس، ثم نموذج من الشمع أو بالطباعة ثلاثية الأبعاد بين أيديكم، ثم الذهب. من ستة إلى عشرة أسابيع.'},p:450},
 {en:'Heirloom redesign',ar:'إعادة تصميم المجوهرات الموروثة',d:{en:'We weigh, test and photograph family gold in front of you and credit it at the day’s rate (sample).',ar:'نزن ذهب العائلة ونفحصه ونصوّره أمامكم، ونحتسبه بسعر اليوم (مثال).'},p:120,plus:{en:'+ metal',ar:'+ المعدن'}},
 {en:'Cleaning and polishing',ar:'التنظيف والتلميع',d:{en:'Free for pieces from our house, while you have coffee.',ar:'مجانًا لقطع دارنا، بينما تحتسون القهوة.'},p:8},
 {en:'Resizing',ar:'تعديل المقاس',d:{en:'Rings and bangles, usually within three working days.',ar:'للخواتم والأساور، عادةً خلال ثلاثة أيام عمل.'},p:15},
 {en:'Certification and valuation',ar:'الشهادات والتقييم',d:{en:'Independent grading reports and insurance valuations (sample service).',ar:'تقارير تصنيف مستقلة وتقييمات للتأمين (خدمة تجريبية).'},p:35},
 {en:'Gifts for Eid and weddings',ar:'هدايا العيد والأعراس',d:{en:'Wrapped in our linen box with a handwritten card, delivered in Muscat.',ar:'تُغلّف في علبتنا الكتانية مع بطاقة بخط اليد، وتُوصَل داخل مسقط.'},p:0},
];
const PATHS=[
 {en:'Engagement piece',ar:'هدية الخطوبة',p:650,d:{en:'One statement ring or pair of earrings, chosen in a single viewing.',ar:'خاتم مميّز أو زوج أقراط، يُختار في معاينة واحدة.'},li:[{en:'One private viewing',ar:'معاينة خاصة واحدة'},{en:'Sizing included',ar:'ضبط المقاس مشمول'}],pre:{pieces:['ring'],style:'diamond',metal:'k18',stone:'diamond'}},
 {en:'Wedding suite',ar:'طقم العرس',p:4800,hi:true,tag:{en:'Most chosen',ar:'الأكثر اختيارًا'},d:{en:'Necklace, earrings, bangles and ring, matched and fitted for the day.',ar:'قلادة وأقراط وأساور وخاتم، متناسقة ومضبوطة ليوم العرس.'},li:[{en:'Two viewings, one with family',ar:'معاينتان، إحداهما مع العائلة'},{en:'Hair ornament design included',ar:'تصميم حلية الرأس مشمول'},{en:'Final fitting a week before',ar:'قياس أخير قبل أسبوع'}],pre:{pieces:['necklace','earrings','bracelet','ring'],style:'diamond',metal:'k21',stone:'diamond'}},
 {en:'Heirloom suite',ar:'طقم الإرث',p:2400,plus:{en:'+ your gold',ar:'+ ذهبكم'},d:{en:'Your family’s gold, redrawn into a new suite you will pass on.',ar:'ذهب عائلتكم، يُعاد رسمه في طقم جديد تورّثونه.'},li:[{en:'Weighed and receipted in front of you',ar:'يُوزن ويُوثّق أمامكم'},{en:'Old forms kept where you wish',ar:'نحافظ على الأشكال القديمة كما تشاؤون'}],pre:{pieces:['necklace','earrings','bracelet'],style:'heritage',metal:'k21',stone:'pearl'}},
];
const QUOTES=[
 {en:'We came with my grandmother’s bangles and left with a drawing that kept every one of them. She cried at the fitting.',ar:'جئنا بأساور جدتي وخرجنا برسمٍ حافظ على كل واحدة منها. بكت جدتي عند القياس.',who:{en:'Shaikha A., Al Khuwair',ar:'شيخة أ.، الخوير'}},
 {en:'The ladies-only viewing meant my mother and aunts could take their time. Nobody pushed, and the coffee kept coming.',ar:'المعاينة للسيدات فقط أتاحت لوالدتي وخالاتي أن يأخذن وقتهن. لم يستعجلنا أحد، والقهوة لم تنقطع.',who:{en:'Maryam S., Seeb',ar:'مريم س.، السيب'}},
 {en:'I asked for a silver ring for myself and pearls for my wife. They explained natural and cultured before I thought to ask.',ar:'طلبت خاتمًا فضيًا لي ولؤلؤًا لزوجتي. شرحوا الفرق بين الطبيعي والمستزرع قبل أن أسأل.',who:{en:'Khalid R., Bawshar',ar:'خالد ر.، بوشر'}},
];
const FAQ=[
 {q:{en:'Which karats do you sell?',ar:'ما الأعيرة المتوفرة لديكم؟'},a:{en:'22K, 21K and 18K gold, and 950 platinum. 21K is the most requested for Gulf bridal sets for its deeper colour; 18K holds diamonds and coloured stones most securely. Every gold piece is hallmarked for its karat (sample).',ar:'ذهب عيار 22 و21 و18، وبلاتين 950. عيار 21 هو الأكثر طلبًا لأطقم العرائس في الخليج للونه الأعمق، وعيار 18 هو الأمتن لتثبيت الألماس والأحجار الملوّنة. كل قطعة ذهبية مدموغة بعيارها (مثال).'}},
 {q:{en:'Do your diamonds come with certificates?',ar:'هل يأتي الألماس بشهادات؟'},a:{en:'Diamonds of 0.30 ct and above come with a grading report from an independent laboratory. Smaller stones are described on our own certificate, with weight, colour and clarity ranges (sample policy for this demo).',ar:'يأتي الألماس من 0.30 قيراط فما فوق بتقرير تصنيف من مختبر مستقل. وتُوصف الأحجار الأصغر في شهادتنا الخاصة بوزنها ونطاق لونها ونقائها (سياسة تجريبية لهذا العرض).'}},
 {q:{en:'Is VAT included in your prices?',ar:'هل الأسعار شاملة ضريبة القيمة المضافة؟'},a:{en:'Oman applies VAT at 5% on most goods, and the jewellery prices on this site include it (sample). Investment gold bars and coins are treated differently under the VAT law, so ask us before you buy bullion.',ar:'تُطبّق سلطنة عُمان ضريبة القيمة المضافة بنسبة 5% على معظم السلع، وأسعار المجوهرات في هذا الموقع شاملة لها (مثال). أما سبائك وعملات الذهب الاستثمارية فلها معاملة مختلفة في قانون الضريبة، فاسألونا قبل شرائها.'}},
 {q:{en:'How long does a bespoke piece take?',ar:'كم يستغرق تصنيع قطعة حسب الطلب؟'},a:{en:'Six to ten weeks from the drawing you approve. A full bridal suite usually needs about twelve weeks, so we suggest starting three months before the wedding.',ar:'من ستة إلى عشرة أسابيع من الرسم الذي توافقون عليه. أما طقم العروس الكامل فيحتاج عادةً نحو اثني عشر أسبوعًا، لذا ننصح بالبدء قبل العرس بثلاثة أشهر.'}},
 {q:{en:'Can you redesign my family’s jewellery?',ar:'هل يمكنكم إعادة تصميم مجوهرات العائلة؟'},a:{en:'Yes. We weigh, test and photograph every piece in front of you, give you a written receipt, and credit the metal at the day’s rate against the new design (sample). A piece with meaning can be kept whole and set into the new one.',ar:'نعم. نزن كل قطعة ونفحصها ونصوّرها أمامكم، ونعطيكم إيصالًا مكتوبًا، ونحتسب المعدن بسعر اليوم من قيمة التصميم الجديد (مثال). ويمكن الإبقاء على قطعة عزيزة كما هي وتركيبها في التصميم الجديد.'}},
 {q:{en:'Are your pearls natural or cultured?',ar:'هل اللؤلؤ لديكم طبيعي أم مستزرع؟'},a:{en:'Both, and we always tell you which in writing. Natural Gulf pearls are rare and priced individually; cultured pearls are matched for lustre and size.',ar:'كلاهما، ونذكر لكم النوع كتابيًا دائمًا. اللؤلؤ الخليجي الطبيعي نادر ويُسعّر لكل حبة على حدة، أما المستزرع فنطابقه حسب البريق والحجم.'}},
 {q:{en:'Do you make pieces for men?',ar:'هل تصنعون قطعًا للرجال؟'},a:{en:'Yes, in silver: rings with agate and other stones, cufflinks, and misbaha with silver fittings. We make men’s pieces in silver rather than gold, as most of our clients prefer.',ar:'نعم، من الفضة: خواتم بالعقيق وأحجار أخرى، وأزرار أكمام، ومسابح بزخارف فضية. نصنع قطع الرجال من الفضة لا من الذهب، كما يفضّل أغلب عملائنا.'}},
 {q:{en:'What are your hours in Ramadan and Eid?',ar:'ما أوقات العمل في رمضان والعيد؟'},a:{en:'In Ramadan we open 10:00–14:00 and again 20:30–00:30 after iftar. Eid hours are posted a week ahead. Both are samples for this demo.',ar:'في رمضان نفتح من 10:00 إلى 14:00، ثم من 20:30 إلى 00:30 بعد الإفطار. ونعلن أوقات العيد قبل أسبوع. وكلاهما أمثلة لهذا العرض.'}},
];
const HOURS=[
 {d:{en:'Saturday to Thursday',ar:'السبت إلى الخميس'},h:'10:00–13:00 · 16:30–22:00'},
 {d:{en:'Friday',ar:'الجمعة'},h:{en:'16:30–22:00',ar:'16:30–22:00'}},
 {d:{en:'Ramadan (sample)',ar:'رمضان (مثال)'},h:{en:'10:00–14:00 · 20:30–00:30',ar:'10:00–14:00 · 20:30–00:30'}},
 {d:{en:'Eid',ar:'العيد'},h:{en:'announced a week ahead',ar:'تُعلن قبل أسبوع'}},
];
const PURP=[{k:'bridal',en:'A bridal set',ar:'طقم عروس'},{k:'high',en:'High jewellery',ar:'مجوهرات فاخرة'},{k:'pearls',en:'Pearls',ar:'اللؤلؤ'},{k:'heirloom',en:'Heirloom redesign',ar:'إعادة تصميم مجوهرات موروثة'},{k:'gift',en:'An Eid or wedding gift',ar:'هدية عيد أو عرس'},{k:'men',en:'Men’s silver',ar:'فضة رجالية'},{k:'other',en:'Something else',ar:'أمر آخر'}];
const AREAS=['Al Qurum|القرم','Shatti Al Qurum|شاطئ القرم','Al Khuwair|الخوير','Madinat Sultan Qaboos|مدينة السلطان قابوس','Al Mouj|الموج','Al Ghubra|الغبرة','Bawshar|بوشر','Seeb|السيب','Muttrah|مطرح','Ruwi|روي','Al Amerat|العامرات'].map(s=>{const[a,b]=s.split('|');return{en:a,ar:b}});
const BLANG=[{en:'English',ar:'الإنجليزية'},{en:'Arabic',ar:'العربية'}];
const KAR=[{k:'k24',en:'24K',ar:'عيار 24',sub:{en:'bullion reference',ar:'مرجع السبائك'}},{k:'k22',en:'22K',ar:'عيار 22',sub:{en:'916',ar:'916'}},{k:'k21',en:'21K',ar:'عيار 21',sub:{en:'875',ar:'875'}},{k:'k18',en:'18K',ar:'عيار 18',sub:{en:'750',ar:'750'}},{k:'pt',en:'Platinum',ar:'بلاتين',sub:{en:'950',ar:'950'}}];

/* ---------------- toast / dialogs ---------------- */
let toastT=0;function toast(s){const e=$('#toast');e.textContent=s;e.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>e.classList.remove('on'),2600)}
let lastFocus=null;
function openD(id){const d=$('#'+id);if(!d)return;$$('dialog[open]').forEach(x=>{if(x!==d)x.close()});if(d.open)return;lastFocus=document.activeElement;try{d.showModal()}catch(e){d.setAttribute('open','')}mbarSync()}
$$('dialog').forEach(d=>{d.addEventListener('click',e=>{if(e.target===d||e.target.closest('[data-close]'))d.close()});d.addEventListener('close',()=>{mbarSync();if(lastFocus&&document.contains(lastFocus)&&!lastFocus.closest('dialog'))lastFocus.focus({preventScroll:true})})});
$('#menuB').addEventListener('click',()=>openD('dMenu'));
$$('#dMenu a').forEach(a=>a.addEventListener('click',()=>$('#dMenu').close()));
async function copyTxt(s){try{await navigator.clipboard.writeText(s);return true}catch(e){try{const ta=document.createElement('textarea');ta.value=s;ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();const ok=document.execCommand('copy');ta.remove();return ok}catch(e2){return false}}}
$$('[data-copy]').forEach(b=>b.addEventListener('click',()=>{copyTxt(b.dataset.copy);toast(t('copiedH'))}));

/* ---------------- WhatsApp preview ---------------- */
let waKind=null,waArg=null,waTxt='';
function waMsg(kind,arg){if(kind==='comp'){const s=summary();return t('waComp',s.pieces,s.style,s.metal,s.stone,s.total,s.w)}if(kind==='piece'){const c=COL.find(x=>x.id===arg);return t('waPiece',L(c),t('from')+' '+omr(c.p))}return t('waVisit')}
function openWa(kind,arg){waKind=kind;waArg=arg;waTxt=waMsg(kind,arg);$('#waMsg').textContent=waTxt;openD('dWa');SFX.pick()}
$('#waCopy').addEventListener('click',async()=>{await copyTxt(waTxt);toast(t('copied'))});
document.addEventListener('click',e=>{const b=e.target.closest('[data-wa]');if(b){e.preventDefault();openWa(b.dataset.wa)}});

/* ---------------- collections ---------------- */
let cat='all';
function rChips(){$('#chips').innerHTML=CATS.map(c=>`<button type="button" class="chip" data-cat="${c.k}" aria-pressed="${c.k===cat}">${c.k==='all'?t('all'):L(c)}</button>`).join('')}
function catName(k){return L(CATS.find(c=>c.k===k))}
function rGrid(){const list=COL.filter(c=>cat==='all'||c.cat===cat);const g=$('#grid');g.classList.toggle('filtered',cat!=='all');
 g.innerHTML=list.map(c=>`<article class="card" data-id="${c.id}"><figure><img src="assets/p/${c.img}.webp" alt="" width="720" height="900" loading="lazy" decoding="async"><span class="cat">${catName(c.cat)}</span></figure><div class="meta"><h3><button type="button" class="cb" data-id="${c.id}" aria-haspopup="dialog">${lang==='ar'?c.ar:c.en}</button></h3><span class="an" lang="${lang==='ar'?'en':'ar'}">${lang==='ar'?c.en:c.ar}</span></div><p class="ln">${L(c.ln)}</p><p class="pr tab">${t('from')} ${omr(c.p)} <span>${t('incl')} · ${t('smp')}</span></p></article>`).join('')}
$('#chips').addEventListener('click',e=>{const b=e.target.closest('[data-cat]');if(!b)return;cat=b.dataset.cat;rChips();rGrid();SFX.tick()});
let curPiece=null;
function rQv(id){const c=COL.find(x=>x.id===id);curPiece=id;$('#qvH').textContent=L(c);
 $('#qvB').innerHTML=`<img src="assets/p/${c.img}.webp" alt="${L(c.ln).replace(/"/g,'&quot;')}" width="720" height="900"><p class="cap" style="margin-top:8px">${t('qvCap')}</p><p class="an" lang="${lang==='ar'?'en':'ar'}">${lang==='ar'?c.en:c.ar}</p><p style="margin-top:6px;color:var(--ink2)">${L(c.ln)}</p>
 <dl><dt>${t('qvMetal')}</dt><dd>${L(c.metal)}</dd><dt>${t('qvStones')}</dt><dd>${L(c.st)}</dd><dt>${t('qvW')}</dt><dd>${L(c.w)}</dd><dt>${t('qvP')}</dt><dd class="tab">${omr(c.p)}</dd></dl>
 <div class="acts"><button type="button" class="btn" data-qv="book">${t('qvBook')}</button><button type="button" class="btn ghost" data-qv="wa">${t('qvAsk')}</button>${c.style?`<button type="button" class="btn ghost" data-qv="comp">${t('qvComp')}</button>`:''}</div>`}
$('#grid').addEventListener('click',e=>{const b=e.target.closest('.card');if(!b)return;rQv(b.dataset.id);openD('dQv');SFX.pick()});
$('#qvB').addEventListener('click',e=>{const b=e.target.closest('[data-qv]');if(!b)return;const c=COL.find(x=>x.id===curPiece);const k=b.dataset.qv;
 if(k==='wa'){openWa('piece',c.id);return}
 $('#dQv').close();
 if(k==='book'){prefill({purpose:c.cat==='men'?'men':c.cat==='pearls'?'pearls':c.cat==='high'?'high':c.cat==='bridal'?'bridal':'other',note:t('pieceNote',L(c))})}
 if(k==='comp'){S.style=c.style;S.metal=c.m;S.stone=c.s;syncCtl();draw();$('#compose').scrollIntoView({behavior:reduce?'auto':'smooth'})}});

/* ---------------- composer ---------------- */
const DEF={pieces:['necklace','earrings','bracelet','ring'],style:'diamond',metal:'k21',stone:'diamond'};
let S=JSON.parse(JSON.stringify(DEF));
function rCtl(){
 $('#oPieces').innerHTML=PIECES.map(p=>`<label class="opt chk"><input type="checkbox" name="pc" value="${p.k}" id="pc-${p.k}"><span>${L(p)}</span></label>`).join('');
 $('#oStyle').innerHTML=STYLES.map(s=>`<label class="opt big"><input type="radio" name="st" value="${s.k}" id="st-${s.k}"><span>${L(s)}<small>${L(s.sub)}</small></span></label>`).join('');
 $('#oMetal').innerHTML=METALS.map(m=>`<label class="opt"><input type="radio" name="mt" value="${m.k}" id="mt-${m.k}"><span><i class="sw" style="background:linear-gradient(135deg,${m.stops[0]},${m.stops[1]} 55%,${m.stops[2]})"></i>${L(m)}</span></label>`).join('');
 $('#oStone').innerHTML=STONES.map(s=>`<label class="opt"><input type="radio" name="sn" value="${s.k}" id="sn-${s.k}"><span><i class="sw" style="background:${s.c}"></i>${L(s)}</span></label>`).join('');
 syncCtl()}
function syncCtl(){$$('#oPieces input').forEach(i=>i.checked=S.pieces.includes(i.value));$$('#oStyle input').forEach(i=>i.checked=i.value===S.style);$$('#oMetal input').forEach(i=>i.checked=i.value===S.metal);$$('#oStone input').forEach(i=>i.checked=i.value===S.stone)}
$('#ctl').addEventListener('change',e=>{const i=e.target;if(i.name==='pc'){const on=$$('#oPieces input').filter(x=>x.checked).map(x=>x.value);if(!on.length){i.checked=true;toast(t('keepOne'));SFX.warn();return}S.pieces=PIECES.map(p=>p.k).filter(k=>on.includes(k))}
 else if(i.name==='st')S.style=i.value;else if(i.name==='mt')S.metal=i.value;else if(i.name==='sn')S.stone=i.value;draw();SFX.pick()});

/* SVG drawing */
const NS='http://www.w3.org/2000/svg';const svg=$('#traySvg');
function rnd(seed){let s=seed;return()=>{s=(s*16807)%2147483647;return(s-1)/2147483646}}
const f1=v=>Math.round(v*10)/10;
function stoneFill(k){return k==='diamond'?'url(#gDia)':k==='pearl'?'url(#gPearl)':k==='emerald'?'url(#gEm)':'url(#gRu)'}
let spk=[];
function gem(x,y,r,k,o={}){let s='';if(k==='pearl'){s+=`<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="url(#gPearl)"/>`}else{s+=`<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r+1.4)}" fill="url(#gM)"/><circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${stoneFill(k)}"/>`;if(k==='diamond'&&r>2.6){s+=`<path d="M${f1(x-r*.55)} ${f1(y)}L${f1(x)} ${f1(y-r*.55)}L${f1(x+r*.55)} ${f1(y)}L${f1(x)} ${f1(y+r*.55)}Z" fill="none" stroke="rgba(255,255,255,.55)" stroke-width=".6"/>`}if(!o.nospk&&k!=='pearl')spk.push([x-r*.3,y-r*.4,Math.max(3,r*.9)])}return s}
function pear(x,y,w,h,k){const top=y,bot=y+h;let s='';if(k==='pearl')return `<ellipse cx="${x}" cy="${f1(y+h*.58)}" rx="${f1(w*.5)}" ry="${f1(h*.48)}" fill="url(#gPearl)"/>`;
 s+=`<path d="M${x} ${f1(top-1.6)}C${f1(x+w*.62)} ${f1(top+h*.45)} ${f1(x+w*.62)} ${f1(bot+1.6)} ${x} ${f1(bot+1.6)}C${f1(x-w*.62)} ${f1(bot+1.6)} ${f1(x-w*.62)} ${f1(top+h*.45)} ${x} ${f1(top-1.6)}Z" fill="url(#gM)"/>`;
 s+=`<path d="M${x} ${top}C${f1(x+w*.55)} ${f1(top+h*.45)} ${f1(x+w*.55)} ${bot} ${x} ${bot}C${f1(x-w*.55)} ${bot} ${f1(x-w*.55)} ${f1(top+h*.45)} ${x} ${top}Z" fill="${stoneFill(k)}"/>`;
 if(k==='diamond')s+=`<path d="M${x} ${f1(top+h*.2)}L${f1(x+w*.28)} ${f1(top+h*.62)}L${x} ${f1(bot-h*.08)}L${f1(x-w*.28)} ${f1(top+h*.62)}Z" fill="none" stroke="rgba(255,255,255,.6)" stroke-width=".7"/>`;spk.push([x,top+h*.55,Math.max(4,w*.6)]);return s}
function granules(cx,cy,r,n,gr){let s='';for(let i=0;i<n;i++){const a=i/n*Math.PI*2;s+=`<circle cx="${f1(cx+Math.cos(a)*r)}" cy="${f1(cy+Math.sin(a)*r)}" r="${gr}" fill="url(#gM)"/>`}return s}
function fil(cx,cy,r){/* filigree flower: wire rim, six looped petals, one granule */let s=`<circle cx="${f1(cx)}" cy="${f1(cy)}" r="${r}" fill="none" stroke="url(#gM)" stroke-width="1.8"/>`;for(let i=0;i<6;i++){const a=i*60;s+=`<ellipse cx="${f1(cx+r*.47)}" cy="${f1(cy)}" rx="${f1(r*.4)}" ry="${f1(r*.2)}" transform="rotate(${a} ${f1(cx)} ${f1(cy)})" fill="none" stroke="url(#gM)" stroke-width="1"/>`}s+=`<circle cx="${f1(cx)}" cy="${f1(cy)}" r="2.3" fill="url(#gM)"/>`;return s}
const NK=t=>{const a=Math.PI*(1-t);return[400+185*Math.cos(a),150+175*Math.sin(a)]};
function necklace(st,k){let s='';const chain=()=>{let d='M265 98L'+NK(0).map(f1).join(' ');for(let i=1;i<=60;i++)d+='L'+NK(i/60).map(f1).join(' ');d+='L535 98';return `<path d="${d}" fill="none" stroke="url(#gM)" stroke-width="1.8"/>`};
 if(st==='heritage'){s+=chain();for(let i=1;i<14;i++){const[x,y]=NK(i/14);s+=fil(x,y,10.5)}
  s+=`<rect x="374" y="334" width="52" height="34" rx="5" fill="url(#gM)"/><rect x="379" y="339" width="42" height="24" rx="3" fill="none" stroke="rgba(60,35,5,.45)" stroke-width="1"/>`;for(let i=0;i<9;i++)s+=`<circle cx="${383+i*4.25}" cy="366" r="1.3" fill="rgba(255,240,200,.7)"/>`;
  s+=gem(400,351,6,k);for(let i=0;i<5;i++){const x=380+i*10;s+=`<line x1="${x}" y1="368" x2="${x}" y2="${384+(i%2)*6}" stroke="url(#gM)" stroke-width="1.2"/><circle cx="${x}" cy="${387+(i%2)*6}" r="3.2" fill="url(#gM)"/>`}}
 else if(st==='diamond'){s+=chain();const n=29;for(let i=2;i<n-1;i++){const tt=i/n,[x,y]=NK(tt);const r=2.6+4.6*Math.pow(Math.sin(Math.PI*tt),2.2);let kk='diamond';if(k==='pearl'&&i%2)kk='pearl';if((k==='emerald'||k==='ruby')&&i%4===2)kk=k;s+=gem(x,y,r,kk)}
  s+=`<line x1="400" y1="332" x2="400" y2="340" stroke="url(#gM)" stroke-width="1.6"/>`+pear(400,340,24,34,k)}
 else if(st==='pearl'){s+=`<path d="M265 98L${NK(0).map(f1).join(' ')}M${NK(1).map(f1).join(' ')}L535 98" stroke="url(#gM)" stroke-width="1.6" fill="none"/>`;const n=34;for(let i=0;i<=n;i++){const tt=i/n,[x,y]=NK(tt);s+=`<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(5.6+1.4*Math.sin(Math.PI*tt))}" fill="url(#gPearl)"/>`}
  s+=`<rect x="257" y="92" width="16" height="9" rx="3" fill="url(#gM)"/><rect x="527" y="92" width="16" height="9" rx="3" fill="url(#gM)"/>`+`<circle cx="400" cy="337" r="3" fill="url(#gM)"/>`+pear(400,342,22,30,k==='diamond'?'diamond':k)}
 else{s+=chain();const n=13;for(let i=1;i<n;i++){const tt=i/n,[x,y]=NK(tt);const a=Math.atan2(y-150,x-400);const big=i%2===0;s+=`<g transform="rotate(${f1(a*180/Math.PI-90)} ${f1(x)} ${f1(y)})"><ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${big?10:7.5}" ry="${big?13:9.5}" fill="url(#gM)"/>${big?`<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="6.5" ry="9" fill="${stoneFill(k)}"/>`:`<circle cx="${f1(x)}" cy="${f1(y)}" r="3.4" fill="url(#gDia)"/>`}</g>`;if(big&&k!=='pearl')spk.push([x-2,y-3,5])}
  for(let i=-1;i<=1;i++){const x=400+i*22,y=332-Math.abs(i)*6;s+=`<line x1="${x}" y1="${y}" x2="${x}" y2="${y+12}" stroke="url(#gM)" stroke-width="1.3"/>`+pear(x,y+12,i?14:20,i?20:28,k)}}
 return s}
function earring(cx,cy,st,k){let s='';
 if(st==='heritage'){s+=`<circle cx="${cx}" cy="${cy}" r="5" fill="url(#gM)"/><path d="M${cx-26} ${cy+14}A27 27 0 0 0 ${cx+26} ${cy+14}A21 21 0 0 1 ${cx-26} ${cy+14}Z" fill="url(#gM)"/><line x1="${cx}" y1="${cy+4}" x2="${cx}" y2="${cy+18}" stroke="url(#gM)" stroke-width="1.4"/>`+granules(cx,cy+30,19,11,1.2)+gem(cx,cy+34,4.2,k);for(let i=-2;i<=2;i++){const x=cx+i*9,y=cy+40-Math.abs(i)*3;s+=`<line x1="${x}" y1="${y}" x2="${x}" y2="${y+14}" stroke="url(#gM)" stroke-width="1"/><circle cx="${x}" cy="${y+16}" r="2.6" fill="url(#gM)"/>`}}
 else if(st==='diamond'){s+=gem(cx,cy,5.5,k==='pearl'?'diamond':k==='diamond'?'diamond':k);for(let i=1;i<=3;i++)s+=`<line x1="${cx}" y1="${cy+i*11-5}" x2="${cx}" y2="${cy+i*11}" stroke="url(#gM)" stroke-width="1.2"/>`+gem(cx,cy+i*11+3,2.8+i*.4,'diamond');s+=pear(cx,cy+50,18,26,k)}
 else if(st==='pearl'){s+=`<circle cx="${cx}" cy="${cy}" r="6.5" fill="url(#gPearl)"/><line x1="${cx}" y1="${cy+6}" x2="${cx}" y2="${cy+22}" stroke="url(#gM)" stroke-width="1.4"/>`+(k==='pearl'?'':gem(cx,cy+18,3.6,k))+`<ellipse cx="${cx}" cy="${cy+38}" rx="11" ry="14" fill="url(#gPearl)"/>`}
 else{s+=gem(cx,cy,4.5,'diamond')+`<ellipse cx="${cx}" cy="${cy+24}" rx="13" ry="17" fill="url(#gM)"/><ellipse cx="${cx}" cy="${cy+24}" rx="9" ry="13" fill="${stoneFill(k)}"/>`;for(let i=-1;i<=1;i++)s+=`<line x1="${cx+i*9}" y1="${cy+40}" x2="${cx+i*9}" y2="${cy+50}" stroke="url(#gM)" stroke-width="1"/>`+gem(cx+i*9,cy+54,3,k==='pearl'?'pearl':'diamond');if(k!=='pearl')spk.push([cx-3,cy+20,6])}
 return s}
function bracelet(st,k){const cx=232,cy=468;let s='';
 if(st==='heritage'){for(let j=0;j<2;j++){const ox=j*30,oy=j*-10;s+=`<ellipse cx="${cx+ox}" cy="${cy+oy}" rx="74" ry="44" fill="none" stroke="url(#gM)" stroke-width="10"/><ellipse cx="${cx+ox}" cy="${cy+oy}" rx="74" ry="44" fill="none" stroke="rgba(255,238,195,.6)" stroke-width="2.2" stroke-linecap="round" stroke-dasharray="0.1 5.2"/><ellipse cx="${cx+ox}" cy="${cy+oy}" rx="78" ry="48" fill="none" stroke="rgba(60,35,5,.35)" stroke-width=".8"/><ellipse cx="${cx+ox}" cy="${cy+oy}" rx="70" ry="40" fill="none" stroke="rgba(60,35,5,.35)" stroke-width=".8"/>`}s+=`<rect x="${cx+68}" y="${cy-20}" width="10" height="20" rx="3" fill="url(#gM)"/>`+gem(cx+30,cy-56,4,k)}
 else if(st==='diamond'){const n=34;s+=`<ellipse cx="${cx}" cy="${cy}" rx="72" ry="44" fill="none" stroke="url(#gM)" stroke-width="7"/>`;for(let i=0;i<n;i++){const a=i/n*Math.PI*2;let kk=(k==='emerald'||k==='ruby')&&i%3===0?k:'diamond';if(k==='pearl'&&i%3===0)kk='pearl';s+=gem(cx+Math.cos(a)*72,cy+Math.sin(a)*44,3.1,kk,{nospk:i%4!==0})}}
 else if(st==='pearl'){const n=38;for(let i=0;i<n;i++){const a=i/n*Math.PI*2;s+=`<circle cx="${f1(cx+Math.cos(a)*70)}" cy="${f1(cy+Math.sin(a)*42)}" r="5.4" fill="url(#gPearl)"/>`}s+=`<rect x="${cx+62}" y="${cy-7}" width="16" height="14" rx="4" fill="url(#gM)"/>`+(k==='pearl'?'':gem(cx+70,cy,3.4,k))}
 else{for(let j=0;j<3;j++){const oy=j*-9;s+=`<ellipse cx="${cx+j*14}" cy="${cy+oy}" rx="72" ry="44" fill="none" stroke="url(#gM)" stroke-width="5"/>`}for(let i=0;i<5;i++){const a=Math.PI*(.35+i*.075);s+=gem(cx+28+Math.cos(a)*72,cy-18+Math.sin(a)*44,4.6,k)}}
 return s}
function ring(st,k){const cx=575,cy=478;let s='';
 if(st==='heritage'){s+=`<ellipse cx="${cx}" cy="${cy}" rx="36" ry="25" fill="none" stroke="url(#gM)" stroke-width="9"/><ellipse cx="${cx}" cy="${cy-30}" rx="22" ry="15" fill="url(#gM)"/>`+granules(cx,cy-30,17,14,1.5)+gem(cx,cy-31,6.5,k)}
 else if(st==='diamond'){s+=`<ellipse cx="${cx}" cy="${cy}" rx="34" ry="23" fill="none" stroke="url(#gM)" stroke-width="4"/>`;if(k==='pearl')s+=`<circle cx="${cx}" cy="${cy-30}" r="11" fill="url(#gPearl)"/>`;else{s+=`<path d="M${cx-10} ${cy-22}L${cx-12} ${cy-40}M${cx+10} ${cy-22}L${cx+12} ${cy-40}" stroke="url(#gM)" stroke-width="2"/><rect x="${cx-12}" y="${cy-44}" width="24" height="18" rx="2.5" fill="url(#gM)"/><rect x="${cx-10}" y="${cy-42}" width="20" height="14" rx="1.6" fill="${stoneFill(k)}"/><rect x="${cx-6}" y="${cy-39}" width="12" height="8" fill="none" stroke="rgba(255,255,255,.5)" stroke-width=".6"/>`;spk.push([cx-3,cy-38,7])}}
 else if(st==='pearl'){s+=`<ellipse cx="${cx}" cy="${cy}" rx="34" ry="23" fill="none" stroke="url(#gM)" stroke-width="4.5"/><circle cx="${cx}" cy="${cy-30}" r="13" fill="url(#gPearl)"/>`+(k==='pearl'?'':gem(cx-17,cy-22,3.2,k)+gem(cx+17,cy-22,3.2,k))}
 else{s+=`<ellipse cx="${cx}" cy="${cy}" rx="34" ry="23" fill="none" stroke="url(#gM)" stroke-width="5"/>`+granules(cx,cy-30,16,16,2.2).replace(/url\(#gM\)/g,'url(#gDia)')+`<ellipse cx="${cx}" cy="${cy-30}" rx="13" ry="10.5" fill="url(#gM)"/><ellipse cx="${cx}" cy="${cy-30}" rx="10.5" ry="8.5" fill="${stoneFill(k)}"/>`;if(k!=='pearl')spk.push([cx-3,cy-33,7])}
 return s}
function hair(st,k){let s='';const band=(w)=>`<path d="M285 64Q400 96 515 64" fill="none" stroke="url(#gM)" stroke-width="${w}"/>`;
 const B=t=>{const u=1-t;return[u*u*285+2*u*t*400+t*t*515,u*u*64+2*u*t*96+t*t*64]};
 if(st==='heritage'){s+=band(1.6);for(let i=1;i<10;i++){const[x,y]=B(i/10);s+=`<circle cx="${f1(x)}" cy="${f1(y)}" r="5" fill="url(#gM)"/>`+granules(x,y,6.8,8,.9)}s+=`<line x1="400" y1="80" x2="400" y2="94" stroke="url(#gM)" stroke-width="1.3"/>`+fil(400,108,13)+gem(400,108,4,k)}
 else if(st==='diamond'){s+=band(1.4);for(let i=1;i<16;i++){const[x,y]=B(i/16);s+=gem(x,y,2.4+1.6*Math.sin(Math.PI*i/16),k==='pearl'&&i%2?'pearl':'diamond',{nospk:i%3!==0})}s+=`<line x1="400" y1="82" x2="400" y2="90" stroke="url(#gM)" stroke-width="1.3"/>`+pear(400,90,16,24,k)}
 else if(st==='pearl'){for(let i=0;i<=22;i++){const[x,y]=B(i/22);s+=`<circle cx="${f1(x)}" cy="${f1(y)}" r="4" fill="url(#gPearl)"/>`}s+=`<line x1="400" y1="84" x2="400" y2="94" stroke="url(#gM)" stroke-width="1.3"/>`+pear(400,94,15,22,k==='diamond'?'pearl':k)}
 else{s+=band(3);for(let i=1;i<8;i++){const[x,y]=B(i/8);s+=gem(x,y,i===4?6:3.4,i%2?'diamond':k,{nospk:i!==4})}s+=`<line x1="400" y1="86" x2="400" y2="94" stroke="url(#gM)" stroke-width="1.3"/>`+pear(400,94,16,22,k)}
 return s}
function defs(){const m=METALS.find(x=>x.k===S.metal);const st=m.stops;
 return `<defs><radialGradient id="vel" cx="38%" cy="28%" r="85%"><stop offset="0" stop-color="#1c524f"/><stop offset=".55" stop-color="#113b3a"/><stop offset="1" stop-color="#071a1b"/></radialGradient>
 <pattern id="nap" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><rect width="6" height="6" fill="none"/><line x1="0" y1="0" x2="0" y2="6" stroke="rgba(255,255,255,.022)" stroke-width="2"/></pattern>
 <linearGradient id="gM" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="180" y2="120" spreadMethod="reflect"><stop offset="0" stop-color="${st[2]}"/><stop offset=".3" stop-color="${st[1]}"/><stop offset=".48" stop-color="${st[0]}"/><stop offset=".56" stop-color="${st[3]}"/><stop offset=".8" stop-color="${st[1]}"/><stop offset="1" stop-color="${st[4]}"/></linearGradient>
 <radialGradient id="gPearl" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#fffdf8"/><stop offset=".35" stop-color="#f1e6d6"/><stop offset=".75" stop-color="#cdbda8"/><stop offset="1" stop-color="#8f8270"/></radialGradient>
 <radialGradient id="gDia" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#ffffff"/><stop offset=".4" stop-color="#e3edf2"/><stop offset=".75" stop-color="#9fb4bf"/><stop offset="1" stop-color="#5f7480"/></radialGradient>
 <radialGradient id="gEm" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#7fe0b4"/><stop offset=".45" stop-color="#1f8a5e"/><stop offset="1" stop-color="#0b3d29"/></radialGradient>
 <radialGradient id="gRu" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#ff8b9a"/><stop offset=".45" stop-color="#b3172f"/><stop offset="1" stop-color="#4f0612"/></radialGradient>
 <radialGradient id="key" cx="30%" cy="20%" r="70%"><stop offset="0" stop-color="rgba(255,236,200,.16)"/><stop offset="1" stop-color="rgba(255,236,200,0)"/></radialGradient>
 <linearGradient id="sweep" x1="0" y1="0" x2="1" y2=".3"><stop offset="0" stop-color="rgba(255,240,210,0)"/><stop offset=".5" stop-color="rgba(255,240,210,.09)"/><stop offset="1" stop-color="rgba(255,240,210,0)"/></linearGradient>
 <filter id="sh" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="3" stdDeviation="2.6" flood-color="#000" flood-opacity=".5"/></filter>
 <path id="star" d="M0 -1L.18 -.18L1 0L.18 .18L0 1L-.18 .18L-1 0L-.18 -.18Z"/></defs>`}
const ORDER=['hair','necklace','earrings','bracelet','ring'];
let built=false;
function trayBase(){return `<rect width="800" height="600" fill="#0a2223"/><rect x="26" y="26" width="748" height="548" rx="26" fill="url(#vel)"/><rect x="26" y="26" width="748" height="548" rx="26" fill="url(#nap)"/>
 <rect x="40" y="40" width="720" height="520" rx="18" fill="none" stroke="rgba(217,184,119,.35)" stroke-width="1"/>
 <g fill="none" stroke="rgba(217,184,119,.28)" stroke-width="1">${[[58,58,1,1],[742,58,-1,1],[58,542,1,-1],[742,542,-1,-1]].map(([x,y,a,b])=>`<path d="M${x} ${y+b*34}Q${x} ${y} ${x+a*34} ${y}M${x+a*8} ${y+b*22}Q${x+a*8} ${y+b*8} ${x+a*22} ${y+b*8}"/><circle cx="${x+a*12}" cy="${y+b*12}" r="1.6" fill="rgba(217,184,119,.4)"/>`).join('')}</g>
 <rect x="26" y="26" width="748" height="548" rx="26" fill="url(#key)"/>`}
const XF={hair:'translate(400 78) scale(1.28) translate(-400 -78)',necklace:'translate(400 200) scale(1.12) translate(-400 -200)',bracelet:'translate(232 470) scale(1.28) translate(-232 -470)',ring:'translate(585 470) scale(1.55) translate(-575 -470)'};
function draw(){const r=rnd(7);const fns={hair:()=>hair(S.style,S.stone),necklace:()=>necklace(S.style,S.stone),earrings:()=>`<g transform="translate(118 210) scale(1.5) translate(-130 -232)">${earring(130,232,S.style,S.stone)}</g><g transform="translate(682 210) scale(1.5) translate(-670 -232)">${earring(670,232,S.style,S.stone)}</g>`,bracelet:()=>bracelet(S.style,S.stone),ring:()=>ring(S.style,S.stone)};
 const parts=ORDER.map(k=>{spk=[];const inner=fns[k]();let sp='';if(!reduce&&k!=='earrings'){const step=Math.max(1,Math.ceil(spk.length/8));sp=spk.filter((_,i)=>i%step===0).map(([x,y,s])=>`<use href="#star" class="spk" transform="translate(${f1(x)} ${f1(y)}) scale(${f1(Math.min(9,s))})" fill="#fffaf0" style="animation-delay:${f1(r()*3.6)}s"/>`).join('')}
  return `<g class="pg${S.pieces.includes(k)?'':' off'}" data-p="${k}"><g${XF[k]?` transform="${XF[k]}"`:''}><g filter="url(#sh)">${inner}</g>${sp}</g></g>`}).join('');
 svg.innerHTML=defs()+trayBase()+parts+`<title id="trayT">${lang==='ar'?'طقمكم على صينية مخملية':'Your set on a velvet tray'}</title><desc id="trayD">${t('trayD',descTxt())}</desc>`;
 built=true;gM=$('#gM',svg);rPrice()}
function descTxt(){const st=STYLES.find(x=>x.k===S.style),m=METALS.find(x=>x.k===S.metal),sn=STONES.find(x=>x.k===S.stone);return S.pieces.map(p=>L(PIECES.find(x=>x.k===p))).join(t('sep'))+' · '+L(st)+' · '+L(m)+' · '+L(sn)}
function summary(){const p=priceOf(S);return{pieces:S.pieces.map(k=>L(PIECES.find(x=>x.k===k))).join(t('sep')),style:L(STYLES.find(x=>x.k===S.style)),metal:L(METALS.find(x=>x.k===S.metal)),stone:L(STONES.find(x=>x.k===S.stone)),total:omrR(p.tLo,p.tHi),w:n0.format(p.w)+' '+t('g'),p}}
function rPrice(){const p=priceOf(S);$('#pWt').textContent=`${t('approx')} ${n0.format(p.w)} ${t('g')}`;$('#pMet').textContent=omrR(p.mLo,p.mHi);$('#pSt').textContent=omrR(p.sLo,p.sHi);$('#pVat').textContent=omrR(p.vLo,p.vHi);$('#pTot').textContent=omrR(p.tLo,p.tHi);$('#mTot').textContent=omrR(p.tLo,p.tHi)}
/* shimmer: slow travelling light on the metal; still under reduced motion */
let gM=null,tVis=false,tRun=false;
function shimmer(ts){if(!tRun)return;const k=(ts/1000)%9/9;if(gM)gM.setAttribute('gradientTransform',`translate(${f1(k*360)} ${f1(k*120)})`);requestAnimationFrame(shimmer)}
function tSync(){const on=tVis&&!document.hidden&&!reduce;if(on&&!tRun){tRun=true;requestAnimationFrame(shimmer)}else if(!on)tRun=false}
new IntersectionObserver(es=>{tVis=es[0].isIntersecting;tSync()}).observe($('#tray'));
$('#cSave').addEventListener('click',()=>{store.set('drq-set',JSON.stringify(S));$('#savedMsg').textContent=t('saved');SFX.done()});
$('#cWa').addEventListener('click',()=>openWa('comp'));
$('#cBook').addEventListener('click',()=>{const s=summary();prefill({purpose:'bridal',note:t('compNote',`${s.pieces}; ${s.style}; ${s.metal}; ${s.stone}; ${s.total}`)});toast(t('preF'))});
function loadSaved(){try{const v=JSON.parse(store.get('drq-set')||'null');if(v&&Array.isArray(v.pieces)&&v.pieces.length&&WT[v.pieces[0]]&&MAKE[v.style]&&RATE[v.metal]&&SV[v.stone]){S={pieces:v.pieces.filter(p=>WT[p]),style:v.style,metal:v.metal,stone:v.stone};return true}}catch(e){}return false}

/* ---------------- rates ---------------- */
function rRates(){$('#board').innerHTML=KAR.map(k=>`<div class="rr"><span class="k">${L(k)}<small>${L(k.sub)}</small></span><span class="v tab">${omr(RATE[k.k])}</span><span class="u">${t('perG')}</span></div>`).join('')+`<p class="stamp"><span>${t('rUpd')}</span><span class="sample">${t('rDate')}</span></p>`;
 const sel=$('#gcK'),cur=sel.value||'k21';sel.innerHTML=KAR.map(k=>`<option value="${k.k}">${L(k)}</option>`).join('');sel.value=cur;$('#chip21').textContent=omr(RATE.k21);gc()}
function gc(){const w=parseFloat($('#gcW').value);const k=$('#gcK').value||'k21';$('#gcOut').textContent=isFinite(w)&&w>=0?omr(Math.round(w*RATE[k]*1000)/1000):'—'}
$('#gcW').addEventListener('input',gc);$('#gcK').addEventListener('change',gc);

/* ---------------- services, paths, quotes, faq, hours ---------------- */
function rSvc(){$('#svcList').innerHTML=SVC.map(s=>`<li><h3>${L(s)}</h3><span class="fr tab">${s.p?t('from')+' '+omr(s.p)+(s.plus?' '+L(s.plus):''):(lang==='ar'?'مجانًا مع كل قطعة':'complimentary')}</span><p>${L(s.d)}</p></li>`).join('');
 $('#paths').innerHTML=PATHS.map((p,i)=>`<div class="path${p.hi?' hi':''}">${p.tag?`<span class="tag">${L(p.tag)}</span>`:''}<h3>${L(p)}</h3><p class="fp tab">${t('from')} ${omr(p.p)}${p.plus?' '+L(p.plus):''}</p><p>${L(p.d)}</p><ul>${p.li.map(l=>`<li>${L(l)}</li>`).join('')}</ul><button type="button" class="btn${p.hi?' gold':' ghost'}" data-path="${i}">${lang==='ar'?'ابدأوا من هنا':'Start here'}</button></div>`).join('')}
$('#paths').addEventListener('click',e=>{const b=e.target.closest('[data-path]');if(!b)return;const p=PATHS[+b.dataset.path];S=JSON.parse(JSON.stringify(p.pre));syncCtl();draw();$('#compose').scrollIntoView({behavior:reduce?'auto':'smooth'});SFX.pick()});
function rQuotes(){$('#quotes').innerHTML=QUOTES.map(q=>`<figure class="q" style="margin:0"><blockquote>“${L(q)}”</blockquote><footer><span>${L(q.who)}</span><span class="sample">${t('smp')}</span></footer></figure>`).join('')}
function rFaq(){const open=$$('#faqL details').map(d=>d.open);$('#faqL').innerHTML=FAQ.map((f,i)=>`<details${open[i]?' open':''}><summary>${L(f.q)}<i aria-hidden="true"></i></summary><div class="ans"><p>${L(f.a)}</p></div></details>`).join('');faqAnim()}
function faqAnim(){if(reduce)return;$$('#faqL details').forEach(d=>{const s=d.querySelector('summary'),a=d.querySelector('.ans');s.addEventListener('click',e=>{e.preventDefault();if(d.open){const h=a.scrollHeight;a.animate([{height:h+'px',opacity:1},{height:'0px',opacity:0}],{duration:380,easing:'cubic-bezier(.2,.7,.1,1)'}).onfinish=()=>d.open=false}else{d.open=true;const h=a.scrollHeight;a.animate([{height:'0px',opacity:0},{height:h+'px',opacity:1}],{duration:480,easing:'cubic-bezier(.2,.7,.1,1)'})}SFX.tick()})})}
function rHours(){const h=HOURS.map(x=>`<div style="display:flex;justify-content:space-between;gap:12px"><span>${L(x.d)}</span><span class="tab" dir="ltr">${L(x.h)}</span></div>`).join('');$('#hours').innerHTML=h;$('#hours2').innerHTML=HOURS.map(x=>`<p>${L(x.d)}<br><span class="tab" dir="ltr">${L(x.h)}</span></p>`).join('')}

/* ---------------- booking ---------------- */
const B={step:1,date:null,time:null,days:[]};
function rBookSel(){const pv=$('#bPur').value,av=$('#bArea').value,lv=$('#bLang').value;
 $('#bPur').innerHTML=PURP.map(p=>`<option value="${p.k}">${L(p)}</option>`).join('');$('#bPur').value=pv||'bridal';
 $('#bArea').innerHTML=AREAS.map((a,i)=>`<option value="${i}">${L(a)}</option>`).join('');$('#bArea').value=av||'0';
 $('#bLang').innerHTML=BLANG.map((a,i)=>`<option value="${i}">${L(a)}</option>`).join('');$('#bLang').value=lv||(lang==='ar'?'1':'0')}
$$('input[name=where]').forEach(r=>r.addEventListener('change',()=>{$('#areaF').hidden=$('input[name=where]:checked').value!=='home';B.time=null;rSlots()}));
function mkDays(){const out=[];const d0=new Date();d0.setHours(12,0,0,0);for(let i=1;i<=21;i++){const d=new Date(d0);d.setDate(d0.getDate()+i);out.push({d,full:(i*7)%9===4})}B.days=out}
const WD={en:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],ar:['أحد','إثنين','ثلاثاء','أربعاء','خميس','جمعة','سبت']};
const MON={en:['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],ar:['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر']};
const fmtD=d=>lang==='ar'?`${WD.ar[d.getDay()]} ${d.getDate()} ${MON.ar[d.getMonth()]}`:`${WD.en[d.getDay()]} ${d.getDate()} ${MON.en[d.getMonth()]}`;
function rCal(){const c=$('#cal');const first=B.days[0].d.getDay();let h=WD[lang].map(w=>`<span class="dh" aria-hidden="true">${w}</span>`).join('');for(let i=0;i<first;i++)h+='<span></span>';
 h+=B.days.map((x,i)=>`<button type="button" data-i="${i}" aria-pressed="${B.date===i}" ${x.full?'disabled':''} aria-label="${fmtD(x.d)}${x.full?' ('+t('full')+')':''}">${x.d.getDate()}<small>${x.full?t('full'):MON[lang][x.d.getMonth()].slice(0,lang==='ar'?6:3)}</small></button>`).join('');c.innerHTML=h;rSlots()}
function slotsFor(i){const x=B.days[i];if(!x)return[];const home=$('input[name=where]:checked').value==='home';let s=home?['10:00','16:30','19:00']:['10:00','11:30','16:30','18:00','19:30','21:00'];if(x.d.getDay()===5)s=s.filter(v=>+v.slice(0,2)>=16);return s.map((v,j)=>({v,taken:((i+1)*(j+3))%7===0}))}
function rSlots(){const el=$('#slots');if(B.date==null){el.innerHTML='';return}el.innerHTML=slotsFor(B.date).map(s=>`<button type="button" data-v="${s.v}" aria-pressed="${B.time===s.v}" ${s.taken?'disabled':''} dir="ltr">${s.v}</button>`).join('')}
$('#cal').addEventListener('click',e=>{const b=e.target.closest('button[data-i]');if(!b||b.disabled)return;B.date=+b.dataset.i;B.time=null;rCal();$('#e2').textContent='';SFX.tick();const f=$('#slots button:not([disabled])');if(f)f.focus({preventScroll:true})});
$('#slots').addEventListener('click',e=>{const b=e.target.closest('button[data-v]');if(!b||b.disabled)return;B.time=b.dataset.v;rSlots();$('#e2').textContent='';SFX.tick();const s=$(`#slots button[data-v="${B.time}"]`);if(s)s.focus({preventScroll:true})});
function normPhone(v){let d=(v||'').replace(/[^\d+]/g,'');if(d.startsWith('+968'))d=d.slice(4);else if(d.startsWith('00968'))d=d.slice(5);else if(d.startsWith('968')&&d.length===11)d=d.slice(3);d=d.replace(/\D/g,'');return/^[79]\d{7}$/.test(d)?d:null}
function v3(){let ok=true;const n=$('#bName'),p=$('#bPhone');if(n.value.trim().length<2){$('#eName').textContent=t('eName');n.setAttribute('aria-invalid','true');ok=false}else{$('#eName').textContent='';n.removeAttribute('aria-invalid')}
 if(!normPhone(p.value)){$('#ePhone').textContent=t('ePhone');p.setAttribute('aria-invalid','true');ok=false}else{$('#ePhone').textContent='';p.removeAttribute('aria-invalid')}if(!ok){SFX.warn();(n.getAttribute('aria-invalid')?n:p).focus()}return ok}
$('#bName').addEventListener('blur',()=>{if($('#bName').value)v3q('n')});$('#bPhone').addEventListener('blur',()=>{if($('#bPhone').value)v3q('p')});
function v3q(w){if(w==='n'){const n=$('#bName');const bad=n.value.trim().length<2;$('#eName').textContent=bad?t('eName'):'';n.toggleAttribute('aria-invalid',bad)}else{const p=$('#bPhone');const bad=!normPhone(p.value);$('#ePhone').textContent=bad?t('ePhone'):'';p.toggleAttribute('aria-invalid',bad)}}
function revData(){const where=$('input[name=where]:checked').value;const pref=[$('#bLadies').checked?t('ladies'):null,$('#bFem').checked?t('fem'):null].filter(Boolean);const d=B.days[B.date];const ph=normPhone($('#bPhone').value);
 return[[t('revPur'),L(PURP.find(p=>p.k===$('#bPur').value))],[t('revWhere'),where==='home'?t('home')+' · '+L(AREAS[+$('#bArea').value]):t('salon')],[t('revPref'),pref.length?pref.join(t('sep')):t('none')],[t('revG'),$('#bGuests').value],[t('revWhen'),d?fmtD(d.d)+' · '+B.time:'—'],[t('revName'),$('#bName').value.trim()],[t('revPh'),ph?'+968 '+ph.slice(0,4)+' '+ph.slice(4):'—'],[t('revLang'),L(BLANG[+$('#bLang').value])],[t('revNote'),$('#bNote').value.trim()||t('none')]]}
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function rRev(){$('#rev').innerHTML=revData().map(([a,b])=>`<dt>${a}</dt><dd${a===t('revPh')?' dir="ltr" style="text-align:start"':''}>${esc(b)}</dd>`).join('')}
function showStep(n,focus=true){B.step=n;$$('#bform .pane').forEach(p=>p.hidden=+p.dataset.s!==n);$$('.steps i').forEach((s,i)=>s.classList.toggle('on',i<Math.min(n,4)));
 $('#stpL').textContent=n<=4?t('step',n,4):'';$('#stpL').hidden=n>4;$('#fnav').hidden=n>4;$('#bBack').style.visibility=n>1?'visible':'hidden';$('#bNextL').textContent=n===4?t('confirm'):t('next');
 if(n===4)rRev();if(n===5){const d=B.days[B.date];$('#doneTx').textContent=t('doneTx',$('#bName').value.trim(),fmtD(d.d),B.time,L(PURP.find(p=>p.k===$('#bPur').value)))}
 if(focus){const h=$(`#bform .pane[data-s="${n}"]`);const tg=n===5?h:h.querySelector('h3');if(tg){tg.setAttribute('tabindex','-1');tg.focus({preventScroll:true})}const r=$('#bform').getBoundingClientRect();if(r.top<0||r.top>innerHeight*.5)$('#bform').scrollIntoView({behavior:reduce?'auto':'smooth',block:'start'})}}
$('#bNext').addEventListener('click',()=>{const n=B.step;if(n===2&&(B.date==null||!B.time)){$('#e2').textContent=t('ePick');SFX.warn();return}if(n===3&&!v3())return;if(n===4){showStep(5);SFX.done();return}showStep(n+1);SFX.tick()});
$('#bBack').addEventListener('click',()=>{if(B.step>1)showStep(B.step-1)});
$('#bAgain').addEventListener('click',()=>{B.date=null;B.time=null;$('#bform').reset();$('#areaF').hidden=true;rBookSel();rCal();showStep(1)});
function prefill(o){if(B.step===5){B.date=null;B.time=null;rCal()}if(o.purpose)$('#bPur').value=o.purpose;if(o.note)$('#bNote').value=o.note;showStep(1,false);$('#book').scrollIntoView({behavior:reduce?'auto':'smooth'});setTimeout(()=>$('#bPur').focus({preventScroll:true}),reduce?0:700)}

/* ---------------- header, progress, nav, film, sticky bar ---------------- */
const hdr=$('#hdr'),secs=['collections','compose','heritage','rate','services','visit'].map(id=>$('#'+id)),navA=$$('.nav a');
const fsec=$('#film'),fsvg=$('#fsvg'),ftxt=$('#ftxt'),fbg=$('#fbg'),fmsg=$('#fmsg'),fscr=$('#fscr'),fcap=$('#fcap'),fhint=$('#fhint');
function filmSize(){const w=innerWidth,h=innerHeight;fsvg.setAttribute('viewBox',`0 0 ${w} ${h}`);ftxt.textContent=lang==='ar'?'رونق':'RAWNAQ';ftxt.setAttribute('font-family',lang==='ar'?'Amiri, serif':'Cormorant Garamond, Amiri, serif');ftxt.setAttribute('font-weight',lang==='ar'?'700':'500');
 ftxt.setAttribute('x',w/2);ftxt.setAttribute('y',h/2);let fs=Math.min(h*.5,w*(lang==='ar'?.34:.24));ftxt.setAttribute('font-size',fs);try{const bb=ftxt.getBBox();if(bb.width>w*.9)fs*=w*.9/bb.width;ftxt.setAttribute('font-size',f1(fs))}catch(e){}}
function film(){if(reduce)return;const r=fsec.getBoundingClientRect(),tot=r.height-innerHeight;if(r.bottom<-50||r.top>innerHeight+50)return;const p=clamp(-r.top/tot);
 const z=ease(clamp(p/.72));const s=1+z*z*12;const w=innerWidth,h=innerHeight;
 ftxt.setAttribute('transform',`translate(${w/2} ${h/2}) scale(${s.toFixed(3)}) translate(${-w/2} ${-h/2})`);
 fbg.setAttribute('opacity',(1-ease(clamp((p-.32)/.32))).toFixed(3));
 const m=clamp((p-.62)/.2);fmsg.style.opacity=m;fmsg.style.transform=`translateY(${((1-m)*24).toFixed(1)}px)`;fscr.style.opacity=m;fcap.style.opacity=clamp((p-.45)/.2);fhint.style.opacity=1-clamp(p/.1)}
function inView(el,pad=0){if(!el)return false;const r=el.getBoundingClientRect();return r.bottom>pad&&r.top<innerHeight-pad&&r.width>0}
function mbarSync(){const bar=$('#mbar');if(!bar)return;const hide=!!$('dialog[open]')||inView($('#compose'),70)||inView($('#bform'),70)||inView($('.ftr'),0)||scrollY<240;bar.classList.toggle('hide',hide);bar.toggleAttribute('inert',hide);bar.setAttribute('aria-hidden',hide)}
let ticking=false;const archV=$('#heroV');
function onScroll(){if(ticking)return;ticking=true;requestAnimationFrame(()=>{ticking=false;const H=document.documentElement.scrollHeight-innerHeight;$('#prog').style.transform=`scaleX(${clamp(scrollY/H)})`;hdr.classList.toggle('solid',scrollY>30);
 let cur=null;secs.forEach(s=>{if(s&&s.getBoundingClientRect().top<innerHeight*.4)cur=s.id});navA.forEach(a=>a.setAttribute('aria-current',a.getAttribute('href')==='#'+cur?'true':'false'));
 if(!reduce&&scrollY<innerHeight*1.4){archV.style.transform=`translateY(${(scrollY*.06).toFixed(1)}px) scale(${(1.06+scrollY*.00006).toFixed(4)})`}
 film();mbarSync();if(TR.live)mixSync()})}
addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',()=>{filmSize();sizeSmoke();onScroll()});

/* videos: SD on small screens, play only when visible */
function vidIO(v,root){let loaded=false;new IntersectionObserver(es=>{es.forEach(e=>{if(e.isIntersecting){if(!loaded){loaded=true;v.src=innerWidth<760?v.dataset.sd:v.dataset.hd}if(!reduce){const p=v.play();if(p&&p.catch)p.catch(()=>{})}}else v.pause()})},{rootMargin:'200px'}).observe(root||v)}
vidIO($('#heroV'),$('#arch'));vidIO($('#filmV'),fsec);
document.addEventListener('visibilitychange',()=>{if(document.hidden)$$('video').forEach(v=>v.pause());tSync();smSync();favSync()});

/* reveals: content is visible unless JS marks it, and a timer guarantees it */
const rio=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');rio.unobserve(e.target)}}),{rootMargin:'0px 0px -6% 0px'});
$$('.rv').forEach(el=>rio.observe(el));setTimeout(()=>$$('.rv').forEach(el=>el.classList.add('in')),5000);

/* ---------------- frankincense smoke over the interlude photo ---------------- */
const sc=$('#smoke');let sw=0,shh=0,sVis=false,sRun=false,parts=[];
function sizeSmoke(){const r=sc.getBoundingClientRect();const dpr=Math.min(2,devicePixelRatio||1);sw=r.width;shh=r.height;sc.width=Math.round(sw*dpr);sc.height=Math.round(shh*dpr);const x=sc.getContext('2d');x.setTransform(dpr,0,0,dpr,0,0)}
function smoke(ts){if(!sRun)return;const x=sc.getContext('2d');x.clearRect(0,0,sw,shh);const ox=sw*.535,oy=shh*.66;
 if(parts.length<70&&Math.random()<.5)parts.push({x:ox+(Math.random()-.5)*6,y:oy,vx:(Math.random()-.5)*.15,vy:-.35-Math.random()*.25,r:5+Math.random()*5,a:0,life:0,max:260+Math.random()*140,ph:Math.random()*6});
 x.globalCompositeOperation='lighter';
 for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.life++;const k=p.life/p.max;p.x+=p.vx+Math.sin(p.life*.018+p.ph)*.35*k*2;p.y+=p.vy;p.r+=.11;const al=Math.sin(Math.PI*Math.min(1,k))*.075;
  const g=x.createRadialGradient(p.x,p.y,0,p.x,p.y,p.r);g.addColorStop(0,`rgba(235,225,210,${al})`);g.addColorStop(1,'rgba(235,225,210,0)');x.fillStyle=g;x.beginPath();x.arc(p.x,p.y,p.r,0,7);x.fill();if(p.life>p.max)parts.splice(i,1)}
 requestAnimationFrame(smoke)}
function smSync(){const on=sVis&&!document.hidden&&!reduce;if(on&&!sRun){sRun=true;requestAnimationFrame(smoke)}else if(!on)sRun=false}
new IntersectionObserver(es=>{sVis=es[0].isIntersecting;if(sVis&&!sw)sizeSmoke();smSync()}).observe(sc);

/* ---------------- sound: on by default, low, one bus ---------------- */
const AU={ctx:null};const TR={on:store.get('drq-sound')!=='0',live:false,starting:false,src:null};
const sndBtn=$('#snd');let hintT=0;
function hint(s){const h=$('#sndHint');h.textContent=s;h.classList.add('on');clearTimeout(hintT);hintT=setTimeout(()=>h.classList.remove('on'),4200)}
function sndUI(){sndBtn.setAttribute('aria-pressed',TR.on);sndBtn.classList.toggle('live',TR.live&&!reduce);sndBtn.setAttribute('aria-label',TR.on?t('sndBtnOn'):t('sndBtnOff'))}
function auInit(){if(AU.ctx)return true;const Cx=window.AudioContext||window.webkitAudioContext;if(!Cx)return false;const c=AU.ctx=new Cx();
 AU.out=c.createGain();AU.out.gain.value=.1;const lim=c.createDynamicsCompressor();lim.threshold.value=-14;lim.ratio.value=6;AU.out.connect(lim);lim.connect(c.destination);
 AU.lp=c.createBiquadFilter();AU.lp.type='lowpass';AU.lp.frequency.value=16000;AU.lp.connect(AU.out);
 AU.cue=c.createGain();AU.cue.gain.value=.7;AU.cue.connect(AU.out);AU.mus=c.createGain();AU.mus.gain.value=0;AU.mus.connect(AU.lp);return true}
function tone(f,dur,peak,when){const c=AU.ctx,t0=c.currentTime+(when||0),o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.setValueAtTime(f,t0);g.gain.setValueAtTime(.0001,t0);g.gain.exponentialRampToValueAtTime(peak,t0+.008);g.gain.exponentialRampToValueAtTime(.0001,t0+dur);o.connect(g);g.connect(AU.cue);o.start(t0);o.stop(t0+dur+.05)}
const SFX={l:0,ok(){if(!TR.live||!AU.ctx)return false;const n=performance.now();if(n-this.l<60)return false;this.l=n;return true},
 tick(){if(this.ok())tone(1568,.12,.014)},pick(){if(this.ok()){tone(1319,.6,.022);tone(1976,.5,.009,.03)}},warn(){if(this.ok()){tone(392,.22,.03);tone(370,.22,.024,.07)}},
 done(){if(!TR.live||!AU.ctx)return;[988,1319,1568,1976].forEach((f,i)=>tone(f,1.2,.022,i*.1))}};
let ab=null;function fetchTrack(){if(ab)return ab;const a=document.createElement('audio'),op=a.canPlayType('audio/webm; codecs="opus"');const list=op?['assets/track.webm','assets/track.mp3']:['assets/track.mp3'];
 ab=(async()=>{for(const u of list){try{const r=await fetch(u);if(!r.ok)continue;const buf=await r.arrayBuffer();return await new Promise((res,rej)=>{const p=AU.ctx.decodeAudioData(buf,res,rej);if(p&&p.catch)p.catch(rej)})}catch(e){}}throw new Error('no audio')})();ab.catch(()=>{ab=null});return ab}
function begin(){if(!auInit())return;const c=AU.ctx;const p=c.resume();if(c.state==='running')go();else if(p&&p.then)p.then(()=>{if(c.state==='running')go()}).catch(()=>{})}
function go(){if(!TR.on||TR.live||TR.starting)return;TR.starting=true;const c=AU.ctx;
 fetchTrack().then(b=>{if(!TR.on){TR.starting=false;return}
  const d=b.getChannelData(0);let lead=0;while(lead<6000&&Math.abs(d[lead])<1e-4)lead++;const ls=lead/b.sampleRate,le=Math.min(b.duration,ls+60);
  const s=c.createBufferSource();s.buffer=b;s.loop=true;s.loopStart=ls;s.loopEnd=le;s.connect(AU.mus);s.start(c.currentTime+.05,ls);TR.src=s;
  const g=AU.mus.gain;g.cancelScheduledValues(c.currentTime);g.setValueAtTime(g.value,c.currentTime);g.setTargetAtTime(1,c.currentTime,reduce?.2:2);
  TR.starting=false;TR.live=true;sndUI();disarm();hint(t('sndOn'));mixK='';mixSync()})
 .catch(()=>{TR.starting=false;hint(t('sndErr'))})}
function stop(){TR.on=false;store.set('drq-sound','0');TR.live=false;TR.starting=false;sndUI();if(!AU.ctx||!TR.src)return;const c=AU.ctx,g=AU.mus.gain,s=TR.src;g.cancelScheduledValues(c.currentTime);g.setValueAtTime(g.value,c.currentTime);g.setTargetAtTime(0,c.currentTime,.25);setTimeout(()=>{try{s.stop()}catch(e){}if(TR.src===s)TR.src=null},1500)}
sndBtn.addEventListener('click',()=>{if(TR.on){stop()}else{TR.on=true;store.set('drq-sound','1');sndUI();begin()}});
const GEV=['pointerdown','touchend','keydown','click'];
function first(e){if(!TR.on||TR.live){if(TR.live)disarm();return}if(e.type==='pointerdown'&&e.pointerType!=='mouse')return;if(e.type==='keydown'&&(e.key==='Tab'||e.key==='Escape'||e.key==='Shift'))return;if(e.target&&e.target.closest&&e.target.closest('[data-snd]'))return;begin()}
function disarm(){GEV.forEach(ty=>removeEventListener(ty,first,true))}
GEV.forEach(ty=>addEventListener(ty,first,true));
function tryAuto(){if(!TR.on)return;let pol='';try{pol=navigator.getAutoplayPolicy?navigator.getAutoplayPolicy('audiocontext'):''}catch(e){}
 if(pol==='allowed'){begin();return}if(pol==='disallowed'||pol==='allowed-muted'){setTimeout(()=>{if(!TR.live&&TR.on)hint(t('sndTap'))},1500);return}
 try{const sr=8000,n=800,b=new ArrayBuffer(44+n*2),v=new DataView(b),w=(o,x)=>[...x].forEach((ch,i)=>v.setUint8(o+i,ch.charCodeAt(0)));
  w(0,'RIFF');v.setUint32(4,36+n*2,true);w(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,sr,true);v.setUint32(28,sr*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,n*2,true);
  const url=URL.createObjectURL(new Blob([b],{type:'audio/wav'})),a=new Audio(url);a.volume=.01;const done=()=>setTimeout(()=>URL.revokeObjectURL(url),4000);
  const p=a.play();if(p&&p.then)p.then(()=>{a.pause();done();if(TR.on&&!TR.live&&!TR.starting)begin()}).catch(()=>{done();setTimeout(()=>{if(!TR.live&&TR.on)hint(t('sndTap'))},1200)})}catch(e){}}
let mixK='';function mixSync(){if(!AU.ctx||!TR.live)return;const c=AU.ctx;const mid=innerHeight/2;let k='base';
 const inn=el=>{if(!el)return false;const r=el.getBoundingClientRect();return r.top<mid&&r.bottom>mid};if(inn($('#majlis')))k='dark';else if(inn($('#compose'))||inn($('#book')))k='work';else if(inn(fsec))k='film';
 if(k===mixK)return;mixK=k;const f={base:15000,dark:1900,work:5200,film:20000}[k],g={base:1,dark:.85,work:.6,film:1.12}[k];
 AU.lp.frequency.setTargetAtTime(f,c.currentTime,.6);AU.mus.gain.setTargetAtTime(g,c.currentTime,.8)}
document.addEventListener('visibilitychange',()=>{if(!AU.ctx)return;if(document.hidden)AU.ctx.suspend().catch(()=>{});else if(TR.live)AU.ctx.resume().catch(()=>{})});

/* ---------------- animated tab icon: a pearl inside an arch, catching light ---------------- */
const fav=$('#fav'),fc=document.createElement('canvas');fc.width=fc.height=64;let favT=0;
function favDraw(){const x=fc.getContext('2d');if(!x||!fav)return;const tt=performance.now()/1000;x.clearRect(0,0,64,64);
 x.fillStyle='#0f3433';x.beginPath();x.roundRect?x.roundRect(0,0,64,64,14):x.rect(0,0,64,64);x.fill();
 x.strokeStyle='#d9b877';x.lineWidth=2.6;x.beginPath();x.moveTo(17,54);x.lineTo(17,30);x.bezierCurveTo(17,20,24,14,32,9);x.bezierCurveTo(40,14,47,20,47,30);x.lineTo(47,54);x.stroke();
 const g=x.createRadialGradient(29,33,1,32,36,9);g.addColorStop(0,'#fffdf6');g.addColorStop(.5,'#eadcc6');g.addColorStop(1,'#9d8e78');x.fillStyle=g;x.beginPath();x.arc(32,37,8.5,0,7);x.fill();
 const a=tt*1.3;x.fillStyle=`rgba(255,255,255,${(.55+.35*Math.sin(a)).toFixed(2)})`;x.beginPath();x.arc(32+Math.cos(a)*3.2,37+Math.sin(a)*2.4-1.5,2.2,0,7);x.fill();
 const sp=(tt*.7)%2;if(sp<1){const s=Math.sin(Math.PI*sp)*5;x.fillStyle='#fff6dd';x.beginPath();x.moveTo(44,14-s);x.lineTo(45,13);x.lineTo(44+s,14);x.lineTo(45,15);x.lineTo(44,14+s);x.lineTo(43,15);x.lineTo(44-s,14);x.lineTo(43,13);x.closePath();x.fill()}
 try{fav.setAttribute('href',fc.toDataURL('image/png'));fav.setAttribute('type','image/png')}catch(e){}}
function favSync(){const on=!reduce&&!document.hidden;if(on&&!favT)favT=setInterval(favDraw,160);else if(!on&&favT){clearInterval(favT);favT=0}}

/* ---------------- language ---------------- */
const EN={},ENA={};$$('[data-t]').forEach(el=>{EN[el.dataset.t]=EN[el.dataset.t]||el.innerHTML});$$('[data-ta]').forEach(el=>{ENA[el.dataset.ta]=el.getAttribute('aria-label')});
function applyLang(l,user){lang=l;if(user)store.set('drq-lang',l);const ar=l==='ar';
 DR.setAttribute('dir',ar?'rtl':'ltr');DR.setAttribute('lang',ar?'ar':'en');document.documentElement.lang=ar?'ar':'en';
 $('#lEn').setAttribute('aria-pressed',!ar);$('#lAr').setAttribute('aria-pressed',ar);
 $$('[data-t]').forEach(el=>{const k=el.dataset.t;el.innerHTML=ar&&AR[k]!=null?AR[k]:EN[k]});
 $$('[data-ta]').forEach(el=>{const k=el.dataset.ta;el.setAttribute('aria-label',ar&&ARA[k]?ARA[k]:ENA[k])});
 $('.lang').setAttribute('aria-label',ar?'اللغة':'Language');$('#chips').setAttribute('aria-label',ar?'تصفية حسب الفئة':'Filter by category');$('#ctl').setAttribute('aria-label',ar?'خيارات الطقم':'Set options');
 $('#cal').setAttribute('aria-label',ar?'الأيام':'Dates');$('#slots').setAttribute('aria-label',ar?'الأوقات':'Times');$('.logo').setAttribute('aria-label',ar?'دار رونق، الرئيسية':'Dar Rawnaq, home');
 rChips();rGrid();rCtl();draw();if($('#savedMsg').textContent)$('#savedMsg').textContent=t('saved');rRates();rSvc();rQuotes();rFaq();rHours();rBookSel();rCal();sndUI();
 if(B.step<=5)showStep(B.step,false);if($('#dQv').open&&curPiece)rQv(curPiece);if($('#dWa').open&&waKind){waTxt=waMsg(waKind,waArg);$('#waMsg').textContent=waTxt}
 if(document.fonts&&document.fonts.ready)document.fonts.ready.then(filmSize);filmSize();onScroll()}
$$('.lang button').forEach(b=>b.addEventListener('click',()=>{if(b.dataset.lang!==lang){applyLang(b.dataset.lang,true);SFX.tick();toast(t('langT'))}}));

/* ---------------- start ---------------- */
mkDays();const had=loadSaved();applyLang(lang,false);showStep(1,false);if(had)$('#savedMsg').textContent=t('restored');
favDraw();favSync();mbarSync();onScroll();tryAuto();
window.__drq={S:()=>S,setS:o=>{S=Object.assign(S,o);syncCtl();draw()},priceOf,RATE,B,TR,lang:()=>lang,normPhone,summary,mbarSync};
})();
