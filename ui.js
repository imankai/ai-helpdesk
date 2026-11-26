/* Interface: views, home, tickets, staff board, analytics, FAQ, About, notifications, language, theme, login. */
const yearLbl=n=>tr('year',{n:ui==='en'?n+['th','st','nd','rd'][n<4?n:0]:n});
const chip=s=>'<span class="chip'+({Open:' warn','In progress':' prog',Resolved:' done'}[s]||'')+'">'+esc(tr('st.'+s))+'</span>';
const dt=ts=>{const x=new Date(ts);return dmText(x)+', '+hmText(x)};
const noteText=n=>n.type==='reply'?tr('n.reply',{n:n.n}):n.type==='status'?tr('n.status',{n:n.n,s:tr('st.'+n.s)}):
  n.type==='pay'?tr('n.pay',{m:money(n.amt),d:dmy(n.due)}):
  n.type==='att'?tr(n.left?'n.att':'n.att0',{c:n.c+' '+n.t,a:n.abs,l:n.lim,n:n.left}):n.type==='attover'?tr('n.attover',{c:n.c+' '+n.t,a:n.abs,l:n.lim}):n.type==='hreq'?tr('n.hreq',{n:'H-'+n.n,s:tr('h.st.'+n.s)}):n.type==='lf'?tr(n.doc?'n.lfdoc':'n.lf',{n:'LF-'+n.n}):n.type==='doc'?(n.s==='ready'?tr('n.docready',{t:tr('dr.t.'+n.t),n:'DR-'+n.n,r:OFFICE_INFO.registrar.room,a:OFFICE_INFO.registrar.open+':00',b:OFFICE_INFO.registrar.close+':00'}):tr('n.doc',{n:'DR-'+n.n,t:tr('dr.t.'+n.t),s:tr('dr.st.'+n.s)})):n.type==='appt'?tr('n.appt',{w:fmt(n.at,ui)}):tr('n.appt2',{w:fmt(n.at,ui)});

/* ---------- views ---------- */
const VIEWS=['docs','advcal','pwreset','home','chat','history','tickets','appts','bookings','mydata','campus','faq','staff','review','analytics','kb','ann','att','housing','livechat','templates','lostfound','about','denied'];
/* each view is linked to #name in the address; staff-only views show "Access denied" to anyone else and render no data for them */
const STAFF_VIEWS=['staff','review','analytics','kb','ann','att','housing','advcal','docs','livechat','templates','lostfound'];
const ROLE_VIEWS={student:['pwreset','home','chat','history','tickets','appts','bookings','mydata','campus','faq','about'],guest:['pwreset','chat','history','mydata','campus','faq','about'],staff:STAFF_VIEWS.concat('pwreset','chat','history','mydata','campus','faq','about')};
const isStaff=()=>U&&U.role==='staff';
const stars=n=>'★'.repeat(n)+'☆'.repeat(5-n);
/* priority and SLA: first reply is due 24 h after creation; tickets that are resolved or already answered have no SLA */
const PRIO=['high','medium','low'],SLA=24*3600e3;
const prio=t=>t.priority||'medium';
const byPrio=(a,b)=>PRIO.indexOf(prio(a))-PRIO.indexOf(prio(b))||a.at-b.at;
const slaOpen=t=>t.status!=='Resolved'&&!(t.replies&&t.replies.length);
const isOverdue=t=>slaOpen(t)&&t.at+SLA<Date.now();
function slaLabel(t){
  if(!slaOpen(t))return '';
  const left=t.at+SLA-Date.now();
  if(left<=0)return '<span class="sla over">'+tr('sla.over')+'</span>';
  return '<span class="sla'+(left<4*3600e3?' soon':'')+'">'+(left<3600e3?tr('sla.m',{n:Math.max(1,Math.floor(left/60000))}):tr('sla.h',{n:Math.floor(left/3600e3)}))+'</span>';
}
/* tab title: "<page> · HelpDesk" in the interface language; the sign-in screen is always "HelpDesk | Chat" */
const VIEW_TITLE={home:'nav.home',chat:'nav.chat',history:'nav.history',tickets:'nav.tickets',appts:'nav.appts',bookings:'nav.bookings',mydata:'md.title',campus:'nav.campus',faq:'nav.faq',
  staff:'nav.board',review:'nav.review',analytics:'nav.analytics',kb:'nav.kb',ann:'nav.ann',att:'nav.att',housing:'nav.housing',livechat:'nav.live',templates:'nav.tpl',lostfound:'nav.lf',
  docs:'nav.docs',advcal:'nav.advcal',about:'nav.about',pwreset:'pw.title',denied:'den.title'};
let curView=null;
function setTitle(){const k=U&&curView&&VIEW_TITLE[curView];
  document.title=k?tr(curView==='chat'&&U.role==='staff'?'nav.test':k).replace(/\s*\((demo|демо)\)/i,'')+' · HelpDesk':'HelpDesk | Chat'}
