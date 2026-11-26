/* ---------- demo data ---------- */
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
/* Demo accounts. Password for all: demo123. Everything here is fictional. */
const ACCOUNTS={
  '24010301':{role:'student',full:'Kamshat',name:'Kamshat',ini:'K',color:'#a63a82',major:'Information Systems',year:3,advisor:'Ayaulym',
    tuition:1250000,paid:800000,due:'2026-11-05',hold:'library',sch:'none',
    courses:[{c:"INF 401 Software Engineering",p:null,ok:true},{c:"INF 415 Information Security",p:"INF 320 Computer Networks",ok:false},{c:"MGT 301 Project Management",p:null,ok:true}]},
  '24010302':{role:'student',full:'Imangali',name:'Imangali',ini:'I',color:'#2f6fd0',major:'Information Systems',year:3,advisor:'Ayaulym',
    grant:true,tuition:0,paid:0,due:null,hold:null,sch:'none',
    courses:[{c:"INF 330 Information Systems Analysis",p:null,ok:true},{c:"INF 340 Data Mining",p:"MAT 301 Statistics",ok:false},{c:"INF 350 Web Technologies",p:null,ok:true}]},
  '24010303':{role:'student',full:'Kenan',name:'Kenan',ini:'K',color:'#c2570c',major:'Information Systems',year:3,advisor:'Ayaulym',
    tuition:1250000,paid:1250000,due:'2026-11-01',hold:null,sch:'active',schAmt:45000,schDay:25,
    courses:[{c:"INF 401 Software Engineering",p:null,ok:true},{c:"INF 360 Cloud Computing",p:"INF 320 Computer Networks",ok:true},{c:"INF 370 Enterprise Systems",p:"INF 330 Information Systems Analysis",ok:false}]},
  '24010304':{role:'student',full:'Zhanibek',name:'Zhanibek',ini:'Z',color:'#167a50',major:'Information Systems',year:3,advisor:'Ayaulym',
    tuition:1250000,paid:900000,due:'2026-11-12',hold:'finance',sch:'review',
    courses:[{c:"INF 380 Machine Learning",p:"MAT 301 Statistics",ok:false},{c:"INF 390 Mobile Development",p:null,ok:true},{c:"MGT 301 Project Management",p:null,ok:true}]},
  staff:{role:'staff',full:'Help Desk Staff',name:'Help Desk Staff',ini:'HS',color:'#3b4a5f'}
};
/* Student Portal record (US17): cumulative GPA and credits earned, and the courses of the current and the last term.
   g: final letter grade, null = not posted yet. Fall 2026 is in progress, so its final grades are not posted. All values are fictional. */
const GRADE_DL='2026-12-28';      /* official posting deadline for Fall 2026 final grades (academic calendar) */
const ACAD={
  '24010301':{gpa:3.12,cr:128,courses:[{c:'INF451',t:'Team Software Project',cr:6,g:null,term:'f26'},{c:'INF320',t:'Computer Networks',cr:5,g:null,term:'f26'},
    {c:'INF310',t:'Database Systems',cr:5,g:'B+',term:'s26'},{c:'INF305',t:'Operating Systems',cr:5,g:'B',term:'s26'},{c:'MGT210',t:'Business Communication',cr:3,g:'A-',term:'s26'}]},
  '24010302':{gpa:3.67,cr:134,courses:[{c:'INF451',t:'Team Software Project',cr:6,g:null,term:'f26'},{c:'MAT301',t:'Statistics',cr:5,g:null,term:'f26'},
    {c:'INF320',t:'Computer Networks',cr:5,g:'A',term:'s26'},{c:'INF310',t:'Database Systems',cr:5,g:'A-',term:'s26'},{c:'ENG210',t:'Academic English',cr:3,g:'A',term:'s26'}]},
  '24010303':{gpa:2.85,cr:121,courses:[{c:'INF451',t:'Team Software Project',cr:6,g:null,term:'f26'},{c:'INF330',t:'Information Systems Analysis',cr:5,g:null,term:'f26'},
    {c:'INF320',t:'Computer Networks',cr:5,g:'B-',term:'s26'},{c:'INF310',t:'Database Systems',cr:5,g:'C+',term:'s26'},{c:'MGT210',t:'Business Communication',cr:3,g:'B',term:'s26'}]},
  '24010304':{gpa:3.40,cr:126,courses:[{c:'INF451',t:'Team Software Project',cr:6,g:null,term:'f26'},{c:'MAT301',t:'Statistics',cr:5,g:null,term:'f26'},
    {c:'INF310',t:'Database Systems',cr:5,g:'B+',term:'s26'},{c:'INF305',t:'Operating Systems',cr:5,g:'A-',term:'s26'},{c:'HIS101',t:'History of Kazakhstan',cr:3,g:'A',term:'s26'}]}};
/* on-campus housing (US20): dormitory number and room; 24010302 does not live in a dormitory. Fictional. */
const DORMS={'24010301':{d:1,r:'312'},'24010303':{d:2,r:'105'},'24010304':{d:2,r:'418'}};
/* contact email from the account (fictional): first name @university.demo; the staff account uses the Help Desk address */
Object.entries(ACCOUNTS).forEach(([k,a])=>{a.login=k;a.id=k;a.first=a.name.split('.')[0];a.mail=k==='staff'?'helpdesk@university.demo':a.name.toLowerCase()+'@university.demo';if(ACAD[k])a.acad=ACAD[k];if(a.role==='student')a.dorm=DORMS[k]||null});
/* course code -> title, from the students' records and their registration lists ("INF 401 Software Engineering") */
const COURSE_T={};
Object.values(ACAD).forEach(a=>a.courses.forEach(x=>{COURSE_T[x.c]=x.t}));
Object.values(ACCOUNTS).forEach(a=>(a.courses||[]).forEach(x=>{const m=/^([A-Z]+) (\d+) (.+)$/.exec(x.c);if(m&&!COURSE_T[m[1]+m[2]])COURSE_T[m[1]+m[2]]=m[3]}));
/* attendance (US18): absence limit per course of the current term, and the absences at the start of the demo.
   Absences live in st.att, so a teacher's mark (staff "Attendance (demo)") reaches the student's tab. */
const ATT_LIM={INF451:6,INF320:6,MAT301:5,INF330:6};
const ATT_SEED={'24010301':{INF451:2,INF320:1},'24010302':{INF451:4,MAT301:1},'24010303':{INF451:1,INF330:3},'24010304':{INF451:0,MAT301:2}};
const seedAtt=()=>JSON.parse(JSON.stringify(ATT_SEED));
const ATT_WARN=2;             /* warn when this many absences or fewer are left before the limit */
/* library (US19): demo catalog with fictional copy counts and shelves; "next" is the nearest return date when no copy is available.
   The library itself is on the campus map (north of block D). */
const CATALOG=[
  {id:'cc',t:'Clean Code',a:'Robert C. Martin',c:'INF451',n:4,av:2,sh:'B-12'},
  {id:'pp',t:'The Pragmatic Programmer',a:'Andrew Hunt, David Thomas',c:'INF451',n:3,av:0,sh:'B-12',next:'2026-11-18'},
  {id:'rf',t:'Refactoring',a:'Martin Fowler',c:'INF451',n:2,av:1,sh:'B-12'},
  {id:'se',t:'Software Engineering',a:'Ian Sommerville',c:'INF401',n:5,av:3,sh:'B-10'},
  {id:'dp',t:'Design Patterns',a:'Erich Gamma, Richard Helm, Ralph Johnson, John Vlissides',c:'INF401',n:2,av:1,sh:'B-11'},
  {id:'cn',t:'Computer Networking: A Top-Down Approach',a:'James Kurose, Keith Ross',c:'INF320',n:6,av:4,sh:'C-03'},
  {id:'db',t:'Database System Concepts',a:'Abraham Silberschatz, Henry Korth, S. Sudarshan',c:'INF310',n:5,av:2,sh:'C-07'},
  {id:'os',t:'Operating System Concepts',a:'Abraham Silberschatz, Peter Galvin, Greg Gagne',c:'INF305',n:4,av:0,sh:'C-08',next:'2026-11-19'},
  {id:'sa',t:'Systems Analysis and Design',a:'Kenneth Kendall, Julie Kendall',c:'INF330',n:3,av:1,sh:'D-01'},
  {id:'ml',t:'Machine Learning',a:'Tom Mitchell',c:'INF380',n:2,av:2,sh:'D-02'},
  {id:'wd',t:'Learning Web Design',a:'Jennifer Robbins',c:'INF350',n:3,av:2,sh:'D-05'},
  {id:'sec',t:'Security Engineering',a:'Ross Anderson',c:'INF415',n:2,av:0,sh:'C-11',next:'2026-11-24'},
  {id:'st',t:'Statistics',a:'David Freedman, Robert Pisani, Roger Purves',c:'MAT301',n:4,av:3,sh:'A-09'},
  {id:'al',t:'Introduction to Algorithms',a:'Thomas Cormen, Charles Leiserson, Ronald Rivest, Clifford Stein',c:'INF210',n:3,av:1,sh:'A-04'}];
/* books on loan; 24010301 has two, one overdue (this is her library hold on registration). Staff can check their own loans too. */
const LOANS=[{uid:'24010301',b:'cc',due:'2026-11-25'},{uid:'24010301',b:'os',due:'2026-10-30'},
  {uid:'24010302',b:'cn',due:'2026-11-20'},{uid:'24010304',b:'st',due:'2026-12-01'},{uid:'staff',b:'se',due:'2026-11-27'}];
/* visitor without an account: general questions only, nothing personal is stored (US14) */
/* Spring 2027 registration (US5): course title, prerequisites, seats and seats taken. Fictional. Courses a student has passed count as done;
   a course of the current term is "in progress", so it does not meet a prerequisite yet */
const COURSE_CAT={INF401:{t:'Software Engineering',p:[],n:40,k:31},INF415:{t:'Information Security',p:['INF320'],n:30,k:30},MGT301:{t:'Project Management',p:[],n:35,k:20},
  INF330:{t:'Information Systems Analysis',p:[],n:30,k:12},INF340:{t:'Data Mining',p:['MAT301'],n:25,k:25},INF350:{t:'Web Technologies',p:[],n:30,k:18},
  INF360:{t:'Cloud Computing',p:['INF320'],n:25,k:19},INF370:{t:'Enterprise Systems',p:['INF330'],n:25,k:10},INF380:{t:'Machine Learning',p:['MAT301'],n:20,k:17},
  INF390:{t:'Mobile Development',p:[],n:30,k:22},CS201:{t:'Programming II',p:['CS101'],n:40,k:28}};
const DONE_BASE=['CS101','INF101','MAT101','INF210'];     /* first-year courses every demo student (year 3) has passed */
/* class schedule of Fall 2026 (US9): weekday (1 = Monday), time, room of the campus map and the teacher (US22 directory) of each class.
   Exams: the published ones; INF451 is not published yet (the Registrar publishes it in Student Portal → Exams by EXAM_PUB). Fictional */
const CLASS_SCHED={INF451:[{d:1,a:'10:00',b:'11:50',room:'H02',t:'t-temirbayeva'},{d:3,a:'14:00',b:'15:50',room:'F104',t:'t-oskenbayev'}],
  INF320:[{d:2,a:'13:00',b:'14:50',room:'E302',t:'t-kairatova'},{d:4,a:'09:00',b:'10:50',room:'E104',t:'t-kairatova'}],
  MAT301:[{d:2,a:'09:00',b:'10:50',room:'D301',t:'t-seitkali'},{d:5,a:'11:00',b:'12:50',room:'D102',t:'t-abenova'}],
  INF330:[{d:4,a:'14:00',b:'15:50',room:'G303',t:'t-bekmukhanova'},{d:5,a:'09:00',b:'10:50',room:'I110',t:'t-bekmukhanova'}]};
const EXAMS={INF320:{date:'2026-12-16',a:'10:00',b:'12:00',room:'I110'},MAT301:{date:'2026-12-18',a:'09:00',b:'11:00',room:'H01'},INF330:{date:'2026-12-21',a:'14:00',b:'16:00',room:'H02'}};
const EXAM_PUB='2026-12-04';
const GUEST={role:'guest',login:'guest',id:null,ini:'?',color:'#5a6a80'};
const HOLD_INFO={library:['Library','Overdue book blocks registration'],finance:['Finance','Unpaid tuition blocks registration']};
const OFFICES=["Registrar","IT Support","Finance","Student Affairs"];


/* ---------- state ---------- */
let U=null;                 /* logged-in account */
const PASS='demo123';
const STATUS=['Open','In progress','Resolved'];
const HR=3600e3;
/* tickets from other students, so the staff queue is not empty on first launch */
const seedTickets=()=>{const n=Date.now();return[
  {n:10226,uid:'24010304',who:'Zhanibek',office:'Registrar',desc:'I need an enrollment certificate for the military office.',status:'Open',at:n-2*HR,priority:'medium',replies:[]},
  {n:10227,uid:'24010301',who:'Kamshat',office:'IT Support',desc:'Wi-Fi in dormitory block B drops every few minutes.',status:'In progress',at:n-26*HR,priority:'high',replies:[{text:'We passed this to the network team. Please tell us your room number.',at:n-20*HR}]},
  {n:10228,uid:'24010303',who:'Kenan',office:'Finance',desc:'My payment of 200 000 ₸ is not shown in the billing account.',status:'Open',at:n-30*HR,priority:'high',replies:[]},
  {n:10229,uid:'24010302',who:'Imangali',office:'Student Affairs',desc:'How do I apply for a dormitory place for spring 2027?',status:'Resolved',at:n-72*HR,priority:'low',replies:[{text:'Applications open on 01.12.2026 in Student Portal → Dormitory.',at:n-70*HR}]},
  {n:10230,uid:'24010305',who:'Dana',office:'Registrar',desc:'My name is spelled incorrectly in the transcript.',status:'Open',at:n-19*HR,priority:'medium',replies:[]},
  {n:10231,uid:'24010306',who:'Timur',office:'IT Support',desc:'Cannot log in to the Student Portal after a password reset.',status:'Open',at:n-HR,priority:'high',replies:[]},
  {n:10224,uid:'24010305',who:'Dana',office:'Registrar',desc:'I need a copy of my transcript.',status:'Resolved',at:n-120*HR,priority:'low',replies:[{text:'The transcript was sent to your university email.',at:n-118*HR}],rating:{stars:5,comment:'Fast and clear, thank you!',at:n-117*HR}},
  {n:10225,uid:'24010306',who:'Timur',office:'IT Support',desc:'My portal account was locked.',status:'Resolved',at:n-96*HR,priority:'medium',replies:[{text:'The account is unlocked. Please log in again.',at:n-90*HR}],rating:{stars:4,comment:'Solved, but I waited a day.',at:n-88*HR}}
]};
/* ---------- conversation history (US23): a conversation is one chat session of a signed-in student or staff member.
   Messages are kept as the rendered rows (text, cards and sources; buttons are not kept, so an old conversation is read-only)
   plus their plain text for search. Visitors' chats are never stored. ---------- */
const CONV_MAX=30,CONV_MSGS=150;
const convsOf=(uid,s0)=>{const s=s0||st;return((s.convs=s.convs||{})[uid]=s.convs[uid]||[])};
/* plain text of a stored row, without the avatar */
function rowText(h){const d=document.createElement('div');d.innerHTML=h;d.querySelectorAll('.av').forEach(x=>x.remove());return d.textContent.replace(/\s+/g,' ').trim()}
/* the bubble of a bot message; botNow and the demo conversations use the same markup */
function bubbleHtml(o,L){let h='';
  /* AI mode (ai.js): a small "AI" badge on answers written by Gemini from the knowledge base */
  if(o.ai)h+='<span class="aib" title="'+esc(trL('ai.badge',L))+'"><span aria-hidden="true">AI</span><span class="sr-only">'+esc(trL('ai.badge',L))+'</span></span>';
  if(o.title)h+='<b class="t">'+esc(o.title)+'</b>';
  if(o.text)h+=esc(o.text);
  if(o.html)h+=o.html;
  if(o.list)h+='<ul>'+o.list.map(x=>'<li'+(x.cls?' class="'+x.cls+'"':'')+'>'+esc(x.t??x)+'</li>').join('')+'</ul>';
  if(o.ol)h+='<ol>'+o.ol.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ol>';
  if(o.after)h+='<div style="margin-top:6px">'+esc(o.after)+'</div>';
  if(o.src)h+='<span class="src" data-l="'+(T[L].srcL||'Source')+'">'+esc(o.src)+'</span>';
  return h}
const userRowHtml=(a,t)=>'<div class="av" style="background:'+a.color+';color:#fff">'+esc(a.ini)+'</div><div class="bub">'+esc(t)+'</div>';
/* 2–3 earlier conversations per demo student, dated from today; each has the add/drop question a week ago */
function seedConvs(){const D=864e5,n=Date.now(),out={};
  const bot=(o,L)=>({c:'row',h:'<div class="av">HD</div><div class="bub">'+bubbleHtml(o,L)+'</div>'});
  const conv=(uid,id,ago,pairs)=>{const a=ACCOUNTS[uid],at=n-ago,msgs=[];
    pairs.forEach(([q,o,L],i)=>{msgs.push({c:'row me',h:userRowHtml(a,q),at:at+i*120e3});const b=bot(o,L);msgs.push(Object.assign(b,{at:at+i*120e3+5e3}))});
    msgs.forEach(m=>{m.t=rowText(m.h)});return{id,at,upd:msgs[msgs.length-1].at,msgs}};
  const S=L=>T[L].S,reg=FAQ.find(f=>f.id==='reg'),add=L=>['When is the add/drop deadline?','Add/drop мерзімі қашан?','Когда заканчивается add/drop?'][LANGS.indexOf(L)];
  const addDrop=(uid,L,ago)=>conv(uid,'d-'+uid+'-add',ago,[[add(L),{text:T[L].adddrop,src:S(L).cal},L],[reg.q(L),{text:reg.a(L),src:S(L).reg},L]]);
  const place=(id,L)=>({title:trL('sv.'+id,L),text:trL('sv.'+id+'.a',L),src:trL('cm.src',L)});
  out['24010301']=[addDrop('24010301','en',7*D+2*HR),conv('24010301','d-1-lib',2*D+5*HR,[['Где библиотека?',place('library','ru'),'ru']]),
    conv('24010301','d-1-hours',12*D,[['What are the Student Service Center hours?',{text:T.en.hours,src:S('en').ssc},'en']])];
  out['24010302']=[addDrop('24010302','en',7*D+HR),conv('24010302','d-2-wifi',3*D+4*HR,[['Wi-Fi қосылмайды',{ol:T.kk.wifi,src:S('kk').it},'kk']])];
  out['24010303']=[addDrop('24010303','ru',7*D+3*HR),conv('24010303','d-3-pw',D+6*HR,[['I forgot my password',{ol:T.en.pw,src:S('en').it},'en']]),
    conv('24010303','d-3-hours',10*D,[['Когда работает Центр обслуживания студентов?',{text:T.ru.hours,src:S('ru').ssc},'ru']])];
  out['24010304']=[addDrop('24010304','kk',7*D+5*HR),conv('24010304','d-4-food',2*D+2*HR,[['Где столовая?',place('canteen','ru'),'ru']])];
  return out}
const seedAnn=()=>[{id:1,text:'Registration for Spring 2027 is open until '+REG_B+'. Clear any holds before that date.',level:'info',active:true,at:Date.now()-6*HR}];
/* demo history for Analytics: questions asked and Helpful / Not helpful ratings. Real activity is added on top. */
const seedEvents=()=>{const n=Date.now(),ev=[];let k=0;
  Object.entries({reg:9,bill:7,pw:6,adv:5,wifi:4,adddrop:3,hours:2}).forEach(([i,c])=>{for(let j=0;j<c;j++)ev.push({k:'q',i,at:n-(k++)*5*HR})});
  /* questions the bot could not answer keep their text for the "Unanswered & not helpful" list */
  ['Is there a summer school this year?','Can I pay tuition in installments?','Is there a summer school this year?','How do I get a student ID card?']
    .forEach((t,j)=>ev.push({k:'q',i:'fb',t,at:n-(4+j*40)*HR}));
  [6,30,80,200,400].forEach(h=>ev.push({k:'esc',at:n-h*HR}));   /* "Talk to staff" escalations */
  for(let j=0;j<18;j++)if(j%5)ev.push({k:'fb',v:true,at:n-j*3*HR});
  return ev.concat(seedReview())};
/* "Not helpful" ratings with question, answer and comment, so the staff Review queue is not empty on first launch */
const seedReview=()=>{const n=Date.now();return[
  {k:'fb',v:false,at:n-3*HR,role:'guest',uid:null,q:'Where is the library?',a:'The campus map does not include services such as the library, canteen, gym or registrar yet. Please ask at the information desk.',c:'Please add the library to the map.'},
  {k:'fb',v:false,at:n-15*HR,role:'student',uid:'24010303',q:'Can I pay tuition in installments?',a:"I'm not sure about that, so I won't guess. Contact the Student Service Center.",c:'No answer about installments.'},
  {k:'fb',v:false,at:n-30*HR,role:'student',uid:'24010301',q:'How do I reset my password?',a:'Open the Student Portal login page and choose “Forgot password”.',c:''},
  {k:'fb',v:false,at:n-45*HR,role:'guest',uid:null,q:'What are the Student Service Center hours?',a:'Mon–Fri 9:00–18:00.',c:'Is it open on Saturday?',rev:n-40*HR}]};
/* ---------- knowledge base (US16): FAQ and office entries edited by staff, with versions.
   The bot, chat suggestions and the FAQ page read only the active version of published entries. ---------- */
/* built-in FAQ entries linked to a chat intent; for a signed-in student the personal answer (registration check, balance) wins */
const KB_INTENT={reg:'reg',adddrop:'adddrop',sched:'sched',pay:'bill',grant:'bill',pw:'pw',wifi:'wifi',portal:'portal',hours:'hours',offices:'offices'};
const KB_CATS=['reg','pay','grant','it','off','life','acad','campus'],KB_SRCS=['reg','bill','adv','it','cal','ssc','portal','ev','clubs','fac','map'];
const KB_OFFICES=[
 ['registrar',{en:["What does the Registrar do?","Registrar office"],kk:["Registrar не істейді?","Registrar бөлімі"],ru:["Чем занимается Registrar?","Отдел Registrar"]},
  {en:"Registrar handles course registration, enrollment certificates and transcripts. Send a request with a Help Desk ticket (office: Registrar) or contact the Student Service Center: "+SSC+".",
   kk:"Registrar курстарға тіркелу, оқу орнынан анықтама және транскрипт мәселелерімен айналысады. Help Desk арқылы өтінім жіберіңіз (бөлім: Registrar) немесе Студенттерге қызмет көрсету орталығына хабарласыңыз: "+SSC+".",
   ru:"Registrar занимается регистрацией на курсы, справками с места учёбы и транскриптами. Отправьте заявку через Help Desk (отдел: Registrar) или обратитесь в Центр обслуживания студентов: "+SSC+"."}],
 ['itsupport',{en:["What does IT Support do?","IT Support office"],kk:["IT Support не істейді?","IT Support бөлімі"],ru:["Чем занимается IT Support?","Отдел IT Support"]},
  {en:"IT Support helps with university accounts, passwords, Wi-Fi and the Student Portal. Try the self-help steps in the chat first; if they do not help, create a ticket for IT Support.",
   kk:"IT Support университет аккаунттары, құпиясөз, Wi-Fi және Student Portal бойынша көмектеседі. Алдымен чаттағы нұсқаулықты қолданып көріңіз; көмектеспесе, IT Support-қа өтінім ашыңыз.",
   ru:"IT Support помогает с университетскими аккаунтами, паролями, Wi-Fi и Student Portal. Сначала попробуйте шаги самопомощи в чате; если не помогло, создайте заявку в IT Support."}],
 ['finance',{en:["What does the Finance office do?","Finance office"],kk:["Finance бөлімі не істейді?","Finance бөлімі"],ru:["Чем занимается отдел Finance?","Отдел Finance"]},
  {en:"Finance handles tuition payments, billing questions and payment deadlines. Ask the assistant for your balance or create a ticket for Finance.",
   kk:"Finance оқу ақысын төлеу, есепшот сұрақтары және төлем мерзімдерімен айналысады. Қалдықты көмекшіден сұраңыз немесе Finance-қа өтінім ашыңыз.",
   ru:"Finance занимается оплатой обучения, вопросами по счетам и сроками оплаты. Спросите у ассистента свой баланс или создайте заявку в Finance."}],
 ['housing',{en:["What does the Housing Office do?","Housing Office"],kk:["Housing Office не істейді?","Housing Office бөлімі"],ru:["Чем занимается Housing Office?","Отдел Housing Office"]},
  {en:"The Housing Office handles dormitory repairs, room changes and other housing requests of students who live on campus. If you live in a dormitory, describe the problem in the chat and the assistant creates a housing request.",
   kk:"Housing Office кампуста тұратын студенттердің жатақханадағы жөндеу, бөлме ауыстыру және басқа тұрғын үй өтінімдерімен айналысады. Жатақханада тұрсаңыз, мәселені чатта жазыңыз, көмекші өтінім жасайды.",
   ru:"Housing Office занимается ремонтом в общежитиях, сменой комнаты и другими жилищными заявками студентов, живущих на кампусе. Если вы живёте в общежитии, опишите проблему в чате, и ассистент создаст заявку."}],
 /* "who can help with a lost student ID" is a directory question (US10); "I lost my student ID" is a Lost & Found request (US25). Student Affairs issues a new card */
 ['affairs',{en:["What does Student Affairs do?","Student Affairs office","Who can help with a lost student ID?","Replace a student ID card"],kk:["Student Affairs не істейді?","Student Affairs бөлімі","Студенттік билетті жоғалтсам, кімге хабарласу керек?","Студенттік билетті қалпына келтіру"],ru:["Чем занимается Student Affairs?","Отдел Student Affairs","К кому обратиться, если потерял студенческий билет?","Восстановить студенческий билет"]},
  {en:"Student Affairs handles dormitory places, student ID cards and student life questions. If you lost your ID card, first report it in the chat: it may have been handed in to the Security Office. Create a ticket for Student Affairs or contact the Student Service Center: "+SSC+".",
   kk:"Student Affairs жатақхана орындары, студенттік билет және студенттік өмір сұрақтарымен айналысады. Студенттік билетіңізді жоғалтсаңыз, алдымен чатта хабарлаңыз: оны күзет қызметіне тапсырған болуы мүмкін. Student Affairs-қа өтінім ашыңыз немесе Студенттерге қызмет көрсету орталығына хабарласыңыз: "+SSC+".",
   ru:"Student Affairs занимается местами в общежитии, студенческими билетами и вопросами студенческой жизни. Если вы потеряли студенческий билет, сначала сообщите об этом в чате: его могли сдать в службу безопасности. Создайте заявку в Student Affairs или обратитесь в Центр обслуживания студентов: "+SSC+"."}],
 /* US25: the Security Office is also the Lost & Found desk */
 ['security',{en:["What does the Security Office do?","Security Office"],kk:["Күзет қызметі не істейді?","Күзет қызметі"],ru:["Чем занимается служба безопасности?","Служба безопасности"]},
  {en:"The Security Office keeps the campus safe and runs the Lost & Found desk: hand in things you found there and collect your lost items with an ID. To report a lost item, write in the chat, for example “I lost a black backpack in the canteen yesterday”.",
   kk:"Күзет қызметі кампустағы қауіпсіздікті қамтамасыз етеді және Lost & Found бөлімін жүргізеді: тапқан заттарыңызды сонда тапсырыңыз, жоғалған заттарыңызды жеке куәлікпен алып кетіңіз. Жоғалған зат туралы хабарлау үшін чатқа жазыңыз, мысалы: «Кеше асханада қара рюкзагымды жоғалттым».",
   ru:"Служба безопасности следит за безопасностью кампуса и ведёт Lost & Found (бюро находок): сдавайте туда найденные вещи и забирайте потерянные по удостоверению. Чтобы сообщить о потере, напишите в чат, например: «Вчера потерял чёрный рюкзак в столовой»."}],
 /* US22: the bot sends students here when a teacher is not in the directory */
 ['deans',{en:["What does the Dean's Office do?","Dean's Office","Dean's Office contacts"],kk:["Деканат не істейді?","Деканат","Деканат байланыстары"],ru:["Чем занимается деканат?","Деканат","Контакты деканата"]},
  {en:"The Dean's Office handles academic questions of the faculty: teachers and courses, academic leave, exam re-takes and transfers. Come during office hours or write an email.",
   kk:"Деканат факультеттің академиялық мәселелерімен айналысады: оқытушылар мен курстар, академиялық демалыс, емтиханды қайта тапсыру және ауысу. Жұмыс уақытында келіңіз немесе электрондық хат жазыңыз.",
   ru:"Деканат занимается академическими вопросами факультета: преподаватели и курсы, академический отпуск, пересдачи и переводы. Приходите в часы работы или напишите на почту."}]];
