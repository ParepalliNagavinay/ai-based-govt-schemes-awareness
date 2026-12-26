const paths = {
  landmark:'<path d="m3 9 9-6 9 6M4 10h16M5 20h14M3 22h18M7 11v8m5-8v8m5-8v8"/>',
  search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
  globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c5 5 5 13 0 18-5-5-5-13 0-18z"/>',
  arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>',
  chevron:'<path d="m9 6 6 6-6 6"/>',
  check:'<path d="m5 12 4 4L19 6"/>',
  shield:'<path d="m12 3 8 3v6c0 5-4 8-8 10-4-2-8-5-8-10V6z"/><path d="m8 12 3 3 5-6"/>',
  pin:'<path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0z"/><circle cx="12" cy="10" r="2.5"/>',
  book:'<path d="M3 5c4-1 7 0 9 2 2-2 5-3 9-2v14c-4-1-7 0-9 2-2-2-5-3-9-2zM12 7v14"/>',
  layers:'<path d="m12 3 9 5-9 5-9-5zM3 12l9 5 9-5M3 16l9 5 9-5"/>',
  users:'<circle cx="9" cy="8" r="3"/><path d="M3 20v-2c0-4 3-6 6-6s6 2 6 6v2m2-15c5 1 5 7 0 8m2 2c3 1 4 3 4 5"/>',
  user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-5 3-8 8-8s8 3 8 8"/>',
  leaf:'<path d="M20 3C8 3 3 8 5 15c3 6 13 4 15-12zM4 21c2-6 6-10 12-13"/>',
  heart:'<path d="M20 8c0 5-8 11-8 11S4 13 4 8c0-5 6-7 8-2 3-5 8-3 8 2z"/>',
  bolt:'<path d="m13 2-9 12h7l-1 8 10-13h-7z"/>',
  brief:'<rect x="3" y="7" width="18" height="14" rx="3"/><path d="M8 7V5c0-2 8-2 8 0v2M3 13h18"/>',
  home:'<path d="m3 11 9-8 9 8M5 10v11h14V10M9 21v-7h6v7"/>',
  wallet:'<rect x="3" y="5" width="18" height="15" rx="3"/><path d="M21 10h-6v5h6M6 5V3h11"/>',
  bus:'<rect x="5" y="3" width="14" height="16" rx="3"/><path d="M5 12h14M8 19v2m8-2v2M8 15h1m6 0h1"/>',
  food:'<path d="M4 13h16c0 5-3 8-8 8s-8-3-8-8zM8 3v6m4-6v6m4-6v6"/>',
  bookmark:'<path d="M6 3h12v18l-6-4-6 4z"/>',
  file:'<path d="M6 3h8l5 5v13H6zM14 3v6h5M9 13h7m-7 4h7"/>',
  chat:'<path d="M21 11c0 5-4 8-9 8H7l-4 3V11c0-5 4-8 9-8s9 3 9 8z"/>',
  grid:'<rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="8" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/><rect x="13" y="13" width="8" height="8" rx="2"/>',
  menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',
  spark:'<path d="m12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5z"/>'
  ,mail:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7 8 6 8-6"/>'
  ,lock:'<rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>'
};
let renderedIcons={};
const icon = n => renderedIcons[n] || `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${paths[n] || paths.file}</svg>`;
const esc = x => String(x ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const storage = (key, fallback) => {try{return JSON.parse(localStorage.getItem('ss_'+key)) ?? fallback}catch{return fallback}};
const save = (key, value) => localStorage.setItem('ss_'+key,JSON.stringify(value));
let lang=storage('lang','en'), profile=storage('profile',{}), saved=storage('saved',[]), checks=storage('checks',{}), history=storage('history',[]), checklist=storage('checklist',{});
if(!['en','te','hi'].includes(lang))lang='en';
let stats={total:0,states:{},categories:0}, categories=[], route='home', params=new URLSearchParams(), menu=false, serial=0;
export const labels = {
 en:{home:'Home',explore:'Explore Schemes',about:'About Us',how:'How It Works',contact:'Contact Us',start:'Get Started',dashboard:'Dashboard',profile:'My Profile',recommendations:'Recommended Schemes',eligibility:'Eligibility Checker',saved:'Saved Schemes',documents:'Document Checklist',assistant:'AI Assistant',history:'Chat History',settings:'Settings',search:'Search',hero:'Discover Government Schemes Made Simple',desc:'Find government welfare schemes that may match your profile, understand eligibility requirements and discover application procedures in your preferred language.',placeholder:'Search schemes, benefits or categories',check:'Check Eligibility',scope:'Andhra Pradesh & Telangana',scheme:'Schemes listed',states:'States covered',languages:'Languages',categories:'Categories',browse:'Browse by category',browseSub:'Explore schemes by the kind of support you need.',all:'View all schemes',highlights:'Explore by state',highSub:'Browse the scheme directory for each state.',howSub:'A simple way to find and understand government support.',assistantSub:'Ask questions and explore information in your preferred language.',faq:'Frequently asked questions',details:'View Details',save:'Save',remove:'Remove',verify:'Verification Required',source:'Source',next:'Next',previous:'Previous',language:'Language',submit:'Save changes',name:'Full name',state:'State',age:'Age',occupation:'Occupation',income:'Annual family income',district:'District',education:'Education',area:'Rural / Urban',question:'Ask a question',send:'Send',empty:'No records found.',back:'Back',status:'Status',category:'Category',benefits:'Benefits',elig:'Eligibility conditions',procedure:'Application procedure',docs:'Required documents',beneficiaries:'Intended beneficiaries',department:'Enquiry department',verified:'Last verified',description:'Description',unknown:'Not yet verified',allStates:'All states',allCategories:'All categories',allStatuses:'All statuses',sort:'Sort',results:'results',local:'Your workspace',profileNote:'Your profile is stored in this browser. Optional fields help compare published eligibility conditions.',noRules:'Eligibility could not be fully determined because verified scheme criteria are incomplete. Please contact the relevant government department.',disclaimer:'Eligibility results are indicative only and do not guarantee government approval. Final eligibility is determined by the relevant government department.'},
 te:{home:'హోమ్',explore:'పథకాలను చూడండి',about:'మా గురించి',how:'ఎలా పనిచేస్తుంది',contact:'సంప్రదించండి',start:'ప్రారంభించండి',dashboard:'డాష్‌బోర్డ్',profile:'నా ప్రొఫైల్',recommendations:'సిఫార్సు చేసిన పథకాలు',eligibility:'అర్హత తనిఖీ',saved:'సేవ్ చేసిన పథకాలు',documents:'పత్రాల జాబితా',assistant:'AI సహాయకుడు',history:'చాట్ చరిత్ర',settings:'సెట్టింగులు',search:'వెతకండి',hero:'ప్రభుత్వ పథకాలను సులభంగా తెలుసుకోండి',desc:'మీ ప్రొఫైల్‌కు సరిపోయే ప్రభుత్వ సంక్షేమ పథకాలు, అర్హతలు మరియు దరఖాస్తు విధానాలను మీ భాషలో తెలుసుకోండి.',placeholder:'పథకాలు లేదా ప్రయోజనాలను వెతకండి',check:'అర్హత తనిఖీ',scope:'ఆంధ్రప్రదేశ్ & తెలంగాణ',scheme:'పథకాలు',states:'రాష్ట్రాలు',languages:'భాషలు',categories:'వర్గాలు',browse:'వర్గాల వారీగా చూడండి',browseSub:'మీకు అవసరమైన సహాయం ప్రకారం పథకాలను చూడండి.',all:'అన్ని పథకాలు',highlights:'రాష్ట్రాల వారీగా',highSub:'ప్రతి రాష్ట్ర పథకాలను చూడండి.',howSub:'ప్రభుత్వ సహాయం తెలుసుకోవడానికి సులభమైన మార్గం.',assistantSub:'మీ భాషలో ప్రశ్నలు అడగండి.',faq:'తరచుగా అడిగే ప్రశ్నలు',details:'వివరాలు',save:'సేవ్ చేయండి',remove:'తొలగించండి',verify:'ధృవీకరణ అవసరం',source:'మూలం',next:'తదుపరి',previous:'మునుపటి',language:'భాష',submit:'మార్పులు సేవ్ చేయండి',name:'పూర్తి పేరు',state:'రాష్ట్రం',age:'వయస్సు',occupation:'వృత్తి',income:'వార్షిక కుటుంబ ఆదాయం',district:'జిల్లా',education:'విద్య',area:'గ్రామీణ / పట్టణ',question:'ప్రశ్న అడగండి',send:'పంపండి',empty:'రికార్డులు లేవు.',back:'వెనుకకు',status:'స్థితి',category:'వర్గం',benefits:'ప్రయోజనాలు',elig:'అర్హతలు',procedure:'దరఖాస్తు విధానం',docs:'అవసరమైన పత్రాలు',beneficiaries:'లబ్ధిదారులు',department:'సంబంధిత శాఖ',verified:'చివరి ధృవీకరణ',description:'వివరణ',unknown:'ఇంకా ధృవీకరించలేదు',allStates:'అన్ని రాష్ట్రాలు',allCategories:'అన్ని వర్గాలు',allStatuses:'అన్ని స్థితులు',sort:'క్రమం',results:'ఫలితాలు',local:'మీ వర్క్‌స్పేస్',noRules:'ధృవీకరించిన అర్హత వివరాలు అసంపూర్ణంగా ఉన్నాయి. సంబంధిత ప్రభుత్వ శాఖను సంప్రదించండి.',disclaimer:'అర్హత ఫలితాలు సూచన మాత్రమే. తుది నిర్ణయం సంబంధిత ప్రభుత్వ శాఖదే.'},
 hi:{home:'होम',explore:'योजनाएँ देखें',about:'हमारे बारे में',how:'कैसे काम करता है',contact:'संपर्क करें',start:'शुरू करें',dashboard:'डैशबोर्ड',profile:'मेरी प्रोफ़ाइल',recommendations:'अनुशंसित योजनाएँ',eligibility:'पात्रता जाँच',saved:'सहेजी गई योजनाएँ',documents:'दस्तावेज़ सूची',assistant:'AI सहायक',history:'चैट इतिहास',settings:'सेटिंग्स',search:'खोजें',hero:'सरकारी योजनाओं को आसानी से जानें',desc:'अपनी प्रोफ़ाइल से मेल खाने वाली सरकारी कल्याण योजनाएँ, पात्रता और आवेदन प्रक्रिया अपनी भाषा में जानें।',placeholder:'योजनाएँ या लाभ खोजें',check:'पात्रता जाँचें',scope:'आंध्र प्रदेश और तेलंगाना',scheme:'सूचीबद्ध योजनाएँ',states:'राज्य',languages:'भाषाएँ',categories:'श्रेणियाँ',browse:'श्रेणी के अनुसार देखें',browseSub:'अपनी ज़रूरत के अनुसार योजनाएँ देखें।',all:'सभी योजनाएँ',highlights:'राज्य के अनुसार देखें',highSub:'प्रत्येक राज्य की योजनाएँ देखें।',howSub:'सरकारी सहायता जानने का आसान तरीका।',assistantSub:'अपनी भाषा में प्रश्न पूछें।',faq:'अक्सर पूछे जाने वाले प्रश्न',details:'विवरण देखें',save:'सहेजें',remove:'हटाएँ',verify:'सत्यापन आवश्यक',source:'स्रोत',next:'अगला',previous:'पिछला',language:'भाषा',submit:'बदलाव सहेजें',name:'पूरा नाम',state:'राज्य',age:'आयु',occupation:'व्यवसाय',income:'वार्षिक पारिवारिक आय',district:'जिला',education:'शिक्षा',area:'ग्रामीण / शहरी',question:'प्रश्न पूछें',send:'भेजें',empty:'कोई रिकॉर्ड नहीं मिला।',back:'वापस',status:'स्थिति',category:'श्रेणी',benefits:'लाभ',elig:'पात्रता शर्तें',procedure:'आवेदन प्रक्रिया',docs:'आवश्यक दस्तावेज़',beneficiaries:'लाभार्थी',department:'संबंधित विभाग',verified:'अंतिम सत्यापन',description:'विवरण',unknown:'अभी सत्यापित नहीं',allStates:'सभी राज्य',allCategories:'सभी श्रेणियाँ',allStatuses:'सभी स्थितियाँ',sort:'क्रम',results:'परिणाम',local:'आपका कार्यक्षेत्र',noRules:'सत्यापित पात्रता जानकारी अधूरी है। संबंधित सरकारी विभाग से संपर्क करें।',disclaimer:'पात्रता परिणाम संकेत मात्र हैं। अंतिम निर्णय संबंधित सरकारी विभाग का है।'}
};
Object.assign(labels.te,{
 profileNote:'మీ ప్రొఫైల్ ఈ బ్రౌజర్‌లో నిల్వ ఉంటుంది. ఐచ్ఛిక వివరాలు ప్రచురిత అర్హతలను పోల్చడానికి ఉపయోగపడతాయి.',
 dob:'పుట్టిన తేదీ (ఐచ్ఛికం)',gender:'లింగం (ఐచ్ఛికం)',genderNote:'ప్రచురిత అర్హతకు అవసరమైతే మాత్రమే ఇవ్వండి.',
 message:'సందేశం',clearChat:'చాట్ తొలగించండి',governmentType:'ప్రభుత్వ రకం',allGovernment:'అన్ని ప్రభుత్వ రకాలు',
 defaultOrder:'సాధారణ క్రమం',nameSort:'పేరు',recentSort:'ఇటీవలి',official:'అధికారిక వెబ్‌సైట్ చూడండి',
 available:'అందుబాటులో ఉంది',notAvailable:'అందుబాటులో లేదు',obtain:'పొందాలి'
});
Object.assign(labels.hi,{
 profileNote:'आपकी प्रोफ़ाइल इस ब्राउज़र में संग्रहीत है। वैकल्पिक जानकारी प्रकाशित पात्रता शर्तों से तुलना करने में मदद करती है।',
 dob:'जन्म तिथि (वैकल्पिक)',gender:'लिंग (वैकल्पिक)',genderNote:'प्रकाशित पात्रता शर्त के लिए ज़रूरी हो तभी भरें।',
 message:'संदेश',clearChat:'चैट साफ़ करें',governmentType:'सरकार का प्रकार',allGovernment:'सभी सरकारी प्रकार',
 defaultOrder:'सामान्य क्रम',nameSort:'नाम',recentSort:'हाल का',official:'आधिकारिक वेबसाइट देखें',
 available:'उपलब्ध',notAvailable:'उपलब्ध नहीं',obtain:'प्राप्त करना है'
});
Object.assign(labels.en,{dob:'Date of birth (optional)',gender:'Gender (optional)',genderNote:'Provide only if a published scheme criterion requires it.',
 message:'Message',clearChat:'Clear chat',governmentType:'Government type',allGovernment:'All government types',defaultOrder:'Default order',
 nameSort:'Name',recentSort:'Recently updated',official:'Visit Official Website',available:'Available',notAvailable:'Not Available',obtain:'Need to Obtain'});
let translator=null, requestClient=null;
export function configureClient({translate,request,icons}){translator=translate;requestClient=request;renderedIcons=icons||{}}
const t=k=>translator?translator(k,lang):(labels[lang]?.[k] ?? labels.en[k] ?? k);
const translations={
 te:{Education:'విద్య',Agriculture:'వ్యవసాయం',Health:'ఆరోగ్యం','Women Welfare':'మహిళా సంక్షేమం',Employment:'ఉపాధి',Pension:'పింఛను',Housing:'గృహనిర్మాణం',Electricity:'విద్యుత్',Transport:'రవాణా','Food and Nutrition':'ఆహారం మరియు పోషణ',Insurance:'బీమా','Social Welfare':'సామాజిక సంక్షేమం','Skill Development':'నైపుణ్యాభివృద్ధి','Financial Assistance':'ఆర్థిక సహాయం','Andhra Pradesh':'ఆంధ్రప్రదేశ్',Telangana:'తెలంగాణ'},
 hi:{Education:'शिक्षा',Agriculture:'कृषि',Health:'स्वास्थ्य','Women Welfare':'महिला कल्याण',Employment:'रोज़गार',Pension:'पेंशन',Housing:'आवास',Electricity:'बिजली',Transport:'परिवहन','Food and Nutrition':'खाद्य और पोषण',Insurance:'बीमा','Social Welfare':'समाज कल्याण','Skill Development':'कौशल विकास','Financial Assistance':'वित्तीय सहायता','Andhra Pradesh':'आंध्र प्रदेश',Telangana:'तेलंगाना'}
};
Object.assign(translations.te,{'Active / Current':'ప్రస్తుతం అమల్లో ఉంది','Legacy / Historical':'పాత పథకం','Announced':'ప్రకటించబడింది','Proposed / Commitment':'ప్రతిపాదిత','Needs Verification':'ధృవీకరణ అవసరం','Retired':'నిలిపివేయబడింది','More Information Required':'మరింత సమాచారం అవసరం','Matched':'సరిపోలింది','Not Matched':'సరిపోలలేదు','Needs Verification':'ధృవీకరణ అవసరం'});
Object.assign(translations.hi,{'Active / Current':'वर्तमान','Legacy / Historical':'पुरानी योजना','Announced':'घोषित','Proposed / Commitment':'प्रस्तावित','Needs Verification':'सत्यापन आवश्यक','Retired':'बंद','More Information Required':'अधिक जानकारी आवश्यक','Matched':'मेल खाता है','Not Matched':'मेल नहीं खाता','Needs Verification':'सत्यापन आवश्यक'});
const local=v=>translations[lang]?.[v]||v;
function schemeText(s,key){
 const value=s[key]||'';
 if(s.translations?.[lang]?.[key])return s.translations[lang][key];
 if(lang==='en')return value;
 const messages={
  te:{description:'ఈ పథకం ప్రస్తుత వివరాలు మరియు అందుబాటు కోసం సంబంధిత ప్రభుత్వ శాఖను సంప్రదించండి.',beneficiaries:'లబ్ధిదారుల అర్హతల కోసం అధికారిక నోటిఫికేషన్ చూడండి.',benefits:'ప్రస్తుత ప్రయోజనాల కోసం తాజా అధికారిక ప్రభుత్వ నోటిఫికేషన్ చూడండి.',procedure:'దరఖాస్తు సూచనల కోసం సంబంధిత ప్రభుత్వ శాఖను సంప్రదించండి.'},
  hi:{description:'इस योजना की वर्तमान जानकारी और उपलब्धता के लिए संबंधित सरकारी विभाग से संपर्क करें।',beneficiaries:'लाभार्थी की शर्तों के लिए आधिकारिक अधिसूचना देखें।',benefits:'वर्तमान लाभों के लिए नवीनतम आधिकारिक सरकारी अधिसूचना देखें।',procedure:'आवेदन संबंधी निर्देशों के लिए संबंधित सरकारी विभाग से संपर्क करें।'}
 };
 if(s.source_title==='Project master prompt (scheme list)' &&
    (value.includes('is listed in the project reference under') || value.startsWith('Refer to the official notification') ||
     value.startsWith('Please check the latest official government notification') || value.startsWith('Contact the responsible government department'))) return messages[lang]?.[key]||value;
 return value;
}
const brand=()=>`<span class="brand-mark">${icon('landmark')}</span><span>Scheme<span class="accent">Saathi</span></span>`;
const link=(r,label,cls='')=>`<a class="${cls}" href="#/${r}">${label}</a>`;
const btn=(r,label,ic='arrow',cls='primary')=>link(r,`${label}${icon(ic)}`,`btn ${cls}`);
const states=['Andhra Pradesh','Telangana'];
function languageControl(){return `<label class="lang">${icon('globe')}<select id="language" aria-label="${t('language')}">${[['en','English'],['te','తెలుగు'],['hi','हिन्दी']].map(([v,l])=>`<option value="${v}" ${v===lang?'selected':''}>${l}</option>`).join('')}</select></label>`}
function authHeader(){return `<header class="header auth-header"><div class="wrap nav">${link('home',brand(),'brand')}<div class="nav-actions"><nav class="auth-nav">${link('explore',t('explore'),'auth-nav-link')}${link('how',t('how'),'auth-nav-link')}</nav><span class="auth-nav-divider"></span>${languageControl()}</div></div></header>`}
const authCopy={
 en:{welcome:'Welcome back',login:'Log in to SchemeSaathi',intro:'Access your citizen workspace to explore schemes and track your benefits.',email:'Email address',emailHint:'Enter your email address',password:'Password',passwordHint:'Enter your password',forgot:'Forgot password?',loginButton:'Log in',or:'or continue with',new:'New to SchemeSaathi?',signup:'Sign up',signupTitle:'Create your account',signupIntro:'Get started with your citizen workspace.',name:'Full name',nameHint:'Enter your full name',confirm:'Confirm password',create:'Create account',reset:'Reset password',resetIntro:'Enter your email address to request a reset.',resetButton:'Request reset',back:'Back to log in',unavailable:'Account services are not connected in this prototype. You can still explore schemes as a guest.',provider:'Google sign-in is not connected in this prototype.',guest:'Explore as guest',portal:'CITIZEN SERVICES',tag:'Discover Government Schemes Made Simple',desc:'Find government welfare schemes that may match your profile, understand eligibility and explore application steps in your preferred language.',states:'Andhra Pradesh & Telangana',languages:'English, Telugu & Hindi'},
 te:{welcome:'మళ్లీ స్వాగతం',login:'SchemeSaathi లో లాగిన్',intro:'పథకాలను చూడటానికి మీ పౌర వర్క్‌స్పేస్‌ను తెరవండి.',email:'ఇమెయిల్ చిరునామా',emailHint:'మీ ఇమెయిల్ నమోదు చేయండి',password:'పాస్‌వర్డ్',passwordHint:'మీ పాస్‌వర్డ్ నమోదు చేయండి',forgot:'పాస్‌వర్డ్ మర్చిపోయారా?',loginButton:'లాగిన్',or:'లేదా కొనసాగించండి',new:'కొత్త వినియోగదారులా?',signup:'సైన్ అప్',signupTitle:'ఖాతాను సృష్టించండి',signupIntro:'మీ పౌర వర్క్‌స్పేస్‌ను ప్రారంభించండి.',name:'పూర్తి పేరు',nameHint:'మీ పూర్తి పేరు నమోదు చేయండి',confirm:'పాస్‌వర్డ్ నిర్ధారించండి',create:'ఖాతా సృష్టించండి',reset:'పాస్‌వర్డ్ రీసెట్',resetIntro:'మీ ఇమెయిల్ నమోదు చేయండి.',resetButton:'రీసెట్ అభ్యర్థించండి',back:'లాగిన్‌కు తిరిగి వెళ్లండి',unavailable:'ఈ నమూనాలో ఖాతా సేవలు అందుబాటులో లేవు. అతిథిగా పథకాలను చూడవచ్చు.',provider:'ఈ నమూనాలో Google లాగిన్ అందుబాటులో లేదు.',guest:'అతిథిగా చూడండి',portal:'పౌర సేవలు',tag:'ప్రభుత్వ పథకాలను సులభంగా తెలుసుకోండి',desc:'మీ ప్రొఫైల్‌కు సరిపోయే ప్రభుత్వ పథకాలు, అర్హతలు మరియు దరఖాస్తు విధానాలను మీ భాషలో తెలుసుకోండి.',states:'ఆంధ్రప్రదేశ్ & తెలంగాణ',languages:'ఇంగ్లీష్, తెలుగు & హిందీ'},
 hi:{welcome:'फिर से स्वागत है',login:'SchemeSaathi में लॉग इन करें',intro:'योजनाएँ देखने और अपने लाभ समझने के लिए कार्यक्षेत्र खोलें।',email:'ईमेल पता',emailHint:'अपना ईमेल दर्ज करें',password:'पासवर्ड',passwordHint:'अपना पासवर्ड दर्ज करें',forgot:'पासवर्ड भूल गए?',loginButton:'लॉग इन',or:'या जारी रखें',new:'SchemeSaathi पर नए हैं?',signup:'साइन अप',signupTitle:'अपना खाता बनाएँ',signupIntro:'अपना नागरिक कार्यक्षेत्र शुरू करें।',name:'पूरा नाम',nameHint:'अपना पूरा नाम दर्ज करें',confirm:'पासवर्ड की पुष्टि करें',create:'खाता बनाएँ',reset:'पासवर्ड रीसेट करें',resetIntro:'अपना ईमेल पता दर्ज करें।',resetButton:'रीसेट का अनुरोध करें',back:'लॉग इन पर लौटें',unavailable:'इस प्रोटोटाइप में खाता सेवाएँ उपलब्ध नहीं हैं। आप अतिथि के रूप में योजनाएँ देख सकते हैं।',provider:'इस प्रोटोटाइप में Google साइन इन उपलब्ध नहीं है।',guest:'अतिथि के रूप में देखें',portal:'नागरिक सेवाएँ',tag:'सरकारी योजनाओं को आसानी से जानें',desc:'अपनी प्रोफ़ाइल से मेल खाने वाली सरकारी योजनाएँ, पात्रता और आवेदन प्रक्रिया अपनी भाषा में जानें।',states:'आंध्र प्रदेश & तेलंगाना',languages:'अंग्रेज़ी, तेलुगु & हिन्दी'}
};
function googleMark(){return `<svg class="provider-mark" viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M21.6 12.2c0-.7-.1-1.4-.2-2.1H12v4h5.4a4.6 4.6 0 0 1-2 3v2.6h3.3c1.9-1.8 2.9-4.3 2.9-7.5z"/><path fill="#34A853" d="M12 22c2.7 0 5-.9 6.7-2.4l-3.3-2.6c-.9.6-2 1-3.4 1-2.6 0-4.9-1.8-5.7-4.2H2.9v2.7A10 10 0 0 0 12 22z"/><path fill="#FBBC05" d="M6.3 13.8a6.2 6.2 0 0 1 0-3.6V7.5H2.9a10 10 0 0 0 0 9z"/><path fill="#EA4335" d="M12 6c1.5 0 2.8.5 3.9 1.6l2.9-2.9A9.7 9.7 0 0 0 12 2a10 10 0 0 0-9.1 5.5l3.4 2.7C7.1 7.8 9.4 6 12 6z"/></svg>`}
function gmailMark(){return `<svg class="provider-mark" viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M3 7.5v11h4V10z"/><path fill="#34A853" d="M17 10v8.5h4v-11z"/><path fill="#EA4335" d="M3 7.5c0-2 2-3 3.6-1.8L12 9.8l5.4-4.1C19 4.5 21 5.5 21 7.5V10l-9 6.5L3 10z"/><path fill="#FBBC05" d="m17 6 1-.7C19.6 4.1 21 5.5 21 7.5V10l-4 3z"/></svg>`}
function authView(mode){
 const c=authCopy[lang], login=mode==='login', signup=mode==='signup', reset=mode==='forgot';
 const field=(label,type,placeholder)=>`<label class="field auth-field">${label}<span class="auth-input">${icon(type==='email'?'mail':type==='password'?'lock':'user')}<input type="${type}" placeholder="${placeholder}" required autocomplete="off"></span></label>`;
 return `<main class="auth-page"><div class="wrap auth-layout"><section class="auth-story"><div class="eyebrow">${icon('pin')}${c.portal}</div><h1>${lang==='en'?'Discover Government Schemes <span>Made Simple</span>':c.tag}</h1><p>${c.desc}</p><div class="auth-art"><img src="/static/civic-illustration.svg" alt=""></div><div class="auth-facts"><span class="fact-icon">${icon('layers')}</span><div><strong>${stats.total||'–'} ${t('scheme')}</strong><small>${c.states}</small></div><i></i><span class="fact-icon teal">${icon('globe')}</span><div><strong>3 ${t('languages')}</strong><small>${c.languages}</small></div></div></section>
 <section class="auth-card"><div class="auth-card-label"><div class="auth-card-mark">${icon(login?'user':signup?'users':'file')}</div><div class="kicker">${login?c.welcome:signup?c.signup:c.reset}</div></div><h2>${login?c.login:signup?c.signupTitle:c.reset}</h2><p class="auth-intro">${login?c.intro:signup?c.signupIntro:c.resetIntro}</p>
 <form id="auth-form" data-mode="${mode}">${signup?field(c.name,'text',c.nameHint):''}${field(c.email,'email',c.emailHint)}
 ${!reset?field(c.password,'password',c.passwordHint):''}${signup?field(c.confirm,'password',c.confirm):''}
 ${login?`<div class="auth-forgot">${link('forgot',c.forgot,'text-link')}</div>`:''}
 <button class="btn primary auth-submit" type="submit">${login?c.loginButton:signup?c.create:c.resetButton}${icon('arrow')}</button></form>
 ${login?`<div class="auth-divider"><span>${c.or}</span></div><div class="provider-row"><button class="provider" data-action="provider">${googleMark()} Google</button><button class="provider" data-action="provider">${gmailMark()} Gmail</button></div>`:''}
 <div id="auth-feedback" class="auth-feedback" role="status"></div>
 <div class="auth-switch">${login?`${c.new} ${link('signup',c.signup,'text-link')}`:link('login',c.back,'text-link')}</div>
 <div class="auth-guest">${link('explore',c.guest+icon('arrow'),'text-link')}</div></section></div></main>`;
}
const cats=[['Education','book','violet'],['Agriculture','leaf','teal'],['Health','heart','blue'],['Women Welfare','users','violet'],['Employment','brief','blue'],['Pension','wallet','amber'],['Housing','home','teal'],['Electricity','bolt','amber'],['Transport','bus','blue'],['Food and Nutrition','food','teal']];
const catMeta=c=>cats.find(x=>x[0]===c)||[c,'layers','blue'];
function header(){
 const nav=[['home','home'],['explore','explore'],['about','about'],['how','how'],['contact','contact']];
 return `<header class="header"><div class="wrap nav">${link('home',brand(),'brand')}<nav class="nav-links ${menu?'open':''}">${nav.map(([r,k])=>link(r,t(k),`nav-link ${route===r?'active':''}`)).join('')}</nav><div class="nav-actions">${languageControl()}${btn('login',authCopy[lang].loginButton,'arrow')}<button class="menu-toggle" data-action="menu" aria-label="Menu">${icon('menu')}</button></div></div></header>`;
}
function footer(){const tagline={en:'Discover Government Schemes. Understand Your Benefits. In Your Language.',te:'ప్రభుత్వ పథకాలను తెలుసుకోండి. మీ ప్రయోజనాలను మీ భాషలో అర్థం చేసుకోండి.',hi:'सरकारी योजनाएँ जानें। अपने लाभ अपनी भाषा में समझें।'};return `<footer class="footer"><div class="wrap footer-inner"><div>${link('home',brand(),'brand')}<p>${tagline[lang]}</p></div><div class="footer-links">${link('explore',t('explore'))}${link('about',t('about'))}${link('contact',t('contact'))}</div></div></footer>`}
function home(){
 const features=[
  ['eligibility','shield','blue',t('check'),{en:'Compare your profile with published scheme criteria.',te:'మీ ప్రొఫైల్‌ను ప్రచురిత అర్హతలతో పోల్చండి.',hi:'अपनी प्रोफ़ाइल को प्रकाशित पात्रता शर्तों से मिलाएँ।'}[lang]],
  ['explore','search','coral',t('explore'),{en:'Browse schemes by state, category and status.',te:'రాష్ట్రం, వర్గం మరియు స్థితి ప్రకారం పథకాలను చూడండి.',hi:'राज्य, श्रेणी और स्थिति के अनुसार योजनाएँ देखें।'}[lang]],
  ['documents','file','green',t('documents'),{en:'Track the documents you need for saved schemes.',te:'సేవ్ చేసిన పథకాల పత్రాలను గుర్తించండి.',hi:'सहेजी गई योजनाओं के दस्तावेज़ों पर नज़र रखें।'}[lang]],
  ['assistant','chat','amber',t('assistant'),{en:'Ask questions about schemes in your language.',te:'మీ భాషలో పథకాల గురించి ప్రశ్నలు అడగండి.',hi:'अपनी भाषा में योजनाओं के बारे में पूछें।'}[lang]]
 ];
 const title={en:['Discover Government Schemes','in Your Language'],te:['ప్రభుత్వ పథకాలను తెలుసుకోండి','మీ భాషలో'],hi:['सरकारी योजनाएँ जानें','अपनी भाषा में']}[lang];
 const recent={en:'Browse by category',te:'వర్గాల వారీగా చూడండి',hi:'श्रेणी के अनुसार देखें'}[lang];
 return `<main class="portal-home"><section class="portal-hero"><div class="portal-eyebrow">${icon('landmark')} ${t('scope')}</div><h1>${title[0]}<br><span>${title[1]}</span></h1><p>${t('desc')}</p><div class="portal-hero-actions">${btn('eligibility',t('check'),'arrow')}${btn('explore',t('explore'),'search','secondary')}</div></section>
 <section class="portal-features" aria-label="${t('home')}">${features.map(([r,ic,col,title,desc])=>`<article class="feature-card"><span class="feature-icon ${col}">${icon(ic)}</span><h2>${title}</h2><p>${desc}</p>${link(r,{en:'Open',te:'తెరవండి',hi:'खोलें'}[lang]+icon('arrow'),'feature-link')}</article>`).join('')}</section>
 <section class="portal-categories"><div class="portal-section-head"><div><div class="kicker">${t('categories')}</div><h2>${recent}</h2></div>${link('explore',t('all')+icon('arrow'),'text-link')}</div><div class="category-grid">${cats.slice(0,8).map(([c,ic,col])=>`<a href="#/explore?category=${encodeURIComponent(c)}" class="category"><span class="tile-icon ${col}">${icon(ic)}</span><div><strong>${local(c)}</strong><small>${t('category')}</small></div><span class="arrow">${icon('chevron')}</span></a>`).join('')}</div></section></main>`;
}
function steps(){return `<div class="cards steps">${[[t('profile'),t('profileNote')],[t('explore'),t('browseSub')],[t('check'),t('disclaimer')]].map(([a,b])=>`<article class="card step"><h3>${a}</h3><p>${b}</p></article>`).join('')}</div>`}
function faq(){
 const content={
 en:[['Are these eligibility results final?',t('disclaimer')],['Are all listed schemes currently accepting applications?','Scheme status and application availability require confirmation from the relevant government department.'],['Which languages are supported?','English, Telugu and Hindi.']],
 te:[['అర్హత ఫలితాలు తుది నిర్ణయమా?',t('disclaimer')],['అన్ని పథకాలకు దరఖాస్తులు స్వీకరిస్తున్నారా?','ప్రస్తుత స్థితి కోసం సంబంధిత ప్రభుత్వ శాఖను సంప్రదించండి.'],['ఏ భాషలు అందుబాటులో ఉన్నాయి?','ఇంగ్లీష్, తెలుగు, హిందీ.']],
 hi:[['क्या पात्रता परिणाम अंतिम हैं?',t('disclaimer')],['क्या सभी योजनाओं के आवेदन खुले हैं?','वर्तमान स्थिति और आवेदन की जानकारी संबंधित सरकारी विभाग से जाँचें।'],['कौन सी भाषाएँ उपलब्ध हैं?','अंग्रेज़ी, तेलुगु और हिन्दी।']]
 };
 return content[lang].map(([q,a])=>`<details class="panel" style="margin-top:12px"><summary style="cursor:pointer;font-weight:650">${q}</summary><p>${a}</p></details>`).join('')
}
function page(title,content,sub=''){return `<main class="page"><div class="wrap"><div class="page-header"><div class="breadcrumb">${link('home',t('home'))}${icon('chevron')}${esc(title)}</div><h1 class="page-title">${esc(title)}</h1>${sub?`<p class="subtext">${esc(sub)}</p>`:''}</div>${content}</div></main>`}
async function api(path, options={}){if(requestClient)return requestClient(path,options);const res=await fetch('/api'+path,{...options,headers:{'Content-Type':'application/json',...(options.headers||{})}});if(!res.ok){let detail;try{detail=(await res.json()).detail}catch{}throw Error(typeof detail==='string'?detail:'Request failed ('+res.status+')')}return res.json()}
const post=(p,data)=>api(p,{method:'POST',body:JSON.stringify(data)});
function badge(s){return `<span class="badge ${s.status.includes('Legacy')?'legacy':s.status==='Active / Current'?'teal':'warn'}">${esc(s.status==='Needs Verification'?t('verify'):local(s.status))}</span>`}
function schemeCard(s){
 const [,,col]=catMeta(s.category);
 return `<article class="card scheme-card"><div class="scheme-art ${col}"><span class="art-circle"></span><span class="art-sheet back"></span><span class="art-sheet front">${icon(catMeta(s.category)[1])}<i></i><i></i></span></div><div class="scheme-card-body"><div class="card-top"><span class="badge">${esc(local(s.state))}</span>${badge(s)}</div><h3>${esc(s.name)}</h3><div class="row"><span class="badge">${esc(local(s.category))}</span></div><p>${lang==='en'?esc(s.short_description):esc(local(s.category))+' · '+esc(local(s.state))}</p><p>${t('verified')}${s.last_verified?' · '+esc(s.last_verified):' · '+t('unknown')}</p><div class="card-actions">${link('scheme/'+s.id,t('details')+icon('arrow'),'text-link')}<button class="btn secondary small" data-action="save" data-id="${s.id}">${icon('bookmark')}${saved.includes(s.id)?t('remove'):t('save')}</button></div></div></article>`;
}
function options(values,current,first){return (first!==undefined?`<option value="">${esc(first)}</option>`:'')+values.map(v=>`<option value="${esc(v)}" ${v===current?'selected':''}>${esc(local(v))}</option>`).join('')}
function explore(){
 const field=(name,vals,first)=>`<select name="${name}" aria-label="${name}">${options(vals,params.get(name),first)}</select>`;
 return page(t('explore'),`<form id="filters" class="panel"><div class="searchbox" style="max-width:none"><span>${icon('search')}</span><input name="q" value="${esc(params.get('q')||'')}" placeholder="${t('placeholder')}"><button class="btn primary">${t('search')}</button></div><div class="filters">${field('state',states,t('allStates'))}${field('category',categories,t('allCategories'))}${field('status',['Active / Current','Legacy / Historical','Announced','Proposed / Commitment','Needs Verification','Retired'],t('allStatuses'))}<select name="government_type" aria-label="Government type">${options(['State Government','Central Government / Joint Scheme'],params.get('government_type'),'All government types')}</select><select name="sort" aria-label="${t('sort')}"><option value="default">Default order</option>${options(['name','recent'],params.get('sort'))}</select><input name="occupation" value="${esc(params.get('occupation')||'')}" placeholder="${t('occupation')}" aria-label="${t('occupation')}"><input name="income" type="number" min="0" value="${esc(params.get('income')||'')}" placeholder="${t('income')}" aria-label="${t('income')}"></div></form><div id="results" style="margin-top:20px">Loading…</div>`);
}
async function loadExplore(token){
 try{const q=new URLSearchParams(params);q.set('limit','12');const r=await api('/schemes?'+q);if(token!==serial)return;const el=document.querySelector('#results');el.innerHTML=`<p class="muted">${r.total} ${t('results')}</p>${r.items.length?`<div class="cards">${r.items.map(schemeCard).join('')}</div>`:`<div class="empty">${t('empty')}</div>`}<div class="pagination"><button class="btn secondary small" data-action="page" data-page="${r.page-1}" ${r.page<=1?'disabled':''}>${t('previous')}</button><span>${r.page} / ${Math.max(1,Math.ceil(r.total/r.limit))}</span><button class="btn secondary small" data-action="page" data-page="${r.page+1}" ${r.page*r.limit>=r.total?'disabled':''}>${t('next')}</button></div>`;if(r.page<=1)el.querySelector('[data-page="0"]')?.setAttribute('disabled','')}catch(e){showError('#results',e)}
}
function showError(sel,e){const el=document.querySelector(sel);if(el)el.innerHTML=`<div class="notice">${esc(e.message)}</div>`}
function detailView(s){
 const items=[[t('description'),schemeText(s,'description')],[t('beneficiaries'),schemeText(s,'beneficiaries')],[t('benefits'),schemeText(s,'benefits')],
 [t('elig'),s.eligibility.length?s.eligibility.map(r=>r.label).join('; '):t('unknown')],
 [t('docs'),s.documents.length?s.documents.join(', '):t('unknown')],[t('procedure'),schemeText(s,'procedure')],
 [t('department'),s.department||t('unknown')],[t('source'),s.source_title],[t('verified'),s.last_verified||t('unknown')]];
 return page(s.name,`<div class="panel"><div class="card-top"><div class="row"><span class="badge">${esc(local(s.state))}</span><span class="badge">${esc(local(s.category))}</span></div>${badge(s)}</div>
 ${s.status!=='Active / Current'?`<div class="notice">${t('verify')} · ${t('noRules')}</div>`:''}
 ${items.map(([k,v])=>`<div class="detail-list"><strong>${esc(k)}</strong><span>${esc(v)}</span></div>`).join('')}
 ${s.last_verified&&s.source_url?`<p><a class="text-link" href="${esc(s.source_url)}" target="_blank" rel="noopener noreferrer">${t('source')} ${icon('arrow')}</a></p>`:''}
 <div class="card-actions">${btn('eligibility?id='+s.id,t('check'),'check')}<button class="btn secondary" data-action="save" data-id="${s.id}">${icon('bookmark')}${saved.includes(s.id)?t('remove'):t('save')}</button>${btn('assistant?scheme='+s.id,t('assistant'),'chat','secondary')}
 ${s.status==='Active / Current'&&s.last_verified&&s.application_available&&s.portal_url?`<a class="btn primary" href="${esc(s.portal_url)}" target="_blank" rel="noopener noreferrer">Visit Official Website ${icon('arrow')}</a>`:''}</div></div>`);
}
const sideRoutes=[['dashboard','grid'],['profile','user'],['explore','layers'],['recommendations','spark'],['eligibility','check'],['saved','bookmark'],['documents','file'],['assistant','chat'],['history','chat'],['settings','globe']];
function workspace(current,content){return content}
function workspacePage(current,content,sub=''){return page(t(current),workspace(current,content),sub)}
const portalText={
 en:{main:'Main',resources:'Resources',workspace:'Citizen workspace',menu:'Open navigation',close:'Close navigation',login:'Log in',finder:'Scheme finder',find:'Find matching schemes',findIntro:'Enter a few details to see schemes worth exploring.',specific:'Check a specific scheme',results:'Your results',edit:'Edit details',resultNote:'These listings are based on your state. Eligibility requires published, verified criteria.',noResult:'No schemes found for these details.',optional:'Optional'},
 te:{main:'ప్రధాన',resources:'వనరులు',workspace:'పౌర వర్క్‌స్పేస్',menu:'మెనూ తెరవండి',close:'మెనూ మూసివేయండి',login:'లాగిన్',finder:'పథకాల అన్వేషణ',find:'సరిపోయే పథకాలను చూడండి',findIntro:'చూడదగిన పథకాల కోసం కొన్ని వివరాలు నమోదు చేయండి.',specific:'ఒక పథకం అర్హత చూడండి',results:'మీ ఫలితాలు',edit:'వివరాలు మార్చండి',resultNote:'మీ రాష్ట్రంలోని పథకాలు చూపుతున్నాం. అర్హతకు ధృవీకరించిన ప్రమాణాలు అవసరం.',noResult:'పథకాలు కనబడలేదు.',optional:'ఐచ్ఛికం'},
 hi:{main:'मुख्य',resources:'संसाधन',workspace:'नागरिक कार्यक्षेत्र',menu:'मेनू खोलें',close:'मेनू बंद करें',login:'लॉग इन',finder:'योजना खोजक',find:'मिलती योजनाएँ खोजें',findIntro:'देखने योग्य योजनाओं के लिए कुछ जानकारी दर्ज करें।',specific:'किसी योजना की पात्रता जाँचें',results:'आपके परिणाम',edit:'जानकारी बदलें',resultNote:'आपके राज्य की योजनाएँ दिखाई गई हैं। पात्रता के लिए सत्यापित शर्तें आवश्यक हैं।',noResult:'कोई योजना नहीं मिली।',optional:'वैकल्पिक'}
};
const pt=k=>portalText[lang][k];
function portalShell(content){
 const active=route==='scheme'?'explore':route;
 const group=(label,items)=>`<div class="portal-nav-group"><div class="portal-nav-label">${pt(label)}</div>${items.map(([r,ic,key])=>link(r,icon(ic)+(key?pt(key):t(r)),`portal-nav-item ${active===r?'selected':''}`)).join('')}</div>`;
 return `<div class="portal-shell"><div class="portal-scrim" data-action="portal-menu"></div><aside class="portal-sidebar"><div class="portal-brand">${link('home',brand(),'brand')}<button class="portal-close" data-action="portal-menu" aria-label="${pt('close')}">${icon('menu')}</button></div>
 <nav aria-label="Main navigation">${group('main',[['home','home'],['dashboard','grid'],['eligibility','shield'],['profile','user']])}
 ${group('resources',[['explore','search'],['saved','bookmark'],['documents','file'],['assistant','chat'],['recommendations','spark'],['how','book']])}</nav>
 <div class="portal-side-bottom">${link('contact',icon('chat')+t('contact'),'portal-nav-item')}</div></aside>
 <div class="portal-main"><header class="portal-topbar"><button class="portal-open" data-action="portal-menu" aria-label="${pt('menu')}">${icon('menu')}</button><div class="portal-top-title">${pt('workspace')}</div><div class="portal-top-actions">${languageControl()}${link('login',icon('user')+pt('login'),'btn secondary small')}</div></header><div class="portal-content">${content}</div>
 <footer class="portal-footer">© SchemeSaathi · ${authCopy[lang].portal}</footer></div></div>`;
}
function profileForm(){
 const field=(key,label,type='text',extra='')=>`<label class="field">${esc(label)}<input name="${key}" type="${type}" value="${esc(profile[key]??'')}" ${extra}></label>`;
 return `<form id="profile-form" class="panel"><p>${t('profileNote')}</p><div class="form-grid">
 ${field('name',t('name'))}<label class="field">${t('state')}<select name="state" required>${options(states,profile.state,'—')}</select></label>
 ${field('dob',t('dob'),'date')} ${field('age',t('age'),'number','min="0" max="120"')}
 ${field('district',t('district'))}<label class="field">${t('gender')}<select name="gender">${options(['Female','Male','Another identity'],profile.gender,'—')}</select><small>${t('genderNote')}</small></label>
 ${field('occupation',t('occupation'))}${field('income',t('income'),'number','min="0"')}
 ${field('education',t('education'))}<label class="field">${t('area')}<select name="area">${options(['Rural','Urban'],profile.area,'—')}</select></label>
 <label class="field">${t('language')}<select name="language">${[['en','English'],['te','తెలుగు'],['hi','हिन्दी']].map(([v,l])=>`<option value="${v}" ${lang===v?'selected':''}>${l}</option>`).join('')}</select></label>
 </div><p class="muted">${t('profileNote')}</p><button class="btn primary">${t('submit')}</button><span id="profile-feedback" role="status"></span></form>`;
}
function dashboard(){
 return workspacePage('dashboard',`<div class="panel"><div class="kicker">SchemeSaathi</div><h2 style="margin:0"> ${esc(profile.name||t('local'))}</h2><p>${t('profileNote')}</p>${btn('profile',t('profile'),'user')}</div>
 <div class="cards" style="margin-top:15px">${[[stats.total,t('scheme'),'explore'],[saved.length,t('saved'),'saved'],[Object.keys(checks).length,t('eligibility'),'eligibility'],...states.map(s=>[stats.states[s]||0,local(s),'explore?state='+encodeURIComponent(s)])].map(([n,l,r])=>`<article class="card"><strong style="font-size:28px">${n}</strong><p>${l}</p>${link(r,t('details')+icon('arrow'),'text-link')}</article>`).join('')}</div>
 <div class="panel" style="margin-top:15px"><h3>${t('recommendations')}</h3><p>${t('noRules')}</p>${btn('recommendations',t('details'),'arrow','secondary')}</div>`);
}
async function loadWorkspace(kind,token){
 const el=document.querySelector('#workspace-results'); if(!el)return;
 try{
  let records=[];
  if(kind==='saved'){records=await Promise.all(saved.map(id=>api('/schemes/'+id)));if(token!==serial)return;el.innerHTML=records.length?`<div class="cards">${records.map(schemeCard).join('')}</div>`:`<div class="empty">${t('empty')}<p>${btn('explore',t('explore'))}</p></div>`}
  if(kind==='recommendations'){
   if(!profile.state){el.innerHTML=`<div class="empty">${t('profileNote')}<p>${btn('profile',t('profile'),'user')}</p></div>`;return}
   const res=await post('/recommendations',profile);if(token!==serial)return;
   el.innerHTML=`<div class="notice">${t('noRules')}</div><div class="stack">${res.map(r=>`<div>${schemeCard(r.scheme)}<div class="panel" style="margin-top:6px"><strong>${esc(r.summary)}</strong><p>${esc(local(r.scheme.state))} · ${esc(local(r.scheme.category))}</p>${r.conditions.map(c=>`<p>${esc(c.condition)} · ${esc(c.result)}</p>`).join('')}</div></div>`).join('')}</div>`;
  }
  if(kind==='documents'){
   const res=await Promise.all(saved.map(id=>api('/schemes/'+id)));if(token!==serial)return;
   el.innerHTML=res.length?res.map(s=>`<div class="panel"><h3>${esc(s.name)}</h3>${s.documents.length?`<p class="check-progress" data-scheme="${s.id}">${s.documents.filter((d,i)=>checklist[s.id+':'+i]==='Available').length} / ${s.documents.length} Available</p>`+s.documents.map((d,i)=>`<label class="field">${esc(d)}<select data-check="${s.id}:${i}">${options(['Available','Not Available','Need to Obtain'],checklist[s.id+':'+i],'—')}</select></label>`).join(''):`<p>${t('unknown')}</p>`}</div>`).join(''):`<div class="empty">${t('saved')} · ${t('empty')}</div>`;
  }
 }catch(e){showError('#workspace-results',e)}
}
let finderProfile={}, finderResults=null;
function eligibilityPage(){
 if(params.get('id')||params.get('mode')==='scheme')return workspacePage('eligibility',`<div class="panel"><form id="elig-form"><label class="field">${t('explore')}<select id="scheme-select" name="scheme_id" required><option value="">—</option></select></label><div id="rule-fields"></div><button class="btn primary">${t('check')}</button></form><div id="elig-result" role="status"></div><div class="notice">${t('disclaimer')}</div></div>`);
 if(params.get('mode')==='results'&&finderResults){
  return page(pt('results'),`<div class="finder-results"><div class="result-profile"><span class="feature-icon blue">${icon('user')}</span><div><strong>${esc(finderProfile.occupation||pt('finder'))}</strong><small>${esc(local(finderProfile.state))}</small></div>${link('eligibility',pt('edit')+icon('arrow'),'text-link')}</div>
   <div class="result-banner">${icon('layers')}<span>${finderResults.length} · ${pt('resultNote')}</span></div>
   ${finderResults.length?finderResults.map(r=>`<article class="result-card"><div class="card-top"><h3>${esc(r.scheme.name)}</h3><span class="badge ${r.summary==='Matched'?'teal':'warn'}">${esc(local(r.summary))}</span></div><p>${esc(local(r.scheme.category))} · ${esc(local(r.scheme.state))}</p><details><summary>${t('elig')}</summary>${r.conditions.length?r.conditions.map(c=>`<p>${esc(c.condition)} · ${esc(local(c.result))}</p>`).join(''):`<p>${t('noRules')}</p>`}</details>${link('scheme/'+r.scheme.id,t('details')+icon('arrow'),'feature-link')}</article>`).join(''):`<div class="empty">${pt('noResult')}</div>`}
   <div class="notice">${t('disclaimer')}</div></div>`);
 }
 const field=(key,label,type='text',extra='')=>`<label class="field">${label}<input name="${key}" type="${type}" value="${esc(finderProfile[key]||profile[key]||'')}" ${extra}></label>`;
 return `<main class="finder-page"><div class="finder-card"><span class="feature-icon blue">${icon('shield')}</span><div class="kicker">${pt('finder')}</div><h1>${pt('find')}</h1><p>${pt('findIntro')}</p>
  <form id="finder-form"><label class="field">${t('state')}<select name="state" required>${options(states,finderProfile.state||profile.state,'—')}</select></label>
  ${field('occupation',t('occupation'))}${field('income',t('income'),'number','min="0"')}${field('age',t('age'),'number','min="0" max="120"')}
  <button class="btn primary auth-submit">${pt('find')}${icon('arrow')}</button></form>
  <div class="finder-specific">${link('eligibility?mode=scheme',pt('specific')+icon('arrow'),'text-link')}</div><div id="finder-error" role="status"></div>
 </div></main>`;
}
async function loadEligibility(token){
 try{const r=await api('/schemes?limit=100');if(token!==serial)return;const select=document.querySelector('#scheme-select');select.innerHTML='<option value="">—</option>'+r.items.map(s=>`<option value="${s.id}">${esc(s.name)}</option>`).join('');select.value=params.get('id')||'';if(select.value)await loadRules(select.value)}catch(e){showError('#elig-result',e)}
}
async function loadRules(id){
 const el=document.querySelector('#rule-fields');if(!el)return;
 if(!id){el.innerHTML='';return}
 try{const s=await api('/schemes/'+id);if(!el.isConnected)return;
 el.innerHTML=s.eligibility.length?s.eligibility.map(r=>`<label class="field">${esc(r.label)}<input name="rule:${esc(r.field)}" value="${esc(profile[r.field]??'')}"></label>`).join(''):`<div class="notice">${t('noRules')}</div>`;
 }catch(e){showError('#rule-fields',e)}
}
const suggestions={
 en:['What education schemes are listed?','Show schemes for farmers.','Which schemes need verification?'],
 te:['విద్యా పథకాలు ఏవి ఉన్నాయి?','రైతుల పథకాలను చూపండి.','ఏ పథకాలకు ధృవీకరణ అవసరం?'],
 hi:['शिक्षा की कौन सी योजनाएँ हैं?','किसानों की योजनाएँ दिखाएँ।','किन योजनाओं का सत्यापन आवश्यक है?']
};
function chatView(){return workspacePage('assistant',`<div class="panel"><div class="chat" id="chat-messages">${chatBubbles()}</div><div class="filters">${suggestions[lang].map(q=>`<button type="button" class="btn secondary small" data-action="suggest" data-question="${esc(q)}">${esc(q)}</button>`).join('')}</div><form id="chat-form" style="margin-top:16px"><label class="field">${t('question')}<textarea name="question" rows="3" required placeholder="${t('question')}"></textarea></label><div class="row"><button class="btn primary">${t('send')}${icon('arrow')}</button><button type="button" class="btn secondary" data-action="clear-chat">${t('clearChat')}</button></div></form><div id="chat-error" role="status"></div></div>`)}
let chat=[];
function chatBubbles(){return chat.map(m=>`<div class="bubble ${m.role==='user'?'user':''}">${esc(m.text)}${(m.sources||[]).map(s=>`<p>${link('scheme/'+s.id,esc(s.name),'text-link')}<br><small>${esc(s.title)} · ${esc(s.last_verified||t('unknown'))}</small></p>`).join('')}${(m.passages||[]).map(p=>`<details><summary>${esc(p.title)} ${p.page?' · p. '+p.page:''}</summary><p>${esc(p.passage)}</p><small>${esc([p.department,p.document_date].filter(Boolean).join(' · '))}</small>${p.url?`<p><a class="text-link" href="${esc(p.url)}" target="_blank" rel="noopener noreferrer">${t('source')}</a></p>`:''}</details>`).join('')}</div>`).join('')}
function contactView(){return page(t('contact'),`<form class="panel" id="contact-form"><label class="field">${t('name')}<input name="name" required maxlength="100"></label><label class="field">Email<input name="email" type="email" required></label><label class="field">Message<textarea name="message" minlength="10" maxlength="3000" rows="5" required></textarea></label><button class="btn primary">${t('send')}</button><div id="contact-result" role="status"></div></form>`)}
async function render(){
 const token=++serial;const raw=location.hash.replace(/^#\/?/,'')||'home';const [path,query='']=raw.split('?');route=path.split('/')[0];params=new URLSearchParams(query);menu=false;
 if(['login','signup','forgot'].includes(route)){
  document.querySelector('#app').innerHTML=authHeader()+authView(route)+`<footer class="auth-footer">© SchemeSaathi · ${authCopy[lang].portal}</footer>`;
  document.documentElement.lang=lang;window.scrollTo(0,0);return;
 }
 let content='';
 if(route==='home')content=home();
 else if(route==='explore')content=explore();
 else if(route==='scheme')content=page(t('details'),'<div id="detail">Loading…</div>');
 else if(route==='dashboard')content=dashboard();
 else if(route==='profile')content=workspacePage('profile',profileForm());
 else if(route==='settings')content=workspacePage('settings',profileForm());
 else if(['saved','recommendations','documents'].includes(route))content=workspacePage(route,'<div id="workspace-results" class="stack">Loading…</div>');
 else if(route==='eligibility')content=eligibilityPage();
 else if(route==='assistant')content=chatView();
 else if(route==='history')content=workspacePage('history',`<div class="stack">${history.length?history.map(h=>`<div class="panel"><strong>${esc(h.question)}</strong><p>${esc(h.answer)}</p></div>`).join(''):`<div class="empty">${t('empty')}</div>`}</div>`);
 else if(route==='about')content=page(t('about'),`<div class="panel"><h2>SchemeSaathi</h2><p>${t('desc')}</p><div class="notice">${t('noRules')}</div>${btn('explore',t('explore'))}</div>`);
 else if(route==='how')content=page(t('how'),steps()+`<div style="margin-top:20px">${btn('dashboard',t('start'))}</div>`);
 else if(route==='contact')content=contactView();
 else content=page(t('empty'),btn('home',t('home')));
 document.querySelector('#app').innerHTML=portalShell(content);document.documentElement.lang=lang;window.scrollTo(0,0);
 if(route==='explore')loadExplore(token);
 if(route==='scheme'){try{const s=await api('/schemes/'+Number(path.split('/')[1]));if(token===serial){document.querySelector('main').outerHTML=detailView(s)}}catch(e){showError('#detail',e)}}
 if(['saved','recommendations','documents'].includes(route))loadWorkspace(route,token);
 if(route==='eligibility'&&(params.get('id')||params.get('mode')==='scheme'))loadEligibility(token);
}
function navigate(r){if(location.hash==='#/'+r)render();else location.hash='/'+r}
function onClick(e){
 const el=e.target.closest('[data-action]');if(!el)return;const action=el.dataset.action;
 if(action==='portal-menu'){document.querySelector('.portal-shell')?.classList.toggle('menu-open')}
 if(action==='menu'){menu=!menu;document.querySelector('.nav-links').classList.toggle('open',menu)}
 if(action==='save'){const id=Number(el.dataset.id);saved=saved.includes(id)?saved.filter(x=>x!==id):[...saved,id];save('saved',saved);render()}
 if(action==='page'){const p=new URLSearchParams(params);p.set('page',el.dataset.page);navigate('explore?'+p)}
 if(action==='clear-chat'){chat=[];document.querySelector('#chat-messages').innerHTML=''}
 if(action==='suggest'){const input=document.querySelector('#chat-form textarea');input.value=el.dataset.question;input.focus()}
 if(action==='provider'){document.querySelector('#auth-feedback').textContent=authCopy[lang].provider}
}
function onChange(e){
 const el=e.target;
 if(el.id==='language'){lang=el.value;save('lang',lang);render()}
 if(el.id==='scheme-select')loadRules(el.value);
 if(el.dataset.check){checklist[el.dataset.check]=el.value;save('checklist',checklist);const id=el.dataset.check.split(':')[0],progress=document.querySelector(`.check-progress[data-scheme="${id}"]`);if(progress){const selects=[...document.querySelectorAll(`[data-check^="${id}:"]`)];progress.textContent=selects.filter(x=>x.value==='Available').length+' / '+selects.length+' Available'}}
 if(el.closest('#filters')&&el.tagName==='SELECT')document.querySelector('#filters').requestSubmit();
}
async function onSubmit(e){
 const f=e.target;if(!f.id)return;e.preventDefault();
 if(f.id==='auth-form'){document.querySelector('#auth-feedback').textContent=authCopy[lang].unavailable;return}
 const data=Object.fromEntries(new FormData(f));
 if(f.id==='finder-form'){
  try{const result=await post('/recommendations',data);finderProfile=data;finderResults=result;navigate('eligibility?mode=results')}catch(err){showError('#finder-error',err)}return;
 }
 if(f.id==='hero-search'||f.id==='filters'){const p=new URLSearchParams();for(const [k,v] of Object.entries(data))if(v)p.set(k,v);navigate('explore'+(p.size?'?'+p:''));return}
 if(f.id==='profile-form'){
  if(data.dob){const d=new Date(data.dob+'T00:00:00'),now=new Date();let age=now.getFullYear()-d.getFullYear();if(now.getMonth()<d.getMonth()||(now.getMonth()===d.getMonth()&&now.getDate()<d.getDate()))age--;if(age<0||age>120){document.querySelector('#profile-feedback').textContent=' Please enter a valid date of birth.';return}data.age=String(age)}
  profile={...data};save('profile',profile);lang=data.language||lang;save('lang',lang);render();return}
 if(f.id==='elig-form'){
  const id=Number(data.scheme_id);const answers={...profile};for(const [k,v] of Object.entries(data))if(k.startsWith('rule:'))answers[k.slice(5)]=v;
  try{const r=await post('/eligibility/check',{scheme_id:id,answers});checks[id]=r;save('checks',checks);document.querySelector('#elig-result').innerHTML=`<div class="notice"><strong>${esc(local(r.summary))}</strong><p>${r.summary==='More Information Required'?t('noRules'):''}</p>${r.conditions.map(c=>`<p>${esc(c.condition)} · ${esc(local(c.result))}</p>`).join('')}</div>`}catch(err){showError('#elig-result',err)}return;
 }
 if(f.id==='contact-form'){try{const r=await post('/contact',data);document.querySelector('#contact-result').textContent=r.message;f.reset()}catch(err){showError('#contact-result',err)}return}
 if(f.id==='chat-form'){
  const question=data.question.trim();if(!question)return;chat.push({role:'user',text:question});document.querySelector('#chat-messages').innerHTML=chatBubbles();f.reset();const button=f.querySelector('button');button.disabled=true;
  try{const r=await post('/ai/chat',{question,language:lang,scheme_id:params.get('scheme')?Number(params.get('scheme')):null});chat.push({role:'assistant',text:r.answer,sources:r.sources,passages:r.passages});history.unshift({question,answer:r.answer});save('history',history);document.querySelector('#chat-messages').innerHTML=chatBubbles();document.querySelector('#chat-error').innerHTML=''}catch(err){showError('#chat-error',err)}finally{button.disabled=false}return;
 }
}
export async function startApp(){
 document.addEventListener('click',onClick);document.addEventListener('change',onChange);document.addEventListener('submit',onSubmit);window.addEventListener('hashchange',render);
 const chatKeydown=e=>{if(e.target.matches('#chat-form textarea')&&e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();e.target.form.requestSubmit()}};
 document.addEventListener('keydown',chatKeydown);
 await render();
 try{[stats,categories]=await Promise.all([api('/stats'),api('/schemes/categories')]);await render()}catch(err){document.querySelector('#app').innerHTML=portalShell(page('SchemeSaathi',`<div class="notice">Unable to connect to the scheme database. ${esc(err.message)}</div>`))}
 return ()=>{document.removeEventListener('click',onClick);document.removeEventListener('change',onChange);document.removeEventListener('submit',onSubmit);document.removeEventListener('keydown',chatKeydown);window.removeEventListener('hashchange',render)};
}