function show(v){
  if(U&&!ROLE_VIEWS[U.role].includes(v))v=STAFF_VIEWS.includes(v)?'denied':homeView();
  if(U&&v!=='denied')try{if(location.hash!=='#'+v)history.replaceState(null,'','#'+v)}catch(_){}
  VIEWS.forEach(x=>{$('v-'+x).hidden=x!==v});
  document.querySelectorAll('#tabs [data-view]').forEach(b=>b.dataset.view===v?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));
  /* "HelpDesk | Chat" in the header: Chat is the current part in the chat, HelpDesk everywhere else */
  const inChat=v==='chat';
  [[$('brand'),!inChat],[$('brand-chat'),inChat]].forEach(([a,on])=>{a.classList.toggle('on',on);on?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')});
  if(isPhone())setSide(false);         /* on a phone the panel closes after a section is chosen */
  curView=v;setTitle();
  if(v==='chat')$('q').focus();
}
function ask(t){show('chat');userMsg(t);answer(t)}

/* ---------- sync: re-render everything that depends on data or language ---------- */
function sync(){
  const stu=U&&U.role==='student',mine=stu?st.tickets.filter(isMine):[],ap=stu?myAppts():[];
  payReminder();
  if(stu)attCheck(U.login);           /* absence warnings (US18), e.g. seeded 4 of 6 in INF451 */
  if(stu&&remOn())ap.forEach(a=>{const d=a.at-Date.now();if(d>0&&d<864e5&&!a.rem){a.rem=1;note(U.login,'appt2',{at:a.at});save()}});
  $('c-t').textContent=mine.length;$('c-a').textContent=ap.length;
  renderHome(mine,ap);
  $('tickets').innerHTML=mine.length?'<div class="tw"><table><thead><tr><th>'+tr('th.ticket')+'</th><th>'+tr('th.office')+'</th><th>'+tr('th.problem')+'</th><th>'+tr('th.created')+'</th><th>'+tr('th.status')+'</th></tr></thead><tbody>'+
    mine.map(t=>{const r=(t.replies||[]).slice(-1)[0];
      return '<tr id="tk-'+t.n+'"><td class="mono">#'+t.n+'</td><td>'+esc(t.office)+'</td><td>'+esc(t.desc)+stepsBlock(t)+(r?'<div class="reply-note"><b>'+tr('tk.reply')+'</b> '+esc(r.text)+'</div>':'')+rateBlock(t)+'</td><td>'+dmyText(new Date(t.at))+'</td><td>'+chip(t.status)+'</td></tr>'}).join('')+'</tbody></table></div>'
    :'<div class="empty">'+tr('tk.none')+'</div>';
  $('appts').innerHTML=ap.length?'<div class="tw"><table><thead><tr><th>'+tr('th.when')+'</th><th>'+tr('th.with')+'</th><th>'+tr('th.rem')+'</th><th></th></tr></thead><tbody>'+
    ap.map(a=>'<tr id="ap-'+a.at+'"><td>'+fmt(a.at,ui)+'</td><td>'+esc(a.with)+'</td><td>'+tr(remOn()?'ap.before':'rem.offs')+'</td><td><button class="link" data-cancel="'+st.appts.indexOf(a)+'">'+tr('ap.cancel')+'</button></td></tr>').join('')+'</tbody></table></div>'
    :'<div class="empty">'+tr('ap.none')+'</div>';
  document.querySelectorAll('[data-cancel]').forEach(b=>b.onclick=()=>{st.appts.splice(+b.dataset.cancel,1);save();sync()});
  renderStaff();renderReview();renderAnalytics();renderKb();renderFaq();renderBell();renderAnn();renderAtt();renderHousing();renderBanners();renderCampus();renderHistory();
  renderLive();renderTpl();renderLf();renderAdvCal();renderDocs();renderBookings();renderMyData();
  liveSync();                         /* a student's tab shows new live chat replies from staff (US26) */
}

/* ---------- campus map page: our own simplified drawing of the real layout (north at the top, not to scale).
   The main corridor runs south to north with blocks I → D and the Library on its east side; small entrances lead out between
   neighbouring blocks. Across the corridor (west) are the two-storey barrels A–D in a zigzag, the services opposite F and G with the Exit to the street,
   and the lecture halls of H and I opposite their blocks; the Medical point stands between blocks G and H; Student House and
   SDU Life are separate buildings, barrel A (A1/A2) is at the north end. A click on a block, room, barrel or place opens its card. ---------- */
let campus={b:null,room:null,f:null,nf:null,svc:null,brl:null};
function campusSelect(id){
  if(PLACES.includes(id)){campus={b:null,room:null,f:null,nf:null,svc:id,brl:null};return}
  if(CAMPUS_BLDS.includes(id)){campus={b:id,room:null,f:null,nf:null,svc:null,brl:null};return}   /* a whole block, e.g. "корпус D" */
  const r=CAMPUS.get(id);
  campus=r?{b:r.b,room:id,f:r.f,nf:null,svc:null,brl:r.br||null}:{b:null,room:null,f:null,nf:id,svc:null,brl:null};
}
function openMap(id){
  if(id)campusSelect(id);
  $('cm-q').value=id?(PLACES.includes(id)?tr('sv.'+id):CAMPUS_BLDS.includes(id)?tr('cm.bld',{b:id}):id):'';
  renderCampus();show('campus');
}
/* centred label, wrapped to two lines when it is long (Kazakh and Russian names) */
function svgLabel(x,y,text,cls,max){const w=String(text).split(' ');let a=text,b='';
  if(text.length>max&&w.length>1){let i=1;while(i<w.length&&w.slice(0,i+1).join(' ').length<=max)i++;a=w.slice(0,i).join(' ');b=w.slice(i).join(' ')}
  return '<text class="'+cls+'" x="'+x+'" y="'+(b?y-7:y)+'" text-anchor="middle">'+esc(a)+(b?'<tspan x="'+x+'" dy="15">'+esc(b)+'</tspan>':'')+'</text>'}
/* geometry: west column (separate buildings), west side (barrels and services), corridor, blocks */
const CMG={W:800,H:960,ox:10,ow:140,wx:168,ww:194,cx:370,cw:70,bx:448,bw:324,bh:100,brs:106,
  by:{D:178,E:288,F:398,G:508,H:648,I:758}};
function campusSvg(){
  const g=CMG,roomsOf=(b,f)=>[...CAMPUS.values()].filter(r=>r.b===b&&r.f===f&&!r.opp);
  const place=(id,x,y,w,h,cls,max)=>'<g class="plc '+cls+(campus.svc===id?' sel':'')+'" data-s="'+id+'" tabindex="0" role="button" aria-label="'+esc(tr('sv.'+id))+'">'+
    '<rect class="pf" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="5"/>'+svgLabel(x+w/2,y+h/2+5,tr(PLACE_SHORT.includes(id)?'sv.'+id+'.s':'sv.'+id),'pt',max||Math.floor(w/7.5))+'</g>';
  const barrel=(b,x,y)=>{const tip=brTip(b,ui);return '<g class="brl'+(campus.brl===b?' sel':'')+'" data-br="'+b+'" tabindex="0" role="button" aria-label="'+esc(tip)+'"><title>'+esc(tip)+'</title>'+
    '<rect class="seg lecture" x="'+(x+14)+'" y="'+(y-6)+'" width="62" height="62" rx="31"/><text class="bt" x="'+(x+45)+'" y="'+(y+30)+'" text-anchor="middle">'+b+'1/'+b+'2</text></g>'};   /* a round barrel, centred where the old pill was */
  let s='<svg viewBox="0 0 '+g.W+' '+g.H+'" class="campus" role="img" aria-label="'+esc(tr('cm.title'))+'">';
  /* north arrow and the corridor */
  s+='<g class="na"><path d="M60 300 l-9 22 l9 -6 l9 6 z"/><text x="60" y="340" text-anchor="middle">'+esc(tr('cm.N'))+'</text></g>';
  s+='<rect class="corr" x="'+g.cx+'" y="52" width="'+g.cw+'" height="'+(g.by.I+g.bh-52)+'" rx="4"/>';
  s+='<text class="ct" transform="translate('+(g.cx+g.cw/2+5)+' 200) rotate(90)">'+esc(tr('cm.corr'))+'</text>';
  /* exits at both ends of the corridor: the Main exit (north) and the South exit */
  const endExit=(id,y,up)=>{const ax=g.cx+g.cw/2,ay=up?y-2:y+32;
    return '<g class="plc ent'+(campus.svc===id?' sel':'')+'" data-s="'+id+'" tabindex="0" role="button" aria-label="'+esc(tr('sv.'+id))+'">'+
      '<rect class="pf" x="'+(g.cx+4)+'" y="'+y+'" width="'+(g.cw-8)+'" height="30" rx="5"/><path class="exh" d="M'+ax+' '+(up?ay-10:ay+10)+' l-8 '+(up?10:-10)+' h16 z"/>'+
      '<text class="et" x="'+(g.bx+6)+'" y="'+(y+20)+'">'+esc(tr('sv.'+id))+'</text></g>'};
  s+=endExit('mainexit',16,true)+endExit('southexit',g.by.I+g.bh+6,false);
  /* barrels A–D, north to south in a zigzag: A and C in the left column, B and D shifted right; equal steps (CMG.brs) */
  BARRELS.forEach((b,i)=>{s+=barrel(b,i%2?g.wx+g.ww-92:g.wx+2,24+i*g.brs)});
  /* Library: a separate three-storey building north of block D */
  s+=place('library',g.bx,96,g.bw,70,'svc lib');
  /* blocks D–I, three floors each; a floor band is split into segments by room type */
  CAMPUS_BLDS.forEach(b=>{
    const x=g.bx,y=g.by[b],bw=g.bw;
    s+='<g class="bld'+(campus.b===b?' sel':'')+'" data-b="'+b+'" tabindex="0" role="button" aria-label="'+esc(tr('cm.building'))+' '+b+'"><rect class="frame" x="'+x+'" y="'+y+'" width="'+bw+'" height="'+g.bh+'" rx="6"/>'+
      '<text class="bl-t" x="'+(x+12)+'" y="'+(y+19)+'">'+b+'</text>';
    [3,2,1].forEach((f,k)=>{
      const fy=y+26+k*24,rooms=roomsOf(b,f);let cx=x+24;const inner=bw-32;
      s+='<g class="fl'+(campus.b===b&&campus.f===f?' sel':'')+'"><text class="fl-n" x="'+(x+10)+'" y="'+(fy+15)+'">'+f+'</text>';
      CAMPUS_TYPES.forEach(t=>{const n=rooms.filter(r=>r.t===t).length;if(!n)return;
        const w=inner*n/rooms.length;s+='<rect class="seg '+t+'" x="'+cx.toFixed(1)+'" y="'+fy+'" width="'+Math.max(w-2,2).toFixed(1)+'" height="21" rx="3"/>';cx+=w});
      s+='<rect class="fb" x="'+(x+4)+'" y="'+(fy-2)+'" width="'+(bw-8)+'" height="25" rx="4"/></g>'});
    s+='</g>'});
  /* opposite F: Canteen and Market; opposite G: Print center, Table tennis & chess, an exit to the street */
  s+=place('canteen',g.wx,g.by.F+10,118,80,'svc')+place('market',g.wx+124,g.by.F+10,g.ww-124,80,'svc',9);
  s+=place('print',g.wx,g.by.G+6,95,48,'svc',12)+place('tennis',g.wx+99,g.by.G+6,g.ww-99,48,'svc',12);
  s+=place('gexit',g.wx,g.by.G+60,g.ww,36,'ent');
  s+=place('security',g.wx,g.by.G+100,g.ww,40,'svc sec',26);     /* Security Office · Lost & Found (US25), next to the exit to the street */
  s+='<path class="exa" d="M'+g.wx+' '+(g.by.G+78)+' H'+(g.ox+g.ow-34)+'"/><path class="exh" d="M'+(g.ox+g.ow-34)+' '+(g.by.G+78)+' l12 -8 v16 z"/>'+
    '<text class="st" x="'+(g.ox+g.ow-40)+'" y="'+(g.by.G+70)+'" text-anchor="end">'+esc(tr('cm.street'))+'</text>';
  /* lecture halls across the corridor: H01–H03 opposite block H; I109–I311 opposite block I (three floors) */
  const cell=(id,x,y,w,h)=>{const r=CAMPUS.get(id);return '<g class="orm'+(campus.room===id?' sel':'')+'" data-r="'+id+'" tabindex="0" role="button" aria-label="'+id+'"><rect class="seg '+r.t+'" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+Math.min(8,h/2)+'"/><text class="ot" x="'+(x+w/2)+'" y="'+(y+h/2+4)+'" text-anchor="middle">'+id+'</text></g>'};
  s+='<rect class="wing" x="'+g.wx+'" y="'+(g.by.H+14)+'" width="'+g.ww+'" height="72" rx="6"/><text class="wt" x="'+(g.wx+8)+'" y="'+(g.by.H+28)+'">'+esc(tr('cm.oppw',{b:'H'}))+'</text>';
  ['H01','H02','H03'].forEach((id,i)=>{s+=cell(id,g.wx+8+i*61,g.by.H+36,56,40)});
  s+='<rect class="wing" x="'+g.wx+'" y="'+g.by.I+'" width="'+g.ww+'" height="'+g.bh+'" rx="6"/><text class="wt" x="'+(g.wx+8)+'" y="'+(g.by.I+14)+'">'+esc(tr('cm.oppw',{b:'I'}))+'</text>';
  [3,2,1].forEach((f,k)=>{const y=g.by.I+20+k*26;s+='<text class="fl-n" x="'+(g.wx+8)+'" y="'+(y+16)+'">'+f+'</text>';
    [9,10,11].forEach((n,i)=>{s+=cell('I'+f+(n<10?'0':'')+n,g.wx+22+i*56,y,52,22)})});
  /* small entrances between neighbouring blocks: from the corridor out to the east side */
  [['D','E'],['E','F'],['F','G'],['G','H'],['H','I']].forEach(([a,b])=>{const y=b==='H'?g.by.H-6:(g.by[a]+g.bh+g.by[b])/2,lab=tr('cm.mini',{a,b});
    s+='<g class="mini"><title>'+esc(lab)+'</title><path class="mia" d="M'+(g.cx+g.cw)+' '+y+' H'+(g.bx+g.bw+2)+'"/><path class="mih" d="M'+(g.bx+g.bw+3)+' '+(y-6)+' l10 6 l-10 6 z"/></g>'});
  /* Medical point: between blocks G and H (on the blocks' side of the corridor, above the small entrance G–H) */
  const my=g.by.G+g.bh+4,mx=g.bx+4;
  s+='<g class="plc med'+(campus.svc==='medical'?' sel':'')+'" data-s="medical" tabindex="0" role="button" aria-label="'+esc(tr('sv.medical'))+'">'+
    '<rect class="pf" x="'+mx+'" y="'+my+'" width="'+(g.bw-8)+'" height="24" rx="4"/><path class="cross" d="M'+(mx+14)+' '+(my+4)+'h6v5h5v6h-5v5h-6v-5h-5v-6h5z"/>'+
    '<text class="mt" x="'+(mx+34)+'" y="'+(my+17)+'">'+esc(tr('sv.medical'))+'</text></g>';
  /* west of the main building: Student House, and SDU Life to the south */
  s+=place('studenthouse',g.ox,g.by.H-10,g.ow,130,'oth',16);
  s+=place('sdulife',g.ox,g.by.I+30,g.ow,80,'oth',16);
  s+='<text class="scale" x="'+(g.W-10)+'" y="'+(g.H-14)+'" text-anchor="end">'+esc(tr('cm.scale'))+'</text>';
  return s+'</svg>'}
/* places whose map label is a shorter form of the name */
const PLACE_SHORT=['tennis','gexit','security'];
function renderCampus(){
  $('cm-svg').innerHTML=campusSvg();
  const p=$('cm-panel'),chip=r=>'<button type="button" class="rm '+r.t+'" data-r="'+r.id+'">'+esc(r.id)+'</button>';
  const typeName=r=>tr('cm.t.'+r.t)+(r.barrel?' ('+tr('cm.t.barrel')+')':'');
  if(campus.svc){const id=campus.svc;
    const of=Object.values(OFFICE_INFO).find(o=>o.place===id);     /* an office on the map (Security Office): hours and email too */
    p.innerHTML='<div class="cmcard svc"><h3>'+esc(tr('sv.'+id))+'</h3><dl><dt>'+tr('cm.where')+'</dt><dd>'+esc(tr('sv.'+id+'.w'))+'</dd></dl><p>'+esc(placeDesc(id,ui))+'</p>'+
      (of?'<ul>'+officeRows(of,ui).slice(1).concat(officeState(of,ui).text).map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>':'')+'</div>';return}
  if(campus.brl&&!campus.room){const b=campus.brl;
    p.innerHTML='<div class="cmcard"><h3>'+esc(tr('cm.brn',{b}))+'</h3><p>'+esc(brTip(b,ui))+'</p><p>'+esc(tr('cm.br.'+b))+'</p>'+
      '<div class="cmfl"><div class="chips">'+[1,2].map(f=>chip(CAMPUS.get(b+f))).join('')+'</div></div></div>';return}
  if(campus.nf){p.innerHTML='<div class="cmcard nf"><p>'+esc(tr('cm.nf',{r:campus.nf}))+'</p></div>';return}
  if(campus.room){const r=CAMPUS.get(campus.room);
    const hint=r.barrel?brHint(r,ui):r.opp?roomOppHint(r,ui):r.f?tr('cm.hint.floor',{b:r.b,f:r.f,r:floorSummary(r.b,r.f,ui)}):tr('cm.hint.nofloor',{id:r.id,b:r.b});
    p.innerHTML='<div class="cmcard"><h3>'+esc(r.barrel?r.id+' — '+brFloor(r,ui):r.id)+'</h3><dl>'+
      (r.b?'<dt>'+tr('cm.building')+'</dt><dd>'+r.b+'</dd>':'')+(r.f?'<dt>'+tr('cm.floor')+'</dt><dd>'+r.f+'</dd>':'')+(r.b?'<dt>'+tr('cm.ent')+'</dt><dd>'+tr('cm.ent.'+r.b)+'</dd>':'')+
      '<dt>'+tr('cm.type')+'</dt><dd><i class="sw '+r.t+'"></i> '+esc(typeName(r))+'</dd></dl><p>'+esc(hint)+'</p>'+(r.b&&NEAR[r.b]?'<p>'+esc(tr('cm.near',{l:nearText(r.b,ui)}))+'</p>':'')+'</div>';return}
  if(campus.b){const rooms=[...CAMPUS.values()].filter(r=>r.b===campus.b);
    p.innerHTML='<div class="cmcard"><h3>'+tr('cm.building')+' '+campus.b+'</h3><p>'+tr('cm.ent')+': '+tr('cm.ent.'+campus.b)+'</p>'+(NEAR[campus.b]?'<p>'+esc(tr('cm.near',{l:nearText(campus.b,ui)}))+'</p>':'')+
      [3,2,1].map(f=>{const rs=rooms.filter(r=>r.f===f&&!r.opp);return rs.length?'<div class="cmfl"><b>'+tr('cm.fl',{n:f})+'</b><div class="chips">'+rs.map(chip).join('')+'</div></div>':''}).join('')+
      (rooms.some(r=>r.opp)?'<div class="cmfl"><b>'+esc(tr('cm.oppw',{b:campus.b}))+'</b><div class="chips">'+rooms.filter(r=>r.opp).map(chip).join('')+'</div></div>':'')+'</div>';return}
  p.innerHTML='<div class="cmcard"><p>'+esc(tr('cm.pick'))+'</p></div>';
}
$('cm-svg').onclick=e=>{const g=e.target.closest('[data-r],[data-b],[data-s],[data-br]');if(!g)return;
  if(g.dataset.br){campus={b:null,room:null,f:null,nf:null,svc:null,brl:g.dataset.br};$('cm-q').value='';return renderCampus()}
  if(g.dataset.s)campusSelect(g.dataset.s);
  else if(g.dataset.r)campusSelect(g.dataset.r);else campus={b:g.dataset.b,room:null,f:null,nf:null,svc:null};
  $('cm-q').value=g.dataset.s?tr('sv.'+g.dataset.s):g.dataset.r||'';renderCampus()};
$('cm-svg').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){const g=e.target.closest&&e.target.closest('[data-r],[data-b],[data-s],[data-br]');if(g){e.preventDefault();g.dispatchEvent(new MouseEvent('click',{bubbles:true}))}}};
$('cm-panel').onclick=e=>{const b=e.target.closest('[data-r]');if(b){campusSelect(b.dataset.r);$('cm-q').value=b.dataset.r;renderCampus()}};
/* the search field takes a room number or a place name in any language ("F305", "library", "асхана") */
$('cm-form').onsubmit=e=>{e.preventDefault();
  const v=$('cm-q').value.trim();
  if(!v){campus={b:null,room:null,f:null,nf:null,svc:null,brl:null};renderCampus();return}
  const t=roomTokens(v,true),pl=PLACES.find(id=>LANGS.some(l=>trL('sv.'+id,l).toLowerCase()===v.toLowerCase()))||placeOf(v);
  campusSelect(t[0]||pl||v.toUpperCase());renderCampus()};

/* ---------- conversation history (US23): the user's own conversations, newest first, keyword search with highlighting,
   a read-only view of one conversation with "Continue this chat" and "Delete" (confirmed inside the page) ---------- */
let hiQ='',hiSel=null,hiDel=false;
function openHistory(id,q){hiQ=q||'';hiSel=id||null;hiDel=false;$('hi-q').value=hiQ;show('history');renderHistory()}
const hiWhen=ts=>dayText(new Date(ts),ui)+' '+hmText(new Date(ts));
/* escaped text with <mark> around every match of the search */
function hiMark(text,q){const t=String(text),b=q.trim().toLowerCase();if(!b)return esc(t);let out='',i=0,lo=t.toLowerCase(),j;
  while((j=lo.indexOf(b,i))>=0){out+=esc(t.slice(i,j))+'<mark>'+esc(t.slice(j,j+b.length))+'</mark>';i=j+b.length}return out+esc(t.slice(i))}
/* the same inside rendered messages: only text nodes are changed */
function hiMarkIn(el,q){const b=q.trim().toLowerCase();if(!b)return;const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),nodes=[];while(w.nextNode())nodes.push(w.currentNode);
  nodes.forEach(n=>{if(!n.nodeValue.toLowerCase().includes(b))return;const sp=document.createElement('span');sp.innerHTML=hiMark(n.nodeValue,q);n.replaceWith(...sp.childNodes)})}
function hiSnippet(c,q){const m=c.msgs.find(x=>x.t.toLowerCase().includes(q.trim().toLowerCase()))||c.msgs.find(x=>histHit(x.t,q));if(!m)return'';
  const i=Math.max(0,m.t.toLowerCase().indexOf(q.trim().toLowerCase())-50);return(i?'…':'')+m.t.slice(i,i+150)+(m.t.length>i+150?'…':'')}
function renderHistory(){const box=$('hi');if(!box)return;
  if(!U){box.innerHTML='';return}
  $('hi-q').hidden=!histOn();
  if(!histOn()){box.innerHTML='<div class="cmcard nf higuest"><p>'+esc(tr('hi.guest'))+'</p><button type="button" class="primary" data-hi="signin">'+esc(tr('guest.exit'))+'</button></div>';return}
  const c=hiSel&&convGet(U.login,hiSel);
  if(hiSel&&!c)hiSel=null;
  if(c){
    box.innerHTML='<div class="hidet"><div class="hibar"><button type="button" class="ghost2" data-hi="back">'+esc(tr('hi.back'))+'</button>'+
      '<span class="hiwhen">'+esc(hiWhen(c.at))+' · '+esc(tr('hi.n',{n:c.msgs.length}))+'</span><span class="btns"><button type="button" class="primary" data-hi="cont">'+esc(tr('hi.cont'))+'</button>'+
      '<button type="button" class="ghost2 danger" data-hi="del" aria-expanded="'+hiDel+'">'+esc(tr('hi.del'))+'</button></span></div>'+
      (hiDel?'<div class="hiconfirm" role="alertdialog" aria-labelledby="hi-delq"><p id="hi-delq">'+esc(tr('hi.delq'))+'</p><button type="button" class="primary danger" data-hi="yes">'+esc(tr('hi.delyes'))+'</button><button type="button" class="ghost2" data-hi="no">'+esc(tr('hi.delno'))+'</button></div>':'')+
      '<h3 class="hih">'+hiMark(convTitle(c),hiQ)+'</h3><p class="hint">'+esc(tr('hi.ro'))+'</p><div class="log hilog" role="log" aria-label="'+esc(tr('hi.title'))+'"></div></div>';
    const log=box.querySelector('.hilog');
    c.msgs.forEach(m=>{const d=document.createElement('div');d.className=m.c;d.innerHTML=m.h;log.appendChild(d)});
    hiMarkIn(log,hiQ);
    if(hiDel)box.querySelector('[data-hi="yes"]').focus();
    return}
  const q=hiQ.trim(),list=q?convSearch(U.login,q):convList(U.login);
  box.innerHTML=(q?'<p class="hicount" role="status">'+esc(list.length?tr('hi.found',{q,n:list.length}):tr('hi.nomatch',{q}))+'</p>':'')+
    (list.length?'<ul class="hilist">'+list.map(c=>'<li><button type="button" class="hiitem" data-conv="'+esc(c.id)+'"><span class="hiwhen">'+esc(hiWhen(c.at))+' · '+esc(tr('hi.n',{n:c.msgs.length}))+'</span>'+
      '<b>'+hiMark(convTitle(c),q)+'</b>'+(q?'<span class="hisnip">'+hiMark(hiSnippet(c,q),q)+'</span>':'')+'</button></li>').join('')+'</ul>'
    :q?'':'<div class="empty">'+esc(tr('hi.none'))+'</div>')}
$('hi-q').oninput=e=>{hiQ=e.target.value;hiSel=null;hiDel=false;renderHistory()};
$('hi').onclick=e=>{const it=e.target.closest('[data-conv]');if(it){hiSel=it.dataset.conv;hiDel=false;renderHistory();const b=$('hi').querySelector('[data-hi="back"]');if(b)b.focus();return}
  const b=e.target.closest('[data-hi]');if(!b)return;const k=b.dataset.hi;
  if(k==='signin')return toLogin();
  if(k==='back'){hiSel=null;hiDel=false;renderHistory();const f=$('hi').querySelector('.hiitem');if(f)f.focus();return}
  if(k==='cont'){continueConv(hiSel);return show('chat')}
  if(k==='del'){hiDel=!hiDel;return renderHistory()}
  if(k==='no'){hiDel=false;renderHistory();const d=$('hi').querySelector('[data-hi="del"]');if(d)d.focus();return}
  if(k==='yes'){convDelete(U.login,hiSel);hiSel=null;hiDel=false;renderHistory();
    const p=document.createElement('p');p.className='hicount';p.setAttribute('role','status');p.textContent=tr('hi.deleted');$('hi').prepend(p)}};
$('new-chat').onclick=()=>{newChat();$('q').focus()};

/* US2: self-help steps the student tried before the ticket */
const stepsBlock=t=>t.steps?'<div class="steps"><b>'+esc(tr('tk.steps',{t:t.steps.t}))+'</b><ol>'+t.steps.l.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ol></div>':'';
/* US2: demo self-service password reset; only the student ID is asked, never a password, and the answer does not reveal whether the ID exists */
$('pw-form').onsubmit=e=>{e.preventDefault();const v=$('pw-id').value.trim(),m=$('pw-msg');
  m.textContent=tr(/^\d{8}$/.test(v)?'pw.sent':'pw.err');m.hidden=false;m.classList.toggle('bad',!/^\d{8}$/.test(v));if(/^\d{8}$/.test(v))$('pw-id').value=''};
/* ---------- rating of resolved tickets ---------- */
function rateBlock(t){
  if(t.status!=='Resolved')return '';
  if(t.rating)return '<div class="rated"><b>'+tr('rate.yours')+'</b> <span class="stars">'+stars(t.rating.stars)+'</span>'+(t.rating.comment?'<p>'+esc(t.rating.comment)+'</p>':'')+'</div>';
  return '<form class="rate" data-n="'+t.n+'"><b>'+tr('rate.title')+'</b><div class="starpick" role="group" aria-label="'+esc(tr('rate.title'))+'">'+
    [1,2,3,4,5].map(i=>'<button type="button" class="star" data-v="'+i+'" aria-label="'+esc(tr('rate.star',{n:i}))+'" aria-pressed="false">★</button>').join('')+'</div>'+
    '<textarea rows="2" placeholder="'+esc(tr('rate.ph'))+'" aria-label="'+esc(tr('rate.ph'))+'"></textarea><div class="rerr" role="alert" hidden>'+tr('rate.pick')+'</div>'+
    '<button type="submit" class="primary sm">'+tr('rate.send')+'</button></form>';
}
$('tickets').onclick=e=>{const s=e.target.closest('.star');if(!s)return;
  const f=s.closest('form'),v=+s.dataset.v;f.dataset.v=v;
  f.querySelectorAll('.star').forEach(b=>{b.classList.toggle('on',+b.dataset.v<=v);b.setAttribute('aria-pressed',String(+b.dataset.v===v))});
  f.querySelector('.rerr').hidden=true};
$('tickets').onsubmit=e=>{e.preventDefault();const f=e.target,v=+f.dataset.v;
  if(!v){f.querySelector('.rerr').hidden=false;return}
  const t=st.tickets.find(x=>x.n===+f.dataset.n);if(!t)return;
  t.rating={stars:v,comment:f.querySelector('textarea').value.trim(),at:Date.now()};save();sync()};

/* ---------- home dashboard, built from the logged-in student's data ---------- */
/* greeting by the time of day: morning 5–11, afternoon 12–17, evening otherwise */
const greetKey=()=>{const h=(typeof clock==='function'?clock():new Date()).getHours();return h>=5&&h<12?'home.gm':h>=12&&h<18?'home.ga':'home.ge'};
function renderHome(mine,ap){
  if(!U||U.role!=='student')return;
  const b=U.tuition-U.paid,nw=s=>'<span class="nw">'+s+'</span>',next=ap[0];
  $('hello').textContent=tr(greetKey(),{n:U.first});
  $('home-av').textContent=(U.first||U.name||'?').charAt(0).toUpperCase();
  $('home-sub').textContent=U.major+', '+yearLbl(U.year)+' · ID '+U.id;
  $('tile-pay-t').textContent=tr(U.grant?'t.grant':'t.pay');
  $('tile-pay').title=tr(U.grant?'t.grant.s':'t.pay.s');
  $('tile-pay').dataset.qk=U.grant?'q.grant':'q.pay';
  $('stats').innerHTML=
    (U.grant?'<div class="stat ok"><span class="k">'+tr('stat.grantk')+'</span><b class="v">'+tr('stat.grantv')+'</b><span class="s">'+tr('stat.grants')+'</span></div>'
    :'<div class="stat"><span class="k">'+tr('stat.bal')+'</span><b class="v nw">'+(b?money(b):tr('stat.paidfull'))+'</b><span class="s">'+
      (b?tr('stat.payby',{d:nw(dmy(U.due)),p:nw(money(U.paid)),t:nw(money(U.tuition))}):tr('stat.paidnote',{t:nw(money(U.tuition))}))+'</span></div>')+
    (U.hold?'<div class="stat alert"><span class="k">'+tr('stat.holdk')+'</span><b class="v">'+tr('hold.'+U.hold)+'</b><span class="s">'+tr('hold.'+U.hold+'.s')+'</span></div>'
       :'<div class="stat ok"><span class="k">'+tr('stat.holdk')+'</span><b class="v">'+tr('stat.holdnone')+'</b><span class="s">'+tr('stat.holdnones',{d:nw(REG_B)})+'</span></div>')+
    '<div class="stat"><span class="k">'+tr('stat.nextk')+'</span><b class="v small">'+(next?fmt(next.at,ui):tr('stat.none'))+'</b><span class="s">'+esc(tr('stat.adv',{a:U.advisor}))+'</span></div>'+
    '<div class="stat"><span class="k">'+tr('stat.openk')+'</span><b class="v">'+mine.filter(t=>t.status!=='Resolved').length+'</b><button type="button" class="textbtn" data-goto="tickets">'+tr('stat.viewt')+'</button></div>';
  const dl=[[REG_TO.getTime(),tr('dl.reg'),tr('dl.win')],
            [new Date('2027-01-23T00:00').getTime(),tr('dl.add'),tr('dl.spring')]];
  if(b)dl.push([new Date(U.due+'T00:00').getTime(),tr('dl.pay'),tr('dl.due',{m:money(b)})]);
  if(next)dl.push([new Date(next.at).setHours(0,0,0,0),tr('dl.adv'),fmt(next.at,ui)+' · '+U.advisor]);
  const dlRow=([t,h,s])=>'<li><div class="dd"><b>'+new Date(t).getDate()+'</b><span>'+
    monName(new Date(t).getMonth(),ui)+'</span></div><div><b>'+esc(h)+'</b><span>'+esc(s)+'</span></div></li>';
  dl.sort((x,y)=>x[0]-y[0]);
  $('deadlines').innerHTML=dl.slice(0,4).map(dlRow).join('');
  $('deadlines-all').innerHTML=dl.length?dl.map(dlRow).join(''):'<li class="empty">'+tr('home.dlnone')+'</li>';
  const rec=mine.slice().sort((x,y)=>y.at-x.at).slice(0,5);
  $('recent').innerHTML=(rec.length?rec.map(t=>'<div class="rt"><div><span class="mono">#'+t.n+'</span> '+chip(t.status)+'<p>'+esc(t.desc)+'</p><span class="m">'+esc(t.office)+' · '+dt(t.at)+'</span></div></div>').join('')
    :'<div class="empty">'+tr('rec.none')+'</div>')+'<button type="button" class="textbtn" data-goto="tickets">'+tr('rec.all')+'</button>';
}

/* ---------- staff: kanban board with a ticket drawer ---------- */
let sel=null, shown=null;
function renderStaff(){
  if(!isStaff()){$('s-board').innerHTML=$('s-detail').innerHTML='';$('s-detail').hidden=$('s-scrim').hidden=true;return}
  const keep=shown===sel&&$('reply')?$('reply').value:'';
  const all=st.tickets.slice().sort((a,b)=>b.at-a.at);
  $('c-s').textContent=all.filter(t=>t.status!=='Resolved').length;
  $('s-board').innerHTML=STATUS.map(s=>{const col=all.filter(t=>t.status===s).sort(byPrio);
    return '<section class="col" data-s="'+s.replace(' ','-')+'"><h3>'+tr('st.'+s)+' <span class="count">'+col.length+'</span></h3>'+
      (col.length?col.map(t=>'<button type="button" class="tk'+(t.n===sel?' sel':'')+'" data-p="'+prio(t)+'" data-n="'+t.n+'"><span class="tkh"><span class="mono">#'+t.n+'</span><span class="prio '+prio(t)+'">'+tr('prio.'+prio(t))+'</span>'+slaLabel(t)+'</span><b class="nm">'+avatar(t.who)+esc(t.who)+'</b>'+
        '<span class="d">'+esc(t.desc)+'</span><span class="m">ID '+esc(t.uid||'')+' · '+esc(t.office)+' · '+dt(t.at)+((t.replies||[]).length?' · '+tr('d.repl',{n:t.replies.length}):'')+'</span></button>').join(''):'<div class="none">'+tr('bd.none')+'</div>')+'</section>'}).join('');
  const t=st.tickets.find(x=>x.n===sel);
  $('s-detail').hidden=$('s-scrim').hidden=!t;
  $('s-detail').innerHTML=t?detail(t):'';
  if(t&&shown!==sel)$('s-detail').scrollTop=0;
  shown=t?sel:null;
  if(t&&keep)$('reply').value=keep;
}
function detail(t){
  return '<div class="panel"><div class="ph"><h3>'+tr('d.ticket',{n:t.n})+'</h3><button type="button" class="ghost x" data-close aria-label="'+tr('d.close')+'">×</button></div>'+
    '<div class="meta"><span>'+tr('d.student')+': <b>'+esc(t.who)+'</b> · ID '+esc(t.uid||'')+'</span><span>'+tr('th.office')+': <b>'+esc(t.office)+'</b></span><span>'+tr('th.created')+': <b>'+dt(t.at)+'</b></span>'+(slaOpen(t)?'<span>'+tr('sla.due')+': '+slaLabel(t)+'</span>':'')+'</div>'+
    '<div class="selrow"><label class="fld inline" for="s-prio">'+tr('prio.label')+'<select id="s-prio">'+PRIO.map(p=>'<option value="'+p+'"'+(p===prio(t)?' selected':'')+'>'+tr('prio.'+p)+'</option>').join('')+'</select></label>'+
    '<label class="fld inline" for="s-status">'+tr('th.status')+'<select id="s-status">'+STATUS.map(s=>'<option value="'+s+'"'+(s===t.status?' selected':'')+'>'+tr('st.'+s)+'</option>').join('')+'</select></label></div>'+
    '<div class="thread"><div class="msg"><b>'+esc(t.who)+'</b><span>'+dt(t.at)+'</span><p>'+esc(t.desc)+'</p>'+stepsBlock(t)+'</div>'+
    (t.replies||[]).map(r=>'<div class="msg staff"><b>'+tr('d.staff')+'</b><span>'+dt(r.at)+'</span><p>'+esc(r.text)+'</p></div>').join('')+'</div>'+
    (t.rating?'<div class="rated"><b>'+tr('rate.theirs')+'</b> <span class="stars">'+stars(t.rating.stars)+'</span>'+(t.rating.comment?'<p>'+esc(t.rating.comment)+'</p>':'')+'</div>':'')+
    '<form id="s-form"><label class="fld" for="reply">'+tr('d.reply')+'<textarea id="reply" required placeholder="'+esc(tr('d.ph'))+'"></textarea></label>'+
    '<div class="btns"><button type="submit" class="primary">'+tr('d.send')+'</button></div></form></div>';
}
$('s-board').onclick=e=>{const r=e.target.closest('[data-n]');if(r){sel=+r.dataset.n;renderStaff();$('s-detail').querySelector('textarea').focus()}};
const closeTicket=()=>{sel=null;renderStaff()};
$('s-scrim').onclick=closeTicket;
$('s-detail').onclick=e=>{if(e.target.closest('[data-close]'))closeTicket()};
$('s-detail').onchange=e=>{
  const t=st.tickets.find(x=>x.n===sel);if(!t)return;
  if(e.target.id==='s-prio'){t.priority=e.target.value;save();sync()}
  else if(e.target.id==='s-status'&&t.status!==e.target.value){t.status=e.target.value;note(t.uid,'status',{n:t.n,s:t.status});save();sync()}};
$('s-detail').onsubmit=e=>{e.preventDefault();
  const t=st.tickets.find(x=>x.n===sel),text=$('reply').value.trim();if(!t||!text)return;
  (t.replies=t.replies||[]).push({text,at:Date.now()});
  if(t.status==='Open')t.status='In progress';
  note(t.uid,'reply',{n:t.n});
  $('reply').value='';save();sync()};

/* ---------- staff: review queue of answers rated "Not helpful" (US14) ---------- */
function renderReview(){
  if(!isStaff()){$('rv-list').innerHTML='';return}
  const ev=st.events||[],list=ev.filter(e=>e.k==='fb'&&!e.v&&e.q).sort((a,b)=>!!a.rev-!!b.rev||b.at-a.at);
  $('c-r').textContent=list.filter(e=>!e.rev).length;
  const who=e=>e.role==='guest'?tr('rv.guest'):e.role==='staff'?tr('rv.staff'):tr('rv.student')+(e.uid?' · ID '+esc(e.uid):'');
  $('rv-list').innerHTML=list.length?list.map(e=>'<article class="rvi'+(e.rev?' done':'')+'"><div class="rvh"><span class="chip'+(e.rev?' done':' warn')+'">'+tr(e.rev?'rv.done':'rv.todo')+'</span>'+
    '<span class="who">'+who(e)+'</span><small>'+dt(e.at)+'</small></div>'+
    '<dl><dt>'+tr('rv.q')+'</dt><dd>'+esc(e.q)+'</dd><dt>'+tr('rv.a')+'</dt><dd>'+esc(e.a||'—')+'</dd><dt>'+tr('rv.c')+'</dt><dd>'+(e.c?esc(e.c):'<em>'+tr('rv.nocom')+'</em>')+'</dd></dl>'+
    (e.rev?'':'<button type="button" class="ghost2" data-rv="'+ev.indexOf(e)+'">'+tr('rv.mark')+'</button>')+'</article>').join('')
    :'<div class="empty">'+tr('rv.none')+'</div>';
}
$('rv-list').onclick=e=>{const b=e.target.closest('[data-rv]');if(!b)return;
  const x=st.events[+b.dataset.rv];if(x){x.rev=Date.now();save();sync()}};

/* ---------- staff: analytics, computed from tickets and recorded chat events ---------- */
let anPer='all',anItems=[];
const AN_PER=['today','7','30','all'];
function anSince(){if(anPer==='all')return 0;if(anPer==='today'){const d=new Date();d.setHours(0,0,0,0);return d.getTime()}return Date.now()-anPer*864e5}
/* label of a question group: a chat intent, or a knowledge base entry added by staff */
function qLabel(i){if(!i.startsWith('kb:'))return tr('i.'+i);
  const e=st.kb.find(x=>x.id===i.slice(3)),d=e&&kbData(e);return d?d.q[ui][0]||d.q.en[0]:i.slice(3)}
function renderAnalytics(){
  if(!isStaff()){$('an').innerHTML='';return}
  const t0=anSince(),inP=at=>at>=t0,ev=(st.events||[]).filter(e=>inP(e.at)),tk=st.tickets.filter(t=>inP(t.at));
  const fbs=ev.filter(e=>e.k==='fb'&&e.role!=='staff'),up=fbs.filter(e=>e.v).length,dn=fbs.length-up;
  const rated=st.tickets.filter(t=>t.rating&&inP(t.rating.at)),avg=rated.length?(rated.reduce((a,t)=>a+t.rating.stars,0)/rated.length).toFixed(1):'—';
  const qs=ev.filter(e=>e.k==='q'&&e.i!=='greet'),un=qs.filter(e=>e.i==='fb'),escN=ev.filter(e=>e.k==='esc').length,cnt={};
  qs.forEach(e=>{cnt[e.i]=(cnt[e.i]||0)+1});
  const top=Object.entries(cnt).sort((a,b)=>b[1]-a[1]).slice(0,5);
  /* unanswered questions and "Not helpful" ratings, grouped by question text; only the text is kept, never who asked */
  const grp={},add=(t,k,at)=>{const key=t.trim().toLowerCase(),x=grp[key]=grp[key]||{t:t.trim(),un:0,nh:0,at:0};x[k]++;x.at=Math.max(x.at,at)};
  un.forEach(e=>{if(e.t)add(e.t,'un',e.at)});fbs.forEach(e=>{if(!e.v&&e.q)add(e.q,'nh',e.at)});
  anItems=Object.values(grp).sort((a,b)=>b.un+b.nh-a.un-a.nh||b.at-a.at).slice(0,10);
  const bars=(rows,cls)=>{const max=Math.max(1,...rows.map(r=>r[1]));
    return rows.map(([l,n,c])=>'<div class="brow"><span>'+esc(l)+'</span><div class="track"><i class="'+(c||cls||'')+'" style="width:'+Math.round(100*n/max)+'%"></i></div><b>'+n+'</b></div>').join('')};
  const over=st.tickets.filter(isOverdue).length,none='<div class="empty">'+tr('an.un.none')+'</div>';
  const kpi=(k,v,s,c)=>'<div class="stat'+(c?' '+c:'')+'"><span class="k">'+k+'</span><b class="v">'+v+'</b><span class="s">'+(s||'&nbsp;')+'</span></div>';
  $('an').innerHTML=
    '<div class="tabs2 anper" role="group" aria-label="'+esc(tr('an.period'))+'">'+AN_PER.map(p=>'<button type="button" data-per="'+p+'" aria-pressed="'+(anPer===p)+'">'+tr('an.p.'+p)+'</button>').join('')+'</div>'+
    '<div class="stats">'+kpi(tr('an.questions'),qs.length)+
      kpi(tr('an.unans'),qs.length?Math.round(100*un.length/qs.length)+'%':'—',qs.length?tr('an.unans.s',{u:un.length,n:qs.length}):tr('an.nodata'),un.length?'alert':'')+
      kpi(tr('an.tickets'),tk.length,tr('an.tickets.s',{n:tk.filter(t=>t.status!=='Resolved').length}))+
      kpi(tr('an.esc'),escN,tr('an.esc.s'))+
      kpi(tr('an.rating'),rated.length?avg+' ★':'—',rated.length?tr('an.rating.s',{n:rated.length}):tr('an.nodata'))+
      kpi(tr('an.helpful'),up+dn?Math.round(100*up/(up+dn))+'%':'—',up+dn?tr('an.helpful.s',{u:up,n:up+dn}):tr('an.nodata'))+
      kpi(tr('an.overdue'),over,tr('an.overdue.now'),over?'alert':'ok')+'</div>'+
    /* AI mode (ai.js): the switch and how often the AI answered, found nothing or was unavailable */
    '<section class="blk" id="an-ai"><h3 class="sect">'+tr('an.ai.title')+'</h3>'+
      '<div class="aisw"><p class="hint">'+tr('an.ai.hint')+'</p><button type="button" class="mi axm" id="ai-sw" aria-pressed="'+aiOn()+'"><span>'+tr('an.ai.sw')+'</span><span class="tgl" aria-hidden="true"></span></button></div>'+
      '<div class="stats">'+[['answer','an.ai.ans'],['unknown','an.ai.unk'],['fallback','an.ai.fb']].map(([r,k])=>kpi(tr(k),ev.filter(e=>e.k==='ai'&&e.r===r).length,tr(k+'.s'))).join('')+'</div></section>'+
    '<section class="blk"><h3 class="sect">'+tr('an.top')+'</h3>'+(top.length?bars(top.map(([i,n])=>[qLabel(i),n]),'o'):none)+'</section>'+
    '<section class="blk"><h3 class="sect">'+tr('an.un.title')+'</h3><p class="hint">'+tr('an.un.hint')+'</p>'+(anItems.length?anItems.map((x,i)=>
      '<div class="unq"><div><b>'+esc(x.t)+'</b><span class="chips">'+(x.un?'<span class="chip warn">'+tr('an.un.un',{n:x.un})+'</span>':'')+(x.nh?'<span class="chip">'+tr('an.un.nh',{n:x.nh})+'</span>':'')+'<small>'+dt(x.at)+'</small></span></div>'+
      '<button type="button" class="ghost2" data-newq="'+i+'">'+tr('an.un.create')+'</button></div>').join(''):none)+'</section>'+
    '<div class="duo">'+
      '<section class="blk"><h3 class="sect">'+tr('an.bystatus')+'</h3>'+bars(STATUS.map((s,i)=>[tr('st.'+s),tk.filter(t=>t.status===s).length,['o','p','g'][i]]))+'</section>'+
      '<section class="blk"><h3 class="sect">'+tr('an.byoffice')+'</h3>'+bars(OFFICES.map(o=>[o,tk.filter(t=>t.office===o).length]),'p')+'</section>'+
    '</div>'+
    '<section class="blk"><h3 class="sect">'+tr('an.reviews')+'</h3>'+(rated.length?rated.slice().sort((a,b)=>b.rating.at-a.rating.at).slice(0,5).map(t=>
      '<div class="rev"><span class="stars">'+stars(t.rating.stars)+'</span> <span class="chip">'+esc(t.office)+'</span> <small>'+dt(t.rating.at)+'</small>'+
      (t.rating.comment?'<p>'+esc(t.rating.comment)+'</p>':'')+'</div>').join(''):none)+'</section>';
}
$('an').onclick=e=>{const p=e.target.closest('[data-per]');if(p){anPer=p.dataset.per;return renderAnalytics()}
  const sw=e.target.closest('#ai-sw');if(sw){aiSet(!aiOn());sw.setAttribute('aria-pressed',String(aiOn()));return}
  const c=e.target.closest('[data-newq]');if(c){const t=anItems[+c.dataset.newq].t;show('kb');kbOpen(null,t)}};

/* ---------- staff: knowledge base (US16) ---------- */
let kbQ='',kbDr=null;             /* kbDr: {mode:'edit'|'hist', id} while the drawer is open */
const kbLast=e=>e.vers.concat(e.log).reduce((a,x)=>x.at>a.at?x:a);
const kbText=d=>LANGS.map(l=>d.q[l].join(' ')+' '+d.a[l]).join(' ').toLowerCase();
function renderKb(){
  if(!isStaff()){$('kb-list').innerHTML='';kbClose();return}
  const q=kbQ.trim().toLowerCase(),list=st.kb.filter(e=>!q||kbText(kbData(e)).includes(q)).sort((a,b)=>(a.status==='archived')-(b.status==='archived'));
  $('kb-list').innerHTML=list.length?list.map(e=>{const d=kbData(e),l=kbLast(e),arch=e.status==='archived';
    return '<article class="kbi'+(arch?' arch':'')+'"><div class="kbh"><span class="chip">'+tr('kb.'+e.kind)+'</span><span class="tag">'+tr('cat.'+d.cat)+'</span>'+
      '<span class="chip'+(arch?'':' done')+'">'+tr(arch?'kb.arch':'kb.pub')+'</span><small>v'+e.vn+' · '+esc(l.by)+' · '+dt(l.at)+'</small></div>'+
      '<h3>'+esc(d.q[ui][0]||d.q.en[0]||'')+'</h3>'+(d.x?'<p class="kbxs">'+esc(kbXText(e.kind,d.x))+'</p>':'')+'<p>'+esc(d.a[ui].replace(/\n/g,' · ').slice(0,170))+(d.a[ui].length>170?'…':'')+'</p>'+
      '<div class="btns"><button type="button" class="ghost2" data-kbe="'+e.id+'">'+tr('kb.edit')+'</button><button type="button" class="ghost2" data-kbh="'+e.id+'">'+tr('kb.hist')+'</button>'+
      '<button type="button" class="ghost2" data-kba="'+e.id+'">'+tr(arch?'kb.restore':'kb.archive')+'</button></div></article>'}).join('')
    :'<div class="empty">'+tr('kb.none')+'</div>';
}
const LANG_NAME={en:'English',kk:'Қазақша',ru:'Русский'};
/* events, clubs and teachers (US21, US22) have extra fields (x); office hours and weekdays are typed with English day names */
const KB_KINDS=['faq','office','event','club','teacher','place'];
const WD_EN=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],WD_ORDER=[1,2,3,4,5,6,0];
const KB_KDEF={event:['life','ev'],club:['life','clubs'],teacher:['acad','fac'],place:['campus','map']};    /* category and source suggested for a new entry of this type */
const MAIL_RE=/^[a-z0-9._-]+@university\.demo$/i,TIME_RE=/^\d{2}:\d{2}$/,PHONE_RE=/\+?\d[\d ()-]{6,}\d/;
const ohLine=oh=>oh.map(h=>WD_EN[h.d]+' '+h.a+'-'+h.b).join(', ');
/* short summary of the extra fields for the entry list and the version history */
function kbXText(kind,x){
  if(kind==='event'){const s=dayText(evDay(x),ui)+' · '+x.a+'–'+x.b+' · '+x.place;return evEnd(x)<=clock()?s+' · '+tr('kb.past'):s}
  if(kind==='club')return wdName(x.wd,ui,true)+' · '+x.a+'–'+x.b+' · '+x.place+' · '+x.who+', '+x.mail;
  if(kind==='teacher')return x.courses.join(', ')+' · '+x.room+' · '+x.mail+' · '+ohLine(x.oh);
  return ''}