/* office directory (US10): rooms are real rooms of the campus map; hours are Monday to Friday; all contacts are fictional. "hours" is the Student Service Center entry */
const OFFICE_INFO={
  registrar:{name:'Registrar',room:'D205',open:9,close:17,tel:'8 (727) 000-00-01',mail:'registrar@university.demo'},
  itsupport:{name:'IT Support',room:'E205',open:9,close:18,tel:'8 (727) 000-00-02',mail:'it@university.demo'},
  finance:{name:'Finance',room:'F205',open:9,close:16,tel:'8 (727) 000-00-03',mail:'finance@university.demo'},
  affairs:{name:'Student Affairs',room:'G205',open:10,close:17,tel:'8 (727) 000-00-04',mail:'affairs@university.demo'},
  housing:{name:'Housing Office',room:'G206',open:9,close:17,tel:'8 (727) 000-00-05',mail:'housing@university.demo'},
  hours:{name:'Student Service Center',room:'H204',open:9,close:18,tel:'8 (727) 000-00-00',mail:'ssc@university.demo'},
  /* the Dean's Office has no phone in the directory: teacher answers (US22) never show a phone number */
  deans:{name:"Dean's Office",room:'H205',open:9,close:17,mail:'deans@university.demo'},
  /* US25: the Lost & Found desk is a place of the campus map (next to the exit to the street opposite block G), not a numbered room; no phone */
  security:{name:'Security Office',place:'security',open:8,close:20,mail:'security@university.demo'}};
/* ---------- campus life and teachers (US21, US22): knowledge base entries with extra fields (x), edited by staff like the others.
   q[lang]: first line is the title / name, other lines are other names or keywords the bot recognises; a[lang]: description or note.
   Event dates are relative to today (rel: days from today, wd: the next such weekday, 0 = Sunday), so the demo is always current;
   an event edited by staff gets a fixed date. Places are rooms of the campus map only. All people and emails are fictional. ---------- */
const EV_SEED=[
 ['ev-ai',{rel:0,a:'17:00',b:'18:30',place:'A1'},
  {en:['Guest Lecture: AI in Everyday Life','guest lecture'],kk:['Қонақ дәрісі: Күнделікті өмірдегі жасанды интеллект','қонақ дәрісі'],ru:['Гостевая лекция: ИИ в повседневной жизни','гостевая лекция']},
  {en:'An open lecture about how AI tools help with study, work and daily life, followed by questions from the audience. Open to students, staff and visitors.',
   kk:'Жасанды интеллект құралдарының оқуға, жұмысқа және күнделікті өмірге қалай көмектесетіні туралы ашық дәріс, соңында сұрақ-жауап. Студенттерге, қызметкерлерге және қонақтарға ашық.',
   ru:'Открытая лекция о том, как инструменты ИИ помогают в учёбе, работе и повседневной жизни, после неё — вопросы из зала. Открыта для студентов, сотрудников и гостей.'}],
 ['ev-python',{rel:1,a:'16:00',b:'18:00',place:'library'},
  {en:['Python Workshop for Beginners','Python workshop','python'],kk:['Бастаушыларға арналған Python шеберханасы','Python шеберханасы'],ru:['Воркшоп по Python для начинающих','воркшоп по Python','питон']},
  {en:'A hands-on introduction to Python: variables, loops and a small project. Bring a laptop; no experience needed.',
   kk:'Python тіліне практикалық кіріспе: айнымалылар, циклдер және шағын жоба. Ноутбук ала келіңіз; тәжірибе қажет емес.',
   ru:'Практическое введение в Python: переменные, циклы и небольшой проект. Возьмите ноутбук; опыт не нужен.'}],
 ['ev-hack',{rel:2,a:'10:00',b:'18:00',place:'I210'},
  {en:['Campus Hackathon','hackathon'],kk:['Кампус хакатоны','хакатон'],ru:['Хакатон на кампусе','хакатон']},
  {en:'A one-day team hackathon: build a prototype that makes student life easier. Teams of 3–4 people; lunch is provided.',
   kk:'Бір күндік командалық хакатон: студенттік өмірді жеңілдететін прототип жасаңыз. Командада 3–4 адам; түскі ас беріледі.',
   ru:'Однодневный командный хакатон: создайте прототип, который упростит студенческую жизнь. Команды по 3–4 человека; обед предоставляется.'}],
 ['ev-career',{rel:4,a:'11:00',b:'15:00',place:'sdulife'},
  {en:['Career Fair: IT Companies','career fair','job fair'],kk:['Мансап жәрмеңкесі: IT компаниялар','мансап жәрмеңкесі','бос жұмыс орындары'],ru:['Ярмарка вакансий: IT-компании','ярмарка вакансий','ярмарка']},
  {en:'Meet IT companies that offer internships and junior positions. Bring your CV.',
   kk:'Тағылымдама және бастапқы лауазымдар ұсынатын IT компаниялармен танысыңыз. Түйіндемеңізді ала келіңіз.',
   ru:'Познакомьтесь с IT-компаниями, которые предлагают стажировки и позиции junior. Возьмите резюме.'}],
 ['ev-movie',{wd:5,a:'19:00',b:'21:30',place:'B1'},
  {en:['Friday Movie Night','movie night','movie'],kk:['Жұма кинокеші','кинокеш','фильм'],ru:['Пятничный киновечер','киновечер','кино']},
  {en:'A relaxed evening with a film chosen by student vote on the big screen. Free entry.',
   kk:'Студенттер дауыс беріп таңдаған фильмді үлкен экранда көретін жайлы кеш. Кіру тегін.',
   ru:'Спокойный вечер с фильмом, выбранным голосованием студентов, на большом экране. Вход свободный.'}],
 ['ev-chess',{rel:8,a:'15:00',b:'18:00',place:'tennis'},
  {en:['Open Chess Tournament','chess tournament'],kk:['Ашық шахмат турнирі','шахмат турнирі'],ru:['Открытый шахматный турнир','шахматный турнир']},
  {en:'A rapid chess tournament for all levels, organised by the Chess Club. Boards and clocks are provided.',
   kk:'Шахмат үйірмесі ұйымдастыратын барлық деңгейге арналған жылдам шахмат турнирі. Тақталар мен сағаттар беріледі.',
   ru:'Турнир по быстрым шахматам для всех уровней, организует Шахматный клуб. Доски и часы предоставляются.'}],
 ['ev-volunteer',{rel:9,a:'10:00',b:'13:00',place:'C1'},
  {en:['Volunteer Day: Campus Clean-up','volunteer day','cleanup'],kk:['Еріктілер күні: кампусты тазалау','еріктілер күні','сенбілік'],ru:['День волонтёра: уборка кампуса','день волонтёра','субботник']},
  {en:'Meet at barrel C1 and help tidy up the campus grounds. Gloves and bags are provided; volunteer hours are counted.',
   kk:'C1 бөшкесінің жанында жиналып, кампус аумағын тазалауға көмектесіңіз. Қолғап пен қаптар беріледі; еріктілік сағаттары есептеледі.',
   ru:'Сбор у бочки C1, помогаем навести порядок на территории кампуса. Перчатки и мешки выдаём; волонтёрские часы засчитываются.'}],
 ['ev-pitch',{rel:20,a:'18:00',b:'20:00',place:'sdulife'},
  {en:['Startup Pitch Evening','startup pitch','pitch night'],kk:['Стартап питч кеші','стартап питч'],ru:['Вечер стартап-питчей','питч стартапов','стартап']},
  {en:'Student teams present startup ideas in 5 minutes each; a jury of staff gives feedback. Come to pitch or to listen.',
   kk:'Студент командалары стартап идеяларын 5 минуттан таныстырады; қызметкерлерден құралған қазылар алқасы пікір айтады. Таныстыруға немесе тыңдауға келіңіз.',
   ru:'Студенческие команды за 5 минут представляют идеи стартапов; жюри из сотрудников даёт обратную связь. Приходите выступить или послушать.'}],
 /* two events that already took place: never shown as upcoming */
 ['ev-quiz',{rel:-3,a:'18:00',b:'20:00',place:'A2'},
  {en:['Freshers Quiz Night','quiz night','quiz'],kk:['Бірінші курстарға арналған квиз','квиз'],ru:['Квиз для первокурсников','квиз']},
  {en:'A team quiz about the university and general knowledge for first-year students.',
   kk:'Бірінші курс студенттеріне арналған университет және жалпы білім туралы командалық квиз.',
   ru:'Командный квиз об университете и на общую эрудицию для первокурсников.'}],
 ['ev-cyber',{rel:-10,a:'14:00',b:'16:00',place:'I211'},
  {en:['Cybersecurity Workshop','cybersecurity workshop','cybersecurity'],kk:['Киберқауіпсіздік шеберханасы','киберқауіпсіздік'],ru:['Воркшоп по кибербезопасности','кибербезопасность']},
  {en:'A practical session on strong passwords, phishing and safe use of public Wi-Fi.',
   kk:'Мықты құпиясөз, фишинг және қоғамдық Wi-Fi-ды қауіпсіз пайдалану туралы практикалық сабақ.',
   ru:'Практическое занятие о надёжных паролях, фишинге и безопасном использовании общественного Wi-Fi.'}]];
const CLUB_SEED=[
 ['cl-prog',{wd:3,a:'18:00',b:'20:00',place:'I209',who:'Alem Bytova',mail:'a.bytova@university.demo'},
  {en:['Programming Club','programming','coding club','coding'],kk:['Бағдарламалау үйірмесі','бағдарламалау','программалау'],ru:['Клуб программирования','программирование','кружок программирования','кодинг']},
  {en:'Weekly coding practice, preparation for programming contests and small team projects. Beginners are welcome; bring a laptop.',
   kk:'Апта сайынғы бағдарламалау жаттығулары, олимпиадаларға дайындық және шағын командалық жобалар. Бастаушыларды да күтеміз; ноутбук ала келіңіз.',
   ru:'Еженедельная практика программирования, подготовка к олимпиадам и небольшие командные проекты. Новичкам рады; возьмите ноутбук.'}],
 ['cl-chess',{wd:2,a:'17:00',b:'19:00',place:'tennis',who:'Dias Gambitov',mail:'d.gambitov@university.demo'},
  {en:['Chess Club','chess'],kk:['Шахмат үйірмесі','шахмат'],ru:['Шахматный клуб','шахматы','шахмат']},
  {en:'Casual games, chess puzzles and training for tournaments. All levels; boards are provided.',
   kk:'Еркін ойындар, шахмат есептері және турнирлерге дайындық. Барлық деңгейге; тақталар беріледі.',
   ru:'Свободные партии, шахматные задачи и подготовка к турнирам. Любой уровень; доски предоставляются.'}],
 ['cl-debate',{wd:4,a:'18:00',b:'20:00',place:'H03',who:'Madina Rhetorikova',mail:'m.rhetorikova@university.demo'},
  {en:['Debate Club','debate','debates','public speaking'],kk:['Дебат клубы','дебат','шешендік'],ru:['Дебатный клуб','дебаты','ораторское искусство']},
  {en:'Parliamentary-style debates in English, Kazakh and Russian, and public speaking practice.',
   kk:'Ағылшын, қазақ және орыс тілдерінде парламенттік үлгідегі дебаттар және шешендік өнер жаттығулары.',
   ru:'Дебаты в парламентском формате на английском, казахском и русском и практика публичных выступлений.'}],
 ['cl-music',{wd:5,a:'17:00',b:'19:00',place:'B2',who:'Arsen Melodiyev',mail:'a.melodiyev@university.demo'},
  {en:['Music Club','music','band','choir'],kk:['Музыка үйірмесі','музыка','хор'],ru:['Музыкальный клуб','музыка','хор']},
  {en:'Jam sessions, a student band and a choir; we perform at campus concerts. Any instrument or voice is welcome.',
   kk:'Джем-сессиялар, студенттік топ және хор; кампустағы концерттерде өнер көрсетеміз. Кез келген аспап пен дауысқа қуаныштымыз.',
   ru:'Джем-сейшены, студенческая группа и хор; выступаем на концертах кампуса. Рады любому инструменту и голосу.'}],
 ['cl-robot',{wd:1,a:'16:00',b:'18:00',place:'E104',who:'Aruzhan Circuitova',mail:'a.circuitova@university.demo'},
  {en:['Robotics Club','robotics','robots','arduino'],kk:['Робототехника үйірмесі','робототехника'],ru:['Клуб робототехники','робототехника','роботы']},
  {en:'Build and program robots with Arduino and sensors; we prepare for student robotics competitions.',
   kk:'Arduino мен датчиктер арқылы роботтар құрастырып, бағдарламалаймыз; студенттік робототехника жарыстарына дайындаламыз.',
   ru:'Собираем и программируем роботов на Arduino с датчиками; готовимся к студенческим соревнованиям по робототехнике.'}],
 ['cl-volunteer',{wd:6,a:'11:00',b:'13:00',place:'C2',who:'Yerlan Helperov',mail:'y.helperov@university.demo'},
  {en:['Volunteer Club','volunteering','volunteer'],kk:['Еріктілер клубы','еріктілік','волонтер'],ru:['Волонтёрский клуб','волонтёрство','волонтер']},
  {en:'Charity events, help at campus events and city projects. Volunteer hours are recorded for your activity certificate.',
   kk:'Қайырымдылық шаралары, кампус іс-шаралары мен қалалық жобаларға көмек. Еріктілік сағаттары белсенділік анықтамасына жазылады.',
   ru:'Благотворительные акции, помощь на мероприятиях кампуса и городские проекты. Волонтёрские часы записываются в справку об активности.'}]];
/* teacher directory: courses (INF451 and every course of the demo students), email, office (teacher's offices of the campus map only), office hours (d: 0 = Sunday … 6 = Saturday). No phones. */
const T_NOTE=[{en:'Outside office hours, please email first to agree on a time.',kk:'Консультация уақытынан тыс кездесу үшін алдымен электрондық пошта арқылы уақытты келісіңіз.',ru:'Вне часов консультаций сначала напишите на почту, чтобы договориться о времени.'},
  {en:'Please write the course code in the subject of your email.',kk:'Хаттың тақырыбына курс кодын жазыңыз.',ru:'Пожалуйста, указывайте код курса в теме письма.'}];
/* the Russian spelling of a Kazakh name: Kazakh letters become their nearest Russian ones (Қайратова → Кайратова) */
const kkToRu=t=>t.replace(/[әғқңөұүһі]/gi,c=>{const r={'ә':'а','ғ':'г','қ':'к','ң':'н','ө':'о','ұ':'у','ү':'у','һ':'х','і':'и'}[c.toLowerCase()];return c===c.toLowerCase()?r:r.toUpperCase()});
/* names are fictional: first name and surname, a degree only for some (", PhD"), no titles */
const TEACH_SEED=[
 ['t-temirbayeva','Aliya Temirbayeva, PhD','Алия Темірбаева, PhD',['INF451','INF401'],'a.temirbayeva','E206',[[1,'14:00','16:00'],[3,'10:00','11:00']],0],
 ['t-oskenbayev','Ruslan Oskenbayev','Руслан Өскенбаев',['INF451','INF390'],'r.oskenbayev','E207',[[2,'15:00','17:00']],1],
 ['t-kairatova','Madina Kairatova, PhD','Мадина Қайратова, PhD',['INF320','INF360'],'m.kairatova','D206',[[4,'11:00','13:00']],0],
 ['t-seitkali','Dauren Seitkali','Дәурен Сейтқали',['MAT301','INF380'],'d.seitkali','F206',[[1,'10:00','12:00'],[5,'14:00','15:00']],1],
 ['t-bekmukhanova','Saule Bekmukhanova','Сәуле Бекмұханова',['INF330','INF370','INF340'],'s.bekmukhanova','F207',[[3,'14:00','16:00']],0],
 ['t-zhaksybekov','Nurlan Zhaksybekov','Нұрлан Жақсыбеков',['INF310','INF305'],'n.zhaksybekov','D207',[[5,'10:00','12:00']],1],
 ['t-abenova','Gulnara Abenova','Гүлнара Әбенова',['INF350','MAT301'],'g.abenova','G207',[[2,'10:00','12:00']],0],
 ['t-tokhtarov','Yerlan Tokhtarov, PhD','Ерлан Тохтаров, PhD',['MGT210','MGT301'],'y.tokhtarov','G208',[[4,'14:00','16:00']],1],
 ['t-kuanyshkyzy','Asem Kuanyshkyzy','Әсем Қуанышқызы',['ENG210','HIS101'],'a.kuanyshkyzy','H305',[[1,'15:00','17:00']],0],
 ['t-baizhanov','Arman Baizhanov','Арман Байжанов',['INF415'],'a.baizhanov','I305',[[3,'11:00','12:30']],1]];
const KB_X=['event','club','teacher','place'];
/* services and separate buildings of the campus map (see the campus map section below) */
const PLACES=['library','canteen','market','print','tennis','medical','mainexit','southexit','gexit','studenthouse','sdulife','security'];
function seedKb(){const at=Date.now()-30*24*HR,by='Help Desk team';
  const mk=(id,kind,intent,cat,src,q,a,x)=>({id,kind,intent:intent||null,status:'published',vn:1,vers:[Object.assign({n:1,act:'create',by,at,cat,src,q,a},x?{x}:{})],log:[]});
  const per=f=>Object.fromEntries(LANGS.map(l=>[l,f(l)])),lines=v=>Array.isArray(v)?v.join('\n'):v;
  return FAQ.map(f=>mk(f.id,'faq',KB_INTENT[f.id],f.cat,f.src,per(l=>[f.q(l)]),per(l=>lines(f.a(l)))))
    .concat(KB_OFFICES.map(([id,q,a])=>mk(id,'office',null,'off','ssc',q,a)))
    .concat(EV_SEED.map(([id,x,q,a])=>mk(id,'event',null,'life','ev',q,a,x)))
    .concat(CLUB_SEED.map(([id,x,q,a])=>mk(id,'club',null,'life','clubs',q,a,x)))
    .concat(PLACES.map(id=>mk('p-'+id,'place',null,'campus','map',per(l=>[trL('sv.'+id,l)].concat(trL('sv.'+id+'.q',l).split('|'))),per(l=>trL('sv.'+id+'.a',l)))))
    .concat(TEACH_SEED.map(([id,en,cy,courses,m,room,oh,nt])=>mk(id,'teacher',null,'acad','fac',{en:[en],kk:[cy],ru:[kkToRu(cy)]},T_NOTE[nt],
      {courses,mail:m+'@university.demo',room,oh:oh.map(([d,a,b])=>({d,a,b}))})))}
/* housing requests (US20), so the staff list is not empty on first launch. status: submitted -> progress -> done; upd = last update */
const seedHousing=()=>{const n=Date.now();return[
  {n:101,uid:'24010303',who:'Kenan',dorm:2,room:'105',type:'repair',desc:'The shower drain in my room is blocked.',status:'progress',at:n-30*HR,upd:n-20*HR},
  {n:102,uid:'24010304',who:'Zhanibek',dorm:2,room:'418',type:'move',desc:'I would like to move to a quieter room on another floor.',status:'submitted',at:n-6*HR,upd:n-6*HR}]};
/* ---------- Lost & Found (US25): found items (staff only) and lost-item requests, so the staff lists are not empty on first launch.
   Dates are days from today. The ID card is a personal document: users never see it, the owner of request LF-1001 only learns that
   "a matching document may have been found". All data is fictional. ---------- */
