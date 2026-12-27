import {mountSchemeSheetImport} from './lib/schemeSheetImport.js';
import {apiUrl} from './lib/apiConfig.js';
import {schemeArtworkUrl} from './lib/schemeArtwork.js';
import {sendEmailJsContact} from './lib/contactEmailJs.js';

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
  ,copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>'
  ,lock:'<rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>'
};
let renderedIcons={};
let renderCategoryIcon=()=> '';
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
let translator=null, requestClient=null, authClient=null;
export function configureClient({translate,request,icons,auth,categoryIcon}){translator=translate;requestClient=request;renderedIcons=icons||{};authClient=auth||authClient;renderCategoryIcon=categoryIcon||renderCategoryIcon}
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
function authHeader(){return `<header class="header auth-header"><div class="wrap nav">${link('login',brand(),'brand')}<div class="nav-actions">${languageControl()}${link('login',authCopy[lang].loginButton,'nav-link')}${link('signup',authCopy[lang].signup,'btn secondary small')}</div></div></header>`}
const authCopy={
 en:{welcome:'Welcome back',login:'Log in to SchemeSaathi',intro:'Access your citizen workspace to explore schemes and track your benefits.',email:'Email address',emailHint:'Enter your email address',password:'Password',passwordHint:'Enter your password',forgot:'Forgot password?',loginButton:'Log in',or:'or continue with',new:'New to SchemeSaathi?',signup:'Sign up',signupTitle:'Create your account',signupIntro:'Get started with your citizen workspace.',name:'Full name',nameHint:'Enter your full name',mobile:'Mobile number',mobileHint:'Enter your 10-digit mobile number',confirm:'Confirm password',create:'Create account',reset:'Reset password',resetIntro:'Enter your email address to request a reset.',resetButton:'Request reset',back:'Back to log in',verify:'Account created. Check your email and confirm your address, then log in.',resetSent:'If this email is registered, a password reset link has been sent.',logout:'Log out',provider:'Google sign-in is not connected in this prototype.',portal:'CITIZEN SERVICES',tag:'Discover Government Schemes Made Simple',desc:'Find government welfare schemes that may match your profile, understand eligibility and explore application steps in your preferred language.',states:'Andhra Pradesh & Telangana',languages:'English, Telugu & Hindi'},
 te:{welcome:'మళ్లీ స్వాగతం',login:'SchemeSaathi లో లాగిన్',intro:'పథకాలను చూడటానికి మీ పౌర వర్క్‌స్పేస్‌ను తెరవండి.',email:'ఇమెయిల్ చిరునామా',emailHint:'మీ ఇమెయిల్ నమోదు చేయండి',password:'పాస్‌వర్డ్',passwordHint:'మీ పాస్‌వర్డ్ నమోదు చేయండి',forgot:'పాస్‌వర్డ్ మర్చిపోయారా?',loginButton:'లాగిన్',or:'లేదా కొనసాగించండి',new:'కొత్త వినియోగదారులా?',signup:'సైన్ అప్',signupTitle:'ఖాతాను సృష్టించండి',signupIntro:'మీ పౌర వర్క్‌స్పేస్‌ను ప్రారంభించండి.',name:'పూర్తి పేరు',nameHint:'మీ పూర్తి పేరు నమోదు చేయండి',mobile:'మొబైల్ నంబర్',mobileHint:'10 అంకెల మొబైల్ నంబర్',confirm:'పాస్‌వర్డ్ నిర్ధారించండి',create:'ఖాతా సృష్టించండి',reset:'పాస్‌వర్డ్ రీసెట్',resetIntro:'మీ ఇమెయిల్ నమోదు చేయండి.',resetButton:'రీసెట్ అభ్యర్థించండి',back:'లాగిన్‌కు తిరిగి వెళ్లండి',verify:'ఖాతా సృష్టించబడింది. ఇమెయిల్ నిర్ధారించి లాగిన్ అవ్వండి.',resetSent:'ఈ ఇమెయిల్ నమోదై ఉంటే రీసెట్ లింక్ పంపబడుతుంది.',logout:'లాగ్ అవుట్',provider:'ఈ నమూనాలో Google లాగిన్ అందుబాటులో లేదు.',portal:'పౌర సేవలు',tag:'ప్రభుత్వ పథకాలను సులభంగా తెలుసుకోండి',desc:'మీ ప్రొఫైల్‌కు సరిపోయే ప్రభుత్వ పథకాలు, అర్హతలు మరియు దరఖాస్తు విధానాలను మీ భాషలో తెలుసుకోండి.',states:'ఆంధ్రప్రదేశ్ & తెలంగాణ',languages:'ఇంగ్లీష్, తెలుగు & హిందీ'},
 hi:{welcome:'फिर से स्वागत है',login:'SchemeSaathi में लॉग इन करें',intro:'योजनाएँ देखने और अपने लाभ समझने के लिए कार्यक्षेत्र खोलें।',email:'ईमेल पता',emailHint:'अपना ईमेल दर्ज करें',password:'पासवर्ड',passwordHint:'अपना पासवर्ड दर्ज करें',forgot:'पासवर्ड भूल गए?',loginButton:'लॉग इन',or:'या जारी रखें',new:'SchemeSaathi पर नए हैं?',signup:'साइन अप',signupTitle:'अपना खाता बनाएँ',signupIntro:'अपना नागरिक कार्यक्षेत्र शुरू करें।',name:'पूरा नाम',nameHint:'अपना पूरा नाम दर्ज करें',mobile:'मोबाइल नंबर',mobileHint:'10 अंकों का मोबाइल नंबर',confirm:'पासवर्ड की पुष्टि करें',create:'खाता बनाएँ',reset:'पासवर्ड रीसेट करें',resetIntro:'अपना ईमेल पता दर्ज करें।',resetButton:'रीसेट का अनुरोध करें',back:'लॉग इन पर लौटें',verify:'खाता बन गया है। ईमेल की पुष्टि करके लॉग इन करें।',resetSent:'यदि यह ईमेल पंजीकृत है तो रीसेट लिंक भेजा जाएगा।',logout:'लॉग आउट',provider:'इस प्रोटोटाइप में Google साइन इन उपलब्ध नहीं है।',portal:'नागरिक सेवाएँ',tag:'सरकारी योजनाओं को आसानी से जानें',desc:'अपनी प्रोफ़ाइल से मेल खाने वाली सरकारी योजनाएँ, पात्रता और आवेदन प्रक्रिया अपनी भाषा में जानें।',states:'आंध्र प्रदेश & तेलंगाना',languages:'अंग्रेज़ी, तेलुगु & हिन्दी'}
};
function googleMark(){return `<svg class="provider-mark" viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M21.6 12.2c0-.7-.1-1.4-.2-2.1H12v4h5.4a4.6 4.6 0 0 1-2 3v2.6h3.3c1.9-1.8 2.9-4.3 2.9-7.5z"/><path fill="#34A853" d="M12 22c2.7 0 5-.9 6.7-2.4l-3.3-2.6c-.9.6-2 1-3.4 1-2.6 0-4.9-1.8-5.7-4.2H2.9v2.7A10 10 0 0 0 12 22z"/><path fill="#FBBC05" d="M6.3 13.8a6.2 6.2 0 0 1 0-3.6V7.5H2.9a10 10 0 0 0 0 9z"/><path fill="#EA4335" d="M12 6c1.5 0 2.8.5 3.9 1.6l2.9-2.9A9.7 9.7 0 0 0 12 2a10 10 0 0 0-9.1 5.5l3.4 2.7C7.1 7.8 9.4 6 12 6z"/></svg>`}
function gmailMark(){return `<svg class="provider-mark" viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M3 7.5v11h4V10z"/><path fill="#34A853" d="M17 10v8.5h4v-11z"/><path fill="#EA4335" d="M3 7.5c0-2 2-3 3.6-1.8L12 9.8l5.4-4.1C19 4.5 21 5.5 21 7.5V10l-9 6.5L3 10z"/><path fill="#FBBC05" d="m17 6 1-.7C19.6 4.1 21 5.5 21 7.5V10l-4 3z"/></svg>`}
const premiumCopy={
 en:{label:'AI-powered government scheme navigator',loginTitle:'Your Benefits. Your Rights. Your Opportunities.',loginStory:'One intelligent platform to discover government schemes, understand eligibility, and access opportunities designed to empower your future.',signupTitle:'A World of Government Opportunities Starts Here.',signupStory:'Create your SchemeSaathi account and explore intelligent access to government schemes and citizen welfare opportunities.',tag:'Accessible. Intelligent. Multilingual.',welcome:'Welcome Back!',welcomeDesc:'Continue your journey with SchemeSaathi.',signIn:'Sign In',createTitle:'Create Your Account',createDesc:'Enter your details to get started with SchemeSaathi.',create:'Create Account',existing:'Already have an account?',signUp:'Create Account',recover:'Recover Your Account',recoverDesc:'Enter your registered email address and we will help you reset your password.',send:'Send Reset Link',back:'Back to Login',strength:'Password strength',weak:'Weak',fair:'Fair',strong:'Strong',agreement:'I agree to the',terms:'Terms',privacy:'Privacy Policy',and:'and',termsText:'SchemeSaathi provides informational guidance. Eligibility and approval are determined by the relevant government department. Use the platform responsibly and verify details with official sources.',privacyText:'Account details are sent to the configured Supabase authentication service. SchemeSaathi may store workspace preferences in your browser. Avoid entering unnecessary sensitive information.',close:'Close',language:'English, Telugu and Hindi'},
 te:{label:'AI ఆధారిత ప్రభుత్వ పథకాల మార్గదర్శి',loginTitle:'మీ ప్రయోజనాలు. మీ హక్కులు. మీ అవకాశాలు.',loginStory:'ప్రభుత్వ పథకాలను తెలుసుకోవడానికి, అర్హతలను అర్థం చేసుకోవడానికి ఒక వేదిక.',signupTitle:'ప్రభుత్వ అవకాశాల ప్రపంచం ఇక్కడే ప్రారంభం.',signupStory:'మీ SchemeSaathi ఖాతాను సృష్టించి పౌర సంక్షేమ అవకాశాలను తెలుసుకోండి.',tag:'సులభం. తెలివైనది. బహుభాషా సేవ.',welcome:'మళ్లీ స్వాగతం!',welcomeDesc:'SchemeSaathiతో మీ ప్రయాణాన్ని కొనసాగించండి.',signIn:'లాగిన్',createTitle:'మీ ఖాతాను సృష్టించండి',createDesc:'ప్రారంభించడానికి మీ వివరాలను నమోదు చేయండి.',create:'ఖాతా సృష్టించండి',existing:'ఇప్పటికే ఖాతా ఉందా?',signUp:'ఖాతా సృష్టించండి',recover:'మీ ఖాతాను పునరుద్ధరించండి',recoverDesc:'పాస్‌వర్డ్ రీసెట్ కోసం మీ ఇమెయిల్ నమోదు చేయండి.',send:'రీసెట్ లింక్ పంపండి',back:'లాగిన్‌కు తిరిగి వెళ్లండి',strength:'పాస్‌వర్డ్ బలం',weak:'బలహీనం',fair:'మధ్యస్థం',strong:'బలమైనది',agreement:'నేను అంగీకరిస్తున్నాను',terms:'నిబంధనలు',privacy:'గోప్యత విధానం',and:'మరియు',termsText:'పథకాల తుది అర్హతను సంబంధిత ప్రభుత్వ శాఖ నిర్ణయిస్తుంది. అధికారిక మూలాలతో వివరాలను నిర్ధారించండి.',privacyText:'ఖాతా వివరాలు Supabase సేవకు పంపబడతాయి. వర్క్‌స్పేస్ ఎంపికలు మీ బ్రౌజర్‌లో నిల్వ ఉండవచ్చు.',close:'మూసివేయండి',language:'ఇంగ్లీష్, తెలుగు, హిందీ'},
 hi:{label:'AI आधारित सरकारी योजना मार्गदर्शक',loginTitle:'आपके लाभ। आपके अधिकार। आपके अवसर।',loginStory:'सरकारी योजनाएँ खोजने और पात्रता समझने के लिए एक बुद्धिमान मंच।',signupTitle:'सरकारी अवसरों की दुनिया यहाँ से शुरू होती है।',signupStory:'अपना SchemeSaathi खाता बनाएँ और नागरिक कल्याण के अवसर जानें।',tag:'सुलभ। बुद्धिमान। बहुभाषी।',welcome:'फिर से स्वागत है!',welcomeDesc:'SchemeSaathi के साथ अपनी यात्रा जारी रखें।',signIn:'लॉग इन',createTitle:'अपना खाता बनाएँ',createDesc:'शुरू करने के लिए अपना विवरण दर्ज करें।',create:'खाता बनाएँ',existing:'पहले से खाता है?',signUp:'खाता बनाएँ',recover:'अपना खाता पुनः प्राप्त करें',recoverDesc:'पासवर्ड रीसेट करने के लिए अपना पंजीकृत ईमेल दर्ज करें।',send:'रीसेट लिंक भेजें',back:'लॉग इन पर लौटें',strength:'पासवर्ड की मजबूती',weak:'कमजोर',fair:'मध्यम',strong:'मजबूत',agreement:'मैं सहमत हूँ',terms:'नियम',privacy:'गोपनीयता नीति',and:'और',termsText:'योजना की अंतिम पात्रता संबंधित सरकारी विभाग तय करता है। आधिकारिक स्रोतों से विवरण जाँचें।',privacyText:'खाते की जानकारी Supabase सेवा को भेजी जाती है। कार्यक्षेत्र की पसंद ब्राउज़र में संग्रहीत हो सकती है।',close:'बंद करें',language:'अंग्रेज़ी, तेलुगु और हिन्दी'}
};
const loginRoleCopy={
 en:{label:'Log in as',user:'User',admin:'Admin',hint:'Use your authorized administrator email and password.'},
 te:{label:'లాగిన్ రకం',user:'వినియోగదారు',admin:'అడ్మిన్',hint:'అధీకృత అడ్మిన్ ఇమెయిల్ మరియు పాస్‌వర్డ్ ఉపయోగించండి.'},
 hi:{label:'लॉगिन प्रकार',user:'उपयोगकर्ता',admin:'एडमिन',hint:'अपने अधिकृत एडमिन ईमेल और पासवर्ड का उपयोग करें।'}
};
function authView(mode){
 const c=authCopy[lang], p=premiumCopy[lang], login=mode==='login', signup=mode==='signup', reset=mode==='forgot';
 const adminSignup=signup&&params.get('role')==='admin';
 const roleCards=signup?`<div class="signup-role-cards" aria-label="Account type">
   <a href="#/signup" class="${adminSignup?'':'selected'}">${icon('user')}<span><strong>Citizen / User</strong><small>Explore schemes and eligibility</small></span></a>
   <a href="#/signup?role=admin" class="${adminSignup?'selected':''}">${icon('shield')}<span><strong>Admin</strong><small>Request management access</small></span></a>
 </div>`:'';
 const field=(label,type,placeholder,name,extra='')=>{
  const show={en:'Show password',te:'పాస్‌వర్డ్ చూపించండి',hi:'पासवर्ड दिखाएँ'}[lang];
  const eye='<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
  return `<div class="field auth-field"><label for="auth-${name}">${label}</label><span class="auth-input">${icon(type==='email'?'mail':type==='password'?'lock':'user')}<input id="auth-${name}" name="${name}" type="${type}" placeholder="${placeholder}" required autocomplete="${type==='password'?(signup?'new-password':'current-password'):name}" ${extra}>${type==='password'?`<button type="button" class="password-toggle" aria-label="${show}" aria-pressed="false" aria-controls="auth-${name}" data-action="toggle-password" data-target="auth-${name}" data-show="${show}" data-hide="${{en:'Hide password',te:'పాస్‌వర్డ్ దాచండి',hi:'पासवर्ड छिपाएँ'}[lang]}">${eye}</button>`:''}</span></div>`;
 };
 const select=(label,name,opts)=>`<label class="field auth-field">${label}<span class="auth-input">${icon(name==='language'?'globe':'pin')}<select name="${name}" required>${opts}</select></span></label>`;
 return `<main class="auth-page premium-auth"><div class="wrap auth-layout"><section class="auth-story"><div class="eyebrow">${icon('spark')}${p.label}</div><h1>${signup?p.signupTitle:p.loginTitle}</h1><p>${signup?p.signupStory:p.loginStory}</p><div class="auth-art"><img src="/static/${signup?'auth-opportunities.svg':'auth-citizens.svg'}" alt=""></div><div class="auth-story-footer"><span class="tricolor" aria-hidden="true"><i></i><i></i><i></i></span><strong>${p.tag}</strong><span class="story-language">${icon('globe')}${p.language}</span></div></section>
 <section class="auth-card"><div class="auth-card-label"><div class="auth-card-mark">${icon(login?'user':signup?'users':'lock')}</div><div class="kicker">SchemeSaathi</div></div><h2>${adminSignup?'Request Admin Access':login?p.welcome:signup?p.createTitle:p.recover}</h2><p class="auth-intro">${adminSignup?'Administrator access requires approval from a Super Admin.':login?p.welcomeDesc:signup?p.createDesc:p.recoverDesc}</p>${roleCards}
 <form id="auth-form" data-mode="${mode}">${login?`<fieldset class="login-role"><legend>${loginRoleCopy[lang].label}</legend><div class="login-role-options">${['user','admin'].map(role=>`<label><input type="radio" name="loginRole" value="${role}" ${role===(params.get('role')==='admin'||params.get('error')==='admin'?'admin':'user')?'checked':''}><span>${icon(role==='admin'?'shield':'user')}${loginRoleCopy[lang][role]}</span></label>`).join('')}</div><p class="admin-login-hint">${loginRoleCopy[lang].hint}</p></fieldset>`:''}${signup?field(c.name,'text',c.nameHint,'fullName')+field(c.email,'email',c.emailHint,'email')+field(c.mobile,'tel',c.mobileHint,'mobile','inputmode="numeric" pattern="[0-9]{10}" minlength="10" maxlength="10"'):field(c.email,'email',c.emailHint,'email')}
 ${!reset?field(c.password,'password',c.passwordHint,'password','minlength="8"'):''}
 ${signup?`<div class="password-strength" id="password-strength" aria-live="polite"><div class="strength-bars"><i></i><i></i><i></i></div><small>${p.strength}</small></div>`:''}
 ${signup?field(c.confirm,'password',c.confirm,'confirm','minlength="8"')+select(t('state'),'state',options(states,'','—'))+select(t('language'),'language',[['en','English'],['te','తెలుగు'],['hi','हिन्दी']].map(([v,l])=>`<option value="${v}" ${lang===v?'selected':''}>${l}</option>`).join('')):''}
 ${login?`<div class="auth-forgot">${link('forgot-password',c.forgot,'text-link')}</div>`:''}
 ${signup?`<label class="consent-row"><input type="checkbox" name="consent" required><span>${p.agreement} <button type="button" data-action="policy" data-policy="terms">${p.terms}</button> ${p.and} <button type="button" data-action="policy" data-policy="privacy">${p.privacy}</button>.</span></label>`:''}
 <button class="btn primary auth-submit" type="submit">${login?p.signIn:signup?p.create:p.send}${icon('arrow')}</button></form>
 ${login||signup?`<div class="auth-social"><div class="auth-divider"><span>${c.or}</span></div><div class="provider-row"><button type="button" class="provider" data-action="provider">${googleMark()} Continue with Google</button></div></div>`:''}
 <div id="auth-feedback" class="auth-feedback" role="status">${login&&params.get('error')==='admin'?'This Google account is not approved for administrator access.':login&&params.get('error')==='google'?'Google sign-in could not be completed. Please try again.':''}</div>
 <div class="auth-switch">${login?`${c.new} <span class="user-signup-link">${link('signup',p.signUp,'text-link')}</span><span class="admin-signup-link">${link('signup?role=admin','Create Admin Account','text-link')}</span>`:signup?`${p.existing} ${link('login',p.signIn,'text-link')}`:link('login',p.back,'text-link')}</div></section></div><dialog class="policy-dialog" id="policy-dialog"><h2 id="policy-title"></h2><p id="policy-body"></p><button type="button" class="btn secondary" data-action="close-policy">${p.close}</button></dialog></main>`;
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
 <section class="portal-categories"><div class="portal-section-head"><div><div class="kicker">${t('categories')}</div><h2>${recent}</h2></div>${link('explore',t('all')+icon('arrow'),'text-link')}</div><div class="category-grid">${cats.slice(0,8).map(([c,ic,col])=>`<a href="#/explore?category=${encodeURIComponent(c)}" class="category">${renderCategoryIcon(c,col,icon(ic))||`<span class="tile-icon ${col}">${icon(ic)}</span>`}<div><strong>${local(c)}</strong><small>${t('category')}</small></div><span class="arrow">${icon('chevron')}</span></a>`).join('')}</div></section></main>`;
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
const citizenPageIcons={dashboard:'grid',explore:'search',scheme:'file',profile:'user',settings:'globe',
 eligibility:'shield',saved:'bookmark',documents:'file',assistant:'chat',history:'chat',
 recommendations:'spark',contact:'mail',how:'book',about:'landmark'};
function citizenPageIntro(){
 const copy={
  en:{dashboard:'Your SchemeSaathi activity at a glance.',explore:'Find schemes by state, category and status.',scheme:'Explore scheme details and application information.',saved:'Your bookmarked schemes, ready whenever you need them.',documents:'Track documents for your saved schemes.',assistant:'Ask about schemes in your preferred language.',history:'Review your previous conversations.',recommendations:'Explore schemes relevant to your profile.',eligibility:'Find schemes worth exploring with your details.',contact:'Get in touch with the SchemeSaathi team.',how:'Learn how to explore schemes and check eligibility.',about:'Discover the purpose of SchemeSaathi.'},
  te:{dashboard:'మీ SchemeSaathi కార్యకలాపాలు.',explore:'రాష్ట్రం, వర్గం మరియు స్థితి ప్రకారం పథకాలను కనుగొనండి.',saved:'మీరు సేవ్ చేసిన పథకాలు.',documents:'మీ పత్రాలను నిర్వహించండి.',assistant:'మీ భాషలో పథకాల గురించి అడగండి.',history:'మీ గత సంభాషణలు.',recommendations:'మీ ప్రొఫైల్‌కు సరిపోయే పథకాలు.',eligibility:'మీ వివరాలతో పథకాలను కనుగొనండి.'},
  hi:{dashboard:'आपकी SchemeSaathi गतिविधि एक नज़र में।',explore:'राज्य, श्रेणी और स्थिति के अनुसार योजनाएँ खोजें।',saved:'आपकी सहेजी गई योजनाएँ।',documents:'अपने दस्तावेज़ों पर नज़र रखें।',assistant:'अपनी भाषा में योजनाओं के बारे में पूछें।',history:'अपनी पिछली बातचीत देखें।',recommendations:'अपनी प्रोफ़ाइल से संबंधित योजनाएँ देखें।',eligibility:'अपने विवरण से योजनाएँ खोजें।'}
 };
 return copy[lang]?.[route]||'';
}
function page(title,content,sub=''){
 const pageIcon=citizenPageIcons[route]||'layers', intro=sub||citizenPageIntro();
 return `<main class="page"><div class="wrap"><div class="page-header">
  <div class="breadcrumb">${link('home',t('home'))}${icon('chevron')}${esc(title)}</div>
  <div class="citizen-heading-row"><div><h1 class="page-title">${esc(title)}</h1>${intro?`<p class="subtext">${esc(intro)}</p>`:''}</div>
  ${route!=='profile'?`<span class="citizen-heading-icon" aria-hidden="true">${icon(pageIcon)}</span>`:''}</div>
 </div>${content}</div></main>`;
}
async function api(path, options={}){if(requestClient)return requestClient(path,options);const res=await fetch(apiUrl(path),{...options,headers:{'Content-Type':'application/json',...(options.headers||{})}});if(!res.ok){let detail;try{detail=(await res.json()).detail}catch{}throw Error(typeof detail==='string'?detail:'Request failed ('+res.status+')')}return res.json()}
const post=(p,data)=>api(p,{method:'POST',body:JSON.stringify(data)});
function badge(s){return `<span class="badge ${s.status.includes('Legacy')?'legacy':s.status==='Active / Current'?'teal':'warn'}">${esc(s.status==='Needs Verification'?t('verify'):local(s.status))}</span>`}
function schemeImage(s){
 const [,,col]=catMeta(s.category);
 let url='';
 try {const parsed=new URL(s.image_url);if(parsed.protocol==='https:'&&!parsed.username&&!parsed.password)url=parsed.href} catch {}
 const bundled=schemeArtworkUrl(s);
 const fallback=url&&bundled&&url!==bundled?bundled:'';
 url=url||bundled;
 return `<div class="scheme-art ${col} ${url?'has-image':''}"><span class="art-circle"></span><span class="art-sheet back"></span><span class="art-sheet front">${icon(catMeta(s.category)[1])}<i></i><i></i></span>${url?`<img class="scheme-image" src="${esc(url)}" ${fallback?`data-fallback="${esc(fallback)}"`:''} alt="" loading="lazy" decoding="async" width="320" height="180">`:''}</div>`;
}
function schemeCard(s){
 return `<article class="card scheme-card">${schemeImage(s)}<div class="scheme-card-body"><div class="card-top"><span class="badge">${esc(local(s.state))}</span>${badge(s)}</div><h3>${esc(s.name)}</h3><div class="row"><span class="badge">${esc(local(s.category))}</span></div><p>${lang==='en'?esc(s.short_description):esc(local(s.category))+' · '+esc(local(s.state))}</p><p>${t('verified')}${s.last_verified?' · '+esc(s.last_verified):' · '+t('unknown')}</p><div class="card-actions">${link('scheme/'+s.id,t('details')+icon('arrow'),'text-link')}<button class="btn secondary small" data-action="save" data-id="${s.id}">${icon('bookmark')}${saved.includes(s.id)?t('remove'):t('save')}</button></div></div></article>`;
}
function options(values,current,first){return (first!==undefined?`<option value="">${esc(first)}</option>`:'')+values.map(v=>`<option value="${esc(v)}" ${v===current?'selected':''}>${esc(local(v))}</option>`).join('')}
function explore(){
 const field=(name,vals,first)=>`<select name="${name}" aria-label="${name}">${options(vals,params.get(name),first)}</select>`;
 const categoryTiles=cats.slice(0,8).map(([c,ic,col])=>{
  const q=new URLSearchParams(params);q.delete('page');
  const selected=q.get('category')===c;
  if(selected)q.delete('category');else q.set('category',c);
  return `<a class="category-filter-tile ${selected?'selected':''}" href="#/explore?${esc(q.toString())}" ${selected?'aria-current="true"':''}>${renderCategoryIcon(c,col,icon(ic))||icon(ic)}<span>${esc(local(c))}</span></a>`;
 }).join('');
 return page(t('explore'),`<form id="filters" class="panel"><div class="searchbox" style="max-width:none"><span>${icon('search')}</span><input name="q" value="${esc(params.get('q')||'')}" placeholder="${t('placeholder')}"><button class="btn primary">${t('search')}</button></div><div class="filters">${field('state',states,t('allStates'))}${field('category',categories,t('allCategories'))}${field('status',['Active / Current','Legacy / Historical','Announced','Proposed / Commitment','Needs Verification','Retired'],t('allStatuses'))}<select name="government_type" aria-label="Government type">${options(['State Government','Central Government / Joint Scheme'],params.get('government_type'),'All government types')}</select><select name="sort" aria-label="${t('sort')}"><option value="default">Default order</option>${options(['name','recent'],params.get('sort'))}</select><input name="occupation" value="${esc(params.get('occupation')||'')}" placeholder="${t('occupation')}" aria-label="${t('occupation')}"><input name="income" type="number" min="0" value="${esc(params.get('income')||'')}" placeholder="${t('income')}" aria-label="${t('income')}"></div><div class="category-filter-grid">${categoryTiles}</div></form><div id="results" style="margin-top:20px">Loading…</div>`);
}
async function loadExplore(token){
 try{const q=new URLSearchParams(params);q.set('limit','12');const r=await api('/schemes?'+q);if(token!==serial)return;const el=document.querySelector('#results');el.innerHTML=`<p class="muted">${r.total} ${t('results')}</p>${r.items.length?`<div class="cards">${r.items.map(schemeCard).join('')}</div>`:`<div class="empty">${t('empty')}</div>`}<div class="pagination"><button class="btn secondary small" data-action="page" data-page="${r.page-1}" ${r.page<=1?'disabled':''}>${t('previous')}</button><span>${r.page} / ${Math.max(1,Math.ceil(r.total/r.limit))}</span><button class="btn secondary small" data-action="page" data-page="${r.page+1}" ${r.page*r.limit>=r.total?'disabled':''}>${t('next')}</button></div>`;if(r.page<=1)el.querySelector('[data-page="0"]')?.setAttribute('disabled','')}catch(e){showError('#results',e)}
 if(token===serial&&currentAuth().isAdmin){
  const results=document.querySelector('#results');
  if(results&&results.querySelector('.scheme-card .scheme-art:not(.has-image)')){
   results.insertAdjacentHTML('afterbegin',`<div class="notice"><strong>Scheme illustrations are missing.</strong> Import the infographic to publish the icons. ${link('admin/manage-schemes','Manage scheme images','text-link')}</div>`);
  }
 }
}
function showError(sel,e){const el=document.querySelector(sel);if(el)el.innerHTML=`<div class="notice">${esc(e.message)}</div>`}
function detailView(s){
 const items=[[t('description'),schemeText(s,'description')],[t('beneficiaries'),schemeText(s,'beneficiaries')],[t('benefits'),schemeText(s,'benefits')],
 [t('elig'),s.eligibility.length?s.eligibility.map(r=>r.label).join('; '):t('unknown')],
 [t('docs'),s.documents.length?s.documents.join(', '):t('unknown')],[t('procedure'),schemeText(s,'procedure')],
 [t('department'),s.department||t('unknown')],[t('source'),s.source_title],[t('verified'),s.last_verified||t('unknown')]];
 return page(s.name,`<div class="panel scheme-detail">${schemeImage(s)}<div class="card-top"><div class="row"><span class="badge">${esc(local(s.state))}</span><span class="badge">${esc(local(s.category))}</span></div>${badge(s)}</div>
 ${s.status!=='Active / Current'?`<div class="notice">${t('verify')} · ${t('noRules')}</div>`:''}
 ${items.map(([k,v])=>`<div class="detail-list"><strong>${esc(k)}</strong><span>${esc(v)}</span></div>`).join('')}
 ${s.last_verified&&s.source_url?`<p><a class="text-link" href="${esc(s.source_url)}" target="_blank" rel="noopener noreferrer">${t('source')} ${icon('arrow')}</a></p>`:''}
 <div class="card-actions">${btn('eligibility?id='+s.id,t('check'),'check')}<button class="btn secondary" data-action="save" data-id="${s.id}">${icon('bookmark')}${saved.includes(s.id)?t('remove'):t('save')}</button>${btn('assistant?scheme='+s.id,t('assistant'),'chat','secondary')}
 ${s.status==='Active / Current'&&s.last_verified&&s.application_available&&s.portal_url?`<a class="btn primary" href="${esc(s.portal_url)}" target="_blank" rel="noopener noreferrer">Visit Official Website ${icon('arrow')}</a><button class="btn secondary" data-action="track-application" data-id="${s.id}">I applied · Track</button>`:''}</div><p id="tracking-feedback" role="status"></p></div>`);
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
function currentAuth(){return authClient?.getState?.()||{user:null,profile:null,isAdmin:false,isAuthenticated:false}}
function displayName(){const {profile,user}=currentAuth();return profile?.full_name||profile?.name||user?.email||t('local')}
function portalShell(content){
 const active=route==='scheme'?'explore':route==='admin'?'admin':route;
 const {isAdmin}=currentAuth();
 const group=(label,items)=>`<div class="portal-nav-group"><div class="portal-nav-label">${pt(label)}</div>${items.map(([r,ic,key])=>link(r,icon(ic)+(key?pt(key):t(r)),`portal-nav-item ${active===r?'selected':''}`)).join('')}</div>`;
 return `<div class="portal-shell"><div class="portal-scrim" data-action="portal-menu"></div><aside class="portal-sidebar"><div class="portal-brand">${link('home',brand(),'brand')}<button class="portal-close" data-action="portal-menu" aria-label="${pt('close')}">${icon('menu')}</button></div>
 <nav aria-label="Main navigation">${group('main',[['home','home'],['dashboard','grid'],['eligibility','shield'],['profile','user']])}
 ${group('resources',[['explore','search'],['saved','bookmark'],['documents','file'],['assistant','chat'],['recommendations','spark'],['how','book']])}
 ${isAdmin?`<div class="portal-nav-group"><div class="portal-nav-label">Admin</div>${[['admin','Dashboard'],['admin/manage-schemes','Schemes'],['admin/users','Users'],['admin/reports','Reports']].map(([r,label])=>link(r,icon(r==='admin/users'?'users':'shield')+label,`portal-nav-item ${r==='admin'?(adminSection==='dashboard'?'selected':''):(adminSection&&r.endsWith(adminSection)?'selected':'')}`)).join('')}</div>`:''}</nav>
 <div class="portal-side-bottom">${link('contact',icon('chat')+t('contact'),'portal-nav-item')}</div></aside>
 <div class="portal-main"><header class="portal-topbar"><button class="portal-open" data-action="portal-menu" aria-label="${pt('menu')}">${icon('menu')}</button><div class="portal-top-title">${pt('workspace')}</div><div class="portal-top-actions">${languageControl()}<span class="user-chip">${icon('user')}${esc(displayName())}</span><button class="btn secondary small" data-action="logout" type="button">${authCopy[lang].logout}</button>${link('profile',icon('user')+accountCopy().profile,'btn secondary small navbar-profile'+(active==='profile'?' active':''))}</div></header><div class="portal-content" data-view="${esc(route)}">${content}</div>
 <footer class="portal-footer">© SchemeSaathi · ${authCopy[lang].portal}</footer></div></div>`;
}
function accountCopy(){
 return {
  en:{profile:'Profile',account:'Account profile',name:'User name',email:'Email address',role:'Account role',user:'User',admin:'Admin',edit:'Edit profile',password:'Change password',newPassword:'New password',confirm:'Confirm new password',save:'Save changes',saved:'Changes saved.',mismatch:'Passwords do not match.',workspace:'Eligibility preferences'},
  te:{profile:'ప్రొఫైల్',account:'ఖాతా ప్రొఫైల్',name:'వాడుకరి పేరు',email:'ఇమెయిల్ చిరునామా',role:'ఖాతా పాత్ర',user:'వాడుకరి',admin:'అడ్మిన్',edit:'ప్రొఫైల్ మార్చండి',password:'పాస్‌వర్డ్ మార్చండి',newPassword:'కొత్త పాస్‌వర్డ్',confirm:'కొత్త పాస్‌వర్డ్ నిర్ధారించండి',save:'మార్పులు సేవ్ చేయండి',saved:'మార్పులు సేవ్ అయ్యాయి.',mismatch:'పాస్‌వర్డ్‌లు సరిపోలలేదు.',workspace:'అర్హత ప్రాధాన్యతలు'},
  hi:{profile:'प्रोफ़ाइल',account:'खाता प्रोफ़ाइल',name:'उपयोगकर्ता नाम',email:'ईमेल पता',role:'खाते की भूमिका',user:'उपयोगकर्ता',admin:'एडमिन',edit:'प्रोफ़ाइल संपादित करें',password:'पासवर्ड बदलें',newPassword:'नया पासवर्ड',confirm:'नया पासवर्ड दोबारा दर्ज करें',save:'बदलाव सहेजें',saved:'बदलाव सहेजे गए।',mismatch:'पासवर्ड मेल नहीं खाते।',workspace:'पात्रता प्राथमिकताएँ'}
 }[lang];
}
function profileVisualCopy(){
 return {
  en:{eyebrow:'Personal workspace',account:'Account profile',settings:'Account settings',edit:'Update your account name',password:'Manage your account password',preferences:'Your scheme preferences',intro:'Keep your details up to date for more relevant scheme recommendations.'},
  te:{eyebrow:'వ్యక్తిగత వర్క్‌స్పేస్',account:'ఖాతా ప్రొఫైల్',settings:'ఖాతా సెట్టింగ్‌లు',edit:'మీ ఖాతా పేరు మార్చండి',password:'మీ ఖాతా పాస్‌వర్డ్ మార్చండి',preferences:'మీ పథకాల ప్రాధాన్యతలు',intro:'సరైన పథకాల సూచనల కోసం మీ వివరాలను నవీకరించండి.'},
  hi:{eyebrow:'निजी कार्यक्षेत्र',account:'खाता प्रोफ़ाइल',settings:'खाता सेटिंग्स',edit:'अपने खाते का नाम अपडेट करें',password:'अपने खाते का पासवर्ड बदलें',preferences:'आपकी योजना प्राथमिकताएँ',intro:'प्रासंगिक योजना सुझावों के लिए अपने विवरण अपडेट रखें।'}
 }[lang];
}
function accountProfile(){
 const {user,profile:record,isAdmin}=currentAuth(), c=accountCopy(), v=profileVisualCopy();
 const name=record?.full_name||user?.user_metadata?.full_name||user?.email||'';
 let avatar='';
 try{const url=new URL(record?.avatar_url||user?.user_metadata?.avatar_url);if(url.protocol==='https:')avatar=url.href}catch{}
 return `<section class="profile-hero">
  <div class="profile-hero-pattern" aria-hidden="true"></div>
  <div class="profile-hero-top"><span class="profile-eyebrow"><i></i>${v.eyebrow}</span><button class="profile-logout" type="button" data-action="logout">${authCopy[lang].logout}</button></div>
  <div class="account-heading"><div class="account-avatar">${icon('user')}${avatar?`<img src="${esc(avatar)}" alt="" class="account-avatar-image">`:''}</div>
   <div class="profile-identity"><span>${v.account}</span><h2>${esc(name)}</h2></div></div>
  <div class="profile-meta"><span>${icon('mail')}${esc(user?.email||'—')}</span><span>${icon('shield')}${isAdmin?c.admin:c.user}</span></div>
 </section>
 <section class="profile-settings"><div class="profile-section-heading"><div class="profile-section-mark">${icon('user')}</div><div><h2>${v.settings}</h2></div></div>
 <div class="profile-settings-grid">
 <details class="account-edit"><summary><span class="profile-action-icon">${icon('user')}</span><span><strong>${c.edit}</strong><small>${v.edit}</small></span><span class="profile-chevron">${icon('chevron')}</span></summary><form id="account-name-form"><label class="field">${c.name}<input name="fullName" required maxlength="120" value="${esc(name)}"></label><button class="btn primary">${c.save}</button><p role="status"></p></form></details>
 <details class="account-edit"><summary><span class="profile-action-icon password-icon">${icon('lock')}</span><span><strong>${c.password}</strong><small>${v.password}</small></span><span class="profile-chevron">${icon('chevron')}</span></summary><form id="account-password-form"><label class="field">${c.newPassword}<input type="password" name="password" required minlength="8" autocomplete="new-password"></label><label class="field">${c.confirm}<input type="password" name="confirm" required minlength="8" autocomplete="new-password"></label><button class="btn primary">${c.save}</button><p role="status"></p></form></details>
 </div></section>`;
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
 return workspacePage('dashboard',`<div class="panel"><div class="kicker">SchemeSaathi</div><h2 style="margin:0"> ${esc(profile.name||displayName())}</h2><p>${t('profileNote')}</p>${btn('profile',t('profile'),'user')}</div>
 <div class="cards citizen-stats" style="margin-top:15px">${[[stats.total,t('scheme'),'explore','layers'],[saved.length,t('saved'),'saved','bookmark'],[Object.keys(checks).length,t('eligibility'),'eligibility','shield'],...states.map(s=>[stats.states[s]||0,local(s),'explore?state='+encodeURIComponent(s),'landmark'])].map(([n,l,r,ic])=>`<article class="card"><span class="citizen-stat-icon">${icon(ic)}</span><strong>${n}</strong><p>${l}</p>${link(r,t('details')+icon('arrow'),'text-link')}</article>`).join('')}</div>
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
   ${finderResults.length?finderResults.map(r=>`<article class="result-card">${schemeImage(r.scheme)}<div class="card-top"><h3>${esc(r.scheme.name)}</h3><span class="badge ${r.summary==='Matched'?'teal':'warn'}">${esc(local(r.summary))}</span></div><p>${esc(local(r.scheme.category))} · ${esc(local(r.scheme.state))}</p><details><summary>${t('elig')}</summary>${r.conditions.length?r.conditions.map(c=>`<p>${esc(c.condition)} · ${esc(local(c.result))}</p>`).join(''):`<p>${t('noRules')}</p>`}</details>${link('scheme/'+r.scheme.id,t('details')+icon('arrow'),'feature-link')}</article>`).join(''):`<div class="empty">${pt('noResult')}</div>`}
   <div class="notice">${t('disclaimer')}</div></div>`);
 }
 const field=(key,label,type='text',extra='')=>`<label class="field">${label}<input name="${key}" type="${type}" value="${esc(finderProfile[key]||profile[key]||'')}" ${extra}></label>`;
 return `<main class="finder-page"><div class="finder-card"><div class="finder-intro"><span class="feature-icon blue">${icon('shield')}</span><div class="kicker">${pt('finder')}</div><h1>${pt('find')}</h1><p>${pt('findIntro')}</p></div>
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
function chatBubbles(){
 if(!chat.length)return `<div class="chat-welcome"><span class="feature-icon green">${icon('chat')}</span><strong>${t('assistant')}</strong><p>${citizenPageIntro()}</p></div>`;
 return chat.map(m=>`<div class="bubble ${m.role==='user'?'user':''}">${esc(m.text)}${(m.sources||[]).map(s=>`<p>${link('scheme/'+s.id,esc(s.name),'text-link')}<br><small>${esc(s.title)} · ${esc(s.last_verified||t('unknown'))}</small></p>`).join('')}${(m.passages||[]).map(p=>`<details><summary>${esc(p.title)} ${p.page?' · p. '+p.page:''}</summary><p>${esc(p.passage)}</p><small>${esc([p.department,p.document_date].filter(Boolean).join(' · '))}</small>${p.url?`<p><a class="text-link" href="${esc(p.url)}" target="_blank" rel="noopener noreferrer">${t('source')}</a></p>`:''}</details>`).join('')}</div>`).join('');
}
const contactEmail='parepallinagavinay1234@gmail.com';
const contactCopyText={
 en:{button:'Copy email',done:'Email copied.',failed:'Could not copy. Select the email address to copy it.'},
 te:{button:'ఇమెయిల్ కాపీ చేయండి',done:'ఇమెయిల్ కాపీ చేయబడింది.',failed:'కాపీ చేయలేకపోయాం. ఇమెయిల్ చిరునామాను ఎంచుకుని కాపీ చేయండి.'},
 hi:{button:'ईमेल कॉपी करें',done:'ईमेल कॉपी हो गया।',failed:'कॉपी नहीं हो सका। ईमेल पता चुनकर कॉपी करें।'}
};
async function copyContactEmail(){
 const feedback=document.querySelector('#contact-copy-status');
 try{
  if(navigator.clipboard?.writeText) await navigator.clipboard.writeText(contactEmail);
  else {
   const input=document.createElement('textarea');input.value=contactEmail;input.style.position='fixed';input.style.opacity='0';
   document.body.appendChild(input);input.select();
   try{if(!document.execCommand('copy'))throw Error('Copy unavailable')}finally{input.remove()}
  }
  feedback.textContent=contactCopyText[lang].done;
 }catch{feedback.textContent=contactCopyText[lang].failed}
}
const contactFormCopy={
 en:{title:'Send us a Message',intro:'Fill out the form below and we’ll get back to you as soon as we can.',email:'Email Address',phone:'Phone Number',optional:'Optional',subject:'Subject',select:'Select a topic…',message:'Message',placeholder:'Tell us about your question or how we can help…',send:'Send Message',sending:'Sending…',topics:['General enquiry','Scheme information','Eligibility assistance','Technical issue','Other'],agree:'By submitting, you agree to our'},
 te:{title:'మాకు సందేశం పంపండి',intro:'దిగువ ఫారమ్ నింపండి. మేము వీలైనంత త్వరగా స్పందిస్తాము.',email:'ఇమెయిల్ చిరునామా',phone:'ఫోన్ నంబర్',optional:'ఐచ్ఛికం',subject:'విషయం',select:'అంశాన్ని ఎంచుకోండి…',message:'సందేశం',placeholder:'మీ ప్రశ్న లేదా మీకు కావలసిన సహాయం వివరించండి…',send:'సందేశం పంపండి',sending:'పంపుతోంది…',topics:['సాధారణ విచారణ','పథకం సమాచారం','అర్హత సహాయం','సాంకేతిక సమస్య','ఇతర'],agree:'సమర్పించడం ద్వారా మీరు అంగీకరిస్తున్నారు'},
 hi:{title:'हमें संदेश भेजें',intro:'नीचे दिया गया फ़ॉर्म भरें। हम जल्द से जल्द जवाब देंगे।',email:'ईमेल पता',phone:'फ़ोन नंबर',optional:'वैकल्पिक',subject:'विषय',select:'विषय चुनें…',message:'संदेश',placeholder:'अपना प्रश्न या आवश्यक सहायता बताएं…',send:'संदेश भेजें',sending:'भेजा जा रहा है…',topics:['सामान्य पूछताछ','योजना की जानकारी','पात्रता सहायता','तकनीकी समस्या','अन्य'],agree:'जमा करके आप सहमत होते हैं'}
};
function contactView(){
 const heading={en:'Contact Information',te:'సంప్రదింపు సమాచారం',hi:'संपर्क जानकारी'}[lang];
 const c=contactFormCopy[lang], p=premiumCopy[lang];
 const topics=['General enquiry','Scheme information','Eligibility assistance','Technical issue','Other'];
 return page(t('contact'),`<section class="panel contact-information" aria-labelledby="contact-information-title">
 <h2 id="contact-information-title">${heading}</h2>
 <div class="contact-email"><span class="contact-email-icon" aria-hidden="true">${icon('mail')}</span>
 <div><strong>Email</strong><a href="mailto:${contactEmail}">${contactEmail}</a></div>
 <button type="button" class="btn secondary small contact-copy" data-action="copy-contact-email">${icon('copy')}${contactCopyText[lang].button}</button></div>
 <p id="contact-copy-status" class="contact-copy-status" role="status" aria-live="polite"></p></section>
 <form class="panel contact-message-form" id="contact-form">
 <header><h2>${c.title}</h2><p>${c.intro}</p></header>
 <div class="contact-fields">
 <label class="field"><span>${t('name')} <span class="required-mark" aria-hidden="true">*</span></span><input name="name" autocomplete="name" placeholder="Arjun Sharma" required maxlength="100"></label>
 <label class="field"><span>${c.email} <span class="required-mark" aria-hidden="true">*</span></span><input name="email" type="email" autocomplete="email" placeholder="arjun@example.com" required maxlength="254"></label>
 <label class="field"><span>${c.phone} <span class="optional-mark">(${c.optional})</span></span><input name="phone" type="tel" autocomplete="tel" placeholder="+91 98765 43210" maxlength="25"></label>
 <label class="field"><span>${c.subject} <span class="required-mark" aria-hidden="true">*</span></span><select name="subject" required><option value="">${c.select}</option>${topics.map((v,i)=>`<option value="${v}">${c.topics[i]}</option>`).join('')}</select></label>
 <label class="field contact-message-field"><span>${c.message} <span class="required-mark" aria-hidden="true">*</span></span><textarea name="message" minlength="10" maxlength="1000" rows="6" placeholder="${c.placeholder}" required aria-describedby="contact-count"></textarea></label>
 </div><div class="contact-count" id="contact-count">0 / 1000</div>
 <div class="contact-form-actions"><p>${c.agree} <button type="button" class="contact-policy-link" data-action="policy" data-policy="privacy">${p.privacy}</button>.</p>
 <button type="submit" class="btn primary contact-send">${c.send} ${icon('arrow')}</button></div>
 <div id="contact-result" role="status" aria-live="polite"></div></form>
 <dialog class="policy-dialog" id="policy-dialog"><h2 id="policy-title"></h2><p id="policy-body"></p><button type="button" class="btn secondary" data-action="close-policy">${p.close}</button></dialog>`);
}
const routeAliases={
 'forgot-password':'forgot','explore-schemes':'explore','recommended-schemes':'recommendations',
 'eligibility-checker':'eligibility','saved-schemes':'saved','document-checklist':'documents',
 'ai-assistant':'assistant','chat-history':'history'
};
let adminSection='dashboard';
let adminSchemeRecords=[], previewUrl='';
function clearImagePreview(){if(previewUrl){URL.revokeObjectURL(previewUrl);previewUrl=''}}
function adminImagePreview(){
 const select=document.querySelector('#image-scheme'), preview=document.querySelector('#image-preview');
 if(!select||!preview)return;
 const scheme=adminSchemeRecords.find(s=>String(s.id)===select.value);
 preview.innerHTML=scheme?schemeImage(scheme):'';
}
async function saveAdminImage(id,file){
 const status=document.querySelector('#image-status'), form=document.querySelector('#admin-image-form');
 if(!status||!form)return;
 const controls=[...form.querySelectorAll('button,input,select')];
 controls.forEach(el=>el.disabled=true);status.textContent=file?'Uploading image…':'Removing image…';
 try{
  const result=await api('/admin/schemes/'+encodeURIComponent(id)+'/image',
   file?{method:'PUT',body:file}:{method:'DELETE'});
  const record=adminSchemeRecords.find(s=>String(s.id)===String(id));
  if(record)record.image_url=result.image_url;
  if(!form.isConnected)return;
  clearImagePreview();const preview=document.querySelector('#local-image-preview');
  preview.hidden=true;preview.removeAttribute('src');document.querySelector('#image-file').value='';
  adminImagePreview();status.textContent=result.warning||(file?'Image saved.':'Image removed.');
 }catch(e){status.textContent=e.message||'Image operation failed.'}
 finally{controls.forEach(el=>el.disabled=false)}
}
function adminView(){
 const section=adminSection||'dashboard';
 const nav=`<div class="row" style="gap:10px;flex-wrap:wrap;margin-bottom:16px">${[['dashboard','Dashboard'],['manage-schemes','Manage schemes'],['add-scheme','Add scheme'],['users','Users'],['reports','Reports']].map(([r,l])=>link('admin/'+r,l,`btn ${section===r?'primary':'secondary'} small`)).join('')}</div>`;
 if(section==='manage-schemes')return page('Manage schemes',nav+`<div class="panel"><h2>Scheme images</h2><p>Select the exact scheme and review the image before saving.</p>
 <form id="admin-image-form"><label class="field">Scheme<select id="image-scheme" name="scheme" required><option value="">Loading schemes…</option></select></label>
 <div id="image-preview"></div><label class="field">Image (PNG, JPEG or WebP, up to 2 MB)<input id="image-file" type="file" accept="image/png,image/jpeg,image/webp" required></label>
 <img id="local-image-preview" class="local-image-preview" alt="Selected image preview" hidden>
 <div class="row"><button class="btn primary" type="submit">Save image</button><button class="btn secondary" type="button" data-action="remove-scheme-image">Remove image</button></div>
 <p id="image-status" role="status"></p></form></div><div class="panel sheet-import" id="scheme-sheet-import"></div>`);
 if(section==='add-scheme')return page('Add scheme',nav+`<div class="panel"><p>New scheme records should be reviewed and inserted with the existing local scheme management command so published criteria are not invented from the browser.</p></div>`);
 if(section==='users')return page('Users',nav+`<div class="panel"><p>Citizen accounts are stored in Supabase Authentication and the profiles table. Role changes must be made in the database, not from signup metadata.</p><div id="admin-users">Loading…</div></div>`);
 if(section==='reports')return page('Reports',nav+`<div id="admin-reports">Loading…</div>`);
 return page('Admin dashboard',nav+`<div class="panel"><h2>Administrator workspace</h2><p>Verified admin role is loaded from the profiles table. Citizen accounts cannot open this area.</p>${btn('admin/reports','Reports','file','secondary')}</div>`);
}
async function loadAdmin(token){
 try{
  if(adminSection==='manage-schemes'){
   const r=await api('/schemes?limit=100');if(token!==serial)return;
   adminSchemeRecords=r.items;
   const select=document.querySelector('#image-scheme');
   select.innerHTML='<option value="">Select a scheme</option>'+r.items.map(s=>`<option value="${s.id}">${esc(s.state)} · ${esc(s.name)}</option>`).join('');
   mountSchemeSheetImport(document.querySelector('#scheme-sheet-import'),r.items,async(id,blob)=>{
    const result=await api('/admin/schemes/'+encodeURIComponent(id)+'/image',{method:'PUT',body:blob});
    const record=adminSchemeRecords.find(s=>String(s.id)===String(id));
    if(record)record.image_url=result.image_url;
   });
  }
  if(adminSection==='users'){const r=await api('/admin/users');if(token!==serial)return;document.querySelector('#admin-users').innerHTML=`<p>${esc(r.message)}</p>`}
  if(adminSection==='reports'){const r=await api('/admin/reports');if(token!==serial)return;document.querySelector('#admin-reports').innerHTML=`<div class="cards"><article class="card"><strong style="font-size:28px">${r.total}</strong><p>${t('scheme')}</p></article>${Object.entries(r.states||{}).map(([s,n])=>`<article class="card"><strong style="font-size:28px">${n}</strong><p>${esc(s)}</p></article>`).join('')}<article class="card"><strong style="font-size:28px">${r.categories}</strong><p>${t('categories')}</p></article></div>`}
 }catch(e){showError(adminSection==='manage-schemes'?'#image-status':adminSection==='users'?'#admin-users':'#admin-reports',e)}
}
async function render(){
 clearImagePreview();
 const token=++serial;const raw=location.hash.replace(/^#\/?/,'');const [path,query='']=raw.split('?');params=new URLSearchParams(query);menu=false;
 const segments=(path||'').split('/').filter(Boolean);
 route=routeAliases[segments[0]]||segments[0]||'root';
 if(route==='admin')adminSection=segments[1]||'dashboard';
 if(['login','signup','forgot'].includes(route)){
  document.querySelector('#app').innerHTML=authHeader()+authView(route)+`<footer class="auth-footer">© SchemeSaathi · ${authCopy[lang].portal}</footer>`;
  if(route==='login'&&typeof window.location?.search==='string'){
   const query=new URLSearchParams(window.location.search);
   if(query.has('error')||query.has('error_description')){
    document.querySelector('#auth-feedback').textContent=query.get('error_description')||'Google sign-in was cancelled or failed. Please try again.';
    query.delete('error');query.delete('error_code');query.delete('error_description');
    window.history.replaceState(null,'',window.location.pathname+(query.size?'?'+query:'')+window.location.hash);
   }
  }
  document.documentElement.lang=lang;window.scrollTo(0,0);return;
 }
 let content='';
 if(route==='home'||route==='root')content=home();
 else if(route==='explore')content=explore();
 else if(route==='scheme')content=page(t('details'),'<div id="detail">Loading…</div>');
 else if(route==='dashboard')content=dashboard();
 else if(route==='profile')content=workspacePage('profile',`<div class="profile-page">`+accountProfile()+`<section class="profile-preferences"><div class="profile-section-heading"><div class="profile-section-mark preferences-mark">${icon('layers')}</div><div><h2>${profileVisualCopy().preferences}</h2><p>${profileVisualCopy().intro}</p></div></div>`+profileForm()+`</section>`+(!currentAuth().isAdmin?`<div class="panel profile-admin-access"><h2>Administrator access</h2><p>Request access for review or check your existing request.</p>${link('admin-status','Request or view admin status','text-link')}</div>`:'')+`</div>`);
 else if(route==='settings')content=workspacePage('settings',profileForm());
 else if(['saved','recommendations','documents'].includes(route))content=workspacePage(route,'<div id="workspace-results" class="stack">Loading…</div>');
 else if(route==='eligibility')content=eligibilityPage();
 else if(route==='assistant')content=chatView();
 else if(route==='history')content=workspacePage('history',`<div class="stack">${history.length?history.map(h=>`<div class="panel"><strong>${esc(h.question)}</strong><p>${esc(h.answer)}</p></div>`).join(''):`<div class="empty">${t('empty')}</div>`}</div>`);
 else if(route==='about')content=page(t('about'),`<div class="panel"><h2>SchemeSaathi</h2><p>${t('desc')}</p><div class="notice">${t('noRules')}</div>${btn('explore',t('explore'))}</div>`);
 else if(route==='how')content=page(t('how'),steps()+`<div style="margin-top:20px">${btn('dashboard',t('start'))}</div>`);
 else if(route==='contact')content=contactView();
 else if(route==='admin')content=adminView();
 else content=page(t('empty'),btn('home',t('home')));
 document.querySelector('#app').innerHTML=portalShell(content);document.documentElement.lang=lang;window.scrollTo(0,0);
 if(route==='explore')loadExplore(token);
 if(route==='scheme'){try{const s=await api('/schemes/'+Number(path.split('/')[1]));if(token===serial){document.querySelector('main').outerHTML=detailView(s)}}catch(e){showError('#detail',e)}}
 if(['saved','recommendations','documents'].includes(route))loadWorkspace(route,token);
 if(route==='eligibility'&&(params.get('id')||params.get('mode')==='scheme'))loadEligibility(token);
 if(route==='admin')loadAdmin(token);
}
function navigate(r){if(location.hash==='#/'+r)render();else location.hash='/'+r}
async function startGoogleSignIn(){
 const feedback=document.querySelector('#auth-feedback');
 const buttons=[...document.querySelectorAll('[data-action="provider"]')];
 buttons.forEach(button=>button.disabled=true);
 feedback.className='auth-feedback';feedback.textContent='Connecting to Google…';
 const selected=document.querySelector('input[name="loginRole"]:checked')?.value;
 try{await authClient.signInWithGoogle(params.get('role')==='admin'?'admin-signup':selected==='admin'?'admin-login':'user')}
 catch(error){feedback.textContent=error.message||'Google sign-in failed. Please try again.'}
 finally{buttons.forEach(button=>button.disabled=false)}
}
function onClick(e){
 const el=e.target.closest('[data-action]');if(!el)return;const action=el.dataset.action;
 if(action==='copy-contact-email'){copyContactEmail();return}
 if(action==='track-application'){
  const feedback=document.querySelector('#tracking-feedback');el.disabled=true;
  authClient.trackApplication(Number(el.dataset.id)).then(()=>{feedback.textContent='Application marked as self-reported.'})
    .catch(err=>{feedback.textContent=err.message;el.disabled=false});return;
 }
 if(action==='remove-scheme-image'){
  const id=document.querySelector('#image-scheme')?.value;
  if(!id){document.querySelector('#image-status').textContent='Select a scheme first.';return}
  if(confirm('Remove the image for the selected scheme?'))saveAdminImage(id,null);
  return;
 }
 if(action==='toggle-password'){
  const input=document.getElementById(el.dataset.target);if(!input)return;
  const visible=input.type==='password';input.type=visible?'text':'password';
  el.setAttribute('aria-pressed',String(visible));el.setAttribute('aria-label',visible?el.dataset.hide:el.dataset.show);
  const svg=el.querySelector('svg');
  if(svg)svg.innerHTML=visible
   ? '<path d="M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8M9.9 5.2A12 12 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3 3.9M6.2 6.3A18 18 0 0 0 2 12s3.5 7 10 7c1.6 0 3-.4 4.3-1"/>'
   : '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>';
 }
 if(action==='policy'){
  e.preventDefault();
  const p=premiumCopy[lang], kind=el.dataset.policy, dialog=document.querySelector('#policy-dialog');
  dialog.querySelector('#policy-title').textContent=p[kind];
  dialog.querySelector('#policy-body').textContent=p[kind+'Text']+(route==='contact'?' '+({en:'Contact submissions are stored and emailed to the SchemeSaathi contact address. Please avoid sharing sensitive information.',te:'సంప్రదింపు సందేశాలు నిల్వ చేయబడి SchemeSaathi ఇమెయిల్‌కు పంపబడతాయి. సున్నితమైన సమాచారం పంచుకోవద్దు.',hi:'संपर्क संदेश संग्रहीत किए जाते हैं और SchemeSaathi के ईमेल पर भेजे जाते हैं। संवेदनशील जानकारी साझा न करें.'}[lang]):'');
  dialog.showModal();
 }
 if(action==='close-policy')document.querySelector('#policy-dialog')?.close();
 if(action==='portal-menu'){document.querySelector('.portal-shell')?.classList.toggle('menu-open')}
 if(action==='menu'){menu=!menu;document.querySelector('.nav-links').classList.toggle('open',menu)}
 if(action==='save'){const id=Number(el.dataset.id);saved=saved.includes(id)?saved.filter(x=>x!==id):[...saved,id];save('saved',saved);render()}
 if(action==='page'){const p=new URLSearchParams(params);p.set('page',el.dataset.page);navigate('explore?'+p)}
 if(action==='clear-chat'){chat=[];document.querySelector('#chat-messages').innerHTML=chatBubbles()}
 if(action==='suggest'){const input=document.querySelector('#chat-form textarea');input.value=el.dataset.question;input.focus()}
 if(action==='provider')return startGoogleSignIn();
 if(action==='logout'){authClient?.logout?.()}
}
function onChange(e){
 const el=e.target;
 if(el.id==='image-scheme'){clearImagePreview();const local=document.querySelector('#local-image-preview');if(local){local.hidden=true;local.removeAttribute('src')}document.querySelector('#image-file').value='';adminImagePreview()}
 if(el.id==='image-file'){
  clearImagePreview();const preview=document.querySelector('#local-image-preview'), file=el.files?.[0];
  if(!file){preview.hidden=true;preview.removeAttribute('src');return}
  if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>2*1024*1024){el.value='';preview.hidden=true;document.querySelector('#image-status').textContent='Choose a PNG, JPEG or WebP under 2 MB.';return}
  previewUrl=URL.createObjectURL(file);preview.src=previewUrl;preview.hidden=false;
 }
 if(el.id==='language'){lang=el.value;save('lang',lang);render()}
 if(el.id==='scheme-select')loadRules(el.value);
 if(el.dataset.check){checklist[el.dataset.check]=el.value;save('checklist',checklist);const id=el.dataset.check.split(':')[0],progress=document.querySelector(`.check-progress[data-scheme="${id}"]`);if(progress){const selects=[...document.querySelectorAll(`[data-check^="${id}:"]`)];progress.textContent=selects.filter(x=>x.value==='Available').length+' / '+selects.length+' Available'}}
 if(el.closest('#filters')&&el.tagName==='SELECT')document.querySelector('#filters').requestSubmit();
}
function updatePasswordStrength(e){
 if(e.target.matches?.('#contact-form textarea')){
  const count=document.querySelector('#contact-count');if(count)count.textContent=e.target.value.length+' / 1000';return;
 }
 if(e.target.id!=='auth-password')return;
 const meter=document.querySelector('#password-strength');if(!meter)return;
 const value=e.target.value, p=premiumCopy[lang];
 const score=value.length>=12&&/[A-Z]/.test(value)&&/[a-z]/.test(value)&&/[0-9\W_]/.test(value)?3:
   value.length>=8&&/[a-zA-Z]/.test(value)&&/[0-9\W_]/.test(value)?2:value.length?1:0;
 meter.dataset.score=String(score);
 meter.querySelector('small').textContent=p.strength+(score?' · '+[p.weak,p.weak,p.fair,p.strong][score]:'');
}
async function onSubmit(e){
 const f=e.target;if(!f.id)return;e.preventDefault();
 if(f.id==='admin-image-form'){
  const id=document.querySelector('#image-scheme').value, file=document.querySelector('#image-file').files?.[0];
  if(id&&file)await saveAdminImage(id,file);
  return;
 }
 if(f.id==='auth-form'){
  const mode=f.dataset.mode, feedback=document.querySelector('#auth-feedback'), button=f.querySelector('[type=submit]');
  const data=Object.fromEntries(new FormData(f));
  feedback.className='auth-feedback';feedback.textContent='';
  const email=String(data.email||'').trim();
  if(!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){feedback.textContent='Please enter a valid email address.';return}
  if(mode!=='forgot' && String(data.password||'').length<8){feedback.textContent='Password must be at least 8 characters.';return}
  if(mode==='signup'){
   if(!data.consent){feedback.textContent='Please review and accept the terms and privacy policy.';return}
   if(!String(data.fullName||'').trim()){feedback.textContent='Please enter your full name.';return}
   if(!/^[0-9]{10}$/.test(String(data.mobile||'').trim())){feedback.textContent='Please enter a valid 10-digit mobile number.';return}
   if(data.password!==data.confirm){feedback.textContent='Passwords do not match.';return}
   if(!data.state){feedback.textContent='Please select your state.';return}
  }
  button.disabled=true;button.setAttribute('aria-busy','true');
  try{
   if(mode==='login'){const role=data.loginRole==='admin'?'admin':'user';const result=await authClient.login(email,data.password,role);location.hash=result?.destination||(role==='admin'?'/admin':'/home');return}
   if(mode==='signup'){
    const result=await authClient.signup({fullName:data.fullName.trim(),email,mobile:data.mobile.trim(),password:data.password,state:data.state,language:data.language||lang,requestedAdmin:params.get('role')==='admin'});
    if(result?.needsVerification){feedback.className='auth-feedback ok';feedback.textContent=authCopy[lang].verify;return}
    location.hash=params.get('role')==='admin'?'/admin-status':'/home';return;
   }
   await authClient.resetPassword(email);feedback.className='auth-feedback ok';feedback.textContent=authCopy[lang].resetSent;
  }catch(err){feedback.className='auth-feedback';feedback.textContent=err.message||'Authentication failed.'}
  finally{button.disabled=false;button.removeAttribute('aria-busy')}
  return;
 }
 const data=Object.fromEntries(new FormData(f));
 if(f.id==='account-name-form'||f.id==='account-password-form'){
  const status=f.querySelector('[role="status"]'),button=f.querySelector('button'),c=accountCopy();
  if(f.id==='account-password-form'&&data.password!==data.confirm){status.textContent=c.mismatch;return}
  button.disabled=true;status.textContent='';
  try{
   if(f.id==='account-name-form'){
    await authClient.updateMyName(data.fullName);await render();
    const next=document.querySelector('#account-name-form [role="status"]');if(next)next.textContent=c.saved;
   }else{
    await authClient.changeMyPassword(data.password);f.reset();status.textContent=c.saved;
   }
  }catch(err){status.textContent=err.message||'Unable to save changes.'}
  finally{button.disabled=false}
  return;
 }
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
 if(f.id==='contact-form'){
  const button=f.querySelector('button[type="submit"]'),result=f.querySelector('#contact-result');
  if(button.disabled)return;
  const label=button.innerHTML;button.disabled=true;button.textContent=contactFormCopy[lang].sending;result.textContent='';
  try{
   const r=await post('/contact',data);
   if(r.delivery_provider==='emailjs'){
    await sendEmailJsContact(data);
    result.textContent='Your message was sent successfully.';
   }else result.textContent=r.message;
   f.reset();f.querySelector('#contact-count').textContent='0 / 1000';
  }
  catch(err){showError('#contact-result',err)}
  finally{button.disabled=false;button.innerHTML=label}return;
 }
 if(f.id==='chat-form'){
  const question=data.question.trim();if(!question)return;chat.push({role:'user',text:question});document.querySelector('#chat-messages').innerHTML=chatBubbles();f.reset();const button=f.querySelector('button');button.disabled=true;
  try{const r=await post('/ai/chat',{question,language:lang,scheme_id:params.get('scheme')?Number(params.get('scheme')):null});chat.push({role:'assistant',text:r.answer,sources:r.sources,passages:r.passages});history.unshift({question,answer:r.answer});save('history',history);document.querySelector('#chat-messages').innerHTML=chatBubbles();document.querySelector('#chat-error').innerHTML=''}catch(err){showError('#chat-error',err)}finally{button.disabled=false}return;
 }
}
export async function startApp(){
 const imageState=e=>{
  if(e.target.matches?.('img.account-avatar-image')){if(e.type==='error')e.target.hidden=true;return}
  if(e.target.matches?.('img.category-icon-image')){
   if(e.type==='error')e.target.hidden=true;
   return;
  }
  if(!e.target.matches?.('img.scheme-image'))return;
  if(e.type==='load')e.target.classList.add('loaded');
  else if(e.target.dataset.fallback){
   const fallback=e.target.dataset.fallback;delete e.target.dataset.fallback;e.target.src=fallback;
  }else {e.target.closest('.scheme-art')?.classList.remove('has-image');e.target.remove()}
 };
 document.addEventListener('load',imageState,true);document.addEventListener('error',imageState,true);
 const cleanupImages=()=>{document.removeEventListener('load',imageState,true);document.removeEventListener('error',imageState,true);clearImagePreview()};
 document.addEventListener('click',onClick);document.addEventListener('change',onChange);document.addEventListener('submit',onSubmit);window.addEventListener('hashchange',render);
 document.addEventListener('input',updatePasswordStrength);
 const chatKeydown=e=>{if(e.target.matches('#chat-form textarea')&&e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();e.target.form.requestSubmit()}};
 document.addEventListener('keydown',chatKeydown);
 await render();
 try{[stats,categories]=await Promise.all([api('/stats'),api('/schemes/categories')]);await render()}catch(err){
  if(['login','signup','forgot'].includes(route))return ()=>{cleanupImages();document.removeEventListener('click',onClick);document.removeEventListener('change',onChange);document.removeEventListener('submit',onSubmit);document.removeEventListener('input',updatePasswordStrength);document.removeEventListener('keydown',chatKeydown);window.removeEventListener('hashchange',render)};
  document.querySelector('#app').innerHTML=portalShell(page('SchemeSaathi',`<div class="notice">Unable to connect to the scheme database. ${esc(err.message)}</div>`))
 }
 return ()=>{cleanupImages();document.removeEventListener('click',onClick);document.removeEventListener('change',onChange);document.removeEventListener('submit',onSubmit);document.removeEventListener('input',updatePasswordStrength);document.removeEventListener('keydown',chatKeydown);window.removeEventListener('hashchange',render)};
}