function kbXFields(kind,x){const f=(lab,html)=>'<label class="fld inline">'+tr(lab)+html+'</label>',v=s=>' value="'+esc(s||'')+'"';
  const rooms=t=>[...CAMPUS.values()].filter(r=>!t||r.t===t).map(r=>'<option value="'+r.id+'">').join('')+(t?'':PLACES.map(id=>'<option value="'+id+'">'+esc(tr('sv.'+id))+'</option>').join(''));
  const g=(k,html)=>'<fieldset class="kbxf" data-k="'+k+'"'+(k===kind?'':' hidden')+'><div class="selrow">'+html+'</div></fieldset>';
  const ex=k=>kind===k?x||{}:{};
  return '<datalist id="kb-rooms">'+rooms()+'</datalist><datalist id="kb-offices">'+rooms('office')+'</datalist>'+
    g('event',f('kb.f.date','<input type="date" name="x-date"'+v(ex('event').a?isoDay(evDay(ex('event'))):isoDay(today0()))+'>')+
      f('kb.f.from','<input type="time" name="x-a"'+v(ex('event').a)+'>')+f('kb.f.to','<input type="time" name="x-b"'+v(ex('event').b)+'>')+
      f('kb.f.place','<input name="x-place" list="kb-rooms" autocomplete="off"'+v(ex('event').place)+'>'))+
    g('club',f('kb.f.wd','<select name="x-wd">'+WD_ORDER.map(d=>'<option value="'+d+'"'+(ex('club').wd===d?' selected':'')+'>'+esc(wdName(d,ui,true))+'</option>').join('')+'</select>')+
      f('kb.f.from','<input type="time" name="x-ca"'+v(ex('club').a)+'>')+f('kb.f.to','<input type="time" name="x-cb"'+v(ex('club').b)+'>')+
      f('kb.f.place','<input name="x-cplace" list="kb-rooms" autocomplete="off"'+v(ex('club').place)+'>')+
      f('kb.f.who','<input name="x-who" autocomplete="off"'+v(ex('club').who)+'>')+f('kb.f.mail','<input name="x-mail" autocomplete="off"'+v(ex('club').mail)+'>'))+
    g('teacher',f('kb.f.courses','<input name="x-courses" autocomplete="off"'+v((ex('teacher').courses||[]).join(', '))+'>')+
      f('kb.f.mail','<input name="x-tmail" autocomplete="off"'+v(ex('teacher').mail)+'>')+
      f('kb.f.room','<input name="x-room" list="kb-offices" autocomplete="off"'+v(ex('teacher').room)+'>')+
      f('kb.f.oh','<input name="x-oh" autocomplete="off"'+v(ex('teacher').oh?ohLine(ex('teacher').oh):'')+'>'))}