function lfDay(k){const d=clock();d.setHours(0,0,0,0);d.setDate(d.getDate()+k);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
const lfSeed=()=>{const n=Date.now(),by='Help Desk team';return{
  items:[{id:2001,what:'Blue umbrella',type:'umbrella',cat:'other',color:'blue',place:'library',date:lfDay(-2),status:'stored',req:null,at:n-40*HR,by},
    {id:2002,what:'Student ID card',type:'idcard',cat:'doc',color:null,place:'library',date:lfDay(-1),status:'stored',req:null,at:n-20*HR,by},
    {id:2003,what:'Grey hoodie',type:'jacket',cat:'clothing',color:'grey',place:'tennis',date:lfDay(-3),status:'stored',req:null,at:n-60*HR,by}],
  reqs:[{n:1001,uid:'24010304',who:'Zhanibek',mail:'zhanibek@university.demo',type:'idcard',what:null,color:null,place:'library',date:lfDay(-2),
    desc:'I lost my student ID card in the library.',status:'open',item:null,at:n-44*HR,lang:'en'}]}};
/* ---------- reply templates for live chats (US26): title and text in EN / KK / RU; {name} is the student's first name ---------- */
const seedTpl=()=>{const at=Date.now()-30*24*HR,by='Help Desk team',t=(id,title,text)=>({id,title,text,at,by});return[
  t('t-greet',{en:'Greeting',kk:'Сәлемдесу',ru:'Приветствие'},
    {en:'Hello, {name}! I am a Help Desk staff member. How can I help you?',kk:'Сәлеметсіз бе, {name}! Мен Help Desk қызметкерімін. Сізге қалай көмектесе аламын?',ru:'Здравствуйте, {name}! Я сотрудник Help Desk. Чем могу помочь?'}),
  t('t-pw',{en:'Password reset',kk:'Құпиясөзді қалпына келтіру',ru:'Сброс пароля'},
    {en:'To reset your password, open the Student Portal login page, click “Forgot password” and follow the link sent to your university email. If the email does not arrive within 10 minutes, tell me and I will pass your request to IT Support.',
     kk:'Құпиясөзді қалпына келтіру үшін Student Portal-дың кіру бетін ашып, «Құпиясөзді ұмыттыңыз ба?» батырмасын басыңыз да, университеттік поштаңызға келген сілтемені ашыңыз. Хат 10 минут ішінде келмесе, маған жазыңыз, өтінішіңізді IT Support-қа жіберемін.',
     ru:'Чтобы сбросить пароль, откройте страницу входа в Student Portal, нажмите «Забыли пароль» и перейдите по ссылке из письма на университетскую почту. Если письмо не пришло за 10 минут, напишите мне, и я передам вашу заявку в IT Support.'}),
  t('t-wifi',{en:'Wi-Fi connection',kk:'Wi-Fi-ге қосылу',ru:'Подключение к Wi-Fi'},
    {en:'Connect to the “University-WiFi” network and sign in with your student ID and portal password. If the connection keeps dropping, forget the network and connect again. If that does not help, tell me your building and room.',
     kk:'«University-WiFi» желісін таңдап, студенттік ID және портал құпиясөзімен кіріңіз. Байланыс жиі үзілсе, желіні ұмытып, қайта қосылыңыз. Бұл көмектеспесе, корпус пен бөлмеңізді жазыңыз.',
     ru:'Подключитесь к сети «University-WiFi» и войдите со студенческим ID и паролем от портала. Если связь постоянно обрывается, забудьте сеть и подключитесь заново. Если не помогло, напишите корпус и кабинет.'}),
  t('t-pay',{en:'Payment deadline',kk:'Төлем мерзімі',ru:'Срок оплаты'},
    {en:'Your tuition balance and payment deadline are in Billing → Your account; you can also ask the assistant “What is my tuition balance?”. If tuition is not paid by the deadline, a Finance hold blocks course registration.',
     kk:'Оқу ақысы бойынша қалдық пен төлем мерзімі Billing → Your account бөлімінде көрсетілген; көмекшіден «Оқу ақысы бойынша қарызым қанша?» деп сұрауға да болады. Мерзімінде төленбесе, Finance бұғаттауы курстарға тіркелуге кедергі келтіреді.',
     ru:'Остаток по оплате и срок оплаты указаны в Billing → Your account; также можно спросить ассистента «Какой у меня долг за обучение?». Если не оплатить до срока, блокировка Finance закроет регистрацию на курсы.'}),
  t('t-cert',{en:'Enrollment certificate',kk:'Оқу орнынан анықтама',ru:'Справка с места учёбы'},
    {en:'An enrollment certificate is issued by the Registrar: create a ticket for the Registrar in the chat or come to room D205 (Mon–Fri 9:00–17:00). It is usually ready in 2 working days.',
     kk:'Оқу орнынан анықтаманы Registrar береді: чатта Registrar-ға өтінім ашыңыз немесе D205 бөлмесіне келіңіз (дс–жм 9:00–17:00). Әдетте 2 жұмыс күнінде дайын болады.',
     ru:'Справку с места учёбы выдаёт Registrar: создайте заявку для Registrar в чате или приходите в кабинет D205 (пн–пт 9:00–17:00). Обычно она готова через 2 рабочих дня.'}),
  t('t-bye',{en:'Closing the conversation',kk:'Сөйлесуді аяқтау',ru:'Завершение разговора'},
    {en:'Thank you for contacting the Help Desk! If you have more questions, write in the chat any time. Have a good day!',kk:'Help Desk-ке хабарласқаныңызға рахмет! Тағы сұрақтарыңыз болса, чатқа кез келген уақытта жазыңыз. Күніңіз сәтті өтсін!',ru:'Спасибо, что обратились в Help Desk! Если появятся вопросы, пишите в чат в любое время. Хорошего дня!'})]};
/* ---------- study rooms (US27): a fictional booking system inside the site. Library rooms L-… are in the Library building of the campus map,
   I209 and I309 are the study rooms of block I. Hourly slots 9:00–20:00. Demo bookings of other (fictional) students are dated from today;
   L-204 is always free tomorrow 14:00–16:00 ---------- */
const STUDY_ROOMS=[{id:'L-101',cap:2,fl:1},{id:'L-102',cap:4,fl:1},{id:'L-204',cap:6,fl:2},{id:'L-205',cap:4,fl:2},{id:'L-301',cap:8,fl:3},{id:'I209',cap:6},{id:'I309',cap:8}];
const seedRooms=()=>{const n=Date.now(),b=(id,room,k,from,to,uid,who,np)=>({id,room,date:lfDay(k),from,to,n:np,uid,who,status:'active',at:n-48*HR});return[
  b('rb1','L-102',1,14,16,'24010305','Dana',4),b('rb2','L-205',1,13,17,'24010306','Timur',3),b('rb3','L-101',1,10,12,'24010305','Dana',2),
  b('rb4','L-301',1,9,11,'24010306','Timur',6),b('rb5','L-204',0,10,12,'24010305','Dana',5),b('rb6','I209',0,15,17,'24010306','Timur',4),
  b('rb7','L-204',2,14,16,'24010306','Timur',6),b('rb8','I309',2,12,14,'24010305','Dana',7)]};
/* ---------- advisor calendar (US7): every advisor meets students on Tuesday and Thursday at 10:30, 14:00 and 15:30; the calendar is shared,
   so a slot booked by one student is not offered to another. Two slots are already taken by other (fictional) students; dated from today ---------- */
const ADV_TIMES=['10:30','14:00','15:30'],ADV_DAYS=14;
function advSlots(){const out=[],d0=clock();d0.setHours(0,0,0,0);
  for(let k=1;k<=ADV_DAYS;k++){const d=new Date(d0);d.setDate(d0.getDate()+k);if(d.getDay()===2||d.getDay()===4)ADV_TIMES.forEach(t=>{const [h,m]=t.split(':'),x=new Date(d);x.setHours(+h,+m,0,0);out.push(x.getTime())})}
  return out}
const seedAppts=()=>{const s=advSlots(),tue=s.find(t=>new Date(t).getDay()===2&&new Date(t).getHours()===14),thu=s.find(t=>new Date(t).getDay()===4&&new Date(t).getHours()===10);
  return[{who:'24010305',name:'Dana',at:thu,with:'Ayaulym',seed:1},{who:'24010306',name:'Timur',at:tue,with:'Ayaulym',seed:1}]};
/* document requests (US12): DR-1001 of 24010302 is ready for pickup, DR-1002 of 24010304 is in progress. Fictional */
function workDays(from,k){const d=new Date(from);d.setHours(0,0,0,0);while(k>0){d.setDate(d.getDate()+1);if(d.getDay()%6)k--}return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
const seedDocs=()=>{const n=Date.now();return[
  {n:1001,uid:'24010302',who:'Imangali',type:'enroll',lang:'ru',copies:1,desc:'Справка с места учёбы для военкомата',status:'ready',at:n-96*HR,ready:workDays(n-96*HR,3),upd:n-20*HR},
  {n:1002,uid:'24010304',who:'Zhanibek',type:'transcript',lang:'en',copies:2,desc:'Transcript copy for a visa application',status:'progress',at:n-30*HR,ready:workDays(n-30*HR,3),upd:n-10*HR}]};
const fresh=()=>({v:7,tickets:seedTickets(),appts:seedAppts(),convs:seedConvs(),events:seedEvents(),notes:[],ann:seedAnn(),dismiss:{},kb:seedKb(),prefs:{},att:seedAtt(),housing:seedHousing(),evreg:{},
  lf:lfSeed(),live:[],tpl:seedTpl(),liveDemo:false,rooms:seedRooms(),docs:seedDocs()});
const loadSt=s=>{s.prefs=s.prefs||{};s.att=s.att||seedAtt();s.housing=s.housing||seedHousing();s.evreg=s.evreg||{};
  /* data saved before US20–US22 gets the new built-in entries (Housing Office, Dean's Office, events, clubs, teachers) */
  if(s.kb)s.kb=s.kb.filter(e=>e.id!=='p-journalism'&&e.id!=='p-exit');   /* replaced by the main, south and block G exits */
  if(s.kb)seedKb().forEach(e=>{if((e.id==='housing'||e.id==='deans'||e.id==='security'||KB_X.includes(e.kind))&&!s.kb.some(x=>x.id===e.id))s.kb.push(e)});
  /* US25, US26: Lost & Found, live chats and reply templates for data saved before Sprint 7 */
  s.lf=s.lf||lfSeed();s.live=s.live||[];s.tpl=s.tpl||seedTpl();s.rooms=s.rooms||seedRooms();s.docs=s.docs||seedDocs();if(!s.appts||!s.appts.some(a=>a.seed))s.appts=(s.appts||[]).concat(seedAppts());
  /* US23: data saved before conversation history keeps each student's old chat as one earlier conversation */
  if(!s.convs){s.convs=seedConvs();Object.entries(s.chats||{}).forEach(([uid,rows])=>{if(!rows||!rows.length)return;const at=Date.now()-HR;
    convsOf(uid,s).push({id:'old-'+uid,at,upd:at,msgs:rows.map(m=>({c:m.c,h:m.h,t:rowText(m.h),at}))})})}
  delete s.chats;s.notes=s.notes||[];s.events=s.events||seedEvents();s.ann=s.ann||seedAnn();
  /* the registration window is counted from today: saved demo data gets the current dates (unless staff edited the texts) */
  s.ann.forEach(x=>{if(x.id===1&&/^Registration for Spring 2027 (opens|is open)/.test(x.text))x.text=seedAnn()[0].text});
  (s.kb||[]).forEach(e=>{if(e.id==='reg'&&e.vn===1&&e.vers.length===1&&/Spring 2027/.test(e.vers[0].a.en)){const f=seedKb().find(k=>k.id==='reg');if(f)e.vers[0].a=f.vers[0].a}});s.dismiss=s.dismiss||{};s.kb=s.kb||seedKb();
  if(!s.events.some(e=>e.q))s.events=s.events.concat(seedReview());return s};
let st=fresh();
/* data saved by an earlier version (other format, the old 9-digit demo IDs) is replaced by fresh demo data */
try{const s=JSON.parse(localStorage.getItem('hd-state')||'null');if(s&&s.v===7&&s.tickets)st=loadSt(s);else if(s)localStorage.setItem('hd-state',JSON.stringify(st))}catch(e){}
function note(uid,type,o){st.notes.push(Object.assign({uid,type,at:Date.now(),read:false},o))}
/* current time; a function so the test page can check other days and hours */
function clock(){return new Date()}
/* reminders can be turned off per student (user menu or chat) */
const remOn=()=>!(U&&st.prefs[U.login]&&st.prefs[U.login].remOff);
function setRem(on){(st.prefs[U.login]=st.prefs[U.login]||{}).remOff=!on;save()}
/* tuition reminder from 7 days before the deadline (also when it has already passed), once per deadline */
function payReminder(){
  if(!U||U.role!=='student'||!remOn()||!U.due)return;
  const b=U.tuition-U.paid,now=clock(),today=new Date(now.getFullYear(),now.getMonth(),now.getDate());
  if(b<=0||(new Date(U.due+'T00:00')-today)/864e5>7||st.notes.some(n=>n.uid===U.login&&n.type==='pay'&&n.due===U.due))return;
  note(U.login,'pay',{due:U.due,amt:b,at:now.getTime()});save()}
/* one student's current-term courses with absences and limit; left < 0 means the limit is exceeded */
function attList(uid){const a=ACCOUNTS[uid]&&ACCOUNTS[uid].acad,m=(st.att&&st.att[uid])||{};
  return a?a.courses.filter(x=>x.term==='f26').map(x=>({c:x.c,t:x.t,abs:m[x.c]||0,lim:ATT_LIM[x.c],left:ATT_LIM[x.c]-(m[x.c]||0)})):[]}
/* absence warnings go to the student's notifications: "close to the limit" (2 or fewer left) and, separately, "limit exceeded".
   One warning per course and absence count, so every new absence near the limit warns again. They are warnings, not reminders, so they are always sent. */
function attCheck(uid){let n=0;
  attList(uid).forEach(x=>{const type=x.left<0?'attover':x.left<=ATT_WARN?'att':null;if(!type)return;
    if(st.notes.some(o=>o.uid===uid&&o.type===type&&o.c===x.c&&o.abs===x.abs))return;
    note(uid,type,{c:x.c,t:x.t,abs:x.abs,lim:x.lim,left:Math.max(x.left,0)});n++});
  if(n)save();return n}
/* staff demo: a teacher marks one more absence; returns the number of warnings sent */
function markAbsence(uid,code){const m=st.att[uid]=st.att[uid]||{};m[code]=(m[code]||0)+1;save();return attCheck(uid)}
/* visitors are anonymous: no ID is stored with their questions or ratings */
const uidOf=()=>U&&U.role!=='guest'?U.login:null;
/* staff questions in Test assistant are not real demand, so they stay out of Analytics */
function logQ(i,t){if(U&&U.role==='staff')return;const e={k:'q',i,at:Date.now(),uid:uidOf()};if(t)e.t=t.slice(0,200);st.events.push(e);save()}
/* a rating keeps the question, the bot answer and the time; the comment is added later */
/* looked up by id, because another tab may replace st in the meantime */
const fbFind=f=>f._id&&st.events.find(e=>e.id===f._id);
function fbEvent(f,up){const e=fbFind(f);
  if(e){e.v=up;e.at=Date.now();delete e.rev}
  else st.events.push({id:f._id=Date.now()+'-'+Math.random().toString(36).slice(2,6),k:'fb',v:up,at:Date.now(),role:U.role,uid:uidOf(),q:f._q,a:f._a,c:''});
  save();if(U.role==='staff')sync()}        /* staff see their own rating in the Review queue right away */
function fbComment(f,c){const e=fbFind(f);if(e){e.c=c;save();if(U.role==='staff')sync()}}
const isMine=t=>t.uid===U.login;
/* conversation history (US23): students and staff (Test assistant) only; a visitor's chat is never stored */
const histOn=()=>!!U&&(U.role==='student'||U.role==='staff');
let curConv=null;            /* the conversation the chat writes to; null = the next question starts a new one */
const convList=uid=>convsOf(uid).slice().sort((a,b)=>b.upd-a.upd);
const convGet=(uid,id)=>convsOf(uid).find(c=>c.id===id)||null;
const convTitle=c=>{const m=c.msgs.find(x=>x.c==='row me')||c.msgs[0];return m?m.t:''};
/* keyword search in every message of the user's own conversations ("add/drop" also finds "add drop") */
const histHit=(t,q)=>{const a=t.toLowerCase(),b=q.trim().toLowerCase(),nb=nluNorm(q);return!!b&&(a.includes(b)||(!!nb&&nluNorm(t).includes(nb)))};
const convSearch=(uid,q)=>convList(uid).filter(c=>c.msgs.some(m=>histHit(m.t,q)));
function convDelete(uid,id){const l=convsOf(uid),i=l.findIndex(c=>c.id===id);if(i<0)return false;l.splice(i,1);if(curConv===id)curConv=null;save();return true}
const convKeep=id=>{try{sessionStorage.setItem('hd-conv',JSON.stringify({login:U.login,id}))}catch(_){}};
/* a conversation is created by its first question (the greeting alone is not a conversation) */
function rec(c,h){if(!histOn())return;
  let cv=curConv&&convGet(U.login,curConv);
  if(!cv){if(c!=='row me')return;const at=Date.now();cv={id:'c'+at+Math.random().toString(36).slice(2,6),at,upd:at,msgs:[]};
    const l=convsOf(U.login);l.push(cv);if(l.length>CONV_MAX)l.splice(l.indexOf(convList(U.login).pop()),1);curConv=cv.id;convKeep(cv.id)}
  cv.msgs.push({c,h,t:rowText(h),at:Date.now()});if(cv.msgs.length>CONV_MSGS)cv.msgs.shift();cv.upd=Date.now();save()}
/* the chat shows the current conversation, or a fresh greeting */
function loadChat(){const log=$('log'),cv=histOn()&&curConv&&convGet(U.login,curConv);log.innerHTML='';
  if(!cv)return boot();
  cv.msgs.forEach(m=>{const d=document.createElement('div');d.className=m.c;d.innerHTML=m.h;log.appendChild(d)});scroll()}
/* ---------- voice input (US24): the browser recognises speech (Web Speech API); the site keeps only the final text, never audio ---------- */
const SPEECH_LANG={en:'en-US',kk:'kk-KZ',ru:'ru-RU'};
/* recognised text goes into the question field; the user checks it and presses Send */
function voiceFill(t){const q=$('q');q.value=t;q.dispatchEvent(new Event('input'));return q.value}
/* "New chat" and "Continue this chat" */
function newChat(){liveLeave();curConv=null;try{sessionStorage.removeItem('hd-conv')}catch(_){}chatEpoch++;mode=null;loadChat()}
function continueConv(id){if(!convGet(U.login,id))return;curConv=id;convKeep(id);chatEpoch++;mode=null;loadChat()}
const myAppts=()=>st.appts.filter(a=>a.who===U.login);
const money=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,' ')+' ₸';
const dmy=iso=>iso.split('-').reverse().join('.');
const avatar=n=>{const a=Object.values(ACCOUNTS).find(x=>x.name===n);
  return '<span class="av sm" style="background:'+(a?a.color:'#5a6a80')+';color:#fff">'+esc(a?a.ini:n.split(/[ .]/).map(s=>s[0]).join('').slice(0,2).toUpperCase())+'</span>'};
const save=()=>{try{localStorage.setItem('hd-state',JSON.stringify(st))}catch(e){}};
let mode=null, lastLang='en', pendingDesc='';

/* ---------- helpers ---------- */
const $=id=>document.getElementById(id);
function detect(t){
  if(isKazakh(t)) return 'kk';
  if(/[а-яё]/i.test(t)) return 'ru';
  return /[a-z]/i.test(t)?'en':lastLang;
}
/* dates and times are built here, with weekday names from i18n.js, so every browser shows the same text in EN / KK / RU */
const fmt=(d,L)=>{const x=new Date(d);return wdName(x.getDay(),L)+', '+dmText(x)+', '+hmText(x)};

function scroll(){const l=$('log');l.scrollTop=l.scrollHeight}
function userMsg(t){
  const r=document.createElement('div');r.className='row me';
  r.innerHTML=userRowHtml(U,t);rec(r.className,r.innerHTML);put(r);
}
function sys(t){const d=document.createElement('div');d.className='sys';d.textContent=t;rec('sys',esc(t));put(d)}
/* append to the chat; an active "typing" row always stays last */
function put(el){const l=$('log');l.appendChild(el);const ty=l.querySelector('.typing');if(ty&&ty!==el)l.appendChild(ty);scroll()}
/* bot replies are queued: "Help Desk is typing…" for 0.6–1.2 s, then the message. chatEpoch drops replies after a login change or reset. */
let chatEpoch=0,botChain=Promise.resolve();
let curQ='';                /* the question being answered, saved with a rating */
function bot(o,L){const e=chatEpoch;if(o.fb&&o.q==null)o.q=curQ;
  botChain=botChain.then(()=>new Promise(res=>{
    if(e!==chatEpoch)return res();
    const ty=document.createElement('div');ty.className='row typing';ty.setAttribute('aria-hidden','true');   /* not announced: the answer itself is */
    ty.innerHTML='<div class="av">HD</div><div class="bub"><span class="dots"><i></i><i></i><i></i></span><span class="tl">'+esc(tr('typing'))+'</span></div>';put(ty);
    setTimeout(()=>{ty.remove();if(e===chatEpoch)botNow(o,L);res()},600+Math.random()*600)}))}
/* bot({title,text,list,ol,src,acts:[[label,fn]],fb:true,staff}) */
function botNow(o,L){
  const r=document.createElement('div');r.className='row'+(o.staff?' staff':'');
  const h=bubbleHtml(o,L);
  r.innerHTML='<div class="av">'+(o.staff?'ST':'HD')+'</div><div class="bub">'+h+'</div>';
  rec(r.className,r.innerHTML);
  const bub=r.querySelector('.bub');
  if(o.acts){const a=document.createElement('div');a.className='acts';
    o.acts.forEach(([lab,fn])=>{const b=document.createElement('button');b.textContent=lab;
      b.onclick=()=>{a.querySelectorAll('button').forEach(x=>x.disabled=true);fn(lab)};a.appendChild(b)});bub.appendChild(a)}
  if(o.fb){const f=document.createElement('div');f.className='fb';f._q=o.q||'';f._a=plainAnswer(o);
    [[T[L].helpful,true],[T[L].notHelpful,false]].forEach(([lab,up])=>{const b=document.createElement('button');b.type='button';b.className='fbv';b.textContent=lab;b.setAttribute('aria-pressed','false');
      b.onclick=()=>{f.querySelectorAll('.fbv').forEach(x=>x.setAttribute('aria-pressed','false'));b.setAttribute('aria-pressed','true');fbEvent(f,up);fbMore(f,up,L)};
      f.appendChild(b)});bub.appendChild(f)}
  put(r);
}
const plainAnswer=o=>[o.title,o.text,o.html&&o.html.replace(/<[^>]+>/g,' '),...(o.list||[]).map(x=>x.t??x),...(o.ol||[]),o.after]
  .filter(Boolean).join(' · ').replace(/\s+/g,' ').trim().slice(0,600);
/* after a rating: optional comment field (inline, so the next question is never delayed) and, for "Not helpful", next steps */
function fbMore(f,up,L){
  let x=f.querySelector('.fbx');
  if(!x){x=document.createElement('div');x.className='fbx';
    x.innerHTML='<span class="fbok">'+esc(trL('fb.saved',L))+'</span><form class="fbc"><input maxlength="200" autocomplete="off" placeholder="'+esc(trL('fb.ph',L))+'" aria-label="'+esc(trL('fb.ph',L))+'"><button type="submit">'+esc(trL('fb.send',L))+'</button></form><div class="fbn"></div>';
    x.querySelector('form').onsubmit=e=>{e.preventDefault();const c=e.target.querySelector('input').value.trim();if(!c)return;
      fbComment(f,c);const t=document.createElement('span');t.className='fbok';t.textContent=trL('fb.thanks',L);e.target.replaceWith(t);x.querySelector('.fbok').remove();$('q').focus()};
    f.appendChild(x)}
  const n=x.querySelector('.fbn');n.innerHTML='';
  const acts=up?[]:U.role==='student'?[[T[L].mkT,()=>startTicket(L)],[T[L].talk,()=>human(L)]]:U.role==='guest'?[[trL('guest.exit',L),toLogin]]:[];
  acts.forEach(([lab,fn])=>{const b=document.createElement('button');b.type='button';b.className='link';b.textContent=lab;b.onclick=fn;n.appendChild(b)})}
const later=(fn,ms=380)=>setTimeout(fn,ms);

/* ---------- Campus map: the only source of places the bot may name (US13). Nothing outside this list exists. ---------- */
const BARRELS=['A','B','C','D'];
const CAMPUS=(()=>{
  const m=new Map(),add=(id,b,f,t,barrel)=>m.set(id,{id,b,f,t,barrel:!!barrel});
  const rng=(b,f,a,z,t)=>{for(let n=a;n<=z;n++)add(b+n,b,f,t)};
  for(const b of ['D','E','F','G']){          /* id = building + floor + number */
    rng(b,1,101,108,'classroom');
    rng(b,2,201,204,'classroom');rng(b,2,205,209,'office');
    rng(b,3,301,304,'classroom');rng(b,3,305,309,'office')}
  ['H01','H02','H03'].forEach(id=>add(id,'H',null,'lecture'));
  rng('H',1,101,103,'classroom');
  rng('H',2,201,203,'classroom');rng('H',2,204,209,'office');
  rng('H',3,301,303,'classroom');rng('H',3,304,309,'office');
  rng('I',1,101,103,'classroom');add('I109','I',1,'study');add('I110','I',1,'lecture');add('I111','I',1,'lecture');
  rng('I',2,201,203,'classroom');rng('I',2,204,208,'office');add('I209','I',2,'study');add('I210','I',2,'lecture');add('I211','I',2,'lecture');
  rng('I',3,301,303,'classroom');rng('I',3,304,308,'office');add('I309','I',3,'study');add('I310','I',3,'lecture');add('I311','I',3,'lecture');
  /* "barrels": separate two-storey lecture halls A–D; A1 is the 1st floor of barrel A, A2 its 2nd floor (not block D: D1, D2 are barrel rooms, D205 is a room of block D) */
  BARRELS.forEach(b=>[1,2].forEach(f=>{add(b+f,null,f,'lecture',true);m.get(b+f).br=b}));
  /* these rooms belong to their block but are across the main corridor from it (opp: true) */
  ['H01','H02','H03','I109','I110','I111','I209','I210','I211','I309','I310','I311'].forEach(id=>{m.get(id).opp=true});
  return m})();
const CAMPUS_BLDS=['D','E','F','G','H','I'];
/* Services and separate buildings of the real campus layout (a simplified drawing, not to scale). The main building is one long
   corridor from south to north with blocks I, H, G, F, E, D along it and the Library north of D; across the corridor are the barrels
   B (opposite D) and C (opposite E), the Canteen and Market (opposite F), the Print center, Table tennis & chess and an exit to the street
   (opposite G), and the lecture halls of blocks H and I (opposite their blocks); the Medical point stands between blocks G and H.
   The Main exit is at the north end of the corridor, the South exit at its south end.
   Between every two neighbouring blocks (D–E, E–F, F–G, G–H, H–I) there is a small entrance. Student House is west of the main
   building, SDU Life south of it, barrels A–D (A1/A2 … D1/D2) in a zigzag west of the corridor. Names and "where" texts: sv.<id> and sv.<id>.w in i18n.js; descriptions are
   knowledge base entries p-<id>. No opening hours are shown: the map has none. */
/* what a question asks for; the first match wins (exit before entrance words, tennis before the chess club is decided in route) */
const PLACE_RE=[
  /* before the exits: "lost and found", "where is the Security Office" (not the "Security Engineering" book) */
  ['security',/security(?! engineering)|lost (and|&) found|lost property|служб\S* безопасност|охран[аыуе]|бюро находок|стол находок|күзет|жоғалған заттар бюро/i],
  ['southexit',/south(ern)? exit|exit at the (south|end)|end of the corridor|южн\S* выход|выход в конце коридора|в конце коридора|оңтүстік шығу|дәліздің соңы/i],
  ['gexit',/(exit|выход|шығу)\S*.*(opposite|напротив|қарама)\S*.*\bg\b|\bg\b.*(exit|выход|шығу)/i],
  ['mainexit',/main exit|main entrance|way out|\bexit\b|get out(side)?|go outside|выйти на улицу|выход на улицу|главн\S* (выход|вход)|выход|выйти|көшеге шығ|сыртқа шығ|басты шығу|басты кіреберіс|шығатын есік/i],
  ['medical',/medical|clinic|nurse|first aid|медпункт|медицинск|медсестр|врач|дәрігер|медбике|алғашқы көмек|medpunkt/i],
  ['library',/librar|библиотек|кітапхана|китапхана|kitaphana|kitapkhana|biblioteka/i],
  ['canteen',/canteen|cafeteria|dining|\beat\b|food|lunch|столов|буфет|поесть|покушать|пообедать|перекусить|(^|[^а-яё])ед[аыу]([^а-яё]|$)|асхана|тамақ|тамак|asxana|ashana|stolov/i],
  ['market',/market|\bshop\b|\bstore\b|grocer|магазин|маркет|дүкен|дукен/i],
  ['print',/print|xerox|photocop|\bcopy\b|распечат|печат|ксерокс|принтер|басып шығар|raspechat/i],
  ['tennis',/tennis|ping ?pong|chess|теннис|пинг-?понг|шахмат/i],
  ['studenthouse',/student house|\bdorm|dormitor|hostel|общежити|общаг|жатақхана|жатакхана|zhatakhana|obshag/i],
  ['sdulife',/sdu ?life/i]];
const placeOf=t=>{const m=PLACE_RE.find(([,re])=>re.test(t||''));return m?m[0]:null};
/* what is next to each block (for room cards and the block panel); "br:B" = barrel B (B1/B2) */
const NEAR={D:['library','mainexit','br:B','br:C'],E:['br:C','br:D'],F:['canteen','market'],G:['print','tennis','gexit','security','medical'],H:['medical'],I:['southexit','sdulife']};
const nearText=(b,L)=>(NEAR[b]||[]).map(k=>k.startsWith('br:')?trL('cm.brs',L,{a:k[3]+'1',b:k[3]+'2',w:trL('cm.br.'+k[3],L)}):trL('sv.'+k,L)+' ('+trL('sv.'+k+'.w',L)+')').join('; ');
/* description of a place: its knowledge base entry (staff can edit it), else the "where" text */
function placeDesc(id,L){const e=(st.kb||[]).find(x=>x.id==='p-'+id&&x.status==='published');return e?kbData(e).a[L]:trL('sv.'+id,L)+': '+trL('sv.'+id+'.w',L)}
const CAMPUS_TYPES=['classroom','lecture','office','study'];
const roomNum=id=>parseInt(id.replace(/^[A-Z]/,''),10);
/* compress sorted ids into runs: D101,D102,D103 -> "D101–D103" */
function runs(ids){
  ids=ids.slice().sort((a,b)=>roomNum(a)-roomNum(b));const out=[];
  for(let i=0;i<ids.length;){let j=i;while(j+1<ids.length&&roomNum(ids[j+1])===roomNum(ids[j])+1)j++;
    out.push(j>i?ids[i]+'–'+ids[j]:ids[i]);i=j+1}
  return out}
/* what is on one floor, e.g. "F301–F304 classrooms, F305–F309 teacher's offices" */
function floorSummary(b,f,L){
  const rooms=[...CAMPUS.values()].filter(r=>r.b===b&&r.f===f);
  return CAMPUS_TYPES.map(t=>({t,ids:rooms.filter(r=>r.t===t).map(r=>r.id)})).filter(g=>g.ids.length)
    .sort((a,b)=>Math.min(...a.ids.map(roomNum))-Math.min(...b.ids.map(roomNum)))     /* in room-number order */
    .map(g=>runs(g.ids).join(', ')+' '+(g.ids.length===1?trL('cm.t.'+g.t,L).toLowerCase():trL('cm.p.'+g.t,L))).join(', ')}
/* lines for "Where are the lecture halls?": buildings with identical layouts are merged (D, E, F, G) */
function typeSummary(type,L){
  const lines=[];
  if(type!=='barrel'){
    const per={};
    for(const r of CAMPUS.values())if(r.t===type&&r.b)((per[r.b]=per[r.b]||{})[r.f||0]=per[r.b][r.f||0]||[]).push(r.id);
    const groups={};
    for(const b of CAMPUS_BLDS)if(per[b]){const sig=JSON.stringify(Object.entries(per[b]).map(([f,ids])=>[f,ids.map(i=>i.slice(1))]));(groups[sig]=groups[sig]||[]).push(b)}
    for(const [sig,bs] of Object.entries(groups)){
      const b0=bs[0],parts=Object.keys(per[b0]).sort((x,y)=>(+x||9)-(+y||9)).map(f=>
        +f?trL('cm.fl',L,{n:f})+': '+runs(per[b0][f].map(i=>i.slice(1))).join(', '):runs(per[b0][f]).join(', '));
      lines.push(bs.join(', ')+' · '+parts.join('; '))}}
  if(type==='barrel'||type==='lecture'){
      lines.push(BARRELS.map(b=>b+'1/'+b+'2').join(', ')+' ('+trL('cm.p.barrel',L)+': '+trL('cm.brfl',L)+')')}
  return lines}
/* recognise room numbers: F305, f305, F 305, F-305, H01, A1 (letters A–I; Cyrillic look-alikes accepted) */
const HOMO={'А':'A','В':'B','С':'C','Е':'E','Н':'H','І':'I'};
const LOC=/where|find|locat|room|hall|office|barrel|how (do i )?(get|find|reach)|где|кабинет|аудитори|зал|бочк|как (пройти|найти|добраться)|қайда|бөшке|бөлме|қалай|kaida|qaida|gde/i;
/* "как выйти на улицу", "how do I get out": the exit to the street, even without a where-word */
const EXITQ=/как выйти|выйти на улицу|выход на улицу|how (do|can) i (get|go) out|way out|көшеге қалай шығ|сыртқа қалай шығ|көшеге шығу|сыртқа шығу/i;
function roomTokens(text,force){
  const s=text.toUpperCase().replace(/[АВСЕНІ]/g,c=>HOMO[c]),out=[],re=/(^|[^A-Z0-9А-ЯЁӘІҢҒҮҰҚӨҺ])([A-I])([\s-]?)(\d{1,3})(?!\d)/g;
  let m;while((m=re.exec(s))){if(m[3]===' '&&!force)continue;out.push(m[2]+m[4])}
  return out}
/* [а-яё]* is used instead of \w* because \w does not match Cyrillic */
const TYPEQ=[['study',/study room|кабинет[а-яё]* для уч[её]б|уч[её]бн[а-яё]* кабинет|оқу кабинет|оқуға арналған/i],
  ['office',/teacher'?s?'? offices?|кабинет[а-яё]* преподавател|преподавательск|оқытушы|мұғалім/i],
  ['lecture',/lecture|лекци|дәріс/i],['classroom',/classroom|аудитори/i],['barrel',/barrel|бочк|бөшке/i]];
/* places that are not on the map (the gym, the registrar's desk): "not on the map" instead of a guess */
const SVC=/gym\b|sport|registrar|pool|parking|спортзал|регистратор|бассейн|парковк|спорт/i;
/* a 2-3 digit number with no building letter next to a room word, e.g. "room 305", "кабинет 305", "305 бөлме";
   the room word is required so that sums like "pay 450 000" are not read as rooms */
const RW='(?:rooms?|lecture halls?|halls?|offices?|кабинет[а-яё]*|комнат[а-яё]*|аудитори[а-яё]*|ауд\\.?|бөлме[а-яәіңғүұқөһ]*|№)';
function bareNum(text){const m=new RegExp(RW+'\\s*(?:№|no\\.?|#)?\\s*(\\d{2,3})(?!\\d|[:.,]\\d)|(?:^|[^\\w.,:])(\\d{2,3})\\s*-?\\s*'+RW,'i').exec(text);
  return m?m[1]||m[2]:null}
/* "where is 233", "233 где", "233 қайда": a 3-digit number alone with a where-word and no building letter. Not part of "L-204" (study rooms),
   a course code (INF451), a time (14:00) or a sum ("450 000") */
const BARE3=/(?:^|(?<!\d)[\s(#№])(\d{3})(?![\d:.,]|\s\d)/,WHERE3=/where|find|locat|где|находится|қайда|kaida|qaida|gde/i;
const bareWhere=t=>{const m=BARE3.exec(t);return m&&WHERE3.test(t)?m[1]:null};
/* map rooms similar to an unknown id: the same number zero-padded (H1 -> H01), else up to 3 rooms that start with it (I11 -> I110, I111) */
function similarRooms(id){const b=id[0],n=id.slice(1),same=[...CAMPUS.keys()].filter(k=>k[0]===b&&k!==id);
  const pad=same.filter(k=>+k.slice(1)===+n);if(pad.length)return pad;
  const pre=same.filter(k=>k.slice(1).startsWith(n));return pre.length<=3?pre:[]}
/* a block of the main building: "корпус D", "block E", "D корпусы" (Cyrillic look-alikes Е, Н, І accepted). Not a barrel: D1/D2 is barrel D */
const BLOCKQ=/(?:^|[^\p{L}])(?:block|building|корпус\p{L}*)\s+([D-IЕНІ])(?![\p{L}\d])|(?:^|[^\p{L}\d])([D-IЕНІ])\s+(?:block|building|корпус\p{L}*)/iu;
function blockOf(t){const m=BLOCKQ.exec(t);if(!m)return null;const b=(m[1]||m[2]).toUpperCase().replace(/[ЕНІ]/,c=>HOMO[c]);return CAMPUS_BLDS.includes(b)?b:null}
function campusIntent(t){
  const loc=LOC.test(t),ids=roomTokens(t,loc);
  if(ids.length)return{k:'rooms',ids:[...new Set(ids)].slice(0,3)};
  const blk=blockOf(t);if(blk&&!placeOf(t))return{k:'block',b:blk};   /* "выход напротив корпуса G" is the exit, not the block */
  if(EXITQ.test(t))return{k:'svc',id:placeOf(t)==='southexit'?'southexit':'mainexit'};
  if(!loc)return null;
  const n=bareNum(t)||bareWhere(t);if(n)return{k:'bare',n};
  const pl=placeOf(t);if(pl&&(WHERE.test(t)||/где|қайда|kaida|qaida|gde/i.test(t)))return{k:'svc',id:pl};
  const ty=TYPEQ.find(([,re])=>re.test(t));
  if(ty)return{k:'type',type:ty[0]};
  return SVC.test(t)&&WHERE.test(t)?{k:'svc'}:null}
/* "not on the map" is the answer only to where-questions; "Registrar office" alone goes to the knowledge base */
const WHERE=/where|find|locat|how (do i )?(get|reach)|где|найти|как (пройти|добраться)|қайда|қалай бар|kaida|qaida|gde/i;

/* ---------- understanding the question (nlu.js) ---------- */
/* route(t) decides how to answer; answer(t) shows it. Kept apart so the test page can check routing directly.
   -> {k:'campus',c} | {k:'kb',e} | {k:'h',i} | {k:'guest',i} | {k:'dym',list} | {k:'fb'} */
function route(t){
  /* Lost & Found (US25) first: "I lost my phone in room F305" is a lost item, not a room question */
  const lf=lfRoute(t,nluAnalyze(t));if(lf)return{k:'h',i:lf};
  /* a document request number ("DR-1001") asks for its status (US12) */
  if(DR_NUM.test(t))return{k:'h',i:'docstatus'};
  /* study room booking (US27) before the campus map: "book a room for 4 people" is not a room question */
  const rb=rbRoute(t,nluAnalyze(t));if(rb)return{k:'h',i:rb};
  /* "delete my data", "удали мою историю" (US28): the My data page, also when the words of the history topic are in the question */
  {const q0=nluAnalyze(t),md=q0.tags.get('mydata')||0;if(md&&md>=Math.max(0,...[...q0.tags].filter(([k])=>k!=='mydata').map(([,w])=>w)))return{k:'h',i:'mydata'}}
  /* "кому написать, если преподаватель не ставит оценку" (nlu.js): whom to contact and the steps, not the grades table; the same for attendance,
     the dormitory, payment and the schedule. Taking an exam later has its own answer */
  {const q0=nluAnalyze(t);if(nluWhoTo(t)&&!q0.tags.has('examre')){const g=WHO_TOPICS.find(([tg])=>tg.some(k=>q0.tags.has(k)));if(g)return{k:'h',i:g[1]}}}
  /* "Where can I find Clean Code?" is a catalog question, not "the library is not on the map" */
  /* a dormitory problem ("кран сломался в комнате 214") is a housing request, not a campus room; "where is the dormitory" stays a campus question */
  const c=campusIntent(t),q=nluAnalyze(t),dormQ=q.tags.has('housing')&&!WHERE.test(t);
  /* "где кабинет преподавателя" asks about one teacher (US22); "Where are the teachers' offices?" stays a campus question */
  const teachQ=q.tags.has('teacher')&&c&&c.k==='type'&&!/offices|кабинеты|кабинетов|кабинеттер/i.test(t);
  const lifeQ=c&&c.k==='svc'&&(q.tags.has('clubs')||q.tags.has('events')||topHit('event',t)>1);
  if(c&&!teachQ&&!lifeQ&&!(c.k==='svc'&&bookSearch(t).length)&&!(dormQ&&c.k!=='rooms'))return{k:'campus',c};
  let T=nluTopic(q);if(T==='ticket'&&q.tags.has('housing'))T='housing';    /* "подать заявку на ремонт в общаге" */
  const rank=kbRank(q,kbLive()),best=rank[0],stu=U.role==='student'||(U.role==='staff'&&STAFF_SELF.includes(T&&TOPICS[T].intent));
  /* two equally strong topics with their own entries ("password and wifi"): ask instead of guessing */
  const top=[...q.tags].filter(([,w])=>w===q.tags.get(T)).map(([k])=>TOPICS[k]);
  const amb=top.length>1&&top.every(tp=>!tp.intent)?top.map(tp=>kbLive().find(x=>x.id===tp.kb)).filter(Boolean):[];
  if(amb.length>1&&!(best&&best.s>=.9))return{k:'dym',list:amb.slice(0,3)};    /* a near-exact question variant still wins */
  /* a ticket number asks about that ticket, not for a new one */
  if(T==='ticket'&&/\b\d{4,6}\b/.test(t))return stu?{k:'h',i:'tkstatus'}:{k:'guest',i:'tkstatus'};
  /* campus events, clubs and teachers (US21, US22): open to everyone */
  const kr=kindRoute(t,q,T);if(kr)return{k:'h',i:kr};
  /* "show my history", "what did I ask about add/drop": a history phrase of two words or more wins over the topic it mentions */
  if((q.tags.get('history')||0)>=2)return{k:'h',i:'history'};
  /* US12: a student asking for a certificate, transcript or status letter orders it; "What does the Registrar do?" stays the office entry */
  if(T==='cert'&&U.role==='student'&&(['transcript','status','enroll'].some(k=>DR_RE[k].test(t))||(/document|документ|құжат/i.test(t)&&!/what does|чем занимается|не істейді/i.test(t))))return{k:'h',i:'docreq'};
  /* high confidence in a knowledge base entry: answer it (a student still gets the personal answer for registration or billing).
     A question with only a weak word ("office") needs a near-exact variant, otherwise its topic decides */
  if(best&&best.s>=(q.tags.size?NLU_HIGH:q.weak.size?.9:NLU_HIGH))return forEntry(best.e);
  /* "Do you have Clean Code?": a full catalog title (two words or more) is a library question even without a library word */
  if(!T&&bookTitleIn(t))return{k:'h',i:'lib'};
  if(T){const tp=TOPICS[T],e=tp.kb&&kbLive().find(x=>x.id===tp.kb);
    if(tp.intent&&PERSONAL.includes(tp.intent))return stu?{k:'h',i:tp.intent}:e?{k:'kb',e}:{k:'guest',i:tp.intent};
    if(tp.intent)return{k:'h',i:tp.intent};
    if(e)return{k:'kb',e}}             /* archived entries are not live, so their topic is not answered */
  /* medium confidence: offer the closest questions */
  if(best&&best.s>=NLU_MED)return{k:'dym',list:rank.filter(x=>x.s>=NLU_MED*.8).slice(0,3).map(x=>x.e)};
  return{k:'fb'}}
/* "whom do I contact" topics (nlu.js nluWhoTo): the first topic of the question that has data of its own */
const WHO_TOPICS=[[['grades'],'whogr'],[['attend'],'whoatt'],[['housing','hstatus'],'whohs'],[['pay','scholarship','grant','paym'],'whopay'],[['sched','exams'],'whosch']];
/* a list joined the way each language does it: "INF451 and MAT301", "INF451 и MAT301", "INF451 және MAT301" */
const andList=(a,L)=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+({en:' and ',kk:' және ',ru:' и '}[L])+a[a.length-1];
/* grades or attendance: 1) the teacher of the course (contact from the faculty directory if the course is named, else a button),
   2) the advisor, 3) the Dean's Office for a dispute, then a ticket; grades also say which courses have no grade yet */
function whoSteps(L,k){const code=courseCode(curQ),tl=code?teachersOf(code):[],de=OFFICE_INFO.deans,stu=U.role==='student';
  const tline=tl.map(e=>{const d=kbData(e);return d.q[L][0]+' — '+d.x.mail+', '+d.x.room}).join('; ');
  const pend=stu&&k==='gr'&&U.acad?U.acad.courses.filter(x=>!x.g&&x.term==='f26').map(x=>x.c):[];
  bot({title:trL('wt.'+k+'.t',L),ol:[tl.length?trL('wt.'+k+'1t',L,{c:code,t:tline}):trL('wt.'+k+'1',L),trL('wt.adv',L,{a:stu&&U.advisor||trL('wt.youradv',L)}),
      trL('wt.'+k+'3',L,{r:de.room,m:de.mail})],after:pend.length?trL('wt.pend',L,{l:andList(pend,L)}):'',src:trL('t.src',L)+' · '+de.name,
    acts:(tl.length?[[trL('cm.map',L),()=>openMap(kbData(tl[0]).x.room)]]:[[trL('wt.tc',L),()=>{curQ='';H.teacher(L)}]])
      .concat(stu?[[trL('wt.advb',L,{a:U.advisor}),()=>{curQ='';H.adv(L)}]]:[]).concat([[T[L].mkT,()=>startTicket(L)]]),fb:true},L)}
const forEntry=e=>e.intent&&PERSONAL.includes(e.intent)&&U.role==='student'?{k:'h',i:e.intent}:{k:'kb',e};
function answer(t){
  const L=detect(t); lastLang=L; curQ=t;
  /* a ticket description leaves the step only for a clear new question; not in the IT self-help ticket, whose description repeats the IT problem */
  if(mode==='desc'){const nq=!presetSteps&&stepNew(t,false,true,r=>r.k==='h'&&['ticket','human'].includes(r.i));mode=null;
    if(nq){presetOffice=null;const ep=chatEpoch;return later(()=>{if(ep===chatEpoch)respond(nq,L,t)})}
    pendingDesc=t;return later(()=>askOffice(L))}
  if(mode==='hdesc'){const nq=stepNew(t,false,true,r=>(r.k==='h'&&['housing','hstatus','ticket'].includes(r.i))||(r.k==='kb'&&r.e.id==='housing'));mode=null;
    if(nq){const ep=chatEpoch;return later(()=>{if(ep===chatEpoch)respond(nq,L,t)})}
    return later(()=>housingCard({desc:t,type:hType(t)||'other'},L))}
  if(mode&&mode.startsWith('lf:'))return later(()=>lfReply(t,L));
  if(mode==='rb:when')return later(()=>rbReply(t,L));                   /* study room booking: the missing day or time */      /* Lost & Found: the missing item, place, date or email */
  if(mode==='live'&&liveSend(t,L))return;                                /* live chat: the message goes to the staff member, not to the bot */
  const ep=chatEpoch;later(()=>{if(ep===chatEpoch)respond(route(t),L,t)});     /* dropped if the user logged out in the meantime */
}
/* low confidence is logged with the question text for the "Unanswered" list in Analytics */
function respond(r,L,t){
  if(t!=null)curQ=t;          /* handlers read the course or ticket number from curQ; a second question sent quickly must not replace it */
  if(r.k==='campus'){logQ('campus');return H.campus(L,r.c)}
  if(r.k==='kb'){logQ(r.e.intent||'kb:'+r.e.id);return kbAnswer(r.e,L)}
  if(r.k==='h'){logQ(r.i);return U.role==='guest'&&PERSONAL.includes(r.i)?guestOnly(L):H[r.i](L)}
  if(r.k==='guest'){logQ(r.i);return guestOnly(L)}
  /* low confidence ("Did you mean…") or not understood: AI mode (ai.js) may answer from the knowledge base; without it, on an error or
     when the AI finds nothing, the usual reply */
  const dym=r.k==='dym',fallback=dym?()=>{logQ('dym');bot({text:trL('nlu.dym',L),acts:r.list.map(e=>[kbData(e).q[L][0],()=>respond(forEntry(e),L,t)])},L)}:()=>{logQ('fb',t);H.fb(L)};
  if(typeof aiAnswer==='function')return aiAnswer(t,L,fallback,dym?'dym':'fb');
  fallback()}
/* intents that use a student's own data; a visitor is asked to sign in instead */
/* US5: one course by its code: prerequisites, holds and seats; the office that clears a hold */
const courseDone=(A,c)=>DONE_BASE.includes(c)||A.courses.some(x=>x.c===c&&x.g&&!/^F/.test(x.g));
const courseNow=(A,c)=>A.courses.some(x=>x.c===c&&x.term==='f26');
const seatsText=(c,L)=>c.k>=c.n?trL('rc.full',L,{n:c.n}):trL('rc.seats',L,{f:c.n-c.k,n:c.n});
function holdHelp(L){const h=U.hold;if(!h)return null;
  if(h==='finance'){const of=OFFICE_INFO.finance;return{text:trL('rc.office',L,{o:of.name}),list:officeRows(of,L),after:officeState(of,L).text,acts:[[trL('cm.map',L),()=>openMap(of.room)]]}}
  return{text:trL('rc.office',L,{o:trL('sv.library',L)}),list:[trL('sv.library',L)+': '+trL('sv.library.w',L)],after:'',acts:[[trL('cm.map',L),()=>openMap('library')]]}}
function regCourse(code,L){const S=T[L],A=U.acad,c=COURSE_CAT[code],src=S.S.reg;
  const nm=code+(c?' '+c.t:COURSE_T[code]?' '+COURSE_T[code]:'');
  if(courseNow(A,code))return bot({text:trL('rc.taking',L,{c:nm}),src,fb:true},L);
  if(courseDone(A,code))return bot({text:trL('rc.done',L,{c:nm}),src,fb:true},L);
  if(!c)return bot({text:trL('rc.nf',L,{c:code,l:Object.keys(COURSE_CAT).join(', ')}),src,fb:true},L);
  const miss=c.p.filter(p=>!courseDone(A,p)),hold=U.hold&&S.holds[U.hold],full=c.k>=c.n;
  const list=[{t:c.p.length?c.p.map(p=>trL(miss.includes(p)?(courseNow(A,p)?'rc.pre.now':'rc.pre.no'):'rc.pre.ok',L,{p:p+(COURSE_T[p]?' '+COURSE_T[p]:'')})).join('; '):trL('rc.pre.none',L),cls:miss.length?'no':'yes'},
    {t:hold?trL('rc.hold',L,{h:trL('hold.'+U.hold,L)}):trL('rc.nohold',L),cls:hold?'no':'yes'},{t:seatsText(c,L),cls:full?'no':'yes'}];
  const ok=!miss.length&&!hold&&!full,why=[hold?trL('rc.w.hold',L):'',miss.length?trL('rc.w.pre',L,{p:miss.join(', ')}):'',full?trL('rc.w.full',L):''].filter(Boolean).join(' ');
  bot({title:trL('rc.title',L,{c:code,t:c.t}),text:ok?trL('rc.ok',L,{c:code}):trL('rc.no',L,{c:code})+' '+why,list,after:S.win,src,fb:true},L);
  const h=hold&&holdHelp(L);if(h)bot(Object.assign({src},h),L)}
/* US6: scholarship record (amount per month, paid on day schDay of each month) and the accepted payment methods (fictional, no bank details) */
function schNext(u){const n=clock(),d=new Date(n.getFullYear(),n.getMonth(),u.schDay);if(d<new Date(n.getFullYear(),n.getMonth(),n.getDate()))d.setMonth(d.getMonth()+1);return d}
function schLine(u,L){if(u.sch==='active'&&u.schAmt)return trL('sch.aid',L,{a:money(u.schAmt),d:dmyText(schNext(u))});return u.sch==='review'?trL('sch.rev',L):T[L].sch[u.sch]}
const payMethods=L=>[trL('pm.1',L),trL('pm.2',L),trL('pm.3',L,{r:OFFICE_INFO.finance.room,a:OFFICE_INFO.finance.open+':00',b:OFFICE_INFO.finance.close+':00'})];
/* US9: the signed-in student's classes for a day, the week or the next class, and the exams */
const tName=(id,L)=>{const e=kbKind('teacher').find(x=>x.id===id);return e?kbData(e).q[L][0]:''};
function classesOn(day){const w=day.getDay();return myCourses().flatMap(c=>(CLASS_SCHED[c]||[]).filter(x=>x.d===w).map(x=>Object.assign({c},x))).sort((a,b)=>a.a.localeCompare(b.a))}
const classLine=(x,L,day)=>(day?dayText(day,L)+' · ':'')+x.a+'–'+x.b+' · '+x.c+' '+(COURSE_T[x.c]||'')+' · '+placeText(x.room,L)+' · '+tName(x.t,L);
const mapActs=(rooms,L)=>[...new Set(rooms)].slice(0,3).map(r=>[trL('sc.map',L,{r}),()=>openMap(r)]);
/* the next class from now, or the first class on or after a given day */
function nextClass(from){const now=clock(),d0=from||today0();for(let k=0;k<14;k++){const d=addDays(d0,k),l=classesOn(d).filter(x=>from||k>0||atTime(d,x.b)>now);if(l.length)return{day:d,x:l[0]}}return null}
const SC_WHERE=/where|где|қайда|kaida|gde|which room|в какой аудитории|қай бөлме/i,SC_NEXT=/next class|next lesson|следующ|келесі сабақ/i;
function schedAnswer(L){const t=curQ,src=trL('sc.src',L),code=courseCode(t),mine=myCourses();
  if(code&&mine.includes(code)){const l=(CLASS_SCHED[code]||[]).map(x=>Object.assign({c:code},x));
    return bot({title:trL('sc.course',L,{c:code+' '+(COURSE_T[code]||'')}),list:l.map(x=>wdName(x.d,L,true)+' · '+classLine(x,L).replace(x.c+' '+(COURSE_T[x.c]||'')+' · ','')),src,acts:mapActs(l.map(x=>x.room),L),fb:true},L)}
  if(code)return bot({text:trL('sc.notmine',L,{c:code,l:mine.join(', ')}),src,fb:true},L);
  if(SC_WHERE.test(t)||SC_NEXT.test(t)){const n=nextClass();if(!n)return bot({text:trL('sc.nonext',L),src,fb:true},L);
    return bot({title:trL('sc.next',L),text:classLine(n.x,L,n.day),src,acts:mapActs([n.x.room],L),fb:true},L)}
  const r=evRange(t);
  if(r.k==='day'||r.k==='wknd'){const days=[];for(let d=new Date(r.from);d<r.to;d=addDays(d,1))days.push(d);
    const l=days.flatMap(d=>classesOn(d).map(x=>({x,d})));
    if(!l.length){const n=nextClass(r.to);return bot({text:trL('sc.none',L,{d:days.map(d=>dayText(d,L)).join(', ')}),after:n?trL('sc.nextd',L,{s:classLine(n.x,L,n.day)}):'',src,acts:n?mapActs([n.x.room],L):[],fb:true},L)}
    return bot({title:trL('sc.day',L,{d:days.map(d=>dayText(d,L)).join(', ')}),list:l.map(o=>classLine(o.x,L)),src,acts:mapActs(l.map(o=>o.x.room),L),fb:true},L)}
  const from=r.k==='next'?r.from:today0(),l=[];for(let k=0;k<7;k++){const d=addDays(from,k);classesOn(d).forEach(x=>l.push({x,d}))}
  bot({title:trL('sc.week',L,{a:dmText(from),b:dmText(addDays(from,6))}),list:l.map(o=>classLine(o.x,L,o.d)),src,acts:mapActs(l.map(o=>o.x.room),L),fb:true},L)}
function examAnswer(L){const src=trL('ex.src',L),code=courseCode(curQ),mine=myCourses(),pub=dmy(EXAM_PUB);
  const line=c=>{const e=EXAMS[c];return e?trL('ex.line',L,{c:c+' '+(COURSE_T[c]||''),d:dayText(new Date(e.date+'T00:00'),L),a:e.a,b:e.b,r:placeText(e.room,L)}):trL('ex.np1',L,{c:c+' '+(COURSE_T[c]||'')})};
  if(code){if(!mine.includes(code))return bot({text:trL('sc.notmine',L,{c:code,l:mine.join(', ')}),src,fb:true},L);
    const e=EXAMS[code];if(!e)return bot({text:trL('ex.np',L,{c:code+' '+(COURSE_T[code]||''),d:pub}),src,fb:true},L);
    return bot({title:trL('ex.title1',L,{c:code}),text:line(code),src,acts:mapActs([e.room],L),fb:true},L)}
  const miss=mine.filter(c=>!EXAMS[c]);
  bot({title:trL('ex.title',L),list:mine.map(line),after:miss.length?trL('ex.npl',L,{d:pub}):'',src,acts:mapActs(mine.filter(c=>EXAMS[c]).map(c=>EXAMS[c].room),L),fb:true},L)}
/* ---------- document requests (US12): enrollment certificate, transcript copy, student status letter; language and copies;
   ready in 3 working days; status submitted → progress → ready; staff change the status in Document requests ---------- */
const DR_TYPES=['enroll','transcript','status'],DR_NUM=/(?:^|[^\p{L}\d])DR\s?-?\s?(\d{4})(?!\d)/iu,DR_STATUS=['submitted','progress','ready'];
const DR_RE={transcript:/transcript|транскрипт|выписк|transkript/i,status:/status letter|student status|статус студента|статусе студента|студенттік мәртебе|мәртебесі туралы/i,
  enroll:/enrol|certificate|справк|анықтама|spravk|anyktama/i};
const DR_LANG={en:/in english|на английском|ағылшын|english/i,kk:/in kazakh|на казахском|қазақ тілінде|қазақша|kazakh/i,ru:/in russian|на русском|орыс тілінде|орысша|russian/i};
function drParse(t,L){const type=['transcript','status','enroll'].find(k=>DR_RE[k].test(t))||null,lang=LANGS.find(l=>DR_LANG[l].test(t))||L,c=/(\d)\s*(copies|copy|экземпляр\S*|экз\.?|дана\S*)/i.exec(t);
  return{type,lang,copies:c?Math.min(5,Math.max(1,+c[1])):1,desc:t.slice(0,200)}}
const drName=(type,L)=>trL('dr.t.'+type,L),drLang=(l,L)=>trL('dr.lng',L).split('|')[LANGS.indexOf(l)];
const myDocs=()=>(st.docs||[]).filter(x=>x.uid===U.login).sort((a,b)=>b.at-a.at);
function drStart(L,t){const o=drParse(t||'',L);
  if(!o.type)return bot({text:trL('dr.which',L),src:trL('dr.src',L),acts:DR_TYPES.map(k=>[drName(k,L),()=>drCard(Object.assign({},o,{type:k}),L)])},L);
  drCard(o,L)}
/* the confirmation card: type, language and copies can be changed before Confirm */
function drCard(o,L){const rd=workDays(clock(),3),cp=(o.copies%5)+1;
  bot({title:trL('dr.confT',L),list:[trL('dr.typeL',L,{v:drName(o.type,L)}),trL('dr.langL',L,{v:drLang(o.lang,L)}),trL('dr.copiesL',L,{v:o.copies}),trL('dr.readyL',L,{v:dayText(new Date(rd+'T00:00'),L)})],
    after:trL('dr.confQ',L),src:trL('dr.src',L),
    acts:[[trL('dr.confirm',L),()=>drMake(o,L)]].concat(LANGS.filter(l=>l!==o.lang).map(l=>[trL('dr.inlang',L,{v:drLang(l,L)}),()=>drCard(Object.assign({},o,{lang:l}),L)]),
      [[trL('dr.copiesB',L,{v:cp}),()=>drCard(Object.assign({},o,{copies:cp}),L)],[trL('lf.cancel',L),()=>bot({text:trL('dr.cancelled',L)},L)]])},L)}
function drMake(o,L){stFresh();const n=Math.max(1000,...(st.docs||[]).map(x=>x.n))+1,at=Date.now(),d={n,uid:U.login,who:U.name,type:o.type,lang:o.lang,copies:o.copies,desc:o.desc,status:'submitted',at,ready:workDays(clock(),3),upd:at};
  st.docs.push(d);save();sync();const of=OFFICE_INFO.registrar;
  bot({title:trL('dr.done',L,{n:'DR-'+n}),list:[trL('dr.typeL',L,{v:drName(d.type,L)}),trL('dr.langL',L,{v:drLang(d.lang,L)}),trL('dr.copiesL',L,{v:d.copies}),trL('dr.readyL',L,{v:dayText(new Date(d.ready+'T00:00'),L)}),trL('dr.stL',L,{v:trL('dr.st.submitted',L)})],
    after:trL('dr.track',L,{r:of.room}),src:trL('dr.src',L)},L)}
/* "Is my certificate ready?": the latest requests (or the one by its number); a ready one comes with the Registrar room and hours */
function drStatusAnswer(L){const m=DR_NUM.exec(curQ),mine=myDocs(),src=trL('dr.src',L),of=OFFICE_INFO.registrar;
  const one=d=>d.status==='ready'?bot({title:'DR-'+d.n,text:trL('dr.isready',L,{t:drName(d.type,L)}),list:officeRows(of,L),after:trL('dr.bring',L)+' '+officeState(of,L).text,src,acts:[[trL('cm.map',L),()=>openMap(of.room)]],fb:true},L)
    :bot({text:trL('dr.line',L,{n:'DR-'+d.n,t:drName(d.type,L),s:trL('dr.st.'+d.status,L),d:dayText(new Date(d.ready+'T00:00'),L)}),src,fb:true},L);
  if(m){const d=mine.find(x=>x.n===+m[1]);return d?one(d):bot({text:trL('dr.nf',L,{n:'DR-'+m[1]}),src,fb:true},L)}
  if(!mine.length)return bot({text:trL('dr.none',L),src,acts:[[trL('dr.new',L),()=>drStart(L,'')]],fb:true},L);
  const t=['transcript','status','enroll'].find(k=>DR_RE[k].test(curQ)),l=t?mine.filter(x=>x.type===t):mine;(l.length?l:mine).slice(0,3).forEach(one)}
/* staff: a status change is saved with the time and the student is notified (ready: where to pick it up) */
function setDocStatus(n,s){const d=(st.docs||[]).find(x=>x.n===n);if(!d||d.status===s||!DR_STATUS.includes(s))return false;d.status=s;d.upd=Date.now();note(d.uid,'doc',{n:d.n,s,t:d.type});save();return true}
const PERSONAL=['docreq','docstatus','sched','exams','reg','bill','adv','ticket','human','tkstatus','remoff','remon','grades','attend','loans','housing','hstatus','book','mybook'];
/* personal intents that also work for a staff account with the staff member's own data (library loans) */
const STAFF_SELF=['loans'];
const kbData=e=>e.vers.find(v=>v.n===e.vn);
/* FAQ and office entries: the bot's general answers, chat suggestions and the FAQ page */
const kbLive=()=>(st.kb||[]).filter(e=>e.status==='published'&&!KB_X.includes(e.kind));
/* published events, clubs or teachers (US21, US22) */
const kbKind=k=>(st.kb||[]).filter(e=>e.status==='published'&&e.kind===k);
/* languages that still lack a question variant or an answer; publishing is blocked while any is missing */
const kbMissing=d=>LANGS.filter(l=>!(d.q[l]||[]).some(s=>s.trim())||!(d.a[l]||'').trim());
const IT_K=['pw','wifi','portal'];
function kbAnswer(e,L){const d=kbData(e),S=T[L],lines=d.a[L].split('\n').map(s=>s.trim()).filter(Boolean),it=IT_K.includes(e.intent);
  const o={src:S.S[d.src]||'',fb:!it};if(lines.length>1)o.ol=lines;else o.text=lines[0];
  /* office entries carry the directory card; a closed office offers a ticket instead */
  const of=OFFICE_INFO[e.id];
  if(of){const s=officeState(of,L);o.list=officeRows(of,L);o.after=s.text;
    o.acts=[[trL('cm.map',L),()=>openMap(of.place||of.room)]].concat(!s.open&&U.role==='student'?[[S.mkT,()=>startTicket(L,OFFICES.includes(of.name)?of.name:null)]]:[])}
  /* US2: the password answer links to the self-service reset page and never asks for the password */
  if(e.intent==='pw'){o.after=trL('pw.never',L);o.acts=[[trL('pw.btn',L),()=>show('pwreset')]]}
  if(e.id==='offices')o.list=Object.values(OFFICE_INFO).map(x=>trL(x.place?'of.linep':'of.line',L,{n:x.name,r:x.room,w:x.place&&trL('sv.'+x.place+'.w',L),a:x.open+':00',b:x.close+':00'}));
  bot(o,L);
  /* IT self-help keeps its "Did this help?" step with a ticket for IT Support */
  if(it)later(()=>bot({text:S.helped,acts:[[S.yes,()=>bot({text:S.yesR},L)],[S.no,()=>bot({text:S.noR,acts:[[S.mkT,()=>startTicket(L,'IT Support',{t:d.q[L][0],l:lines})],[S.talk,()=>human(L)]]},L)]]},L),250)}
function officeRows(of,L){const r=CAMPUS.get(of.room);
  /* an office that is a place of the map (the Security Office) has no room number: its place and where it is */
  return(of.place?[trL('of.place',L,{p:trL('sv.'+of.place,L),w:trL('sv.'+of.place+'.w',L)})]:[trL('of.room',L,{r:of.room,b:r.b,f:r.f}),trL('cm.ent',L)+': '+trL('cm.ent.'+r.b,L)])
    .concat([trL('of.hours',L,{a:of.open+':00',b:of.close+':00'})],of.tel?[trL('of.phone',L)+': '+of.tel]:[],['Email: '+of.mail])}
/* open or closed right now (Monday to Friday, local time) */
function officeState(of,L){const now=clock(),d=now.getDay(),h=now.getHours()+now.getMinutes()/60,work=d>=1&&d<=5,t=of.open+':00';
  if(work&&h>=of.open&&h<of.close)return{open:true,text:trL('of.open',L,{t:of.close+':00'})};
  if(work&&h<of.open)return{open:false,text:trL('of.closed',L,{t})};
  const n=new Date(now);do n.setDate(n.getDate()+1);while(n.getDay()%6===0);
  return{open:false,text:trL('of.closedd',L,{d:wdName(n.getDay(),L,true),t})}}
const H={
 greet:L=>bot({text:T[L].greet},L),
 /* the student's own latest tickets only; a number from another student gets the same "not found" as a wrong number */
 tkstatus:L=>{const mine=st.tickets.filter(isMine).sort((a,b)=>b.at-a.at),m=/\b\d{4,6}\b/.exec(curQ),acts=[[trL('nav.tickets',L),()=>show('tickets')]],src=trL('nav.tickets',L);
   const upd=t=>{const r=(t.replies||[]).slice(-1)[0];return dmyText(new Date(r?r.at:t.at))};
   const line=t=>trL('tks.line',L,{n:t.n,o:t.office,s:trL('st.'+t.status,L),d:upd(t)});
   if(m){const t=mine.find(x=>x.n===+m[0]);if(!t)return bot({text:trL('tks.nf',L,{n:m[0]}),acts,src,fb:true},L);
     const r=(t.replies||[]).slice(-1)[0];return bot({text:line(t),after:r?trL('tks.reply',L,{r:r.text}):'',acts,src,fb:true},L)}
   if(!mine.length)return bot({text:trL('tks.none',L),acts:[[T[L].mkT,()=>startTicket(L)]],src,fb:true},L);
   bot({title:trL('tks.latest',L),list:mine.slice(0,3).map(line),acts,src,fb:true},L)},
 remoff:L=>{setRem(false);fillMenu();sync();bot({text:trL('rem.offc',L)},L)},
 remon:L=>{setRem(true);fillMenu();sync();bot({text:trL('rem.onc',L)},L)},
 /* US5: a course code in the question ("can I register for INF340?") checks that course; otherwise the student's planned courses with their seats */
 reg:L=>{const code=courseCode(curQ);if(code&&(COURSE_CAT[code]||/regist|enrol|тірк|регистр|запис|зарег/i.test(curQ)))return regCourse(code,L);
   const S=T[L],h=U.hold&&S.holds[U.hold];bot({title:S.regT,text:h?h[0]:S.noHold,
   list:U.courses.map(x=>{const m=/^([A-Z]+) (\d+)/.exec(x.c),c=m&&COURSE_CAT[m[1]+m[2]];return{t:fill(x.ok?S.cOk:S.cNo,{c:x.c,p:x.p})+(c?' · '+seatsText(c,L):''),cls:x.ok&&!(c&&c.k>=c.n)?'yes':'no'}}),
   after:S.win+(h?' '+h[1]:''),src:S.S.reg,fb:true},L);
   const hh=h&&holdHelp(L);if(hh)bot(Object.assign({src:S.S.reg},hh),L)},
 /* US6: the scholarship line has the award and the next payment; a balance comes with the accepted payment methods */
 bill:L=>{const S=T[L],b=U.tuition-U.paid;
   if(U.grant)return bot({text:fill(S.grant,{c:SSC}),list:S.grantL,src:S.S.bill,fb:true},L);
   bot({text:b?fill(S.bill,{b:money(b),d:dmy(U.due)}):S.billPaid,
     list:S.billL.map(x=>fill(x,{t:money(U.tuition),p:money(U.paid)})).concat(schLine(U,L)),after:b?trL('pm.short',L):'',src:S.S.bill,fb:true},L);
   if(b)bot({title:trL('pm.title',L),ol:payMethods(L),after:trL('pm.after',L),src:S.S.bill},L)},
 paym:L=>{const b=U.role==='student'&&!U.grant?U.tuition-U.paid:0;
   bot({title:trL('pm.title',L),text:b?fill(T[L].bill,{b:money(b),d:dmy(U.due)}):'',ol:payMethods(L),after:trL('pm.after',L),src:T[L].S.bill,fb:true},L)},
 /* US7: the open slots of the student's advisor; a slot named in the question ("Thursday at 2 PM") is booked if it is open */
 adv:L=>{const S=T[L],ap=myAppts(),src=S.S.adv;
   if(ap.length){return bot({text:fill(S.hasAppt,{s:fmt(ap[0].at,L)}),src,fb:true},L)}
   const req=advParse(curQ),open=advOpen(U.advisor),btn=ts=>[fmt(ts,L),()=>book(new Date(ts),L)];
   if(req!=null){
     if(!advSlots().includes(req))return bot({text:trL('adv.notslot',L,{a:U.advisor}),src,acts:open.slice(0,4).map(btn)},L);
     if(!advFree(U.advisor,req)){const nx=advNext(U.advisor,req);return bot({text:trL('adv.busy',L,{s:fmt(req,L)}),after:nx?trL('adv.next',L,{s:fmt(nx,L)}):trL('adv.none',L),src,acts:nx?[btn(nx)]:[]},L)}
     return book(new Date(req),L)}
   if(!open.length)return bot({text:trL('adv.none',L),src},L);
   bot({text:fill(S.adv,{a:U.advisor}),src,acts:open.slice(0,4).map(btn)},L)},
 /* US17: grades card from the signed-in student's own record; a course code in the question ("INF451", "inf 451") shows that course only */
 grades:L=>{const A=U.acad,code=courseCode(curQ),src=trL('gr.src',L),sum=trL('gr.sum',L,{g:A.gpa.toFixed(2),n:A.cr});
   const dl=dmy(GRADE_DL),one=code&&A.courses.find(x=>x.c===code);
   if(code&&!one)return bot({text:trL('gr.nf',L,{c:code,l:A.courses.map(x=>x.c).join(', ')}),html:gradeCard(A,A.courses,L),src,fb:true},L);
   if(one)return bot({text:one.g?trL('gr.one',L,{c:one.c+' '+one.t,g:one.g,n:one.cr}):trL('gr.npc',L,{c:one.c+' '+one.t,d:dl}),html:gradeCard(A,[one],L),src,fb:true},L);
   bot({title:trL('gr.title',L),text:sum,html:gradeCard(A,A.courses,L),after:A.courses.some(x=>!x.g)?trL('gr.dl',L,{d:dl}):'',src,fb:true},L)},
 /* US18: absences and limit of the signed-in student's current courses, all or the one named in the question */
 attend:L=>{const list=attList(U.login),code=courseCode(curQ),src=trL('att.src',L),one=code&&list.find(x=>x.c===code);
   if(code&&!one)return bot({text:trL('att.nf',L,{c:code,l:list.map(x=>x.c).join(', ')}),html:attCard(list,L),src,fb:true},L);
   if(one)return bot({text:trL('att.one',L,{c:one.c+' '+one.t,a:one.abs,l:one.lim,n:Math.max(one.left,0)}),html:attCard([one],L),after:attWarnText(one,L),src,fb:true},L);
   bot({title:trL('att.title',L),html:attCard(list,L),after:list.map(x=>attWarnText(x,L)).filter(Boolean).join(' '),src,fb:true},L)},
 /* US19: catalog search by title, author or course code; open to visitors */
 lib:L=>{const src=trL('lib.src',L),found=bookSearch(curQ);
   if(!found.length){const q=libQuery(curQ);return bot({text:q?trL('lib.nf',L,{q}):trL('lib.ask',L),src,fb:true},L)}
   if(found.length===1){const b=found[0];return bot({title:b.t,list:bookRows(b,L),src,fb:true},L)}
   bot({title:trL('lib.title',L),list:found.map(b=>({t:bookLine(b,L),cls:b.av?'yes':'no'})),src,fb:true},L)},
 /* US19: the user's own loans with due dates; overdue ones are marked and linked to the library hold */
 loans:L=>{const src=trL('ln.src',L),now=clock(),today=new Date(now.getFullYear(),now.getMonth(),now.getDate());
   const mine=LOANS.filter(x=>x.uid===U.login).map(x=>Object.assign({bk:CATALOG.find(b=>b.id===x.b),late:Math.round((today-new Date(x.due+'T00:00'))/864e5)},x)).sort((a,b)=>a.due<b.due?-1:1);
   if(!mine.length)return bot({text:trL('ln.none',L),src,fb:true},L);
   const over=mine.filter(x=>x.late>0);
   bot({title:trL('ln.title',L),list:mine.map(x=>x.late>0?{t:trL('ln.over',L,{t:x.bk.t,d:dmy(x.due),n:x.late}),cls:'no'}:trL('ln.line',L,{t:x.bk.t,d:dmy(x.due)})),
     after:over.length?trL(U.hold==='library'?'ln.hold':'ln.ret',L):'',src,fb:true},L)},
 /* US20: dormitory repair or housing request; the dormitory and room come from the student's record */
 housing:L=>{const D=U.dorm,src=trL('h.src',L);
   if(!D)return noDorm(L);
   const ty=hType(curQ);if(ty)return housingCard({desc:curQ,type:ty},L);
   bot({text:trL('h.info',L,{d:dormName(D.d,L),r:D.r}),list:myHousing().slice(0,3).map(h=>hLine(h,L)),src,acts:[[trL('h.new',L),()=>newHousing(L)]]},L)},
 hstatus:L=>{const mine=myHousing(),src=trL('h.src',L);
   if(!mine.length)return U.dorm?bot({text:trL('h.none',L),src,acts:[[trL('h.new',L),()=>newHousing(L)]]},L):noDorm(L);
   const h=mine[0];
   bot({text:trL('h.stat',L,{n:'H-'+h.n,t:trL('h.t.'+h.type,L),s:trL('h.st.'+h.status,L),u:dtL(h.upd,L)}),after:mine.length>1?trL('h.older',L):'',list:mine.slice(1,3).map(x=>hLine(x,L)),src,fb:true},L)},
 /* US21: upcoming events for a period (next 7 days, a day, the weekend, next week, all) or one event by its name; past events are never listed as upcoming */
 events:L=>{const src=trL('ev.src',L),now=clock(),hit=bestHits('event',curQ);
   if(hit.length){const e=hit[0],x=kbData(e).x;
     if(evEnd(x)<=now)return bot({text:trL('ev.past',L,{t:kbData(e).q[L][0],d:evDate(x,L)}),src,fb:true},L);
     return evCard(e,L,{fb:true})}
   const up=evUpcoming(),r=evRange(curQ),sel=up.filter(e=>{const x=kbData(e).x;return evStart(x)<r.to&&evEnd(x)>r.from});
   if(!sel.length){
     if(!up.length)return bot({text:trL('ev.noneall',L),src,fb:true},L);
     bot({text:trL('ev.none',L,{r:evRangeText(r,L)}),after:trL('ev.next',L),src,fb:true},L);return evCard(up[0],L)}
   bot({title:evRangeText(r,L,true),text:trL('ev.count',L,{n:sel.length}),src,fb:true},L);
   sel.forEach(e=>evCard(e,L))},
 /* US21: a club by name or topic ("Is there a programming club?"), or the list of clubs */
 clubs:L=>{const src=trL('cl.src',L),all=kbKind('club'),hit=bestHits('club',curQ);
   if(hit.length)return hit.forEach((e,i)=>clubCard(e,L,{fb:!i}));
   const ask=clubAsked(curQ),list=all.map(e=>{const d=kbData(e);return d.q[L][0]+' — '+clubWhen(d.x,L)});
   bot({title:trL('cl.title',L),text:ask?trL('cl.nf',L,{q:ask}):trL('cl.list',L,{n:all.length}),list,src,fb:true,
     acts:all.map(e=>[kbData(e).q[L][0],()=>clubCard(e,L)])},L)},
 /* US22: teacher by name, by course code, or the teachers of the signed-in student's own courses; never a teacher who does not teach the course */
 teacher:L=>{const t=curQ,src=trL('t.src',L),code=courseCode(t),hits=bestHits('teacher',t),my=myCourses();
   const cn=c=>c+(COURSE_T[c]?' '+COURSE_T[c]:''),many=(head,list)=>{if(list.length===1)return tCard(list[0],L,{text:head,fb:true});bot({text:head,src,fb:true},L);list.forEach(e=>tCard(e,L))};
   if(hits.length){
     if(code&&hits.every(e=>!kbData(e).x.courses.includes(code))){const tl=teachersOf(code),n=kbData(hits[0]).q[L][0];
       return tl.length?many(trL('t.no',L,{n,c:cn(code)}),tl):deanNf(trL('t.no0',L,{n,c:cn(code)}),L)}
     return hits.forEach((e,i)=>tCard(e,L,{fb:!i}))}
   if(code){const tl=teachersOf(code);if(!tl.length)return deanNf(trL('t.nfc',L,{c:cn(code)}),L);
     const mine=my.includes(code),k=mine?(tl.length>1?'t.minen':'t.mine1'):my.length&&MYQ.test(t)?'t.notmine':tl.length>1?'t.many':'t.one';
     return many(trL(k,L,{c:cn(code),n:tl.length,l:my.join(', ')}),tl)}
   const nm=teacherAsked(t);if(nm)return deanNf(trL('t.nf',L,{q:nm}),L);
   if(my.length){const tl=[...new Set(my.flatMap(teachersOf))];return many(trL('t.myall',L,{l:my.join(', ')}),tl)}
   bot({text:trL('t.ask',L),src,fb:true},L)},
 /* US23: the user's own earlier conversations (never the one being written), or those that mention a keyword */
 history:L=>{const src=trL('hi.src',L);
   if(!histOn())return bot({text:trL('hi.guest',L),src,acts:[[trL('guest.exit',L),toLogin]]},L);
   const q=histAsked(curQ),list=(q?convSearch(U.login,q):convList(U.login)).filter(c=>c.id!==curConv),all=[[trL('hi.open',L),()=>openHistory(null,q)]];
   if(!list.length)return bot({text:q?trL('hi.bnf',L,{q}):trL('hi.bnone',L),src,acts:all,fb:true},L);
   bot({title:q?trL('hi.bfound',L,{q,n:list.length}):trL('hi.blast',L),list:list.slice(0,5).map(c=>dayText(new Date(c.at),L)+' — '+convTitle(c)),src,fb:true,
     acts:list.slice(0,3).map(c=>[convTitle(c).slice(0,48),()=>openHistory(c.id,q)]).concat(all)},L)},
 /* US24: how to use voice input, Large text and High contrast; the buttons switch the settings right away */
 a11y:L=>bot({title:trL('ax.title',L),list:[trL('ax.l1',L),trL('ax.l2',L),trL('ax.l3',L)],src:trL('ax.src',L),fb:true,
   acts:[[trL('ax.large',L),()=>setA11y('large')],[trL('ax.contrast',L),()=>setA11y('contrast')]]},L),
 sched:L=>schedAnswer(L),
 exams:L=>examAnswer(L),
 /* "whom do I contact" about a problem (nlu.js nluWhoTo): steps with contacts from the directories, then a ticket. General, also for visitors;
    a student also gets the own advisor and the courses whose grades are not posted yet */
 whogr:L=>whoSteps(L,'gr'),
 whoatt:L=>whoSteps(L,'att'),
 whohs:L=>{const of=OFFICE_INFO.housing;
   bot({title:trL('wt.hs.t',L),ol:[trL('wt.hs1',L),trL('wt.hs2',L,{r:of.room}),trL('wt.hs3',L)],after:officeRows(of,L).concat(officeState(of,L).text).join(' · '),src:of.name,
     acts:[[trL('h.new',L),()=>U.role==='student'?newHousing(L):guestOnly(L)],[trL('cm.map',L),()=>openMap(of.room)]],fb:true},L)},
 whopay:L=>{const of=OFFICE_INFO.finance;
   bot({title:trL('wt.pay.t',L),ol:[trL('wt.pay1',L),trL('wt.pay2',L,{r:of.room}),trL('wt.pay3',L)],after:officeRows(of,L).concat(officeState(of,L).text).join(' · '),src:of.name,
     acts:(U.role==='student'?[[trL('wt.bal',L),()=>H.bill(L)]]:[]).concat([[T[L].mkT,()=>startTicket(L,'Finance')],[trL('cm.map',L),()=>openMap(of.room)]]),fb:true},L)},
 whosch:L=>{const of=OFFICE_INFO.registrar;
   bot({title:trL('wt.sch.t',L),ol:[trL('wt.sch1',L),trL('wt.sch2',L,{r:of.room}),trL('wt.sch3',L,{a:U.advisor||trL('wt.youradv',L)})],after:officeRows(of,L).concat(officeState(of,L).text).join(' · '),src:of.name,
     acts:[[trL('wt.tc',L),()=>{curQ='';H.teacher(L)}],[T[L].mkT,()=>startTicket(L,'Registrar')],[trL('cm.map',L),()=>openMap(of.room)]],fb:true},L)},
 /* taking an exam later or retaking it: the rules (a valid reason with a document), the Dean's Office decides, the Registrar publishes the date.
    Fictional demo rules; no deadlines or fees are given */
 examre:L=>{const d=OFFICE_INFO.deans,r=OFFICE_INFO.registrar;
   bot({title:trL('xr.title',L),ol:[trL('xr.s1',L),trL('xr.s2',L,{r:d.room}),trL('xr.s3',L,{r:r.room})],after:trL('xr.after',L),src:d.name+' · '+r.name,
     acts:[[T[L].mkT,()=>startTicket(L,'Registrar')],[trL('xr.map',L,{r:d.room}),()=>openMap(d.room)]],fb:true},L)},
 docreq:L=>drStart(L,curQ),
 docstatus:L=>drStatusAnswer(L),
 ticket:L=>startTicket(L),
 human:L=>human(L),
 rooms:L=>bot({text:trL('cm.ask',L),src:trL('cm.src',L),acts:[[trL('cm.map',L),()=>openMap()]],fb:true},L),
 campus:(L,c)=>{
   const src=trL('cm.src',L),cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
   if(c.k==='svc')return c.id?placeCard(c.id,L):bot({text:trL('cm.svc',L),src,fb:true},L);
   if(c.k==='type'){const t=c.type;
     return bot({title:trL('cm.listh',L,{t:cap(trL('cm.p.'+t,L))}),list:typeSummary(t,L),after:t==='barrel'?'':trL('cm.numnote',L),src,
       acts:[[trL('cm.map',L),()=>openMap()]],fb:true},L)}
   if(c.k==='block'){const b=c.b;   /* a block: entrance, floors, what is nearby and Show on map */
     return bot({title:trL('cm.bld',L,{b}),list:[trL('cm.ent',L)+': '+trL('cm.ent.'+b,L)].concat([3,2,1].filter(f=>[...CAMPUS.values()].some(r=>r.b===b&&r.f===f&&!r.opp)).map(f=>trL('cm.fl',L,{n:f})+': '+floorSummary(b,f,L))),
       after:NEAR[b]?trL('cm.near',L,{l:nearText(b,L)}):'',src,acts:[[trL('cm.map',L),()=>openMap(b)]],fb:true},L)}
   /* a number without the building letter: ask which building, with buttons only for rooms of the map ("D104 · E104 · F104 · G104");
      a number that no building has: the numbers of that floor, or that there are floors 1–3 only */
   if(c.k==='bare'){const n=c.n,ids=CAMPUS_BLDS.map(b=>b+n).filter(id=>CAMPUS.has(id));   /* buildings come from the map only */
     if(ids.length===1)return roomCard(ids[0],L,trL('cm.only',L,{r:ids[0],b:CAMPUS.get(ids[0]).b}));   /* one building only: its card at once */
     if(ids.length)return bot({text:trL('cm.which',L,{r:n,b:ids.join(' · ')}),src,acts:ids.map(id=>[id,()=>roomCard(id,L)])},L);
     if(n.length!==3)return bot({text:trL('cm.nf',L,{r:n}),src,fb:true},L);
     const f=+n[0],nums=[...CAMPUS.values()].filter(r=>r.b&&r.f===f&&/^[A-I]\d{3}$/.test(r.id)).map(r=>roomNum(r.id));
     if(!nums.length)return bot({text:trL('cm.nofl',L,{r:n}),src,fb:true},L);
     return bot({text:trL('cm.nobare',L,{r:n,f,a:Math.min(...nums),b:Math.max(...nums),ex:'F'+f+'05'}),src,fb:true},L)}
   c.ids.forEach(id=>{
     if(CAMPUS.has(id))return roomCard(id,L);
     const sim=similarRooms(id);
     bot({text:trL('cm.nf',L,{r:id}),after:sim.length?trL('cm.dym',L,{r:sim.join(' / ')}):'',src,
       acts:sim.length?sim.map(k=>[k,()=>roomCard(k,L)]):null,fb:true},L)})},
 fb:L=>U.role!=='student'?bot({text:trL('g.nf',L,{c:SSC}),acts:[[trL('g.faq',L),()=>show('faq')],[trL('cm.title',L),()=>openMap()]],fb:true},L):
   bot({text:fill(T[L].fb,{c:SSC}),fb:true,acts:[[T[L].mkT,()=>startTicket(L)],[T[L].talk,()=>human(L)]]},L)
};
/* course code in a question: 2–4 Latin letters and 3 digits, "INF451", "INF 451", "inf-451" (room ids such as F305 have one letter) */
function courseCode(t){const m=/(^|[^A-Za-z])([A-Za-z]{2,4})\s?-?(\d{3})(?!\d)/.exec(t||'');return m?(m[2]+m[3]).toUpperCase():null}
/* table card: course, grade, credits, then GPA and credits earned */
function gradeCard(A,list,L){
  return '<div class="tw"><table class="bt"><thead><tr><th>'+esc(trL('gr.course',L))+'</th><th>'+esc(trL('gr.grade',L))+'</th><th>'+esc(trL('gr.cr',L))+'</th></tr></thead><tbody>'+
    list.map(x=>'<tr><td><b>'+esc(x.c)+'</b> '+esc(x.t)+'<small>'+esc(trL('gr.t.'+x.term,L))+'</small></td><td>'+(x.g?'<b>'+esc(x.g)+'</b>':'<span class="no">'+esc(trL('gr.np',L))+'</span>')+'</td><td>'+x.cr+'</td></tr>').join('')+
    '</tbody></table></div><div class="kv"><span>GPA <b>'+A.gpa.toFixed(2)+'</b></span><span>'+esc(trL('gr.total',L))+' <b>'+A.cr+'</b></span></div>'}
/* ---------- housing requests (US20) ---------- */
const H_TYPES=['repair','move','other'];
const H_MOVE=/room change|change (my )?room|another room|different room|move (to|out)|roommate|пересел|сменить комнату|поменять комнату|другую комнату|другой комнат|бөлме ауыстыр|бөлмені ауыстыр|бөлмемді ауыстыр|басқа бөлме/i;
const H_REPAIR=/light|lamp|bulb|\btap\b|faucet|leak|broken|break|repair|fix|heat|radiator|socket|outlet|door|lock|window|shower|toilet|sink|drain|свет|ламп|кран|теч|протек|слома|ремонт|почин|отоплен|батаре|розетк|двер|замок|окн|душ|туалет|унитаз|раковин|жарық|шам|сынды|сынған|бұзыл|жөнде|ағып|есік|терезе|құлып/i;
/* suggested request type from the text; null when the text gives no hint */
const hType=t=>H_MOVE.test(t)?'move':H_REPAIR.test(t)?'repair':null;
const dormName=(d,L)=>trL('h.dorm',L,{n:d});
const dtL=(ts,L)=>{const x=new Date(ts);return dmyText(x)+', '+hmText(x)};
const myHousing=()=>st.housing.filter(h=>h.uid===U.login).sort((a,b)=>b.at-a.at);
const hLine=(h,L)=>trL('h.line',L,{n:'H-'+h.n,t:trL('h.t.'+h.type,L),s:trL('h.st.'+h.status,L),u:dtL(h.upd,L)});
/* a student without a dormitory cannot submit a request: explain and give the Housing Office contacts from the office directory */
function noDorm(L){const of=OFFICE_INFO.housing;
  bot({text:trL('h.nodorm',L),list:officeRows(of,L),after:officeState(of,L).text,src:trL('h.src',L),acts:[[trL('cm.map',L),()=>openMap(of.room)]],fb:true},L)}
function newHousing(L){if(!U.dorm)return noDorm(L);mode='hdesc';bot({text:trL('h.ask',L)},L);$('q').focus()}
/* confirmation card: suggested type, dormitory and room filled in; the type can be changed before confirming */
function housingCard(d,L){const D=U.dorm;if(!D)return noDorm(L);
  bot({title:trL('h.confirmT',L),list:[trL('h.typeL',L)+': '+trL('h.t.'+d.type,L),trL('h.dormL',L)+': '+dormName(D.d,L),trL('h.roomL',L)+': '+D.r,trL('h.descL',L)+': '+d.desc],
    after:trL('h.confirmQ',L),src:trL('h.src',L),
    acts:[[trL('h.confirm',L),()=>makeHousing(d,L)]].concat(H_TYPES.filter(x=>x!==d.type).map(x=>[trL('h.as',L,{t:trL('h.t.'+x,L)}),()=>housingCard({desc:d.desc,type:x},L)]),
      [[trL('h.cancel',L),()=>bot({text:trL('h.cancelled',L)},L)]])},L)}
function makeHousing(d,L){const D=U.dorm,n=Math.max(100,...st.housing.map(h=>h.n))+1,at=Date.now();
  st.housing.push({n,uid:U.login,who:U.name,dorm:D.d,room:D.r,type:d.type,desc:d.desc.slice(0,300),status:'submitted',at,upd:at});save();sync();
  bot({text:trL('h.done',L,{n:'H-'+n,t:trL('h.t.'+d.type,L),d:dormName(D.d,L),r:D.r}),after:trL('h.track',L),src:trL('h.src',L)},L)}
/* staff changes the status (submitted, progress, done): the last update time is saved and the student is notified */
function setHStatus(n,s){const h=st.housing.find(x=>x.n===n);if(!h||h.status===s)return false;
  h.status=s;h.upd=Date.now();note(h.uid,'hreq',{n:h.n,s});save();return true}
/* ---------- campus events, clubs and teachers (US21, US22) ---------- */
const pad2=n=>String(n).padStart(2,'0');
const isoDay=d=>d.getFullYear()+'-'+pad2(d.getMonth()+1)+'-'+pad2(d.getDate());
const today0=()=>{const n=clock();return new Date(n.getFullYear(),n.getMonth(),n.getDate())};
const addDays=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
/* the day of an event: a fixed date, the next such weekday (today included) or days from today */
function evDay(x){const d=today0();
  if(x.date)return new Date(x.date+'T00:00');
  if(x.wd!=null)return addDays(d,(x.wd-d.getDay()+7)%7);
  return addDays(d,x.rel||0)}
const atTime=(d,t)=>{const [h,m]=t.split(':'),x=new Date(d);x.setHours(+h,+m,0,0);return x};
const evStart=x=>atTime(evDay(x),x.a),evEnd=x=>atTime(evDay(x),x.b);
/* weekday names from the browser: 15.11.2026 is a Sunday, so 15 + d is weekday d */
/* weekday d (0 = Sunday) and month m (0 = January) from the dictionary in i18n.js, never from the browser's locale */
function wdName(d,L,long){return trL(long?'wd.long':'wd.short',L).split('|')[d]}
function monName(m,L){return trL('mon.short',L).split('|')[m]}
function dmyText(d){return pad2(d.getDate())+'.'+pad2(d.getMonth()+1)+'.'+d.getFullYear()}
function hmText(d){return pad2(d.getHours())+':'+pad2(d.getMinutes())}
/* dates are written dd.mm.yyyy in every language (the browser's Kazakh format differs between browsers) */
const dmText=d=>pad2(d.getDate())+'.'+pad2(d.getMonth()+1);
const dayText=(d,L)=>wdName(d.getDay(),L)+', '+dmText(d)+'.'+d.getFullYear();
const evDate=(x,L)=>dayText(evDay(x),L);
/* upcoming = not finished yet (an event that is on right now is still upcoming); earliest first */
const evUpcoming=()=>{const now=clock();return kbKind('event').filter(e=>evEnd(kbData(e).x)>now).sort((a,b)=>evStart(kbData(a).x)-evStart(kbData(b).x))};
/* period named in the question; "this week" is today and the next 6 days */
const DAYRE=[[1,/monday|понедельник|дүйсенбі|дуйсенби|ponedelnik|duisenbi/i],[2,/tuesday|вторник|сейсенбі|сейсенби|vtornik|seisenbi/i],
  [3,/wednesday|(^|[^а-яё])сред[уаы]([^а-яё]|$)|сәрсенбі|сарсенби|sredu|sreda|sarsenbi/i],[4,/thursday|четверг|бейсенбі|бейсенби|chetverg|beisenbi/i],
  [5,/friday|пятниц|жұма|жума|pyatnic|zhuma/i],[6,/saturday|суббот|(^|[^а-яәіңғүұқөһ])сенб[іи]|subbot|(^|[^a-z])senbi/i],[0,/sunday|воскресень|жексенбі|жексенби|voskresen|zheksenbi/i]];
const TODAYRE=/today|tonight|сегодня|бүгін|бугин|segodnya|bugin/i,TMRWRE=/tomorrow|завтра|ертең|ертен|zavtra|erten/i,WKNDRE=/weekend|выходн|демалыс|vyhodn/i,
  NEXTWRE=/next week|следующ[а-яё]* недел|келесі апта|келеси апта|kelesi apta|sleduyushch/i,THISWRE=/week|недел|апта|apta|nedel/i;
const DAYANY=t=>[TODAYRE,TMRWRE,WKNDRE,NEXTWRE,THISWRE].some(r=>r.test(t))||DAYRE.some(([,r])=>r.test(t));
function evRange(t){const d=today0();
  if(NEXTWRE.test(t)){const f=addDays(d,((8-d.getDay())%7)||7);return{k:'next',from:f,to:addDays(f,7)}}
  if(WKNDRE.test(t)){const w=d.getDay(),f=w===0||w===6?d:addDays(d,6-w);return{k:'wknd',from:f,to:addDays(f,f.getDay()===6?2:1)}}
  if(TODAYRE.test(t))return{k:'day',from:d,to:addDays(d,1)};
  if(TMRWRE.test(t))return{k:'day',from:addDays(d,1),to:addDays(d,2)};
  const wd=DAYRE.find(([,re])=>re.test(t));if(wd){const f=addDays(d,(wd[0]-d.getDay()+7)%7);return{k:'day',from:f,to:addDays(f,1)}}
  if(THISWRE.test(t))return{k:'week',from:d,to:addDays(d,7)};
  return{k:'all',from:d,to:new Date(8.64e15)}}
/* heading of the list, or the period alone for "no events in …" */
function evRangeText(r,L,head){const a=dmText(r.from),b=dmText(addDays(r.to,-1));
  if(r.k==='day')return head?trL('ev.h.day',L,{d:dayText(r.from,L)}):dayText(r.from,L);
  if(r.k==='all')return head?trL('ev.h.all',L):'';
  return head?trL('ev.h.'+r.k,L,{a,b}):a+'–'+b}
/* a place of the campus map with its type and building */
function placeText(id,L){if(PLACES.includes(id))return trL('sv.'+id,L)+' ('+trL('sv.'+id+'.w',L)+')';const r=CAMPUS.get(id);if(!r)return id;const t=trL('cm.t.'+r.t,L).toLowerCase();
  if(r.opp)return r.f?trL('pl.of',L,{r:id,t,b:r.b,f:r.f}):trL('pl.ob',L,{r:id,t,b:r.b});
  return r.barrel?trL('pl.br',L,{r:id,t,b:r.br,f:r.f}):r.f?trL('pl.f',L,{r:id,t,b:r.b,f:r.f}):trL('pl.b',L,{r:id,t,b:r.b})}
/* registrations stay inside the site: per account in the demo data, for a visitor only until the page is closed */
let guestReg=[];
const evRegs=()=>U.role==='guest'?guestReg:((st.evreg=st.evreg||{})[U.login]=st.evreg[U.login]||[]);
function evCard(e,L,o){o=o||{};const d=kbData(e),x=d.x,reg=evRegs().includes(e.id);
  bot({title:d.q[L][0],text:d.a[L],list:[trL('ev.date',L)+': '+evDate(x,L),trL('ev.time',L)+': '+x.a+'–'+x.b,trL('ev.place',L)+': '+placeText(x.place,L)]
      .concat(reg?[{t:trL('ev.youreg',L),cls:'yes'}]:[]),
    src:trL('ev.src',L),fb:!!o.fb,acts:[[trL(reg?'ev.regd':'ev.reg',L),()=>evRegister(e,L)],[trL('cm.map',L),()=>openMap(x.place)]]},L)}
function evRegister(e,L){const d=kbData(e),x=d.x,t=d.q[L][0],src=trL('ev.src',L),acts=[[trL('cm.map',L),()=>openMap(x.place)]];
  if(evEnd(x)<=clock())return bot({text:trL('ev.closed',L,{t}),src},L);
  const r=evRegs();if(r.includes(e.id))return bot({text:trL('ev.already',L,{t}),acts,src},L);
  r.push(e.id);if(U.role!=='guest')save();
  bot({text:trL('ev.ok',L,{t,d:evDate(x,L),h:x.a+'–'+x.b,p:placeText(x.place,L)}),after:U.role==='guest'?trL('ev.guest',L):'',acts,src},L)}
const clubWhen=(x,L)=>wdName(x.wd,L,true)+', '+x.a+'–'+x.b+' · '+x.place;
function clubCard(e,L,o){const d=kbData(e),x=d.x;
  bot({title:d.q[L][0],text:d.a[L],list:[trL('cl.meets',L)+': '+wdName(x.wd,L,true)+', '+x.a+'–'+x.b,trL('ev.place',L)+': '+placeText(x.place,L),trL('cl.contact',L)+': '+x.who+', '+x.mail],
    src:trL('cl.src',L),fb:!!(o&&o.fb),acts:[[trL('cm.map',L),()=>openMap(x.place)]]},L)}
/* how well a question names an entry. Events and clubs: the longest title or keyword line whose words all appear in the question.
   Teachers: the surname (last word of a name line). A degree after the name (", PhD") is ignored. Word endings and 1–2 typos are allowed ("хакатоне", "Темирбаевой", "программирования"). */
const lineWords=s=>nluToks(s).filter(w=>w.length>=3&&!NSTOP.has(w));
const nearW=(t,w)=>t===w||(w.length>=4&&t.startsWith(w)&&t.length-w.length<=5)||(w.length>=5&&Math.abs(t.length-w.length)<=2&&lev(t,w,w.length>=7?2:1)<=(w.length>=7?2:1));
/* Russian forms of a surname ending in -a: "Темирбаевой", "Темирбаеву" */
const surnameForm=(t,w)=>w.length>=5&&/а$/.test(w)&&t.startsWith(w.slice(0,-1))&&Math.abs(t.length-w.length)<=2;
function hitScore(e,toks){const d=kbData(e);let best=0;
  LANGS.forEach(l=>(d.q[l]||[]).forEach(s=>{const w=lineWords(s);if(!w.length)return;
    if(e.kind==='teacher'){const nw=lineWords(s.replace(/,\s*PhD\.?$/i,'')),sn=nw[nw.length-1];if(sn.length>=4&&toks.some(t=>nearW(t,sn)||surnameForm(t,sn)))best=1}
    else if(w.every(x=>toks.some(t=>nearW(t,x))))best=Math.max(best,w.length)}));
  return best}
function bestHits(kind,t){const toks=nluToks(t),sc=kbKind(kind).map(e=>[e,hitScore(e,toks)]).filter(x=>x[1]>0),max=Math.max(0,...sc.map(x=>x[1]));
  return sc.filter(x=>x[1]===max).map(x=>x[0])}
const topHit=(kind,t)=>{const toks=nluToks(t);return Math.max(0,...kbKind(kind).map(e=>hitScore(e,toks)))};
/* which handler, if any, a question about events, clubs or teachers goes to */
const CONSULT=/консульт|consult|konsult|кеңес бер/i;
const WHATON=/what'?s on|what is on|what is happening|what'?s happening|что (будет|проходит|интересного)|чем заняться|не болады|не өтеді|chto budet|ne bolady/i;
function kindRoute(t,q,T){const strong=q.tags.size>0;
  if(T==='teacher'||(T==='adv'&&CONSULT.test(t)&&courseCode(t)))return 'teacher';   /* "консультация по INF451"; "консультация" alone stays with the advisor */
  if(T==='events'||T==='clubs')return T;
  if(T!=='lib'&&topHit('teacher',t))return 'teacher';                                 /* a teacher's surname */
  if((!strong||T==='reg')&&!bookTitleIn(t)){const e=topHit('event',t),c=topHit('club',t);if(e||c)return e>=c?'events':'clubs'}   /* "register for the hackathon" */
  if(!strong&&WHATON.test(t)&&(DAYANY(t)||/campus|кампус|kampus/i.test(t)))return 'events';                                      /* "что будет в пятницу" */
  return null}
/* subject of a club question that matched no club ("Is there a dance club?" -> "dance") */
const CLUB_GEN=new Set('student students university campus join any there студенческий студенческие студентов студент университет кампус вступить студенттік университет кампус'.split(' ').map(nluFold));
function clubAsked(t){const w=nluAnalyze(t).words.filter(x=>!CLUB_GEN.has(x)&&!KK_LAT.has(x));if(!w.length)return null;
  const ws=t.match(/\p{L}[\p{L}'’-]*/gu)||[];return ws.filter(x=>w.includes(nluToks(x)[0])).join(' ')||w.join(' ')}
/* keyword of a history question: "what did I ask about add/drop" -> "add/drop", "add/drop туралы не сұрадым" -> "add/drop" */
function histAsked(t){const m=/(?:^|\s)(?:about|regarding|про|насч[её]т|об?)\s+(.+?)[\s?.!]*$/i.exec(t)||/^(.+?)\s+(?:туралы|жайлы|бойынша)(?:\s|$)/i.exec(t);return m?m[1].trim():null}
const teachersOf=code=>kbKind('teacher').filter(e=>kbData(e).x.courses.includes(code));
/* the signed-in student's current schedule */
const myCourses=()=>U&&U.role==='student'&&U.acad?U.acad.courses.filter(x=>x.term==='f26').map(x=>x.c):[];
const MYQ=/(^|[^\p{L}])(my|мой|моя|моего|моих|мои|моему|менің|менин|moi|moy)([^\p{L}]|$)|\p{L}(ым|ім)([^\p{L}]|$)/iu;
/* a teacher name that is not in the directory: a capitalised word not explained by any topic, or the word after "Dr" / "преподаватель" */
const T_CUE=/^(dr|prof|professor|mr|mrs|ms|профессор|доктор|преподавател\p{L}*|препод\p{L}*|учител\p{L}*|оқытушы\p{L}*|мұғалім\p{L}*|named|зовут)$/iu;
const T_GEN=new Set(('email mail почта пошта room office hours show tell give find need help hello thanks покажи скажи дай найди нужна нужен кто такой такая '+
  'спасибо здравствуйте көрсет көрсетіңіз кім қай рахмет').split(' ').map(nluFold));
function teacherAsked(t){const q=nluAnalyze(t),ws=t.match(/\p{L}[\p{L}'’-]*/gu)||[];
  for(let i=0;i<ws.length;i++){const w=ws[i],k=nluToks(w)[0];if(!k||!q.words.includes(k)||T_GEN.has(k)||courseCode(w))continue;
    if(/^\p{Lu}/u.test(w)||(i>0&&T_CUE.test(ws[i-1])))return w.replace(/['’]s$/,'')}
  return null}
const ohText=(oh,L)=>oh.map(h=>wdName(h.d,L)+' '+h.a+'–'+h.b).join(', ');
/* teacher card: courses, email, office on the map, office hours. No phone. */
function tCard(e,L,o){o=o||{};const d=kbData(e),x=d.x,r=CAMPUS.get(x.room),name=d.q[L][0];
  bot(Object.assign(o.text?{text:o.text,html:'<b class="t">'+esc(name)+'</b>'}:{title:name},{
    list:[trL('t.courses',L)+': '+x.courses.map(c=>c+(COURSE_T[c]?' '+COURSE_T[c]:'')).join(', '),'Email: '+x.mail,
      trL('t.room',L,{r:x.room,b:r?r.b:'',f:r?r.f:''}),trL('t.oh',L)+': '+ohText(x.oh,L)],
    after:d.a[L],src:trL('t.src',L),fb:!!o.fb,acts:[[trL('cm.map',L),()=>openMap(x.room)]]}),L)}
/* teacher or course not in the directory: the Dean's Office from the office directory (room, hours, email; no phone) */
function deanNf(text,L){const of=OFFICE_INFO.deans;
  bot({text,list:officeRows(of,L),after:officeState(of,L).text,src:trL('t.src',L),acts:[[trL('cm.map',L),()=>openMap(of.room)]],fb:true},L)}
/* attendance card: course, absences, limit, absences left */
function attCard(list,L){
  return '<div class="tw"><table class="bt"><thead><tr><th>'+esc(trL('gr.course',L))+'</th><th>'+esc(trL('att.abs',L))+'</th><th>'+esc(trL('att.lim',L))+'</th><th>'+esc(trL('att.left',L))+'</th></tr></thead><tbody>'+
    list.map(x=>'<tr><td><b>'+esc(x.c)+'</b> '+esc(x.t)+'</td><td>'+x.abs+'</td><td>'+x.lim+'</td><td'+(x.left<=ATT_WARN?' class="no"':'')+'>'+(x.left<0?esc(trL('att.over',L)):x.left)+'</td></tr>').join('')+
    '</tbody></table></div>'}
function attWarnText(x,L){const c=x.c+' '+x.t;
  return x.left<0?trL('att.w.over',L,{c,a:x.abs,l:x.lim}):x.left===0?trL('att.w.0',L,{c,l:x.lim}):x.left<=ATT_WARN?trL('att.w',L,{c,n:x.left,l:x.lim}):''}
/* catalog search: a course code lists that course's books; otherwise books whose title words (or an author's name) appear in the question, best match first */
const libWords=t=>nluToks(t).filter(w=>w.length>=3&&!NSTOP.has(w));
function bookSearch(t){
  const code=courseCode(t);if(code){const l=CATALOG.filter(b=>b.c===code);if(l.length)return l}
  const qw=libWords(t);if(!qw.length)return[];
  const hit=w=>qw.some(x=>x===w||(w.length>=5&&x.length>=5&&lev(x,w,1)<=1));
  const sc=CATALOG.map(b=>{const tw=libWords(b.t),th=tw.filter(hit).length,ah=nluToks(b.a).some(w=>w.length>=4&&hit(w));
    return[b,th===tw.length?10+th:th?th:ah?1:0]}).filter(x=>x[1]>0);
  const max=Math.max(0,...sc.map(x=>x[1]));return sc.filter(x=>x[1]===max).map(x=>x[0])}
const bookTitleIn=t=>{const qw=libWords(t);return CATALOG.some(b=>{const tw=libWords(b.t);return tw.length>=2&&tw.every(w=>qw.includes(w))})};
/* what the user searched for, for "not found": content words that are not library words */
const libQuery=t=>nluAnalyze(t).words.filter(w=>!KK_LAT.has(w)).join(' ');
function bookRows(b,L){return[trL('lib.author',L)+': '+b.a,trL('gr.course',L)+': '+b.c,
  b.av?{t:trL('lib.av',L,{n:b.av,m:b.n}),cls:'yes'}:{t:trL('lib.nav',L,{m:b.n,d:dmy(b.next)}),cls:'no'},trL('lib.shelf',L,{s:b.sh})]}
const bookLine=(b,L)=>b.t+' — '+b.a+' ('+b.c+'): '+(b.av?trL('lib.av',L,{n:b.av,m:b.n}):trL('lib.nav',L,{m:b.n,d:dmy(b.next)}))+' · '+trL('lib.shelf',L,{s:b.sh});
/* barrel rooms: "Barrel C, 1st floor", the hint with where the barrel is, the tooltip of a barrel on the map */
const brFloor=(r,L)=>trL('cm.brf',L,{b:r.br,f:r.f,o:r.f===1?'1st':'2nd'});
const brHint=(r,L)=>trL('cm.hint.barrel',L,{id:r.id,b:r.br,f:r.f,w:trL('cm.br.'+r.br,L)});
const brTip=(b,L)=>trL('cm.brtip',L,{b});
/* a room across the corridor from its block */
const roomOppHint=(r,L)=>r.f?trL('cm.hint.opp',L,{id:r.id,b:r.b,f:r.f}):trL('cm.hint.opp0',L,{id:r.id,b:r.b});
/* a service or separate building: description and Show on map */
function placeCard(id,L){if(id==='security')return H.lfinfo(L);   /* the Lost & Found desk: place, hours and email */
  bot({title:trL('sv.'+id,L),text:placeDesc(id,L),src:trL('cm.src',L),acts:[[trL('cm.map',L),()=>openMap(id)]],fb:true},L)}
function roomCard(id,L,note){const r=CAMPUS.get(id),rows=[];
  if(r.b)rows.push(trL('cm.building',L)+': '+r.b);
  if(r.f)rows.push(trL('cm.floor',L)+': '+r.f);
  rows.push(trL('cm.type',L)+': '+trL('cm.t.'+r.t,L)+(r.barrel?' ('+trL('cm.t.barrel',L)+')':''));
  if(r.b)rows.push(trL('cm.ent',L)+': '+trL('cm.ent.'+r.b,L));
  if(r.opp)rows.push(trL('cm.opp',L,{b:r.b}));
  if(r.b&&NEAR[r.b])rows.push(trL('cm.near',L,{l:nearText(r.b,L)}));
  const hint=r.barrel?brHint(r,L):r.opp?roomOppHint(r,L):r.f?trL('cm.hint.floor',L,{b:r.b,f:r.f,r:floorSummary(r.b,r.f,L)}):trL('cm.hint.nofloor',L,{id,b:r.b});
  bot({title:r.barrel?id+' — '+brFloor(r,L):id,text:note||'',list:rows,after:hint,src:trL('cm.src',L),acts:[[trL('cm.map',L),()=>openMap(id)]],fb:true},L)}
let presetOffice=null;
/* personal features: a visitor is asked to sign in; staff in Test assistant are told it needs a student account */
const guestOnly=L=>U.role==='staff'?bot({text:trL('test.only',L)},L):bot({text:trL('g.only',L),acts:[[trL('guest.exit',L),toLogin]]},L);
/* steps: the self-help steps the student already tried (US2), attached to the IT Support ticket */
let presetSteps=null;
function startTicket(L,office,steps){if(U.role!=='student')return guestOnly(L);presetOffice=office||null;presetSteps=steps||null;mode='desc';bot({text:T[L].tAsk},L);$('q').focus()}
function askOffice(L){
  if(presetOffice) return makeTicket(presetOffice,L);
  bot({text:T[L].tOff,acts:OFFICES.map(o=>[o,()=>makeTicket(o,L)])},L);
}
function makeTicket(o,L){
  const n=Math.max(10225,...st.tickets.map(t=>t.n))+1;
  const steps=presetSteps;presetSteps=null;
  st.tickets.unshift(Object.assign({n,uid:U.login,who:U.name,office:o,desc:pendingDesc||'—',status:'Open',at:Date.now(),priority:'medium',replies:[]},steps?{steps}:{}));save();sync();
  bot({text:fill(T[L].tDone,{n,o}),after:steps?trL('tk.stepsA',L,{t:steps.t}):'',acts:[['My tickets →',()=>show('tickets')]]},L);
}
/* the advisor's calendar: a slot is free when no student has it */
const advFree=(adv,ts)=>!st.appts.some(a=>a.with===adv&&a.at===ts);
const advOpen=adv=>advSlots().filter(ts=>advFree(adv,ts));
const advNext=(adv,ts)=>{const o=advOpen(adv);return o.find(x=>x>ts)||o[0]||null};
/* "Thursday at 2 PM", "в четверг в 14:00", "бейсенбі 14:00": the next such weekday (from tomorrow) at that time */
function advParse(t){const w=DAYRE.find(([,re])=>re.test(t)),m=RB_TIME.exec(t);if(!w||!m)return null;
  let h=+(m[1]||m[3]||m[5]);const mi=m[2]?+m[2]:0,pm=(m[4]||m[6]||'').toLowerCase();if(pm==='pm'&&h<12)h+=12;
  const d=clock();d.setHours(0,0,0,0);d.setDate(d.getDate()+(((w[0]-d.getDay()+7)%7)||7));d.setHours(h,mi,0,0);return d.getTime()}
/* booking reads the newest data of all tabs first: a slot taken a moment ago by another student is refused with the next open slot */
function book(d,L){stFresh();const S=T[L],ts=d.getTime();
  if(myAppts().length)return bot({text:fill(S.hasAppt,{s:fmt(myAppts()[0].at,L)}),src:S.S.adv},L);
  if(!advFree(U.advisor,ts)){const nx=advNext(U.advisor,ts);
    return bot({text:trL('adv.gone',L,{s:fmt(ts,L)}),after:nx?trL('adv.next',L,{s:fmt(nx,L)}):trL('adv.none',L),src:S.S.adv,acts:nx?[[fmt(nx,L),()=>book(new Date(nx),L)]]:[]},L)}
  st.appts=st.appts.filter(a=>a.who!==U.login).concat({who:U.login,name:U.name,at:ts,with:U.advisor});note(U.login,'appt',{at:d.getTime()});save();sync();
  bot({text:fill(T[L].booked,{s:fmt(d,L),a:U.advisor}),after:remOn()?'':trL('rem.offnote',L),src:T[L].S.adv},L);
}
/* "Talk to staff" (US4, US26): within the Help Desk live chat hours the student joins the queue of the staff Live chats section
   with the conversation so far; outside them the student gets a ticket instead */
function human(L){if(U.role!=='student')return guestOnly(L);
  st.events.push({k:'esc',at:Date.now()});save();      /* counted as an escalation in Analytics */
  if(!liveOn()){bot({text:trL('lc.off',L,{a:LIVE_H.open+':00',b:LIVE_H.close+':00'})},L);return startTicket(L)}
  let c=liveMine();const at=Date.now();
  if(!c){c={id:'lc'+at+Math.random().toString(36).slice(2,5),uid:U.login,who:U.name,lang:L,status:'wait',at,upd:at,hist:liveHist(),msgs:[],seen:0};st.live.push(c)}
  else{c.lang=L;c.upd=at}
  mode='live';save();sync();
  bot({text:trL('lc.queue',L),acts:[[trL('lc.end',L),()=>liveEnd(L)]]},L);
}


/* ---------- Lost & Found (US25). The desk is the Security Office, next to the exit to the street opposite block G (a place of the map).
   The bot takes what, where (a place of the campus map) and when (today, yesterday, a weekday or a date) from the message, asks for what
   is missing (no request without the place and the date) and for a visitor's email, and creates request LF-…. A found item is matched
   by type, colour, place and date. Users never see the found-items list; for a personal document nothing about it is shown, only
   "a matching document may have been found". ---------- */
/* item type: key, staff category, words in EN / RU / KK and Latin transliteration; the first match wins (headphones before phone, backpack before bag) */
const LF_TYPES=[
  ['backpack','bag',/backpack|rucksack|рюкза[кг]|ryukzak|rukzak/i],
  ['bag','bag',/(^|[^\p{L}])(bag|bags|handbag)([^\p{L}]|$)|сумк|сөмке|сомке|somke|sumk/iu],
  ['laptop','elec',/laptop|macbook|ноутбук|(^|[^\p{L}])ноут([^\p{L}]|$)|noutbuk/iu],
  ['headphones','elec',/headphone|earphone|earbud|airpods|наушник|құлаққап|кулаккап|naushnik/i],
  ['charger','elec',/charger|зарядк|зарядн|зарядтағыш|zaryadk/i],
  ['phone','elec',/phone|телефон|смартфон|айфон|telefon/i],
  ['keys','keys',/(^|[^\p{L}])keys?([^\p{L}]|$)|ключ|кілт|килт|klyuch|kilt/iu],
  ['wallet','wallet',/wallet|purse|кошел[её]к|кошельк|әмиян|амиян|hamyan|koshel/i],
  ['umbrella','other',/umbrella|зонт|қолшатыр|колшатыр|zont/i],
  ['jacket','clothing',/jacket|coat|hoodie|sweater|куртк|пальто|толстовк|худи|свитер|күрте|kurtk/i],
  ['glasses','other',/glasses|spectacles|очки|көзілдірік|ochki/i],
  ['bottle','other',/bottle|thermos|бутылк|термос|бөтелке|butylk/i],
  ['idcard','doc',/student id|id card|(^|[^\p{L}])id([^\p{L}]|$)|student card|студенческ\S*\s+(билет|карт)|студак|удостоверени|студенттік\s+(билет|карт)|куәлік|kualik|udostoverenie/iu],
  ['passport','doc',/passport|паспорт|pasport/i],
  ['document','doc',/document|документ|құжат|кужат/i]];
const LF_CATS=['bag','elec','clothing','keys','wallet','doc','other'];
const LF_COLORS=[['black',/black|ч[её]рн|chern|(^|[^\p{L}])(қара|кара|kara|qara)([^\p{L}]|$)/iu],
  ['white',/white|(^|[^\p{L}])бел(ый|ая|ое|ую|ого|ой|ые)|(^|[^\p{L}])(ақ|aq)([^\p{L}]|$)/iu],
  ['red',/(^|[^\p{L}])red([^\p{L}]|$)|красн|қызыл|кызыл|qyzyl|kyzyl/iu],
  ['blue',/blue|navy|(^|[^\p{L}])син(ий|яя|ее|юю|его|ей|ие)|голуб|(^|[^\p{L}])(көк|кок|kok)([^\p{L}]|$)/iu],
  ['green',/green|з[еи]л[её]н|жасыл|zhasyl/iu],
  ['grey',/gr[ae]y|(^|[^\p{L}])сер(ый|ая|ое|ую|ого|ой|ые)|(^|[^\p{L}])(сұр|сур|sur)([^\p{L}]|$)/iu],
  ['brown',/brown|коричнев|қоңыр|коныр|qonyr/iu],
  ['yellow',/yellow|ж[её]лт|(^|[^\p{L}])(сары|sary)([^\p{L}]|$)/iu],
  ['pink',/pink|розов|қызғылт|кызгылт/iu],
  ['silver',/silver|серебрист|күміс|кумис/iu]];
/* when: a date (21.11, 21.11.2026), the day before yesterday, yesterday, today, or the last such weekday (DAYRE) */
const LF_DBY=/day before yesterday|позавчера|алдыңғы күні|алдынгы куни|pozavchera/i,
  LF_YDAY=/yesterday|вчера|vchera|(^|[^\p{L}])(кеше|кешегі|кешеги|keshe)([^\p{L}]|$)/iu,
  LF_TDAY=/today|tonight|this (morning|afternoon|evening)|just now|сегодня|только что|бүгін|бугин|жаңа ғана|segodnya|bugin/i,
  LF_DMY=/(?:^|[^\d])(\d{1,2})[./](\d{1,2})(?:[./](\d{2,4}))?(?![\d])/;
/* the request number: "LF-1001", "lf 1001" */
const LF_NUM=/(?:^|[^\p{L}\d])LF\s?-?\s?(\d{3,5})(?!\d)/iu;
/* the kind of a Lost & Found message */
const LF_LOST=/(^|[^\p{L}])(lost|lose|missing)([^\p{L}]|$)|can'?t find my|cannot find my|left (my|it)|dropped my|потерял|потеряла|потерян|пропал|не могу найти (сво|мо)|оставил[аи]? (сво|мо)|забыл[аи]? (сво|мо)|жоғалт|жоғалды|жогалт|жогалды|жоғалған|таба алмай|ұмытып кет|zhogalt|zhogaldy|poteryal/iu;
const LF_FOUND=/(^|[^\p{L}])i (have |'ve )?found|(^|[^\p{L}])i picked up|found (a|an|someone'?s|somebody'?s)([^\p{L}]|$)|нашёл|нашел|нашла|подобрал|таптым|тауып алдым|nashel|nashla|taptym/iu;
const LF_STATUS=/been found|was (it|my \S+) found|(anyone|somebody|someone|you) found my|find my \S+ yet|status|статус|нашли|найден[аоы]?([^\p{L}]|$)|нашёлся|нашелся|нашлась|нашлось|табылды ма|табылмады ма|табылды|мәртебе|tabyldy/iu;
const LF_INFO=/lost (and|&) found|lost property|found items|бюро находок|стол находок|находки|найденные вещи|жоғалған заттар|табылған заттар|security(?! engineering)|охран|служб\S* безопасност|күзет/i;
/* topics that a "lost" question may belong to instead ("I lost my password", "lost Wi-Fi connection", "will I lose my grant") */
const LF_GEN=['lostfound','lfstatus','rooms','human','ticket','tkstatus','hours','offices','greet'];
const lfType=t=>{const m=LF_TYPES.find(([,,re])=>re.test(t||''));return m?m[0]:null};
const lfCatOf=type=>(LF_TYPES.find(x=>x[0]===type)||[])[1]||null;
const lfDoc=x=>!!x&&(x.cat==='doc'||lfCatOf(x.type)==='doc');
function lfRoute(t,q){
  if(LF_NUM.test(t))return 'lfstatus';
  const item=lfType(t),tag=q.tags.has('lostfound')||q.tags.has('lfstatus'),verb=LF_LOST.test(t)||LF_FOUND.test(t);
  if(!tag&&!(item&&verb))return null;
  if(!item&&[...q.tags.keys()].some(k=>!LF_GEN.includes(k)))return null;     /* "I lost my password": another topic, no item */
  if(q.tags.has('offices')&&lfCatOf(item)==='doc'&&!LF_NUM.test(t))return null;   /* "who can help with a lost student ID?": the office directory (US10) */
  if(LF_STATUS.test(t)||q.tags.has('lfstatus'))return 'lfstatus';
  if(LF_FOUND.test(t))return 'found';
  if(!item&&LF_INFO.test(t))return 'lfinfo';                                  /* "where is lost and found?" */
  /* a lost student ID card: first how to get a new one, then a Lost & Found request (a passport or another document is a request at once) */
  if((LF_LOST.test(t)||(item&&q.tags.has('lostfound')))&&item==='idcard')return 'idcard';
  if(LF_LOST.test(t)||(item&&q.tags.has('lostfound')))return 'lost';     /* "патерял телефон": a typo of the verb, with an item */
  return LF_INFO.test(t)?'lfinfo':null}
function lfDate(t){const d0=today0();let d=null;const m=LF_DMY.exec(t);
  if(m){const y=m[3]?(m[3].length===2?2000+ +m[3]:+m[3]):d0.getFullYear();d=new Date(y,+m[2]-1,+m[1]);if(d.getMonth()!==+m[2]-1)return null}
  else if(LF_DBY.test(t))d=addDays(d0,-2);
  else if(LF_YDAY.test(t))d=addDays(d0,-1);
  else if(LF_TDAY.test(t))d=d0;
  else{const w=DAYRE.find(([,re])=>re.test(t));if(w)d=addDays(d0,-((d0.getDay()-w[0]+7)%7))}
  return d?d>d0?{future:true}:{d:isoDay(d)}:null}
/* where: a room of the map (F305), a place of the map (canteen, library, Security Office) or a block ("block F", "корпус F") */
const LF_BLK=/(?:block|building|корпус\S*|блок\S*)\s*([D-IЕНІ])(?![\p{L}\d])|(?:^|[^\p{L}\d])([D-IЕНІ])\s*(?:block|building|корпус\S*|блок\S*)/iu;
function lfPlace(t){const ids=roomTokens(t,false).filter(id=>CAMPUS.has(id));if(ids.length)return ids[0];
  const p=placeOf(t);if(p)return p;
  const m=LF_BLK.exec(t);return m?'blk:'+(m[1]||m[2]).toUpperCase().replace(/[ЕНІ]/,c=>HOMO[c]):null}
const lfPlaceText=(p,L)=>p.startsWith('blk:')?trL('lf.blk',L,{b:p.slice(4)}):placeText(p,L);
/* the blocks a place belongs to or is next to, for "near the same place" */
const lfArea=p=>p.startsWith('blk:')?[p.slice(4)]:CAMPUS.has(p)?[CAMPUS.get(p).b].filter(Boolean):Object.keys(NEAR).filter(b=>NEAR[b].includes(p));
const lfWhat=(x,L)=>{const t=x.type?trL('lf.t.'+x.type,L):x.what||'';return x.color?trL('lf.wc',L,{t,c:trL('lf.c.'+x.color,L)}):t};
const lfWords=s=>nluToks(s||'').filter(w=>w.length>=3&&!NSTOP.has(w));
/* how well a found item fits a lost-item request: the type is required (backpack and bag are close; without a known type, a shared word),
   a different colour or an item found before the loss (or 30+ days later) rules it out; same colour +2, same place +2, same block +1 */
const LF_REL={backpack:'bag',bag:'backpack'},LF_MIN=4;
function lfScore(r,i){
  if(r.status==='returned'||i.status==='returned'||(i.req&&i.req!==r.n))return 0;
  const ty=r.type&&i.type?(r.type===i.type?3:LF_REL[r.type]===i.type?2:0):lfWords(r.what||'').some(w=>lfWords(i.what).includes(w))?2:0;
  if(!ty||(r.color&&i.color&&r.color!==i.color)||i.date<r.date||(new Date(i.date)-new Date(r.date))/864e5>30)return 0;
  const pl=r.place===i.place?2:lfArea(r.place).some(b=>lfArea(i.place).includes(b))?1:0;
  return ty+(r.color&&r.color===i.color?2:0)+pl}
const lfMatches=r=>st.lf.items.map(i=>[i,lfScore(r,i)]).filter(x=>x[1]>=LF_MIN).sort((a,b)=>b[1]-a[1]).map(x=>x[0]);
const lfOwners=i=>st.lf.reqs.filter(r=>r.status==='open').map(r=>[r,lfScore(r,i)]).filter(x=>x[1]>=LF_MIN).sort((a,b)=>b[1]-a[1]).map(x=>x[0]);
/* the owner is told once per item, in the notification bell (students); nothing about a document is in the text */
function lfNotify(r,i){if(!r.uid||(r.nt||[]).includes(i.id))return;(r.nt=r.nt||[]).push(i.id);note(r.uid,'lf',{n:r.n,doc:lfDoc(i)||lfDoc(r)});save()}
let lfDraft=null,lfAsk=null,guestLf=[];       /* guestLf: a visitor's requests, until the page is closed */
const lfMine=()=>st.lf.reqs.filter(r=>U.role==='guest'?r.uid==null&&guestLf.includes(r.n):r.uid===U.login).sort((a,b)=>b.at-a.at);
function lfParse(t){const c=LF_COLORS.find(([,re])=>re.test(t)),d=lfDate(t);
  return{type:lfType(t),color:c?c[0]:null,place:lfPlace(t),date:d&&d.d||null,future:!!(d&&d.future)}}
function lfStart(L,t){const p=lfParse(t||'');lfDraft={type:p.type,what:null,color:p.color,place:p.place,date:p.date,desc:(t||'').slice(0,200),bad:p.future&&p.place?'future':null};lfNext(L)}
const lfStop=L=>[trL('lf.cancel',L),()=>{lfDraft=null;mode=null;bot({text:trL('lf.cancelled',L)},L)}];
const LF_QUICK=['canteen','library','print','market','tennis','mainexit'];
/* ask for the first missing field; the request is created only with the item, the place, the date and a contact */
function lfNext(L){const d=lfDraft,src=trL('lf.src',L),bad=d.bad;d.bad=null;
  if(!d.type&&!d.what){mode='lf:what';return bot({text:trL('lf.askWhat',L),src,acts:[lfStop(L)]},L)}
  if(!d.place){mode='lf:place';return bot({text:bad==='place'?trL('lf.badPlace',L,{q:d.badQ}):trL('lf.askPlace',L),after:trL('lf.need',L),src,
    acts:LF_QUICK.map(id=>[trL('sv.'+id,L),()=>lfSet({place:id},L)]).concat([lfStop(L)])},L)}
  if(!d.date){mode='lf:date';const t0=today0();return bot({text:trL(bad==='future'?'lf.future':bad==='date'?'lf.badDate':'lf.askDate',L),after:trL('lf.need',L),src,
    acts:[[trL('lf.today',L),()=>lfSet({date:isoDay(t0)},L)],[trL('lf.yday',L),()=>lfSet({date:isoDay(addDays(t0,-1))},L)],lfStop(L)]},L)}
  if(U.role==='guest'&&!d.mail){mode='lf:mail';return bot({text:trL(bad==='mail'?'lf.badMail':'lf.askMail',L),src,acts:[lfStop(L)]},L)}
  mode=null;lfCreate(L)}
function lfSet(o,L){if(!lfDraft)return;Object.assign(lfDraft,o);lfNext(L)}
const LF_CANCEL=/^(cancel|stop|отмена|отменить|стоп|не надо|болдырмау|тоқтат)/i,MAIL_ANY=/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
/* step-by-step scenarios (Lost & Found, study room booking, ticket and housing descriptions) wait for an answer. A message that looks like
   a new question leaves the scenario and is answered instead: it ends with "?", starts with a question word or ends with a Kazakh
   question particle, or nlu.js routes it confidently to another topic. "Есть ли дресс-код?" while the bot waits for a place is a question.
   got: the message already gives the field the step asks for (then it is an answer); free: a free-text description, which leaves the
   scenario only as a clear question with a confident answer; own(r): routes that belong to the scenario itself */
const NEWQ=/\?\s*$|^(where|what|how|when|who|which|why|can|could|is|are|do|does|will|should|есть ли|где|как|когда|что|кто|какой|какая|какое|какие|почему|зачем|можно|сколько|нужно ли|қайда|қалай|қашан|кім|қандай|неге|қанша)(\s|$)|(^|\s)(ма|ме|ба|бе|па|пе)\s*$/i;
function stepNew(t,got,free,own){if(got)return null;
  const r=route(t),sure=r.k!=='fb'&&r.k!=='dym';if(own&&own(r))return null;
  /* without a question mark or word, another topic needs a topic word of nlu.js ("забыл пароль"); a campus answer or a loose match with
     an entry is not enough: "somewhere near the stairs" answers "where did you lose it?" */
  const q=NEWQ.test(t.trim());return(free?q&&sure:q||(sure&&r.k!=='campus'&&nluAnalyze(t).tags.size>0))?r:null}
/* the answer to a question of the bot: it may also bring other fields ("in the canteen yesterday") */
const LF_OWN=r=>r.k==='h'&&['lost','found','lfstatus','lfinfo','idcard'].includes(r.i);
function lfReply(t,L){const step=mode.slice(3),d=lfDraft;mode=null;
  if(LF_CANCEL.test(t.trim())){lfDraft=null;lfAsk=null;return bot({text:trL('lf.cancelled',L)},L)}
  /* another question instead of the missing field ("Есть ли дресс-код?" while the bot waits for the place): drop the draft and answer it */
  const p=step==='mail'||step==='gmail'?null:lfParse(t);
  const got=step==='mail'||step==='gmail'?MAIL_ANY.test(t.trim()):step==='what'?p.type:step==='place'?p.place:p.date||p.future;
  const nq=stepNew(t,got,false,LF_OWN);if(nq){lfDraft=null;lfAsk=null;return respond(nq,L,t)}
  if(step==='gmail')return lfGuestMail(t,L);
  if(!d)return;
  if(step==='mail'){const m=t.trim();if(MAIL_ANY.test(m))d.mail=m.toLowerCase();else d.bad='mail';return lfNext(L)}
  if(p.type)d.type=p.type;else if(step==='what'&&!d.type)d.what=t.trim().slice(0,60);
  if(p.color&&!d.color)d.color=p.color;
  if(p.place)d.place=p.place;else if(step==='place'){d.bad='place';d.badQ=t.trim().slice(0,40)}
  if(p.date)d.date=p.date;else if(step==='date')d.bad=p.future?'future':'date';
  lfNext(L)}
function lfCreate(L){const d=lfDraft;lfDraft=null;const n=Math.max(1000,...st.lf.reqs.map(r=>r.n))+1,at=Date.now(),N='LF-'+n,src=trL('lf.src',L),guest=U.role==='guest';
  const r={n,uid:uidOf(),who:guest?null:U.name,mail:guest?d.mail:U.mail,type:d.type,what:d.what,color:d.color,place:d.place,date:d.date,desc:d.desc||'',status:'open',item:null,at,lang:L};
  st.lf.reqs.push(r);if(guest)guestLf.push(n);save();sync();
  bot({title:trL('lf.done',L,{n:N}),list:[trL('lf.what',L,{v:lfWhat(r,L)}),trL('lf.where',L,{v:lfPlaceText(r.place,L)}),trL('lf.when',L,{v:dmy(r.date)}),
      trL(guest?'lf.contact':'lf.contacta',L,{v:r.mail})],
    after:trL(guest?'lf.trackg':'lf.track',L,{n:N}),src,acts:[[trL('cm.map',L),()=>openMap('security')]]},L);
  const m=lfMatches(r)[0];if(m){lfNotify(r,m);lfFoundMsg(r,m,L)}}
/* "a similar item has been found": the office, its place, hours and what to bring. A document: only that one may have been found */
function lfFoundMsg(r,i,L){const of=OFFICE_INFO.security,doc=lfDoc(i)||lfDoc(r);
  bot({title:'LF-'+r.n,text:doc?trL('lf.matchDoc',L):trL('lf.match',L,{v:lfWhat(r,L)}),list:officeRows(of,L),after:(doc?'':trL('lf.bring',L)+' ')+officeState(of,L).text,
    src:trL('lf.src',L),acts:[[trL('cm.map',L),()=>openMap('security')]],fb:true},L)}
function lfStatus(r,L){const N='LF-'+r.n,v=lfWhat(r,L),src=trL('lf.src',L);
  if(r.status==='returned')return bot({text:trL('lf.ret',L,{n:N,v,d:dmy(r.ret)}),src,fb:true},L);
  const i=(r.item&&st.lf.items.find(x=>x.id===r.item))||lfMatches(r)[0];
  if(i){lfNotify(r,i);return lfFoundMsg(r,i,L)}
  bot({text:trL('lf.open',L,{n:N,v,p:lfPlaceText(r.place,L),d:dmy(r.date)}),src,fb:true},L)}
/* a visitor's request from another visit: shown after the email given with it */
function lfGuestMail(t,L){const r=st.lf.reqs.find(x=>x.n===lfAsk&&x.uid==null);lfAsk=null;
  if(r&&r.mail===t.trim().toLowerCase()){guestLf.push(r.n);return lfStatus(r,L)}
  bot({text:trL('lf.gbad',L,{n:'LF-'+(r?r.n:'')}),src:trL('lf.src',L)},L)}
Object.assign(H,{
  lost:L=>lfStart(L,curQ),
  /* lost student ID card: check Lost & Found, then a new card at Student Affairs (what to bring); fictional, no fees or deadlines */
  idcard:L=>{const of=OFFICE_INFO.affairs,q=curQ;
    bot({title:trL('id.title',L),ol:[trL('id.s1',L),trL('id.s2',L,{r:of.room}),trL('id.s3',L)],list:officeRows(of,L),after:officeState(of,L).text,src:of.name+' · '+trL('lf.src',L),
      acts:[[trL('lf.report',L),()=>lfStart(L,q)],[trL('cm.map',L),()=>openMap(of.room)]],fb:true},L)},
  found:L=>{const of=OFFICE_INFO.security;bot({text:trL('lf.found',L),list:officeRows(of,L),after:trL('lf.foundDoc',L)+' '+officeState(of,L).text,src:trL('lf.src',L),
    acts:[[trL('cm.map',L),()=>openMap('security')]],fb:true},L)},
  lfinfo:L=>{const of=OFFICE_INFO.security;bot({title:trL('sv.security',L),text:trL('lf.info',L),list:officeRows(of,L),after:officeState(of,L).text,src:trL('lf.src',L),
    acts:[[trL('lf.report',L),()=>lfStart(L,'')],[trL('cm.map',L),()=>openMap('security')]],fb:true},L)},
  lfstatus:L=>{const m=LF_NUM.exec(curQ),mine=lfMine(),src=trL('lf.src',L),rep=[[trL('lf.report',L),()=>lfStart(L,'')]];
    if(m){const n=+m[1],r=mine.find(x=>x.n===n);if(r)return lfStatus(r,L);
      /* another user's number gets the same answer as a wrong number; a visitor's own request from an earlier visit asks for its email */
      if(U.role==='guest'&&st.lf.reqs.some(x=>x.n===n&&x.uid==null)){lfAsk=n;mode='lf:gmail';return bot({text:trL('lf.gmail',L,{n:'LF-'+n}),src},L)}
      return bot({text:trL('lf.nf',L,{n:'LF-'+n}),src,acts:rep,fb:true},L)}
    if(!mine.length)return bot({text:trL('lf.none',L),src,acts:rep,fb:true},L);
    mine.slice(0,3).forEach(r=>lfStatus(r,L))}});
/* staff (Lost & Found section): add a found item; the owners of matching requests are notified */
function lfAddItem(o){const id=Math.max(2000,...st.lf.items.map(i=>i.id))+1,type=lfType(o.what),c=LF_COLORS.find(([,re])=>re.test(o.what));
  const i={id,what:o.what.trim().slice(0,120),type,cat:o.cat||lfCatOf(type)||'other',color:o.color||(c?c[0]:null),place:o.place,date:o.date,status:'stored',req:null,at:Date.now(),by:U?U.full:''};
  st.lf.items.push(i);const own=lfOwners(i);own.forEach(r=>lfNotify(r,i));save();return{i,own}}
function lfLink(n,id){const r=st.lf.reqs.find(x=>x.n===n),i=st.lf.items.find(x=>x.id===id);if(!r||!i||r.status==='returned'||i.status==='returned'||(i.req&&i.req!==n))return false;
  const old=r.item&&r.item!==id&&st.lf.items.find(x=>x.id===r.item);if(old){old.status='stored';old.req=null}
  r.item=id;r.status='found';i.req=n;i.status='linked';lfNotify(r,i);save();return true}
function lfReturn(n){const r=st.lf.reqs.find(x=>x.n===n);if(!r||r.status==='returned')return false;
  r.status='returned';r.ret=isoDay(today0());const i=r.item&&st.lf.items.find(x=>x.id===r.item);if(i)i.status='returned';save();return true}
function lfReturnItem(id){const i=st.lf.items.find(x=>x.id===id);if(!i||i.status==='returned')return false;if(i.req)return lfReturn(i.req);i.status='returned';save();return true}

/* ---------- live chat with staff (US4, US26). "Talk to staff" puts the student in the queue of the staff Live chats section with the
   conversation so far and the student's language. Messages travel through the shared browser storage (localStorage), so a staff tab and
   a student tab update each other. Outside the Help Desk live chat hours the student gets a ticket instead (US4 scenario 2). ---------- */
const LIVE_H={open:9,close:18};      /* Monday to Friday */
function liveHours(){const n=clock(),d=n.getDay(),h=n.getHours()+n.getMinutes()/60;return d>=1&&d<=5&&h>=LIVE_H.open&&h<LIVE_H.close}
const liveOn=()=>!!st.liveDemo||liveHours();      /* staff can switch on "treat now as working hours" for the demo */
const liveMine=()=>U&&U.role==='student'&&st.live?st.live.find(c=>c.uid===U.login&&c.status!=='closed')||null:null;
/* the conversation before the handover, as plain text: the student's questions and the bot's answers */
function liveHist(){const text=r=>{const c=r.cloneNode(true);c.querySelectorAll('.av,.acts,.fb,.src').forEach(x=>x.remove());c.querySelectorAll('li,.t').forEach(x=>x.append(' '));return c.textContent.replace(/\s+/g,' ').trim()};
  return[...$('log').querySelectorAll('.row:not(.typing)')].slice(-16).map(r=>({me:r.classList.contains('me'),t:text(r).slice(0,400)})).filter(x=>x.t)}
function liveSend(t,L){const c=liveMine();if(!c){mode=null;return false}
  c.msgs.push({by:'s',t:t.slice(0,1000),at:Date.now()});if((t.match(/\p{L}{2,}/gu)||[]).length>=2)c.lang=L;   /* "ok" does not change the student's language */
  c.upd=Date.now();save();return true}
/* the student's tab shows what staff wrote since the last look (also after a reload or a new sign-in) */
function liveSync(){if(!U||U.role!=='student'||!st.live)return;
  const c=st.live.filter(x=>x.uid===U.login&&(x.seen||0)<x.msgs.length).sort((a,b)=>b.upd-a.upd)[0];if(!c)return;
  const L=c.lang||ui,list=c.msgs.slice(c.seen||0);c.seen=c.msgs.length;
  list.forEach(m=>{if(m.by==='t')botNow({text:m.t,staff:true},L);else if(m.by==='j')sys(T[L].joined);else if(m.by==='x'){sys(trL('lc.closedS',L));if(!liveMine()&&mode==='live')mode=null}});
  save()}
function liveLeave(){const c=liveMine();if(!c)return false;c.status='closed';c.msgs.push({by:'xs',at:Date.now()});c.seen=c.msgs.length;c.upd=Date.now();save();return true}
function liveEnd(L){liveLeave();mode=null;bot({text:trL('lc.ended',L)},L)}
/* staff: join, reply (joins a waiting chat first), close */
function liveJoin(id){const c=st.live.find(x=>x.id===id);if(!c||c.status!=='wait')return false;c.status='active';c.staff=U.full;c.msgs.push({by:'j',at:Date.now()});c.upd=Date.now();save();return true}
function liveReply(id,t){const c=st.live.find(x=>x.id===id),s=String(t||'').trim();if(!c||c.status==='closed'||!s)return false;
  if(c.status==='wait')liveJoin(id);c.msgs.push({by:'t',t:s.slice(0,2000),at:Date.now()});c.upd=Date.now();save();return true}
function liveClose(id){const c=st.live.find(x=>x.id===id);if(!c||c.status==='closed')return false;c.status='closed';c.msgs.push({by:'x',at:Date.now()});c.upd=Date.now();save();return true}
/* reply templates (US26): all three languages are required; a template is inserted in the student's language */
const tplMissing=d=>LANGS.filter(l=>!String(d.title[l]||'').trim()||!String(d.text[l]||'').trim());
function tplSave(id,d){const miss=tplMissing(d);if(miss.length)return miss;
  const clean=f=>Object.fromEntries(LANGS.map(l=>[l,String(d[f][l]).trim()])),e=id&&st.tpl.find(x=>x.id===id),at=Date.now();
  if(e)Object.assign(e,{title:clean('title'),text:clean('text'),at,by:U.full});else st.tpl.push({id:'t'+at,title:clean('title'),text:clean('text'),at,by:U.full});
  save();return[]}
function tplDelete(id){const i=st.tpl.findIndex(x=>x.id===id);if(i<0)return false;st.tpl.splice(i,1);save();return true}
/* search in the titles and texts of all three languages ("password" finds "Password reset"); title matches first */
function tplSearch(q){const s=String(q||'').trim().toLowerCase(),n=nluNorm(s);if(!s)return st.tpl.slice();
  const has=x=>x.toLowerCase().includes(s)||(!!n&&nluNorm(x).includes(n));
  return st.tpl.map(t=>[t,has(LANGS.map(l=>t.title[l]).join(' '))?2:has(LANGS.map(l=>t.text[l]).join(' '))?1:0]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]).map(x=>x[0])}
const tplText=(t,L,name)=>t.text[L].replace(/\{name\}/g,name||'').replace(/,\s*!/g,'!');

/* ---------- study room booking (US27). The bot takes the number of people, the day and the time (and a room, if named) from the message,
   offers the free rooms that are big enough, and books after a confirmation. At the confirmation the newest data of every tab is read again,
   so two students who chose the same room and time in different tabs cannot both book it. A student has at most 2 active bookings. ---------- */
const RB_OPEN=9,RB_CLOSE=20,RB_MAX=2,RB_DUR=2;
const RB_VERB=/book|reserv|заброн|брон|брондау|брондағ|bron/i;
const RB_NUM=/(\d{1,2})\s*-?\s*(people|persons|person|students|of us|человек\S*|чел([^\p{L}]|$)|людей|студент\S*|адам\S*|кісі\S*|adam\S*)/iu,RB_GRP=/group of (\d{1,2})/i;
const RB_RANGE=/(\d{1,2})[:.](\d{2})\s*[–—-]\s*(\d{1,2})[:.](\d{2})/,RB_HRS=/(\d)\s*(?:hours?|hrs?|час\S*|сағат\S*)/i;
const RB_TIME=/(\d{1,2}):(\d{2})|(?:^|[^\p{L}])(?:at|в|к|с|from|сағат)\s*(\d{1,2})(?:\s*(am|pm))?(?![\d:.])|(?:^|[^\d])(\d{1,2})\s*(am|pm)/iu;
const RB_DAT=/day after tomorrow|послезавтра|арғы күні|бүрсігүні|bursigүni|poslezavtra/i;
const RB_ROOM=/(?:^|[^\p{L}\d])(?:(L)\s?-?\s?(\d{3})|(I)\s?-?\s?(209|309))(?!\d)/iu;
const rbRoomIn=t=>{const m=RB_ROOM.exec(t||'');return m?(m[1]?'L-'+m[2]:'I'+m[4]):null};
const rbRoomOf=id=>STUDY_ROOMS.find(r=>r.id===id)||null;
const rbHH=h=>pad2(h)+':00';
const rbPlace=(r,L)=>r.id.startsWith('L-')?trL('rb.lib',L,{f:r.fl}):placeText(r.id,L);
const rbMap=r=>r.id.startsWith('L-')?'library':r.id;
const rbEndAt=b=>atTime(new Date(b.date+'T00:00'),rbHH(b.to));
/* active = not cancelled and not over yet */
const rbActive=uid=>(st.rooms||[]).filter(b=>b.uid===uid&&b.status==='active'&&rbEndAt(b)>clock()).sort((a,b)=>(a.date+pad2(a.from)).localeCompare(b.date+pad2(b.from)));
const rbFree=(room,date,from,to)=>!(st.rooms||[]).some(b=>b.room===room&&b.date===date&&b.status==='active'&&b.from<to&&from<b.to);
const rbFit=(n,date,from,to,not)=>STUDY_ROOMS.filter(r=>r.cap>=n&&r.id!==not&&rbFree(r.id,date,from,to)).sort((a,b)=>a.cap-b.cap);
const rbPast=(date,from)=>atTime(new Date(date+'T00:00'),rbHH(from))<=clock();
/* the nearest free time for the same group (and room, if given): the same day closest to the asked hour first, then the next 6 days */
function rbNearest(n,date,from,dur,room){const d0=new Date(date+'T00:00');
  for(let k=0;k<7;k++){const day=isoDay(addDays(d0,k)),hs=[];for(let h=RB_OPEN;h+dur<=RB_CLOSE;h++)if(!(k===0&&h===from))hs.push(h);
    if(k===0)hs.sort((a,b)=>Math.abs(a-from)-Math.abs(b-from)||a-b);
    for(const h of hs){if(rbPast(day,h))continue;const r=STUDY_ROOMS.filter(x=>x.cap>=n&&(!room||x.id===room)&&rbFree(x.id,day,h,h+dur)).sort((a,b)=>a.cap-b.cap)[0];
      if(r)return{room:r.id,date:day,from:h,to:h+dur,n}}}
  return null}
function rbDate(t){const d0=today0();
  if(RB_DAT.test(t))return isoDay(addDays(d0,2));
  if(TMRWRE.test(t))return isoDay(addDays(d0,1));
  if(TODAYRE.test(t))return isoDay(d0);
  const m=LF_DMY.exec(t.replace(RB_RANGE,' ').replace(/\d{1,2}:\d{2}/g,' '));
  if(m){const y=m[3]?(m[3].length===2?2000+ +m[3]:+m[3]):d0.getFullYear(),d=new Date(y,+m[2]-1,+m[1]);if(d.getMonth()===+m[2]-1)return isoDay(d)}
  const w=DAYRE.find(([,re])=>re.test(t));return w?isoDay(addDays(d0,(w[0]-d0.getDay()+7)%7)):null}
function rbParse(t){const o={n:null,date:rbDate(t),from:null,to:null,dur:null,room:rbRoomIn(t)};
  const n=RB_NUM.exec(t)||RB_GRP.exec(t);if(n)o.n=+n[1];
  const r=RB_RANGE.exec(t);
  if(r){o.from=+r[1];o.to=+r[3]}
  else{const m=RB_TIME.exec(t);if(m){let h=+(m[1]||m[3]||m[5]);const pm=(m[4]||m[6]||'').toLowerCase();if(pm==='pm'&&h<12)h+=12;if(pm==='am'&&h===12)h=0;o.from=h}
    const d=RB_HRS.exec(t);if(d)o.dur=+d[1]}
  return o}
let rbDraft=null;
const rbStop=L=>[trL('lf.cancel',L),()=>{rbDraft=null;mode=null;bot({text:trL('rb.cancelled',L)},L)}];
const rbLine=(b,L)=>trL('rb.line',L,{r:b.room,p:rbPlace(rbRoomOf(b.room),L),d:dayText(new Date(b.date+'T00:00'),L),a:rbHH(b.from),b:rbHH(b.to),n:b.n});
const rbOpenList=L=>[trL('rb.mine',L),()=>show('bookings')];
function rbStart(L,t){const p=rbParse(t||'');rbDraft=Object.assign(p,{bad:null});rbNext(L)}
/* the first missing or wrong field is asked for; then the free rooms are offered */
function rbNext(L){const d=rbDraft,src=trL('rb.src',L),bad=d.bad;d.bad=null;
  const act=rbActive(U.login);
  if(act.length>=RB_MAX){rbDraft=null;mode=null;return bot({text:trL('rb.max',L,{n:RB_MAX}),list:act.map(b=>rbLine(b,L)),src,acts:[rbOpenList(L)]},L)}
  if(d.to==null&&d.from!=null)d.to=d.from+(d.dur||RB_DUR);
  const hoursOk=d.from!=null&&d.from>=RB_OPEN&&d.to<=RB_CLOSE&&d.to>d.from&&d.to-d.from<=3;
  if(!d.date||d.from==null||!hoursOk||rbPast(d.date,d.from)){
    const k=!bad&&d.from!=null&&!hoursOk?'rb.badHours':!bad&&d.date&&d.from!=null&&rbPast(d.date,d.from)?'rb.past':bad?'rb.badWhen':'rb.askWhen';
    if(d.from!=null&&(!hoursOk||(d.date&&rbPast(d.date,d.from)))){d.from=d.to=null}
    mode='rb:when';return bot({text:trL(k,L,{a:rbHH(RB_OPEN),b:rbHH(RB_CLOSE)}),src,acts:[rbStop(L)]},L)}
  mode=null;const n=d.n||2,o={n,date:d.date,from:d.from,to:d.to,room:d.room},nd=d.n?'':trL('rb.ndef',L,{n});
  if(d.room){const r=rbRoomOf(d.room);
    if(!r)return bot({text:trL('rb.notroom',L,{r:d.room}),list:STUDY_ROOMS.map(x=>rbRoomLine(x,L)),src},L);
    if(r.cap<n)return rbAlt(L,trL('rb.small',L,{r:r.id,c:r.cap,n}),o);
    if(!rbFree(r.id,o.date,o.from,o.to))return rbAlt(L,trL('rb.busy',L,{r:r.id,d:rbWhen(o,L)}),o);
    return rbAsk(o,L)}
  const rooms=rbFit(n,o.date,o.from,o.to);
  if(!rooms.length)return rbAlt(L,trL('rb.none',L,{n,d:rbWhen(o,L)}),o);
  bot({title:trL('rb.freeT',L,{n,d:rbWhen(o,L)}),list:rooms.map(r=>rbRoomLine(r,L)),after:nd,src,
    acts:rooms.slice(0,4).map(r=>[trL('rb.pick',L,{r:r.id,c:r.cap}),()=>rbAsk(Object.assign({},o,{room:r.id}),L)]).concat([rbStop(L)])},L)}
const rbWhen=(o,L)=>dayText(new Date(o.date+'T00:00'),L)+', '+rbHH(o.from)+'–'+rbHH(o.to);
const rbRoomLine=(r,L)=>trL('rb.room',L,{r:r.id,c:r.cap,p:rbPlace(r,L)});
/* the room is taken (or too small): another free room at the same time, or the nearest free time */
function rbAlt(L,text,o){const src=trL('rb.src',L),other=rbFit(o.n,o.date,o.from,o.to,o.room);
  if(other.length)return bot({text,after:trL('rb.other',L),list:other.slice(0,3).map(r=>rbRoomLine(r,L)),src,
    acts:other.slice(0,3).map(r=>[trL('rb.pick',L,{r:r.id,c:r.cap}),()=>rbAsk(Object.assign({},o,{room:r.id}),L)])},L);
  const near=rbNearest(o.n,o.date,o.from,o.to-o.from,null);
  if(near)return bot({text,after:trL('rb.near',L,{r:near.room,d:rbWhen(near,L)}),src,acts:[[trL('rb.pickAt',L,{r:near.room,d:rbWhen(near,L)}),()=>rbAsk(near,L)]]},L);
  bot({text,after:trL('rb.full',L),src},L)}
function rbAsk(o,L){const r=rbRoomOf(o.room);
  bot({title:trL('rb.confT',L),list:[rbRoomLine(r,L),trL('rb.whenL',L,{d:rbWhen(o,L)}),trL('rb.nL',L,{n:o.n})],src:trL('rb.src',L),
    acts:[[trL('rb.confirm',L),()=>rbConfirm(o,L)],rbStop(L)]},L)}
/* the newest data of all tabs, so a booking made in another tab a moment ago is seen */
function stFresh(){try{const s=JSON.parse(localStorage.getItem('hd-state')||'null');if(s&&s.v===7&&s.tickets)st=loadSt(s)}catch(_){}}
function rbConfirm(o,L){stFresh();rbDraft=null;const src=trL('rb.src',L),r=rbRoomOf(o.room);
  if(rbActive(U.login).length>=RB_MAX)return bot({text:trL('rb.max',L,{n:RB_MAX}),list:rbActive(U.login).map(b=>rbLine(b,L)),src,acts:[rbOpenList(L)]},L);
  if(rbPast(o.date,o.from))return bot({text:trL('rb.past',L),src},L);
  if(!rbFree(o.room,o.date,o.from,o.to))return rbAlt(L,trL('rb.gone',L,{r:o.room,d:rbWhen(o,L)}),o);
  const b={id:'rb'+Date.now()+Math.random().toString(36).slice(2,5),room:o.room,date:o.date,from:o.from,to:o.to,n:o.n,uid:U.login,who:U.name,status:'active',at:Date.now()};
  st.rooms.push(b);save();sync();
  bot({title:trL('rb.done',L),list:[rbRoomLine(r,L),trL('rb.whenL',L,{d:rbWhen(o,L)}),trL('rb.nL',L,{n:o.n})],after:trL('rb.track',L),src,
    acts:[[trL('cm.map',L),()=>openMap(rbMap(r))],rbOpenList(L)]},L)}
function rbCancel(id){stFresh();const b=(st.rooms||[]).find(x=>x.id===id&&x.uid===U.login);if(!b||b.status!=='active')return false;b.status='cancelled';b.upd=Date.now();save();return true}
function rbReply(t,L){mode=null;const d=rbDraft;if(!d)return;
  if(LF_CANCEL.test(t.trim())){rbDraft=null;return bot({text:trL('rb.cancelled',L)},L)}
  const p=rbParse(t);
  {const nq=stepNew(t,!!(p.date||p.from!=null||p.n),false,r=>r.k==='h'&&['book','mybook'].includes(r.i));if(nq){rbDraft=null;return respond(nq,L,t)}}
  if(!p.date&&p.from==null&&!p.n)d.bad=true;
  ['date','n','room','dur'].forEach(k=>{if(p[k]!=null)d[k]=p[k]});if(p.from!=null){d.from=p.from;d.to=p.to}
  rbNext(L)}
/* which handler a booking question goes to: "book a room…", "my bookings"; "where is the study room?" stays a campus question */
function rbRoute(t,q){const mb=q.tags.get('mybook')||0,rb=q.tags.get('roombook')||0;
  if(!mb&&!rb&&!(RB_VERB.test(t)&&rbRoomIn(t)))return null;
  if(mb&&mb>=rb)return 'mybook';
  if(WHERE.test(t)&&!RB_VERB.test(t)&&!RB_NUM.test(t))return null;
  const other=Math.max(0,...[...q.tags].filter(([k])=>!['roombook','mybook','rooms','lib','human','attend'].includes(k)).map(([,w])=>w));
  return rb>=other||RB_VERB.test(t)?'book':null}
Object.assign(H,{
  book:L=>U.role!=='student'?guestOnly(L):rbStart(L,curQ),      /* signed-in students only (staff: "needs a student account") */
  mybook:L=>{if(U.role!=='student')return guestOnly(L);const act=rbActive(U.login),src=trL('rb.src',L);
    if(!act.length)return bot({text:trL('rb.nobook',L),src,acts:[rbOpenList(L)],fb:true},L);
    bot({title:trL('rb.mine',L),list:act.map(b=>rbLine(b,L)),after:trL('rb.cancelhint',L),src,acts:[rbOpenList(L)],fb:true},L)},
  /* US28: what is stored and where to delete it; the bot itself deletes nothing */
  mydata:L=>{const src=trL('md.src',L);
    if(!histOn())return bot({text:trL('md.guest',L),src,fb:true},L);
    const c=myData(U.login);
    bot({title:trL('md.title',L),text:trL('md.bot',L),list:[trL('md.l.convs',L)+': '+c.convs,trL('md.l.ratings',L)+': '+c.ratings,trL('md.l.reqs',L)+': '+(c.tickets+c.housing+c.lf+c.rooms)],
      src,acts:[[trL('md.open',L),()=>show('mydata')]],fb:true},L)}});

/* ---------- personal data (US28): what is stored about the signed-in user in this browser, and "Delete history".
   Delete history removes the user's conversations and answer ratings and takes the user's ID off the question log of Analytics;
   tickets, housing requests, Lost & Found requests, bookings and appointments (official requests) stay. ---------- */
function myData(uid){const ev=st.events||[];return{
  convs:convsOf(uid).length,msgs:convsOf(uid).reduce((a,c)=>a+c.msgs.length,0),
  ratings:ev.filter(e=>e.k==='fb'&&e.uid===uid).length,questions:ev.filter(e=>e.k==='q'&&e.uid===uid).length,
  tickets:st.tickets.filter(t=>t.uid===uid).length,housing:(st.housing||[]).filter(h=>h.uid===uid).length,lf:(st.lf?st.lf.reqs:[]).filter(r=>r.uid===uid).length,
  rooms:(st.rooms||[]).filter(b=>b.uid===uid).length,appts:st.appts.filter(a=>a.who===uid).length,notes:st.notes.filter(n=>n.uid===uid).length,
  prefs:(st.prefs[uid]?1:0)+((st.evreg||{})[uid]||[]).length+((st.dismiss||{})[uid]||[]).length}}
function deleteHistory(uid){stFresh();const n=convsOf(uid).length;
  st.convs[uid]=[];st.events=st.events.filter(e=>!(e.k==='fb'&&e.uid===uid));st.events.forEach(e=>{if(e.k==='q'&&e.uid===uid)e.uid=null});
  if(U&&U.login===uid){curConv=null;try{sessionStorage.removeItem('hd-conv')}catch(_){}}
  save();return n}