/* the labels of the language fields and the visible extra fields follow the entry type */
function kbKindUI(f,fresh){const k=f.kind.value,X=KB_X.includes(k);
  f.querySelectorAll('.kbxf').forEach(x=>x.hidden=x.dataset.k!==k);
  f.querySelectorAll('.lq').forEach(x=>x.textContent=tr(X?'kb.qv.'+k:'kb.qv'));
  f.querySelectorAll('.la').forEach(x=>x.textContent=tr(X?'kb.ans.'+k:'kb.ans'));
  if(fresh&&KB_KDEF[k]){f.cat.value=KB_KDEF[k][0];f.src.value=KB_KDEF[k][1]}}
/* editor: question variants and answer in EN / KK / RU, category, source; prefill is a question from Analytics */
function kbOpen(id,prefill){
  const e=id&&st.kb.find(x=>x.id===id),d=e?kbData(e):{kind:'faq',cat:'reg',src:'ssc',q:{en:[],kk:[],ru:[]},a:{en:'',kk:'',ru:''}},kind=e?e.kind:'faq';
  if(prefill)d.q[detect(prefill)]=[prefill];
  const opt=(arr,cur,lab)=>arr.map(x=>'<option value="'+x+'"'+(x===cur?' selected':'')+'>'+esc(lab(x))+'</option>').join('');
  kbDr={mode:'edit',id:e?e.id:null};
  $('kb-detail').innerHTML='<div class="panel"><div class="ph"><h3>'+tr(e?'kb.editT':'kb.new')+'</h3><button type="button" class="ghost x" data-kbx aria-label="'+tr('d.close')+'">×</button></div>'+
    '<form id="kb-form" novalidate><div class="selrow">'+
      '<label class="fld inline">'+tr('kb.kind')+'<select name="kind">'+opt(KB_KINDS,kind,k=>tr('kb.'+k))+'</select></label>'+
      '<label class="fld inline">'+tr('kb.cat')+'<select name="cat">'+opt(KB_CATS,d.cat,c=>tr('cat.'+c))+'</select></label>'+
      '<label class="fld inline">'+tr('kb.src')+'<select name="src">'+opt(KB_SRCS,d.src,s=>T[ui].S[s])+'</select></label></div>'+
    kbXFields(kind,d.x)+
    LANGS.map(l=>'<fieldset class="kbl" data-l="'+l+'"><legend>'+l.toUpperCase()+' · '+LANG_NAME[l]+' <span class="chip warn miss">'+tr('kb.miss')+'</span></legend>'+
      '<label class="fld"><span class="lq"></span><textarea name="q-'+l+'" rows="2">'+esc(d.q[l].join('\n'))+'</textarea></label>'+
      '<label class="fld"><span class="la"></span><textarea name="a-'+l+'" rows="3">'+esc(d.a[l])+'</textarea></label></fieldset>').join('')+
    '<p class="kberr" role="alert" hidden></p>'+
    '<div class="btns"><button type="submit" class="primary">'+tr('kb.publish')+'</button><button type="button" class="ghost2" data-kbx>'+tr('kb.cancel')+'</button></div></form></div>';
  const f=$('kb-form');kbKindUI(f,false);f.kind.onchange=()=>kbKindUI(f,!e);
  kbShow();
}
function kbForm(f){const d={kind:f.kind.value,cat:f.cat.value,src:f.src.value,q:{},a:{}};
  LANGS.forEach(l=>{d.q[l]=f['q-'+l].value.split('\n').map(s=>s.trim()).filter(Boolean);d.a[l]=f['a-'+l].value.trim()});return d}
/* extra fields of an event, club or teacher -> {x} or {err: message key}. Places come from the campus map only; no phone numbers anywhere */
function kbX(f,d,cur){const k=d.kind,val=n=>f[n].value.trim(),up=n=>val(n).toUpperCase();
  if(LANGS.some(l=>PHONE_RE.test(d.q[l].join(' ')+' '+d.a[l]))||(k==='club'&&PHONE_RE.test(val('x-who'))))return{err:'kb.e.phone'};
  const where=n=>{const v=val(n),l=v.toLowerCase();return PLACES.includes(l)?l:v.toUpperCase()},onMap=id=>CAMPUS.has(id)||PLACES.includes(id);
  if(k==='event'){const date=val('x-date'),a=val('x-a'),b=val('x-b'),place=where('x-place');
    if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!TIME_RE.test(a)||!TIME_RE.test(b)||a>=b)return{err:'kb.e.date'};
    if(!onMap(place))return{err:'kb.e.place'};
    /* a date that was not changed keeps its "relative to today" rule */
    const keep=cur&&cur.x&&!cur.x.date&&isoDay(evDay(cur.x))===date;
    return{x:Object.assign(keep?(cur.x.wd!=null?{wd:cur.x.wd}:{rel:cur.x.rel||0}):{date},{a,b,place})}}
  if(k==='club'){const a=val('x-ca'),b=val('x-cb'),place=where('x-cplace'),who=val('x-who'),mail=val('x-mail').toLowerCase();
    if(!TIME_RE.test(a)||!TIME_RE.test(b)||a>=b)return{err:'kb.e.time'};
    if(!onMap(place))return{err:'kb.e.place'};
    if(!who)return{err:'kb.e.who'};
    if(!MAIL_RE.test(mail))return{err:'kb.e.mail'};
    return{x:{wd:+f['x-wd'].value,a,b,place,who,mail}}}
  if(k==='teacher'){const courses=[...new Set(val('x-courses').toUpperCase().split(/[\s,;]+/).filter(Boolean))],mail=val('x-tmail').toLowerCase(),room=up('x-room');
    if(!courses.length||!courses.every(c=>/^[A-Z]{2,4}\d{3}$/.test(c)))return{err:'kb.e.courses'};
    if(!MAIL_RE.test(mail))return{err:'kb.e.mail'};
    const r=CAMPUS.get(room);if(!r||r.t!=='office')return{err:'kb.e.room'};
    const oh=[],re=/(sun|mon|tue|wed|thu|fri|sat)[a-z]*\.?\s+(\d{1,2}:\d{2})\s*[–-]\s*(\d{1,2}:\d{2})/gi;let m;
    while((m=re.exec(val('x-oh')))){const p=t=>t.padStart(5,'0');oh.push({d:WD_EN.findIndex(w=>w.toLowerCase()===m[1].toLowerCase()),a:p(m[2]),b:p(m[3])})}
    if(!oh.length||oh.some(h=>h.a>=h.b))return{err:'kb.e.oh'};
    return{x:{courses,mail,room,oh}}}
  return{}}
function kbPublish(f){
  const d=kbForm(f),miss=kbMissing(d),e=kbDr.id&&st.kb.find(x=>x.id===kbDr.id),by=U.full,at=Date.now(),er=f.querySelector('.kberr');
  f.querySelectorAll('.kbl').forEach(x=>x.classList.toggle('bad',miss.includes(x.dataset.l)));
  if(miss.length){   /* blocked: nothing is saved, the published version stays active */
    er.textContent=tr('kb.err',{l:miss.map(x=>x.toUpperCase()).join(', ')})+(e?' '+tr('kb.keep'):'');er.hidden=false;return}
  const xr=kbX(f,d,e&&e.kind===d.kind?kbData(e):null);
  if(xr.err){er.textContent=tr(xr.err)+(e?' '+tr('kb.keep'):'');er.hidden=false;return}
  const {kind,...data}=d;if(xr.x)data.x=xr.x;
  if(!e)st.kb.push({id:'kb'+at,kind,intent:null,status:'published',vn:1,vers:[{n:1,act:'create',by,at,...data}],log:[]});
  else{const cur=kbData(e),same=JSON.stringify([cur.cat,cur.src,cur.q,cur.a,cur.x||null])===JSON.stringify([data.cat,data.src,data.q,data.a,data.x||null]);
    if(!same||kind!==e.kind){const n=Math.max(...e.vers.map(v=>v.n))+1;e.vers.push({n,act:'edit',by,at,...data});e.vn=n;e.kind=kind}}
  save();kbClose();sync()}
function kbHistory(id){
  const e=st.kb.find(x=>x.id===id);if(!e)return;kbDr={mode:'hist',id};
  const d=kbData(e),prev=e.vers.filter(v=>v.n<e.vn).sort((a,b)=>b.n-a.n)[0];
  const items=e.vers.map(v=>({at:v.at,v})).concat(e.log.map(x=>({at:x.at,x}))).sort((a,b)=>b.at-a.at);
  const body=v=>(v.x?'<p class="kbxs">'+esc(kbXText(e.kind,v.x))+'</p>':'')+LANGS.map(l=>'<div class="kbvl"><b>'+l.toUpperCase()+'</b> '+esc(v.q[l].join(' / '))+'<p>'+esc(v.a[l])+'</p></div>').join('');
  $('kb-detail').innerHTML='<div class="panel"><div class="ph"><h3>'+tr('kb.histT')+'</h3><button type="button" class="ghost x" data-kbx aria-label="'+tr('d.close')+'">×</button></div>'+
    '<p class="meta"><b>'+esc(d.q[ui][0]||d.q.en[0])+'</b></p>'+
    (prev?'<div class="btns"><button type="button" class="primary" data-kbr="'+e.id+'">'+tr('kb.rb',{n:prev.n})+'</button></div>':'<p class="hint">'+tr('kb.rbnone')+'</p>')+
    '<ol class="kbvers">'+items.map(({v,x})=>v?
      '<li class="'+(v.n===e.vn?'act':'')+'"><div><b>v'+v.n+'</b> '+tr('kb.a.'+v.act)+' · '+esc(v.by)+' · '+dt(v.at)+(v.n===e.vn?' <span class="chip done">'+tr('kb.active')+'</span>':'')+'</div>'+
        '<details><summary>'+tr('kb.show')+'</summary><span class="tag">'+tr('cat.'+v.cat)+' · '+esc(T[ui].S[v.src]||'')+'</span>'+body(v)+'</details></li>'
      :'<li class="log"><div>'+tr('kb.a.'+x.act,{f:x.from,t:x.to})+' · '+esc(x.by)+' · '+dt(x.at)+'</div></li>').join('')+'</ol></div>';
  kbShow();
}
function kbShow(){$('kb-detail').hidden=$('kb-scrim').hidden=false;$('kb-detail').scrollTop=0;const f=$('kb-detail').querySelector('textarea,button.primary');if(f)f.focus()}
function kbClose(){kbDr=null;$('kb-detail').hidden=$('kb-scrim').hidden=true;$('kb-detail').innerHTML=''}
function kbLog(e,act,o){e.log.push(Object.assign({act,by:U.full,at:Date.now()},o))}
$('kb-q').oninput=e=>{kbQ=e.target.value;renderKb()};
$('kb-add').onclick=()=>kbOpen(null);
$('kb-scrim').onclick=kbClose;
$('kb-list').onclick=ev=>{const b=ev.target.closest('[data-kbe],[data-kbh],[data-kba]');if(!b)return;
  if(b.dataset.kbe)return kbOpen(b.dataset.kbe);
  if(b.dataset.kbh)return kbHistory(b.dataset.kbh);
  const e=st.kb.find(x=>x.id===b.dataset.kba);if(!e)return;
  e.status=e.status==='archived'?'published':'archived';kbLog(e,e.status==='archived'?'archive':'restore');save();sync()};
$('kb-detail').onclick=ev=>{if(ev.target.closest('[data-kbx]'))return kbClose();
  const r=ev.target.closest('[data-kbr]');if(!r)return;
  const e=st.kb.find(x=>x.id===r.dataset.kbr),prev=e&&e.vers.filter(v=>v.n<e.vn).sort((a,b)=>b.n-a.n)[0];if(!prev)return;
  kbLog(e,'rollback',{from:e.vn,to:prev.n});e.vn=prev.n;save();sync();kbHistory(e.id)};
$('kb-detail').onsubmit=ev=>{ev.preventDefault();kbPublish(ev.target)};
$('kb-detail').oninput=ev=>{const fs=ev.target.closest('.kbl');if(fs&&fs.classList.contains('bad')){const d=kbForm($('kb-form'));fs.classList.toggle('bad',kbMissing(d).includes(fs.dataset.l))}};

/* ---------- staff: Attendance (demo) — simulates a teacher marking an absence (US18) ---------- */
let attSel={uid:'24010302',c:'INF451'},attMsg='';
const STUDENTS=()=>Object.values(ACCOUNTS).filter(a=>a.role==='student');
function renderAtt(){
  if(!isStaff()){$('att').innerHTML='';attMsg='';return}
  const list=attList(attSel.uid);if(!list.some(x=>x.c===attSel.c))attSel.c=list[0].c;
  const cur=list.find(x=>x.c===attSel.c),opt=(v,cur,l)=>'<option value="'+v+'"'+(v===cur?' selected':'')+'>'+esc(l)+'</option>';
  const stat=x=>x.left<0?'<span class="chip warn">'+tr('att.st.over')+'</span>':x.left<=ATT_WARN?'<span class="chip warn">'+tr('att.st.warn')+'</span>':'<span class="chip done">'+tr('att.st.ok')+'</span>';
  $('att').innerHTML='<form class="attform" id="att-form"><div class="selrow">'+
      '<label class="fld inline">'+tr('d.student')+'<select id="att-s">'+STUDENTS().map(a=>opt(a.login,attSel.uid,a.name+' · '+a.login)).join('')+'</select></label>'+
      '<label class="fld inline">'+tr('gr.course')+'<select id="att-c">'+list.map(x=>opt(x.c,attSel.c,x.c+' '+x.t)).join('')+'</select></label></div>'+
      '<p class="attnow">'+tr('att.now',{a:'<b>'+cur.abs+'</b>',l:'<b>'+cur.lim+'</b>'})+' '+stat(cur)+'</p>'+
      '<div class="btns"><button type="submit" class="primary">'+tr('att.mark')+'</button></div>'+
      (attMsg?'<p class="attmsg" role="status">'+esc(attMsg)+'</p>':'')+'</form>'+
    '<h3 class="sect">'+tr('att.all')+'</h3><div class="tw"><table><thead><tr><th>'+tr('d.student')+'</th><th>'+tr('gr.course')+'</th><th>'+tr('att.abs')+'</th><th>'+tr('att.lim')+'</th><th>'+tr('th.status')+'</th></tr></thead><tbody>'+
    STUDENTS().flatMap(a=>attList(a.login).map(x=>'<tr><td>'+avatar(a.name)+' '+esc(a.name)+' <small class="mono">'+a.login+'</small></td><td><b>'+x.c+'</b> '+esc(x.t)+'</td><td>'+x.abs+'</td><td>'+x.lim+'</td><td>'+stat(x)+'</td></tr>')).join('')+
    '</tbody></table></div>'}
$('att').onchange=e=>{if(e.target.id==='att-s'){attSel.uid=e.target.value;attSel.c=''}else if(e.target.id==='att-c')attSel.c=e.target.value;attMsg='';renderAtt()};
$('att').onsubmit=e=>{e.preventDefault();const a=ACCOUNTS[attSel.uid],sent=markAbsence(attSel.uid,attSel.c),x=attList(attSel.uid).find(y=>y.c===attSel.c);
  attMsg=tr('att.marked',{s:a.name,c:x.c,a:x.abs,l:x.lim})+' '+tr(sent?'att.sent':'att.nosent');sync()};

/* ---------- staff: Housing requests (US20); a status change notifies the student ---------- */
const H_STATUS=['submitted','progress','done'];
function renderHousing(){
  if(!isStaff()){$('hr-list').innerHTML='';return}
  const list=st.housing.slice().sort((a,b)=>(a.status==='done')-(b.status==='done')||b.at-a.at);
  $('c-h').textContent=list.filter(h=>h.status!=='done').length;
  $('hr-list').innerHTML=list.length?list.map(h=>'<article class="rvi hri'+(h.status==='done'?' done':'')+'"><div class="rvh"><span class="mono">H-'+h.n+'</span>'+
    '<span class="chip'+(h.status==='done'?' done':h.status==='progress'?' prog':' warn')+'">'+tr('h.st.'+h.status)+'</span><span class="who">'+avatar(h.who)+' '+esc(h.who)+' · ID '+esc(h.uid)+'</span><small>'+dt(h.at)+'</small></div>'+
    '<dl><dt>'+tr('h.dormL')+'</dt><dd>'+esc(tr('h.dorm',{n:h.dorm}))+'</dd><dt>'+tr('h.roomL')+'</dt><dd>'+esc(h.room)+'</dd><dt>'+tr('h.typeL')+'</dt><dd>'+tr('h.t.'+h.type)+'</dd>'+
    '<dt>'+tr('h.descL')+'</dt><dd>'+esc(h.desc)+'</dd><dt>'+tr('hr.upd')+'</dt><dd>'+dt(h.upd)+'</dd></dl>'+
    '<label class="fld inline">'+tr('th.status')+'<select data-hr="'+h.n+'">'+H_STATUS.map(s=>'<option value="'+s+'"'+(s===h.status?' selected':'')+'>'+tr('h.st.'+s)+'</option>').join('')+'</select></label></article>').join('')
    :'<div class="empty">'+tr('hr.none')+'</div>'}
$('hr-list').onchange=e=>{const n=e.target.dataset&&e.target.dataset.hr;if(!n)return;
  if(setHStatus(+n,e.target.value))sync()};

/* ---------- staff: Live chats (US4, US26). The queue and the thread are re-rendered on every change (also from a student's tab);
   the reply field and the template search are static elements, so what the staff member is typing is kept. ---------- */
let lcSel=null,lcShown=null,lcN=-1;
const LANG_SHORT={en:'EN',kk:'ҚАЗ',ru:'РУС'};
const lcChip=c=>'<span class="chip'+(c.status==='wait'?' warn':c.status==='active'?' done':'')+'">'+tr('lc.st.'+c.status)+'</span>';
const lcName=c=>(ACCOUNTS[c.uid]&&ACCOUNTS[c.uid].first)||c.who||'';
function renderLive(){
  if(!isStaff()){$('lc-queue').innerHTML=$('lc-thread').innerHTML=$('lc-head').innerHTML='';$('lc-form').hidden=$('lc-thread').hidden=true;lcSel=lcShown=null;return}
  const all=st.live||[],open=all.filter(c=>c.status!=='closed').sort((a,b)=>(a.status!=='wait')-(b.status!=='wait')||a.at-b.at),
    closed=all.filter(c=>c.status==='closed').sort((a,b)=>b.upd-a.upd).slice(0,5);
  $('c-l').textContent=all.filter(c=>c.status==='wait').length;
  $('lc-demo').checked=!!st.liveDemo;
  $('lc-hours').textContent=tr('lc.hours',{a:LIVE_H.open+':00',b:LIVE_H.close+':00',s:tr(liveOn()?'lc.now.on':'lc.now.off')});
  const last=c=>{const m=c.msgs.filter(x=>x.t).slice(-1)[0]||c.hist.filter(x=>x.me).slice(-1)[0];return m?m.t:''};
  const item=c=>'<li><button type="button" class="lci'+(c.id===lcSel?' sel':'')+'" data-lc="'+esc(c.id)+'"'+(c.id===lcSel?' aria-current="true"':'')+'>'+
    '<span class="lch">'+avatar(c.who)+'<b>'+esc(c.who)+'</b><span class="chip">'+LANG_SHORT[c.lang]+'</span>'+lcChip(c)+'</span>'+
    '<span class="lcl">'+esc(last(c).slice(0,90))+'</span><small>ID '+esc(c.uid)+' · '+dt(c.at)+'</small></button></li>';
  $('lc-queue').innerHTML='<h3 class="sect">'+tr('lc.open')+' <span class="count">'+open.length+'</span></h3>'+(open.length?'<ul class="lcul">'+open.map(item).join('')+'</ul>':'<div class="empty">'+tr('lc.none')+'</div>')+
    (closed.length?'<h3 class="sect">'+tr('lc.closedL')+'</h3><ul class="lcul">'+closed.map(item).join('')+'</ul>':'');
  const c=all.find(x=>x.id===lcSel);
  if(!c){$('lc-head').innerHTML='<p class="hint">'+tr('lc.pick')+'</p>';$('lc-thread').innerHTML='';$('lc-thread').hidden=$('lc-form').hidden=true;lcShown=null;lcN=-1;return}
  $('lc-head').innerHTML='<div class="lchead"><h3>'+avatar(c.who)+' '+esc(c.who)+' <small class="mono">ID '+esc(c.uid)+'</small></h3><span class="chip">'+esc(tr('lc.lang',{l:LANG_NAME[c.lang]}))+'</span>'+lcChip(c)+
    (c.status==='wait'?'<button type="button" class="primary sm" data-lcj>'+tr('lc.join')+'</button>':'')+'</div>';
  const ini=esc((ACCOUNTS[c.uid]||{}).ini||'?'),row=(cls,av,t)=>'<div class="row'+cls+'"><div class="av">'+av+'</div><div class="bub">'+esc(t)+'</div></div>';
  const sysL=t=>'<div class="sys">'+esc(t)+'</div>';
  $('lc-thread').hidden=false;
  $('lc-thread').innerHTML='<div class="sys">'+esc(tr('lc.before'))+'</div>'+c.hist.map(x=>row(x.me?' hist':' hist bot',x.me?ini:'HD',x.t)).join('')+sysL(tr('lc.handover'))+
    c.msgs.map(m=>m.by==='s'?row('',ini,m.t):m.by==='t'?row(' me staff','ST',m.t):sysL(tr(m.by==='j'?'lc.sys.j':m.by==='x'?'lc.sys.x':'lc.sys.xs',{n:c.staff||''}))).join('');
  if(lcShown!==c.id||lcN!==c.msgs.length)$('lc-thread').scrollTop=$('lc-thread').scrollHeight;
  lcN=c.msgs.length;
  $('lc-form').hidden=c.status==='closed';
  $('lc-rl').textContent=tr('lc.reply',{l:LANG_NAME[c.lang]});
  if(lcShown!==c.id){lcShown=c.id;$('lc-text').value='';$('lc-tq').value='';$('lc-msg').textContent=''}
  renderTplPick()}
/* templates for the open chat: the title in the interface language, the text as it will be inserted (the student's language, with the name) */
function renderTplPick(){const c=(st.live||[]).find(x=>x.id===lcSel);if(!c||!isStaff()){$('lc-tres').innerHTML='';return}
  const list=tplSearch($('lc-tq').value),name=lcName(c);
  $('lc-tres').innerHTML=list.length?list.map(t=>{const x=tplText(t,c.lang,name);return '<li class="tpli"><div><b>'+esc(t.title[ui])+'</b><span>'+esc(x.length>120?x.slice(0,120)+'…':x)+'</span></div>'+
    '<button type="button" class="ghost2 sm" data-tpl="'+esc(t.id)+'" aria-label="'+esc(tr('lc.insA',{t:t.title[ui],l:LANG_NAME[c.lang]}))+'">'+tr('lc.ins')+'</button></li>'}).join('')
    :'<li class="none">'+tr('lc.tnone')+'</li>'}
/* insert at the cursor of the reply field (or replace the selected text); the staff member can edit before sending */
function lcInsert(s){const a=$('lc-text'),v=a.value,p0=a.selectionStart==null?v.length:a.selectionStart,p1=a.selectionEnd==null?v.length:a.selectionEnd;
  a.value=v.slice(0,p0)+s+v.slice(p1);a.focus();const p=p0+s.length;a.setSelectionRange(p,p)}
$('lc-queue').onclick=e=>{const b=e.target.closest('[data-lc]');if(!b)return;lcSel=b.dataset.lc;renderLive();const t=$('lc-form').hidden?null:$('lc-tq');if(t)t.focus()};
$('lc-head').onclick=e=>{if(e.target.closest('[data-lcj]')&&liveJoin(lcSel)){sync();$('lc-text').focus()}};
$('lc-tq').oninput=renderTplPick;
$('lc-tres').onclick=e=>{const b=e.target.closest('[data-tpl]');if(!b)return;const c=st.live.find(x=>x.id===lcSel),t=st.tpl.find(x=>x.id===b.dataset.tpl);if(!c||!t)return;
  lcInsert(tplText(t,c.lang,lcName(c)));$('lc-msg').textContent=tr('lc.inserted',{l:LANG_NAME[c.lang]})};
$('lc-form').onsubmit=e=>{e.preventDefault();if(!liveReply(lcSel,$('lc-text').value))return;$('lc-text').value='';$('lc-msg').textContent='';sync();$('lc-text').focus()};
$('lc-close').onclick=()=>{if(liveClose(lcSel))sync()};
$('lc-demo').onchange=e=>{st.liveDemo=e.target.checked;save();sync()};

/* ---------- staff: Reply templates (US26): create, edit, delete; title and text are required in all three languages ---------- */
let tpEd=null,tpDel=null;           /* tpEd: {id} while the editor is open (id null = new); tpDel: the template waiting for delete confirmation */
function renderTpl(){
  if(!isStaff()){$('tp-list').innerHTML='';tpClose();return}
  const list=tplSearch($('tp-q').value);
  $('tp-list').innerHTML=list.length?list.map(t=>'<article class="kbi tpi"><h3>'+esc(t.title[ui])+'</h3>'+
    LANGS.map(l=>'<div class="kbvl"><b>'+l.toUpperCase()+'</b> '+esc(t.title[l])+'<p>'+esc(t.text[l])+'</p></div>').join('')+
    (tpDel===t.id?'<div class="hiconfirm" role="alertdialog" aria-labelledby="tp-delq"><p id="tp-delq">'+esc(tr('tp.delq',{t:t.title[ui]}))+'</p><button type="button" class="primary danger" data-tpy="'+esc(t.id)+'">'+tr('tp.delyes')+'</button><button type="button" class="ghost2" data-tpn>'+tr('tp.cancel')+'</button></div>'
      :'<div class="btns"><button type="button" class="ghost2" data-tpe="'+esc(t.id)+'">'+tr('tp.edit')+'</button><button type="button" class="ghost2 danger" data-tpd="'+esc(t.id)+'">'+tr('tp.del')+'</button></div>')+'</article>').join('')
    :'<div class="empty">'+tr('tp.none')+'</div>'}
function tpMsg(k){const m=$('tp-msg');m.textContent=k?tr(k):'';m.hidden=!k}
function tpOpen(id){const t=id&&st.tpl.find(x=>x.id===id),v=(f,l)=>esc(t?t[f][l]:'');tpEd={id:t?t.id:null};tpDel=null;tpMsg('');
  const f=$('tp-form');f.hidden=false;
  f.innerHTML='<h3>'+tr(t?'tp.editT':'tp.new')+'</h3>'+LANGS.map(l=>'<fieldset class="kbl" data-l="'+l+'"><legend>'+l.toUpperCase()+' · '+LANG_NAME[l]+' <span class="chip warn miss">'+tr('kb.miss')+'</span></legend>'+
    '<label class="fld">'+tr('tp.name')+'<input name="t-'+l+'" autocomplete="off" maxlength="80" value="'+v('title',l)+'"></label>'+
    '<label class="fld">'+tr('tp.text')+'<textarea name="x-'+l+'" rows="3">'+v('text',l)+'</textarea></label></fieldset>').join('')+
    '<p class="kberr" role="alert" hidden></p><div class="btns"><button type="submit" class="primary">'+tr('tp.save')+'</button><button type="button" class="ghost2" data-tpc>'+tr('tp.cancel')+'</button></div>';
  renderTpl();f.scrollIntoView({block:'nearest'});f.querySelector('input').focus()}
function tpClose(){tpEd=null;$('tp-form').hidden=true;$('tp-form').innerHTML=''}
const tpData=f=>({title:Object.fromEntries(LANGS.map(l=>[l,f['t-'+l].value])),text:Object.fromEntries(LANGS.map(l=>[l,f['x-'+l].value]))});
$('tp-add').onclick=()=>tpOpen(null);
$('tp-q').oninput=renderTpl;
$('tp-form').onsubmit=e=>{e.preventDefault();const f=e.target,miss=tplSave(tpEd&&tpEd.id,tpData(f)),er=f.querySelector('.kberr');
  f.querySelectorAll('.kbl').forEach(x=>x.classList.toggle('bad',miss.includes(x.dataset.l)));
  if(miss.length){er.textContent=tr('tp.err',{l:miss.map(x=>x.toUpperCase()).join(', ')});er.hidden=false;return}
  tpClose();sync();tpMsg('tp.saved');$('tp-add').focus()};
$('tp-form').onclick=e=>{if(e.target.closest('[data-tpc]')){tpClose();$('tp-add').focus()}};
$('tp-form').oninput=e=>{const fs=e.target.closest('.kbl');if(fs&&fs.classList.contains('bad'))fs.classList.toggle('bad',tplMissing(tpData($('tp-form'))).includes(fs.dataset.l))};
$('tp-list').onclick=e=>{const b=e.target.closest('[data-tpe],[data-tpd],[data-tpy],[data-tpn]');if(!b)return;
  if(b.dataset.tpe)return tpOpen(b.dataset.tpe);
  if(b.dataset.tpd){tpDel=b.dataset.tpd;tpMsg('');renderTpl();const y=$('tp-list').querySelector('[data-tpy]');if(y)y.focus();return}
  if(b.dataset.tpy){if(tpEd&&tpEd.id===b.dataset.tpy)tpClose();tplDelete(b.dataset.tpy);tpDel=null;sync();tpMsg('tp.deleted');return}
  tpDel=null;renderTpl()};

/* ---------- staff: Lost & Found (US25): add a found item, link a found item to a request, mark returned. Staff see documents here;
   users never see this list. ---------- */
let lfMsgT='';
/* a place typed by staff: a place name in any language, a room of the map (F305) or a block ("block F") */
function lfPlaceIn(v){v=v.trim();if(!v)return null;const lo=v.toLowerCase();
  const p=PLACES.find(id=>id===lo||LANGS.some(l=>trL('sv.'+id,l).toLowerCase()===lo||trL('sv.'+id+'.s',l).toLowerCase()===lo));if(p)return p;
  const r=roomTokens(v,true).find(id=>CAMPUS.has(id));return r||lfPlace(v)}
function renderLf(){
  if(!isStaff()){$('lf-items').innerHTML=$('lf-reqs').innerHTML='';return}
  const f=$('lf-form'),keep=(sel,opts)=>{const v=sel.value;sel.innerHTML=opts;if([...sel.options].some(o=>o.value===v))sel.value=v};
  keep(f.cat,'<option value="">'+esc(tr('lf.f.auto'))+'</option>'+LF_CATS.map(c=>'<option value="'+c+'">'+esc(tr('lf.cat.'+c))+'</option>').join(''));
  keep(f.color,'<option value="">'+esc(tr('lf.f.none'))+'</option>'+LF_COLORS.map(([c])=>'<option value="'+c+'">'+esc(tr('lf.c.'+c))+'</option>').join(''));
  $('lf-places').innerHTML=PLACES.map(id=>'<option value="'+esc(tr('sv.'+id))+'">').join('')+[...CAMPUS.keys()].map(id=>'<option value="'+id+'">').join('');
  const today=isoDay(today0());f.when.max=today;if(!f.when.value)f.when.value=today;
  const reqs=st.lf.reqs.slice().sort((a,b)=>(a.status==='returned')-(b.status==='returned')||b.at-a.at),items=st.lf.items.slice().sort((a,b)=>(a.status==='returned')-(b.status==='returned')||b.at-a.at);
  $('c-lf').textContent=reqs.filter(r=>r.status==='open').length;
  const itemLabel=i=>'#'+i.id+' · '+i.what+' · '+lfPlaceText(i.place,ui);
  const dl=rows=>'<dl>'+rows.filter(Boolean).map(([k,v])=>'<dt>'+esc(k)+'</dt><dd>'+v+'</dd>').join('')+'</dl>';
  $('lf-reqs').innerHTML=reqs.length?reqs.map(r=>{const cand=r.status==='open'?lfMatches(r):[],linked=r.item&&st.lf.items.find(i=>i.id===r.item);
    const free=items.filter(i=>i.status==='stored'||i.req===r.n),opts=free.slice().sort((a,b)=>cand.includes(b)-cand.includes(a));
    return '<article class="rvi lfr'+(r.status==='returned'?' done':'')+'"><div class="rvh"><span class="mono">LF-'+r.n+'</span><span class="chip'+(r.status==='returned'?' done':r.status==='found'?' prog':' warn')+'">'+tr('lf.st.'+r.status)+'</span>'+
      '<span class="who">'+(r.uid?avatar(r.who)+' '+esc(r.who)+' · ID '+esc(r.uid):esc(tr('lf.visitor')))+'</span><small>'+dt(r.at)+'</small></div>'+
      dl([[tr('lf.itemL'),esc(lfWhat(r,ui))],r.desc&&[tr('lf.desc'),esc(r.desc)],[tr('lf.whereL'),esc(lfPlaceText(r.place,ui))],[tr('lf.f.when'),dmy(r.date)],[tr('lf.mailL'),esc(r.mail||'')],
        linked&&[tr('lf.linked'),esc(itemLabel(linked))],cand.length&&!linked&&[tr('lf.cand'),cand.map(i=>'<b>'+esc(itemLabel(i))+'</b>').join('<br>')]])+
      (r.status==='returned'?'':'<div class="lfact">'+(opts.length?'<label class="fld inline">'+tr('lf.linkL')+'<select data-lfs="'+r.n+'">'+opts.map(i=>'<option value="'+i.id+'"'+(i.id===r.item?' selected':'')+'>'+esc(itemLabel(i))+(cand.includes(i)?' ★ '+tr('lf.matchmark'):'')+'</option>').join('')+'</select></label>'+
        '<button type="button" class="ghost2" data-lfl="'+r.n+'">'+tr('lf.link')+'</button>':'')+(r.item?'<button type="button" class="ghost2" data-lfr="'+r.n+'">'+tr('lf.retd')+'</button>':'')+'</div>')+'</article>'}).join('')
    :'<div class="empty">'+tr('lf.noreqs')+'</div>';
  $('lf-items').innerHTML=items.length?items.map(i=>{const own=i.status==='stored'?lfOwners(i):[];
    return '<article class="rvi lfi'+(i.status==='returned'?' done':'')+(i.cat==='doc'?' doc':'')+'"><div class="rvh"><span class="mono">#'+i.id+'</span><span class="chip'+(i.cat==='doc'?' warn':'')+'">'+tr('lf.cat.'+i.cat)+'</span>'+
      '<span class="chip'+(i.status==='returned'?' done':i.status==='linked'?' prog':'')+'">'+tr('lf.is.'+i.status,{n:'LF-'+i.req})+'</span><small>'+dt(i.at)+'</small></div>'+
      dl([[tr('lf.itemL'),esc(i.what)],i.color&&[tr('lf.f.color'),esc(tr('lf.c.'+i.color))],[tr('lf.whereL'),esc(lfPlaceText(i.place,ui))],[tr('lf.f.when'),dmy(i.date)],own.length&&[tr('lf.cand'),own.map(r=>'<b>LF-'+r.n+'</b>').join(', ')]])+
      (i.status==='returned'?'':'<div class="lfact"><button type="button" class="ghost2" data-lfx="'+i.id+'">'+tr('lf.retd')+'</button></div>')+'</article>'}).join('')
    :'<div class="empty">'+tr('lf.noitems')+'</div>'}
function lfFormMsg(t){const m=$('lf-msg');m.textContent=t;m.hidden=!t}
$('lf-form').onsubmit=e=>{e.preventDefault();const f=e.target,er=$('lf-err'),what=f.what.value.trim(),place=lfPlaceIn(f.where.value),date=f.when.value,today=isoDay(today0());
  const bad=!what?'lf.e.what':!place?'lf.e.where':!/^\d{4}-\d{2}-\d{2}$/.test(date)||date>today?'lf.e.when':null;
  er.textContent=bad?tr(bad):'';er.hidden=!bad;lfFormMsg('');if(bad)return;
  const {i,own}=lfAddItem({what,cat:f.cat.value,color:f.color.value,place,date});
  f.what.value='';f.where.value='';f.cat.value='';f.color.value='';
  lfFormMsg(tr('lf.added',{i:i.id})+' '+(own.length?tr('lf.added.m',{l:own.map(r=>'LF-'+r.n).join(', ')}):tr('lf.added.0')));sync()};
$('lf-reqs').onclick=e=>{const l=e.target.closest('[data-lfl]'),r=e.target.closest('[data-lfr]');
  if(l){const s=$('lf-reqs').querySelector('[data-lfs="'+l.dataset.lfl+'"]');if(s&&lfLink(+l.dataset.lfl,+s.value))sync()}
  else if(r&&lfReturn(+r.dataset.lfr))sync()};
$('lf-items').onclick=e=>{const b=e.target.closest('[data-lfx]');if(b&&lfReturnItem(+b.dataset.lfx))sync()};

/* ---------- My bookings (US27): the student's study room bookings; Cancel asks for confirmation inside the page ---------- */
let bkDel=null;
function renderBookings(){const box=$('bk');if(!U||U.role!=='student'){box.innerHTML='';bkDel=null;$('c-b').textContent='0';return}
  const all=(st.rooms||[]).filter(b=>b.uid===U.login),act=rbActive(U.login),old=all.filter(b=>!act.includes(b)).sort((a,b)=>(b.date+pad2(b.from)).localeCompare(a.date+pad2(a.from)));
  $('c-b').textContent=act.length;
  const when=b=>esc(rbWhen(b,ui)),room=b=>{const r=rbRoomOf(b.room);return '<b>'+esc(b.room)+'</b><small>'+esc(rbPlace(r,ui))+'</small>'};
  const head='<thead><tr><th>'+tr('bk.room')+'</th><th>'+tr('bk.when')+'</th><th>'+tr('bk.n')+'</th><th>'+tr('th.status')+'</th><th></th></tr></thead>';
  box.innerHTML='<h3 class="sect">'+tr('bk.active')+' <span class="count">'+act.length+' / '+RB_MAX+'</span></h3>'+
    (act.length?'<div class="tw"><table class="bkt">'+head+'<tbody>'+act.map(b=>'<tr id="bk-'+esc(b.id)+'"><td>'+room(b)+'</td><td data-l="'+esc(tr('bk.when'))+'">'+when(b)+'</td><td data-l="'+esc(tr('bk.n'))+'">'+b.n+'</td><td><span class="chip done">'+tr('bk.st.active')+'</span></td><td class="bka">'+
      (bkDel===b.id?'<div class="hiconfirm" role="alertdialog" aria-labelledby="bk-q"><p id="bk-q">'+esc(tr('bk.cancelq',{r:b.room,d:rbWhen(b,ui)}))+'</p><button type="button" class="primary danger" data-bky="'+esc(b.id)+'">'+tr('bk.yes')+'</button><button type="button" class="ghost2" data-bkn>'+tr('bk.keep')+'</button></div>'
        :'<button type="button" class="ghost2" data-map="'+esc(rbMap(rbRoomOf(b.room)))+'">'+tr('cm.map')+'</button> <button type="button" class="ghost2 danger" data-bkc="'+esc(b.id)+'" aria-label="'+esc(tr('bk.cancelA',{r:b.room}))+'">'+tr('bk.cancel')+'</button>')+'</td></tr>').join('')+'</tbody></table></div>'
      :'<div class="empty">'+tr('bk.none')+'</div>')+
    '<div class="btns bkbar"><button type="button" class="primary" data-bknew>'+tr('bk.new')+'</button></div>'+
    (old.length?'<h3 class="sect">'+tr('bk.earlier')+'</h3><div class="tw"><table class="bkt">'+head+'<tbody>'+old.map(b=>'<tr class="old"><td>'+room(b)+'</td><td data-l="'+esc(tr('bk.when'))+'">'+when(b)+'</td><td data-l="'+esc(tr('bk.n'))+'">'+b.n+'</td><td><span class="chip">'+tr(b.status==='cancelled'?'bk.st.cancelled':'bk.st.past')+'</span></td><td></td></tr>').join('')+'</tbody></table></div>':'')}
function bkMsg(k){const m=$('bk-msg');m.textContent=k?tr(k):'';m.hidden=!k}
$('bk').onclick=e=>{const b=e.target.closest('[data-bkc],[data-bky],[data-bkn],[data-bknew],[data-map]');if(!b)return;
  if(b.dataset.map)return openMap(b.dataset.map);
  if(b.hasAttribute('data-bknew'))return ask(tr('bk.q'));
  if(b.dataset.bkc){bkDel=b.dataset.bkc;bkMsg('');renderBookings();const y=$('bk').querySelector('[data-bky]');if(y)y.focus();return}
  if(b.dataset.bky){if(rbCancel(b.dataset.bky))bkMsg('bk.done');bkDel=null;sync();return}
  bkDel=null;renderBookings()};

/* ---------- My data (US28): what is stored about the user and where, the retention policy (an example), Delete history with confirmation ---------- */
let mdDel=false,mdMsgT='';
function renderMyData(){const box=$('md');if(!U){box.innerHTML='';mdDel=false;mdMsgT='';return}
  if(!histOn()){box.innerHTML='<div class="cmcard nf"><p>'+esc(tr('md.guest'))+'</p></div>';return}
  const c=myData(U.login),B=tr('md.w.browser'),stu=U.role==='student';
  const rows=[[tr('md.r.profile'),1,tr('md.w.code')],[tr('md.r.convs',{m:c.msgs}),c.convs,B],[tr('md.r.ratings'),c.ratings,B],[tr('md.r.questions'),c.questions,B]].concat(stu?[
    [tr('md.r.tickets'),c.tickets,B],[tr('md.r.housing'),c.housing,B],[tr('md.r.lf'),c.lf,B],[tr('md.r.rooms'),c.rooms,B],[tr('md.r.appts'),c.appts,B],[tr('md.r.notes'),c.notes,B]]:[[tr('md.r.lf'),c.lf,B]],[[tr('md.r.prefs'),c.prefs,B]]);
  box.innerHTML='<div class="mdwho"><b>'+esc(U.full)+'</b> · ID '+esc(U.id||U.login)+' · '+esc(U.mail)+'</div>'+
    '<div class="tw"><table class="mdt"><thead><tr><th>'+tr('md.item')+'</th><th>'+tr('md.count')+'</th><th>'+tr('md.where')+'</th></tr></thead><tbody>'+
    rows.map(([l,n,w])=>'<tr><td>'+esc(l)+'</td><td class="num">'+n+'</td><td>'+esc(w)+'</td></tr>').join('')+'</tbody></table></div>'+
    '<section class="mdpol"><h3>'+tr('md.policyT')+' <span class="chip warn">'+tr('md.policyChip')+'</span></h3><ul><li>'+esc(tr('md.p.del'))+'</li><li>'+esc(tr('md.p.keep'))+'</li><li>'+esc(tr('md.p.browser'))+'</li></ul></section>'+
    '<section class="mddel"><h3>'+tr('md.delT')+'</h3>'+(mdMsgT?'<p class="attmsg" role="status">'+esc(mdMsgT)+'</p>':'')+
    (c.convs?(mdDel?'<div class="hiconfirm" role="alertdialog" aria-labelledby="md-q"><p id="md-q">'+esc(tr('md.delq',{n:c.convs}))+'</p><button type="button" class="primary danger" data-mdy>'+tr('md.delyes')+'</button><button type="button" class="ghost2" data-mdn>'+tr('md.delno')+'</button></div>'
      :'<button type="button" class="ghost2 danger" data-mdd aria-expanded="false">'+tr('md.delBtn')+'</button>'):'<p class="hint">'+esc(tr('md.nothing'))+'</p>')+'</section>'}
$('md').onclick=e=>{const b=e.target.closest('[data-mdd],[data-mdy],[data-mdn]');if(!b)return;
  if(b.hasAttribute('data-mdd')){mdDel=true;mdMsgT='';renderMyData();$('md').querySelector('[data-mdy]').focus();return}
  if(b.hasAttribute('data-mdy')){const r=myData(U.login).ratings,n=deleteHistory(U.login);mdDel=false;mdMsgT=tr('md.deleted',{n,r});hiSel=null;chatEpoch++;mode=null;loadChat();sync();
    const s=$('md').querySelector('.attmsg');if(s)s.focus&&s.setAttribute('tabindex','-1');return}
  mdDel=false;renderMyData();const d=$('md').querySelector('[data-mdd]');if(d)d.focus()};
$('menu-mydata').onclick=()=>{closeUserMenu();mdDel=false;mdMsgT='';show('mydata')};

/* ---------- staff: Document requests (US12): status submitted → in progress → ready; the student is notified ---------- */
function renderDocs(){if(!isStaff()){$('dr-list').innerHTML='';return}
  const list=(st.docs||[]).slice().sort((a,b)=>(a.status==='ready')-(b.status==='ready')||b.at-a.at);
  $('c-dr').textContent=list.filter(d=>d.status!=='ready').length;
  $('dr-list').innerHTML=list.length?list.map(d=>'<article class="rvi hri'+(d.status==='ready'?' done':'')+'"><div class="rvh"><span class="mono">DR-'+d.n+'</span><span class="chip'+(d.status==='ready'?' done':d.status==='progress'?' prog':' warn')+'">'+tr('dr.st.'+d.status)+'</span>'+
    '<span class="who">'+avatar(d.who)+' '+esc(d.who)+' · ID '+esc(d.uid)+'</span><small>'+dt(d.at)+'</small></div><dl>'+
    '<dt>'+tr('dr.typeL',{v:''}).replace(/:\s*$/,'')+'</dt><dd>'+esc(tr('dr.t.'+d.type))+'</dd><dt>'+tr('dr.langL',{v:''}).replace(/:\s*$/,'')+'</dt><dd>'+esc(drLang(d.lang,ui))+'</dd>'+
    '<dt>'+tr('dr.copiesL',{v:''}).replace(/:\s*$/,'')+'</dt><dd>'+d.copies+'</dd><dt>'+tr('dr.descL')+'</dt><dd>'+esc(d.desc||'—')+'</dd><dt>'+tr('dr.readyD')+'</dt><dd>'+esc(dayText(new Date(d.ready+'T00:00'),ui))+'</dd><dt>'+tr('hr.upd')+'</dt><dd>'+dt(d.upd)+'</dd></dl>'+
    '<label class="fld inline">'+tr('th.status')+'<select data-dr="'+d.n+'">'+DR_STATUS.map(s=>'<option value="'+s+'"'+(s===d.status?' selected':'')+'>'+tr('dr.st.'+s)+'</option>').join('')+'</select></label></article>').join('')
    :'<div class="empty">'+tr('dr.noreq')+'</div>'}
$('dr-list').onchange=e=>{const n=e.target.dataset&&e.target.dataset.dr;if(n&&setDocStatus(+n,e.target.value))sync()};

/* ---------- staff: Advisor calendar (US7): every advisor's slots, free or with the student who booked it ---------- */
function renderAdvCal(){if(!isStaff()){$('ac').innerHTML='';return}
  const advs=[...new Set(Object.values(ACCOUNTS).filter(a=>a.advisor).map(a=>a.advisor))],slots=advSlots();
  $('ac').innerHTML=advs.map(adv=>'<section class="blk"><h3 class="sect">'+esc(adv)+'</h3><div class="tw"><table><thead><tr><th>'+tr('ac.slot')+'</th><th>'+tr('ac.who')+'</th></tr></thead><tbody>'+
    slots.map(ts=>{const a=st.appts.find(x=>x.with===adv&&x.at===ts),n=a&&(a.name||(ACCOUNTS[a.who]||{}).name||a.who);
      return '<tr'+(a?' class="taken"':'')+'><td>'+esc(fmt(ts,ui))+'</td><td>'+(a?avatar(n)+' '+esc(n)+' <small class="mono">'+esc(a.who)+'</small>':'<span class="chip done">'+tr('ac.free')+'</span>')+'</td></tr>'}).join('')+
    '</tbody></table></div></section>').join('')}

/* ---------- staff: announcements; students see active ones as a banner above Home and Chat ---------- */
function renderAnn(){
  if(!isStaff()){$('ann-list').innerHTML='';return}
  const list=st.ann.slice().sort((a,b)=>b.at-a.at);
  $('ann-list').innerHTML=list.length?list.map(a=>'<div class="annrow '+a.level+'"><div><span class="chip'+(a.level==='warning'?' warn':'')+'">'+tr('ann.'+a.level)+'</span> '+
    '<span class="chip'+(a.active?' done':'')+'">'+tr(a.active?'ann.active':'ann.off')+'</span><p>'+esc(a.text)+'</p><small>'+dt(a.at)+'</small></div>'+
    '<button type="button" class="ghost2" data-ann="'+a.id+'">'+tr(a.active?'ann.unpublish':'ann.republish')+'</button></div>').join('')
    :'<div class="empty">'+tr('ann.none')+'</div>';
}
$('ann-form').onsubmit=e=>{e.preventDefault();const t=$('ann-text').value.trim();if(!t)return;
  st.ann.push({id:Date.now(),text:t,level:$('ann-level').value,active:true,at:Date.now()});$('ann-text').value='';save();sync()};
$('ann-list').onclick=e=>{const b=e.target.closest('[data-ann]');if(!b)return;
  const a=st.ann.find(x=>x.id===+b.dataset.ann);if(a){a.active=!a.active;a.at=Date.now();save();sync()}};
const ANN_ICON={info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',warning:'<path d="M12 4 21 19H3z"/><path d="M12 10v4M12 17h.01"/>'};
function renderBanners(){
  const ds=(U&&st.dismiss[U.login])||[];
  const h=(U&&U.role!=='staff'?st.ann.filter(a=>a.active&&!ds.includes(a.id)).sort((a,b)=>b.at-a.at):[]).map(a=>
    '<div class="banner '+a.level+'" role="status"><svg class="i" viewBox="0 0 24 24">'+ANN_ICON[a.level]+'</svg><span><b>'+tr('ann.'+a.level)+':</b> '+esc(a.text)+'</span>'+
    '<button type="button" class="bx" data-dis="'+a.id+'" aria-label="'+esc(tr('ann.close'))+'">×</button></div>').join('');
  $('ban-home').innerHTML=h;$('ban-chat').innerHTML=h;
}

/* ---------- first-login tour (once per account; "Show tour again" in the user menu) ---------- */
/* on a phone the theme button is at the bottom of the sidebar, so steps 1–4 open the panel there */
const TOUR=[['#tabs','tour.nav'],['#nav-chat','tour.chat'],['#nav-tickets','tour.tickets'],[()=>isPhone()?'.side-ph .theme-btn':'.tools .theme-btn','tour.theme'],['#user-btn','tour.lang']];
let tourI=-1,tourSide=null;
const tourDone=()=>{try{return JSON.parse(localStorage.getItem('hd-tour')||'[]')}catch(_){return[]}};
function tourStart(){closeUserMenu();closeBell();closeLang();tourSide=sideOpen();tourI=0;$('tour').hidden=false;tourShow()}
function tourEnd(){
  $('tour').hidden=true;tourI=-1;
  if(tourSide!==null){setSide(isPhone()?false:tourSide);tourSide=null}
  if(U){const d=tourDone();if(!d.includes(U.login)){d.push(U.login);try{localStorage.setItem('hd-tour',JSON.stringify(d))}catch(_){}}}
}
function tourShow(){
  if(tourI<0)return;
  let [sel,key]=TOUR[tourI];if(typeof sel==='function')sel=sel();
  setSide(tourI<4?true:isPhone()?false:tourSide,true);     /* the sidebar must be visible for the navigation steps; not remembered */
  $('tour-n').textContent=tr('tour.step',{i:tourI+1,n:TOUR.length});
  $('tour-t').textContent=tr(key+'.t');$('tour-p').textContent=tr(key+'.p');
  $('tour-next').textContent=tr(tourI===TOUR.length-1?'tour.done':'tour.next');
  const place=()=>{if(tourI<0)return;
    /* with Large text the page is zoomed: the element's position is divided back into the zoomed coordinates */
    const el=document.querySelector(sel),z=parseFloat(getComputedStyle(document.body).zoom)||1,b=el.getBoundingClientRect(),hl=$('tour-hl'),c=$('tour-card');
    const r={top:b.top/z,left:b.left/z,width:b.width/z,height:b.height/z,bottom:b.bottom/z};
    hl.style.cssText='top:'+(r.top-6)+'px;left:'+(r.left-6)+'px;width:'+(r.width+12)+'px;height:'+(r.height+12)+'px';
    const vw=window.innerWidth/z,vh=window.innerHeight/z,cw=Math.min(340,vw-24);c.style.width=cw+'px';
    /* next to a tall element (the whole sidebar) the card goes to its right, otherwise below it */
    const side=r.height>vh*.5&&r.left+r.width+cw+28<vw;
    c.style.left=(side?r.left+r.width+20:Math.max(12,Math.min(r.left,vw-cw-12)))+'px';
    c.style.top=(side?Math.max(12,r.top+20):Math.min(r.bottom+16,vh-c.offsetHeight-12))+'px'};
  requestAnimationFrame(()=>{place();$('tour-next').focus()});
  setTimeout(place,280);              /* again after the sidebar has finished sliding in */
}
$('tour-next').onclick=()=>{if(tourI>=TOUR.length-1)tourEnd();else{tourI++;tourShow()}};
$('tour-skip').onclick=tourEnd;
$('tour-again').onclick=tourStart;
window.addEventListener('resize',tourShow);

/* ---------- FAQ page ---------- */
function renderFaq(){
  const q=($('faq-q').value||'').trim().toLowerCase();
  /* published knowledge base entries only (archived ones are hidden) */
  const list=kbLive().filter(e=>{const d=kbData(e);return !q||(d.q[ui].join(' ')+' '+d.a[ui]).toLowerCase().includes(q)});
  $('faq-list').innerHTML=list.length?list.map(e=>{const d=kbData(e),a=d.a[ui].split('\n').filter(s=>s.trim()),of=OFFICE_INFO[e.id];
    return '<article class="faq"><span class="tag">'+tr('cat.'+d.cat)+'</span><h3>'+esc(d.q[ui][0])+'</h3>'+
      (a.length>1?'<ol>'+a.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ol>':'<p>'+esc(a[0]||'')+'</p>')+(of?'<ul>'+officeRows(of,ui).concat(officeState(of,ui).text).map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>':'')+
      '<span class="src" data-l="'+tr('faq.src')+'">'+esc(T[ui].S[d.src]||'')+'</span></article>'}).join('')
    :'<div class="empty">'+tr('faq.none')+'</div>';
}
$('faq-q').oninput=renderFaq;

/* ---------- notifications ---------- */
function renderBell(){
  const mine=U&&U.role==='student'?st.notes.filter(n=>n.uid===U.login).sort((a,b)=>b.at-a.at):[];
  const un=mine.filter(n=>!n.read).length;
  $('bell-n').textContent=un;$('bell-n').hidden=!un;
  $('bell-list').innerHTML=mine.length?mine.slice(0,12).map(n=>'<button type="button" class="note'+(n.read?'':' unread')+'" data-nt="'+n.type+'" data-ref="'+(n.n||n.at)+'"><span>'+esc(noteText(n))+'</span><small>'+dt(n.at)+'</small></button>').join('')
    :'<div class="none">'+tr('bell.none')+'</div>';
}
function closeBell(){
  if($('bell-pop').hidden)return;
  $('bell-pop').hidden=true;$('bell').setAttribute('aria-expanded','false');
  let ch=false;st.notes.forEach(n=>{if(U&&n.uid===U.login&&!n.read){n.read=true;ch=true}});
  if(ch){save();renderBell()}
}
function closeUserMenu(){$('user-menu').hidden=true;$('user-btn').setAttribute('aria-expanded','false')}
function closeLang(){$('lang-menu').hidden=true;$('lang-btn').setAttribute('aria-expanded','false')}
$('bell').onclick=()=>{if($('bell-pop').hidden){closeUserMenu();closeLang();$('bell-pop').hidden=false;$('bell').setAttribute('aria-expanded','true')}else closeBell()};
$('lang-btn').onclick=()=>{closeBell();closeUserMenu();const o=$('lang-menu').hidden;$('lang-menu').hidden=!o;$('lang-btn').setAttribute('aria-expanded',String(o));
  if(o)($('lang-menu').querySelector('[aria-pressed="true"]')||$('lang-menu').querySelector('button')).focus()};
/* arrow keys move between the items of an open header menu */
['lang-menu','user-menu'].forEach(id=>$(id).addEventListener('keydown',e=>{if(e.key!=='ArrowDown'&&e.key!=='ArrowUp')return;e.preventDefault();
  const it=[...$(id).querySelectorAll('button')].filter(b=>b.offsetParent),i=it.indexOf(document.activeElement);
  it[(i+(e.key==='ArrowDown'?1:-1)+it.length)%it.length].focus()}));
$('bell-list').onclick=e=>{const b=e.target.closest('.note');if(!b)return;
  const type=b.dataset.nt,ref=b.dataset.ref;closeBell();
  if(type==='pay')return ask(tr('q.pay'));
  if(type==='att'||type==='attover')return ask(tr('q.att'));
  if(type==='hreq')return ask(tr('q.hstatus'));
  if(type==='lf')return ask(tr('q.lfst',{n:'LF-'+ref}));
  if(type==='doc')return ask(tr('q.docst',{n:'DR-'+ref}));
  const target=type==='reply'||type==='status'?(show('tickets'),$('tk-'+ref)):(show('appts'),$('ap-'+ref));
  if(target){target.scrollIntoView({block:'center'});target.classList.remove('flash');void target.offsetWidth;target.classList.add('flash')}};
$('user-btn').onclick=()=>{closeBell();closeLang();const o=$('user-menu').hidden;$('user-menu').hidden=!o;$('user-btn').setAttribute('aria-expanded',String(o))};
document.addEventListener('click',e=>{
  const g=e.target.closest('[data-goto]');if(g){closeUserMenu();show(g.dataset.goto)}
  const l=e.target.closest('[data-lang]');if(l){setUI(l.dataset.lang);if(l.closest('#lang-menu')){closeLang();$('lang-btn').focus()}}
  const d=e.target.closest('[data-dis]');if(d&&U){(st.dismiss[U.login]=st.dismiss[U.login]||[]).push(+d.dataset.dis);save();renderBanners()}
  if(!e.target.closest('.usermenu'))closeUserMenu();
  if(!e.target.closest('.langwrap'))closeLang();
  if(!e.target.closest('.bellwrap'))closeBell()});
/* Esc closes the open header menu (focus back to its button), then the phone sidebar */
document.addEventListener('keydown',e=>{if(e.key!=='Escape')return;if(voice)micStop();if(tourI>=0)return tourEnd();
  const back=[['user-menu','user-btn'],['lang-menu','lang-btn'],['bell-pop','bell']].find(([m])=>!$(m).hidden);
  closeUserMenu();closeLang();closeBell();if(back)return $(back[1]).focus();
  if(isPhone()&&sideOpen()){setSide(false);return $('menu-btn').focus()}
  if(sel!==null)closeTicket();if(kbDr)kbClose();if(tpDel){tpDel=null;renderTpl()}if(bkDel){bkDel=null;renderBookings()}if(mdDel){mdDel=false;renderMyData()}});
window.addEventListener('hashchange',()=>{if(U)show(location.hash.slice(1))});
$('den-back').onclick=()=>show(homeView());

/* ---------- About: overview + sprint board ---------- */
/* Edit these arrays to match the real backlog (docs/SPRINTS.md). st: Done = its QA scenarios work on the demo data, Partial = some do (what is missing: sn.<id> in i18n.js), Planned = not started.
   day = working day of Sprint 2 when the story was finished (for the burndown). */
const SPRINTS=[{n:1,d:'25.09.2026'},{n:2,d:'09.10.2026',days:10},{n:3,d:'23.10.2026'},{n:4,d:'06.11.2026'},{n:5,d:'20.11.2026'},{n:6,d:'04.12.2026'},{n:7,d:'18.12.2026'}];
const STORIES=[
  {id:'US1',t:'FAQ Instant Answers',s:1,p:3,st:'Done'},
  {id:'US2',t:'IT Issue Self-Help',s:1,p:4,st:'Done'},
  {id:'US3',t:'Help Ticket Creation',s:1,p:3,st:'Done'},
  {id:'US4',t:'Escalation to Human Staff',s:1,p:4,st:'Done'},
  {id:'US5',t:'Course Registration Guidance',s:2,o:'Kamshat',p:7,st:'Done',day:7},
  {id:'US6',t:'Financial Aid & Billing Q&A',s:2,o:'Imangali',p:6,st:'Done',day:5},
  {id:'US7',t:'Advisor Appointment Scheduling',s:2,o:'Kenan',p:5,st:'Done',day:3},
  {id:'US8',t:'Multi-Language Support',s:2,o:'Zhanibek',p:5,st:'Done',day:10},
  {id:'US9',t:'Class & Exam Schedule Lookup',s:3,p:4,st:'Done'},
  {id:'US10',t:'Office & Contact Directory',s:3,p:3,st:'Done'},
  {id:'US11',t:'Deadline & Event Reminders',s:3,p:5,st:'Done'},
  {id:'US12',t:'Certificate & Document Requests',s:3,p:6,st:'Done'},
  {id:'US13',t:'Campus Navigation & Room Finder',s:4,p:4,st:'Done'},
  {id:'US14',t:'Answer Feedback & Rating',s:4,p:3,st:'Done'},
  {id:'US15',t:'Help Desk Analytics Dashboard',s:4,o:'Kenan',p:7,st:'Done'},
  {id:'US16',t:'Knowledge Base Content Management',s:4,o:'Zhanibek',p:6,st:'Done'},
  {id:'US17',t:'Grades & Transcript Lookup',s:5,p:5,st:'Done'},
  {id:'US18',t:'Attendance Tracking & Absence Warnings',s:5,p:4,st:'Done'},
  {id:'US19',t:'Library Services',s:5,p:5,st:'Done'},
  {id:'US20',t:'Dormitory & Housing Requests',s:5,p:6,st:'Done'},
  {id:'US21',t:'Campus Events & Club Announcements',s:6,p:4,st:'Done'},
  {id:'US22',t:'Teacher Contact & Office Hours',s:6,p:4,st:'Done'},
  {id:'US23',t:'Conversation History',s:6,p:3,st:'Done'},
  {id:'US24',t:'Accessibility & Voice Input',s:6,p:5,st:'Done'},
  {id:'US25',t:'Lost & Found',s:7,p:4,st:'Done'},
  {id:'US26',t:'Canned Replies for Live Chat',s:7,p:3,st:'Done'},
  {id:'US27',t:'Study Room Booking',s:7,p:5,st:'Done'},
  {id:'US28',t:'Personal Data Privacy Controls',s:7,p:4,st:'Done'}];
const TEAM=[['24010304','role.po'],['24010301','role.sm'],['24010302','role.dev'],['24010303','role.dev']];
let aboutTab='overview';
const inSprint=n=>STORIES.filter(s=>s.s===n);
const pts=n=>inSprint(n).reduce((a,s)=>a+s.p,0);
const stChip=s=>'<span class="chip'+({Done:' done',Partial:' warn'}[s]||'')+'">'+tr('stt.'+s)+'</span>';
const stNote=s=>s.st==='Partial'?'<span class="stnote">'+esc(tr('sn.'+s.id))+'</span>':'';
const owner=s=>s.o?avatar(s.o)+' '+esc(s.o):'';

function overview(){
  return '<p class="lead">'+tr('ab.lead')+'</p><p>'+tr('ab.p2')+'</p>'+
    '<h3>'+tr('ab.ai.t')+'</h3><p>'+tr('ab.ai')+'</p>'+
    '<h3>'+tr('ab.team')+'</h3><div class="tw"><table><tbody>'+TEAM.map(([id,r])=>{const a=ACCOUNTS[id];
      return '<tr><td>'+avatar(a.name)+' <b>'+esc(a.name)+'</b></td><td>'+tr(r)+'</td></tr>'}).join('')+'</tbody></table></div>'+
    '<h3>'+tr('ab.stories')+'</h3><div class="tw"><table><thead><tr><th>ID</th><th>'+tr('th.story')+'</th><th>'+tr('th.sprint')+'</th><th>'+tr('th.owner')+'</th><th>'+tr('th.pts')+'</th><th>'+tr('th.status')+'</th></tr></thead><tbody>'+
    STORIES.map(s=>'<tr><td class="mono">'+s.id+'</td><td>'+esc(s.t)+'</td><td>'+s.s+'</td><td>'+(owner(s)||'—')+'</td><td>'+s.p+'</td><td>'+stChip(s.st)+stNote(s)+'</td></tr>').join('')+'</tbody></table></div>';
}
function bdLabel(i){const d=new Date(2026,8,28);let k=i-1;while(k>0){d.setDate(d.getDate()+1);if(d.getDay()%6)k--}
  return String(d.getDate()).padStart(2,'0')+'.'+String(d.getMonth()+1).padStart(2,'0')}
function burndown(){
  const W=640,H=300,l=46,r=16,t=16,b=46,n=SPRINTS[1].days,tot=pts(2);
  const X=i=>l+(W-l-r)*i/n,Y=v=>t+(H-t-b)*(1-v/tot);
  const idx=[...Array(n+1).keys()];
  const act=idx.map(i=>tot-inSprint(2).filter(s=>s.st==='Done'&&s.day<=i).reduce((a,s)=>a+s.p,0));   /* only Done stories burn points */
  const line=f=>idx.map(i=>(i?'L':'M')+X(i).toFixed(1)+' '+Y(f(i)).toFixed(1)).join('');
  return '<svg class="burn" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+esc(tr('burn.title'))+'">'+
    [0,5,10,15,20].map(v=>'<line class="grid" x1="'+l+'" x2="'+(W-r)+'" y1="'+Y(v)+'" y2="'+Y(v)+'"/><text class="ax" x="'+(l-8)+'" y="'+(Y(v)+4)+'" text-anchor="end">'+v+'</text>').join('')+
    idx.filter(i=>i%2===0||i===n).map(i=>'<text class="ax" x="'+X(i)+'" y="'+(H-b+18)+'" text-anchor="middle">'+(i?bdLabel(i):tr('burn.start'))+'</text>').join('')+
    '<text class="ax" x="12" y="'+(t+(H-t-b)/2)+'" transform="rotate(-90 12 '+(t+(H-t-b)/2)+')" text-anchor="middle">'+tr('burn.y')+'</text>'+
    '<path class="ideal" d="'+line(i=>tot*(1-i/n))+'"/><path class="act" d="'+line(i=>act[i])+'"/>'+
    idx.map(i=>'<circle class="dot" cx="'+X(i).toFixed(1)+'" cy="'+Y(act[i]).toFixed(1)+'" r="3.5"/>').join('')+'</svg>';
}
function sprintBoard(){
  return '<p class="hint">'+tr('sb.rule')+'</p>'+SPRINTS.map(sp=>'<section class="blk"><h3>'+tr('sb.s'+sp.n)+'</h3><p class="meta2">'+tr('sb.meta2',{p:pts(sp.n),d:sp.d})+'</p>'+
      '<div class="board sboard">'+['Planned','Partial','Done'].map(k=>{const list=inSprint(sp.n).filter(s=>s.st===k);
        return '<section class="col" data-s="'+k+'"><h3>'+tr('stt.'+k)+' <span class="count">'+list.length+'</span></h3>'+
          (list.length?list.map(s=>'<div class="sc"><span class="mono">'+s.id+'</span><b>'+esc(s.t)+'</b><span class="sm">'+(s.o?owner(s)+' · ':'')+s.p+' '+tr('th.pts').toLowerCase()+'</span>'+stNote(s)+'</div>').join(''):'<div class="none">'+tr('sb.empty')+'</div>')+'</section>'}).join('')+'</div></section>').join('')+
    '<section class="blk"><h3>'+tr('burn.title')+' <span class="chip">'+tr('burn.note')+'</span></h3>'+burndown()+
      '<p class="legend"><i class="l-ideal"></i> '+tr('burn.ideal')+' <i class="l-act"></i> '+tr('burn.actual')+'</p></section>';
}
function renderAbout(){
  $('about').innerHTML='<div><h2>'+tr('ab.title')+'</h2><div class="tabs2" role="tablist">'+
    [['overview','ab.tab1'],['sprint','ab.tab2']].map(([k,l])=>'<button type="button" role="tab" aria-selected="'+(aboutTab===k)+'" data-tab="'+k+'">'+tr(l)+'</button>').join('')+'</div>'+
    (aboutTab==='overview'?overview():sprintBoard())+'</div>';
}
$('about').onclick=e=>{const b=e.target.closest('[data-tab]');if(b){aboutTab=b.dataset.tab;renderAbout()}};

/* ---------- accessibility (US24): Large text (about 125%) and High contrast, remembered in this browser ---------- */
let a11y={large:false,contrast:false};
try{a11y=Object.assign(a11y,JSON.parse(localStorage.getItem('hd-a11y')||'{}'))}catch(_){}
function applyA11y(){const h=document.documentElement;h.classList.toggle('a11y-large',!!a11y.large);h.classList.toggle('a11y-contrast',!!a11y.contrast);
  document.querySelectorAll('[data-ax]').forEach(b=>b.setAttribute('aria-pressed',String(!!a11y[b.dataset.ax])))}
function setA11y(k,on){a11y[k]=on==null?!a11y[k]:!!on;try{localStorage.setItem('hd-a11y',JSON.stringify(a11y))}catch(_){}applyA11y()}
document.addEventListener('click',e=>{const b=e.target.closest('[data-ax]');if(b)setA11y(b.dataset.ax)});

/* ---------- voice input (US24): Web Speech API in the browser, no libraries. The recognition language follows the interface
   language and can be changed at the button. Interim text appears in the field; nothing is sent automatically and no audio is kept. ---------- */
let voice=null,micLang=null;
const micL=()=>micLang||ui;
function micStatus(key,v,rec){const m=$('mic-st');m.hidden=!key;m.classList.toggle('rec',!!rec);
  m.innerHTML=key?(rec?'<span class="dot" aria-hidden="true"></span>':'')+'<span>'+esc(tr(key,v))+'</span>':''}
function micUI(on){const b=$('mic');b.classList.toggle('rec',on);b.setAttribute('aria-pressed',String(on));
  b.setAttribute('aria-label',tr(on?'mic.stop':'mic.start'));b.title=tr(on?'mic.stop':'mic.start')}
function micStart(){
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition,L=micL();
  if(!SR)return micStatus('mic.nosup');
  let r;try{r=new SR()}catch(_){return micStatus('mic.nosup')}
  r.lang=SPEECH_LANG[L];r.interimResults=true;r.continuous=false;r.maxAlternatives=1;
  let base=$('q').value.trim(),got=false,failed=false;
  r.onresult=e=>{let fin='',mid='';for(let i=e.resultIndex;i<e.results.length;i++){const t=e.results[i][0].transcript;if(e.results[i].isFinal)fin+=t;else mid+=t}
    if(fin){base=(base?base+' ':'')+fin.trim();got=true}voiceFill((base+(mid?' '+mid.trim():'')).trim())};
  r.onerror=e=>{failed=true;const er=e&&e.error;
    micStatus(er==='not-allowed'||er==='service-not-allowed'?(location.protocol==='file:'?'mic.file':'mic.denied'):er==='no-speech'?'mic.nospeech':er==='network'?'mic.net':
      er==='language-not-supported'?'mic.nolang':er==='aborted'?'':'mic.err',{l:LANG_NAME[L]})};
  r.onend=()=>{voice=null;micUI(false);if(!failed)micStatus(got||$('q').value.trim()?'mic.done':'mic.nospeech');if(got)$('q').focus()};
  try{r.start()}catch(_){return micStatus('mic.err')}
  voice=r;micUI(true);micStatus(location.protocol==='file:'?'mic.onfile':'mic.on',{l:LANG_NAME[L]},true)}
function micStop(){if(voice)try{voice.stop()}catch(_){}}
$('mic').onclick=()=>voice?micStop():micStart();
$('mic-lang').onchange=e=>{micLang=e.target.value===ui?null:e.target.value};
$('q').addEventListener('keydown',e=>{if(e.key==='Escape'&&voice)micStop()});

/* accessible-name check (US24): every button and link, and every field, must have a name a screen reader can read.
   Run a11yAudit() in the browser console; tests/a11y-test.html runs it on every section. */
function a11yName(el){const l=el.getAttribute('aria-label');if(l&&l.trim())return l.trim();
  const lb=el.getAttribute('aria-labelledby');if(lb){const t=lb.split(' ').map(id=>{const x=document.getElementById(id);return x?x.textContent:''}).join(' ').trim();if(t)return t}
  if(/^(INPUT|SELECT|TEXTAREA)$/.test(el.tagName)){if(el.id){const f=document.querySelector('label[for="'+el.id+'"]');if(f&&f.textContent.trim())return f.textContent.trim()}
    const w=el.closest('label');if(w&&w.textContent.trim())return w.textContent.trim();return(el.title||'').trim()}
  return(el.textContent||'').trim()||(el.title||'').trim()||[...el.querySelectorAll('img[alt]')].map(i=>i.alt).join(' ').trim()}
function a11yAudit(root){return[...(root||document).querySelectorAll('button,a,[role="button"],input:not([type="hidden"]),select,textarea')].filter(el=>!a11yName(el))
  .map(el=>el.tagName.toLowerCase()+(el.id?'#'+el.id:'')+(el.className&&typeof el.className==='string'?'.'+el.className.split(' ')[0]:''))}

/* ---------- interface language ---------- */
function buildQuick(){$('quick').innerHTML='';
  tr('quick').forEach(q=>{const b=document.createElement('button');b.type='button';b.textContent=q;b.onclick=()=>ask(q);$('quick').appendChild(b)})}
function fillMenu(){if(!U)return;
  $('nav-chat-l').textContent=tr(U.role==='staff'?'nav.test':'nav.chat');
  $('rem-toggle').textContent=tr(remOn()?'rem.on':'rem.off');$('rem-toggle').setAttribute('aria-pressed',String(remOn()));
  if(U.role==='guest'){$('mn-name').textContent=tr('guest.name');$('mn-sub').textContent=tr('guest.sub');$('logout').textContent=tr('guest.exit');return}
  $('mn-sub').textContent=U.role==='staff'?tr('menu.staff'):tr('rv.student')+' · ID '+U.id}
const homeView=()=>U.role==='staff'?'staff':U.role==='guest'?'chat':'home';
function applyUI(){
  document.documentElement.lang=ui;
  document.querySelectorAll('[data-i18n]').forEach(e=>e.textContent=tr(e.dataset.i18n));
  document.querySelectorAll('[data-i18n-ph]').forEach(e=>e.placeholder=tr(e.dataset.i18nPh));
  document.querySelectorAll('[data-i18n-aria]').forEach(e=>{const s=tr(e.dataset.i18nAria);e.setAttribute('aria-label',s);e.title=s});
  document.querySelectorAll('[data-lang]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.lang===ui)));
  $('mic-lang').value=micL();if(!voice)micUI(false);applyA11y();
  buildQuick();renderAbout();fillMenu();placeNav();sync();setTitle();
}
/* sidebar: the sections of each role, in groups with small headings (null = no heading) */
const NAV_LAYOUT={
  student:[[null,['nav-home','nav-chat','nav-history']],['grp.req',['nav-tickets','nav-appts','nav-bookings']],['grp.campus',['nav-campus','nav-faq']],[null,['nav-about']]],
  staff:[[null,['nav-staff','nav-live','nav-review','nav-analytics']],['grp.content',['nav-kb','nav-tpl','nav-ann']],
    ['grp.services',['nav-housing','nav-lf','nav-docs','nav-advcal','nav-att']],[null,['nav-chat','nav-history','nav-campus','nav-faq','nav-about']]],
  guest:[[null,['nav-chat','nav-campus','nav-faq','nav-about']]]};
const NAV_ITEMS=[...$('tabs').querySelectorAll('[data-view]')];
const navPool=document.createElement('div');navPool.hidden=true;    /* sections the current role does not see */
$('tabs').after(navPool);
function placeNav(){const t=$('tabs'),lay=NAV_LAYOUT[U?U.role:'guest'];
  NAV_ITEMS.forEach(b=>navPool.appendChild(b));t.textContent='';
  lay.forEach(([h,ids],i)=>{const g=document.createElement('div');g.className='ngrp';
    if(h){const id='ng-'+i,l=document.createElement('span');l.className='nh';l.id=id;l.dataset.i18n=h;l.textContent=tr(h);g.setAttribute('role','group');g.setAttribute('aria-labelledby',id);g.appendChild(l)}
    ids.forEach(x=>g.appendChild($(x)));t.appendChild(g)})}
/* counters are small pills; a zero is not shown */
NAV_ITEMS.forEach(b=>{const c=b.querySelector('.count');if(!c)return;const f=()=>c.classList.toggle('zero',c.textContent.trim()==='0');
  new MutationObserver(f).observe(c,{childList:true,characterData:true,subtree:true});f()});

/* sidebar visibility. Desktop: ☰ hides the panel (content full width) and shows it again, remembered in this browser.
   Phone (up to 900 px): hidden by default, slides over the page with a dimmed background; closes on a click outside, Esc or a chosen section. */
const phoneMq=matchMedia('(max-width:900px)');
const isPhone=()=>phoneMq.matches;
const sidePref=()=>{try{return localStorage.getItem('hd-side')!=='0'}catch(_){return true}};
const sideOpen=()=>isPhone()?document.body.classList.contains('side-open'):!document.body.classList.contains('side-off');
function setSide(open,temp){const b=document.body;
  if(isPhone()){b.classList.toggle('side-open',open);b.classList.remove('side-off');$('side-scrim').hidden=!open}
  else{b.classList.toggle('side-off',!open);b.classList.remove('side-open');$('side-scrim').hidden=true;if(!temp)try{localStorage.setItem('hd-side',open?'1':'0')}catch(_){}}
  $('menu-btn').setAttribute('aria-expanded',String(open))}
$('menu-btn').onclick=()=>{const o=!sideOpen();setSide(o);
  if(o&&isPhone()){const f=$('tabs').querySelector('[aria-current]')||$('tabs').querySelector('button');if(f)f.focus()}};
$('side-scrim').onclick=()=>setSide(false);
phoneMq.addEventListener&&phoneMq.addEventListener('change',()=>setSide(isPhone()?false:sidePref(),true));
/* home tabs: Overview / Deadlines / My requests (arrow keys move between them) */
function homeTab(k,focus){document.querySelectorAll('[data-htab]').forEach(b=>{const on=b.dataset.htab===k;b.setAttribute('aria-selected',String(on));b.tabIndex=on?0:-1;
  $(b.getAttribute('aria-controls')).hidden=!on;if(on&&focus)b.focus()})}
document.querySelector('.htabs').onclick=e=>{const b=e.target.closest('[data-htab]');if(b)homeTab(b.dataset.htab)};
document.querySelector('.htabs').onkeydown=e=>{const k=['ov','dl','req'],i=k.indexOf(document.activeElement.dataset.htab);if(i<0)return;
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();homeTab(k[(i+(e.key==='ArrowRight'?1:2))%3],true)}
  else if(e.key==='Home'||e.key==='End'){e.preventDefault();homeTab(e.key==='Home'?'ov':'req',true)}};
function setUI(l){ui=l;try{localStorage.setItem('hd-ui',l)}catch(_){}applyUI()}

/* ---------- login ---------- */
let sess=null;
try{sess=JSON.parse(sessionStorage.getItem('hd-session')||'null')}catch(e){}
/* the sign-in screen is always in English; after signing in the interface uses the language chosen earlier (English by default) */
const savedUI=()=>{try{const l=localStorage.getItem('hd-ui');return LANGS.includes(l)?l:'en'}catch(_){return 'en'}};
function applyAuth(){
  U=sess&&(sess.login==='guest'?GUEST:ACCOUNTS[sess.login])||null;
  const want=U?savedUI():'en';if(ui!==want){ui=want;applyUI()}
  if(!U){sess=null;curView=null;document.body.className='auth-out';setTitle();sync();return}
  document.body.className='auth-in role-'+U.role;setSide(isPhone()?false:sidePref(),true);
  const ini=U.role==='guest'?tr('guest.name').charAt(0):(U.first||U.name).charAt(0).toUpperCase();
  $('who-av').textContent=$('mn-av').textContent=ini;$('brand').href='#'+homeView();homeTab('ov');
  $('mn-name').textContent=U.full;$('logout').textContent=tr('menu.logout');fillMenu();placeNav();
  /* a new conversation starts after signing in; a page reload keeps the current one (US23) */
  let kc=null;try{kc=JSON.parse(sessionStorage.getItem('hd-conv')||'null')}catch(_){}
  curConv=histOn()&&kc&&kc.login===U.login?kc.id:null;hiSel=null;hiQ='';$('hi-q').value='';
  chatEpoch++;mode=null;loadChat();
  if(liveMine())mode='live';          /* an open live chat continues after a reload or a new sign-in (US26) */
  lcSel=lcShown=null;tpClose();bkDel=null;mdDel=false;mdMsgT='';
  const h=location.hash.slice(1);    /* opening a #view link: staff-only views show "Access denied" to students and visitors */
  sync();show(VIEWS.includes(h)&&h!=='denied'?h:homeView());
  if(U.role==='student'&&!tourDone().includes(U.login))setTimeout(()=>{if(U&&$('tour').hidden)tourStart()},500);
}
const loginErr=m=>{$('login-err').textContent=m;$('login-err').hidden=!m};
$('login-form').onsubmit=e=>{e.preventDefault();
  const f=e.target,k=f.login.value.trim().toLowerCase();
  if(!ACCOUNTS[k]||f.password.value!==PASS)return loginErr(tr('login.err'));
  loginErr('');sess={login:k};try{sessionStorage.removeItem('hd-conv')}catch(_){}
  try{sessionStorage.setItem('hd-session',JSON.stringify(sess))}catch(_){}
  f.password.value='';applyAuth()};
$('login-form').oninput=()=>loginErr('');
/* log out; for a visitor this is "Sign in" and returns to the login screen */
function toLogin(){closeUserMenu();closeBell();if(tourI>=0)tourEnd();chatEpoch++;sess=null;
  try{history.replaceState(null,'',location.pathname+location.search)}catch(_){}try{sessionStorage.removeItem('hd-session');sessionStorage.removeItem('hd-conv')}catch(_){}applyAuth()}
$('logout').onclick=toLogin;
$('rem-toggle').onclick=()=>{setRem(!remOn());fillMenu();sync()};
$('guest-btn').onclick=()=>{loginErr('');sess={login:'guest'};try{sessionStorage.removeItem('hd-conv')}catch(_){}try{sessionStorage.setItem('hd-session',JSON.stringify(sess))}catch(_){}applyAuth()};

/* ---------- wiring ---------- */
$('form').onsubmit=e=>{e.preventDefault();const t=$('q').value.trim();if(!t)return;$('q').value='';renderSugg();userMsg(t);answer(t)};

/* ---------- chat: up to 3 similar FAQ questions while typing (3+ letters) ---------- */
function renderSugg(){
  const v=$('q').value.trim(),box=$('sugg');
  if(v.length<3){box.innerHTML='';box.hidden=true;return}
  const L=detect(v),low=v.toLowerCase();
  const toks=(low.match(/\p{L}+/gu)||[]).filter(w=>w.length>=3&&!STOP.includes(w));
  const hit=kbLive().map(e=>{const d=kbData(e),corp=LANGS.map(l=>d.q[l].join(' ')).join(' ').toLowerCase(),ans=d.a[L].toLowerCase();let s=0;
    (toks.length?toks:[low]).forEach(w=>{const stem=w.length>=6?w.slice(0,5):w;if(corp.includes(w)||corp.includes(stem))s+=1;else if(ans.includes(w))s+=.3});
    return [e,s]}).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]).slice(0,3);
  box.hidden=!hit.length;
  box.innerHTML=hit.length?'<span class="sl">'+tr('sugg.title')+'</span>'+hit.map(([e])=>'<button type="button" data-sq="'+e.id+'" data-l="'+L+'">'+esc(kbData(e).q[L][0])+'</button>').join(''):'';
}
$('q').oninput=renderSugg;
$('sugg').onclick=e=>{const b=e.target.closest('[data-sq]');if(!b)return;
  const k=st.kb.find(x=>x.id===b.dataset.sq);if(!k)return;const q=kbData(k).q[b.dataset.l][0];$('q').value='';renderSugg();userMsg(q);answer(q);$('q').focus()};
setInterval(()=>{if(U&&U.role==='staff')sync()},60000);   /* keeps SLA countdowns fresh */
NAV_ITEMS.forEach(b=>b.onclick=()=>show(b.dataset.view));
document.querySelectorAll('[data-qk]').forEach(b=>b.onclick=()=>ask(tr(b.dataset.qk)));
$('brand').onclick=e=>{e.preventDefault();if(U)show(homeView())};
$('brand-chat').onclick=e=>{e.preventDefault();if(U)show('chat')};
/* the microphone in "Ask Help Desk" opens the chat and starts voice input there */
$('ask-mic').onclick=()=>{show('chat');micStart()};
$('ask-form').onsubmit=e=>{e.preventDefault();const t=$('ask-q').value.trim();if(!t)return;$('ask-q').value='';ask(t)};
$('nav-reset').onclick=()=>{closeUserMenu();st=fresh();sel=null;hiSel=null;save();curConv=null;try{sessionStorage.removeItem('hd-conv')}catch(_){}chatEpoch++;mode=null;$('log').innerHTML='';boot();sync()};
function boot(){botNow({text:U&&U.role==='guest'?tr('g.greet'):U&&U.role==='staff'?tr('test.greet'):T[ui].greet},ui)}
/* another browser tab changed the data */
window.addEventListener('storage',e=>{if(e.key!=='hd-state')return;
  try{const s=JSON.parse(e.newValue);if(s&&s.tickets){st=loadSt(s);sync()}}catch(_){}});
document.querySelectorAll('.page').forEach(p=>{const f=document.createElement('footer');f.className='foot';f.dataset.i18n='foot';p.appendChild(f)});

/* ---------- theme ---------- */
const mq=window.matchMedia('(prefers-color-scheme: dark)');
const setTheme=(t,keep)=>{document.documentElement.dataset.theme=t;if(keep){try{localStorage.setItem('hd-theme',t)}catch(_){}}};
let savedTheme=null;try{savedTheme=localStorage.getItem('hd-theme')}catch(_){}
setTheme(savedTheme||(mq.matches?'dark':'light'));
mq.addEventListener&&mq.addEventListener('change',e=>{let s=null;try{s=localStorage.getItem('hd-theme')}catch(_){}if(!s)setTheme(e.matches?'dark':'light')});
document.querySelectorAll('.theme-btn').forEach(b=>b.onclick=()=>setTheme(document.documentElement.dataset.theme==='dark'?'light':'dark',true));

applyUI();applyAuth();
