/* AI mode (Gemini) — the hybrid scheme. nlu.js and app.js answer first; only a question they do not understand ({k:'fb'} in route) or
   understand with low confidence ({k:'dym'}, "Did you mean…") is sent to POST /api/ask (a Netlify Function, netlify/functions/ask.mjs)
   with its language and the published knowledge base entries (all of them while there are at most 80, else the 10 closest).
   Never sent: the user's name, ID, balance, grades, attendance, tickets or chat history. Personal questions are answered from the
   site's own data and never reach this file. Without the function (opened as a file, python -m http.server, no key, an error or a
   timeout of 8 s) the bot gives its usual answer with a ticket offer, exactly as before. */
const AI_URL='/api/ask',AI_MAXQ=500,AI_KEY='hd-ai',AI_ALL=80,AI_TOP=10,AI_TEXT=600,AI_BODY=30000;
let AI_TIMEOUT=8000;        /* ms; the test page shortens it */
/* staff switch "AI mode", on by default, kept in this browser */
function aiOn(){try{return localStorage.getItem(AI_KEY)!=='0'}catch(_){return true}}
/* the function exists only on the online site: a page opened as a file has no server at all */
function aiServed(){return location.protocol!=='file:'}
const aiSet=on=>{try{localStorage.setItem(AI_KEY,on?'1':'0')}catch(_){}};
/* answers, "not in the knowledge base" and fallbacks are counted for Analytics (not for staff testing in the chat, like logQ) */
function aiLog(r){if(U&&U.role==='staff')return;st.events.push({k:'ai',r,at:Date.now()});save()}

/* a question about the user's own data never goes to the AI, even if the engine did not route it: any topic with a personal handler,
   or words such as balance, grades, GPA, attendance, ticket, my ID */
const AI_PRIV=/\b(my|mine)\b.*\b(balance|debt|grade|gpa|marks?|attendance|absen|ticket|id|scholarship|loans?|schedule|exam)|баланс|долг|оценк|gpa|гпа|посещаем|пропуск|тикет|заявк|мой id|мои данные|бағалар|бағам|қарыз|өтінім|қатысу|менің id/i;
function aiPrivate(t){const a=nluAnalyze(t);return AI_PRIV.test(t)||[...a.tags.keys()].some(k=>TOPICS[k]&&TOPICS[k].intent&&PERSONAL.includes(TOPICS[k].intent))}
/* the user's own name, ID and e-mail addresses or long numbers typed into a question are removed before it is sent */
function aiClean(t){let s=String(t||'');
  if(U&&U.role!=='guest')[U.name,U.login,...String(U.name||'').split(/\s+/).filter(w=>w.length>=3)].filter(Boolean).forEach(x=>{s=s.split(x).join('…')});
  return s.replace(/[\w.+-]+@[\w-]+\.[\w.]+/g,'…').replace(/\d{6,}/g,'…').replace(/\s+/g,' ').trim().slice(0,AI_MAXQ)}

/* the entries sent: every published entry while there are at most 80 (the closest first), else the 10 closest; text up to 600 characters.
   Entries are general information (offices, FAQ, events, clubs, teachers, places): no student's data is ever in the knowledge base */
function aiRank(t,pub){
  const q=nluAnalyze(t),out=[],add=e=>{if(e&&!out.includes(e))out.push(e)};
  kbRank(q,pub).forEach(x=>add(x.e));
  const qw=q.toks.filter(w=>!NSTOP.has(w)&&w.length>=3);
  if(qw.length)pub.map(e=>{const d=kbData(e),tk=new Set(nluToks(LANGS.map(l=>(d.q[l]||[]).join(' ')+' '+(d.a[l]||'')).join(' ')));
      let s=0;qw.forEach(w=>{for(const x of tk)if(wcost(w,x)<=1){s++;break}});return{e,s}})
    .filter(x=>x.s>0).sort((a,b)=>b.s-a.s).forEach(x=>add(x.e));
  return out}
function aiRecords(t,L){
  const pub=(st.kb||[]).filter(e=>e.status==='published'),near=aiRank(t,pub);
  const list=pub.length<=AI_ALL?near.concat(pub.filter(e=>!near.includes(e))):near.slice(0,AI_TOP);
  const recs=list.map(e=>{const d=kbData(e);return{id:e.id,title:((d.q[L]||d.q.en)[0]||e.id).slice(0,200),text:(d.a[L]||d.a.en||'').replace(/\s+/g,' ').trim().slice(0,AI_TEXT),source:T[L].S[d.src]||''}}).filter(r=>r.text);
  /* the function accepts at most 32 KB: the least close entries are left out if a very large knowledge base would not fit */
  while(recs.length>1&&new Blob([JSON.stringify({question:'x'.repeat(AI_MAXQ),lang:L,records:recs})]).size>AI_BODY)recs.pop();
  return recs}

/* can this question go to the AI? -> records to send, or null */
function aiPlan(t,L){
  if(!aiOn()||!aiServed()||aiPrivate(t))return null;
  const question=aiClean(t);if(!question)return null;
  const records=aiRecords(t,L);return records.length?{question,lang:L,records}:null}

/* POST /api/ask with a timeout -> {answer, sourceIds, unknown}, or {err} on any error: the HTTP code (404 without functions, 501 on
   python -m http.server, 503), "timeout", "network" or "bad reply" */
async function aiFetch(body){
  const ctl=new AbortController(),tm=setTimeout(()=>ctl.abort(),AI_TIMEOUT);
  try{const r=await fetch(AI_URL,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:ctl.signal});
    if(!r.ok)return{err:'error '+r.status};
    const o=await r.json(),ids=body.records.map(x=>x.id);
    if(!o||typeof o!=='object')return{err:'bad reply'};
    if(o.unknown===true)return{unknown:true};
    /* the same check as the function: a non-empty answer whose sources are all among the entries sent, else "unknown" */
    const answer=typeof o.answer==='string'?o.answer.trim():'',src=Array.isArray(o.sourceIds)?o.sourceIds:[];
    return answer&&src.length&&src.every(s=>ids.includes(s))?{answer:answer.slice(0,1200),sourceIds:[...new Set(src)],unknown:false}:{unknown:true}}
  catch(e){return{err:e&&e.name==='AbortError'?'timeout':e instanceof SyntaxError?'bad reply':'network'}}
  finally{clearTimeout(tm)}}

/* "Help Desk is typing…" while waiting, announced politely to screen readers */
function aiTyping(L){const ty=document.createElement('div');ty.className='row typing ai-wait';ty.setAttribute('role','status');ty.setAttribute('aria-live','polite');
  ty.innerHTML='<div class="av" aria-hidden="true">HD</div><div class="bub"><span class="dots" aria-hidden="true"><i></i><i></i><i></i></span><span class="tl"></span></div>';
  put(ty);setTimeout(()=>{const l=ty.querySelector('.tl');if(l)l.textContent=trL('typing',L)},50);return ty}

/* staff only: a small line under an answer given without AI says why ("AI: not called", "AI: error 503", "AI: timeout", "AI: unknown").
   aiNoteLast keeps the last reason for the test page */
let aiNoteLast=null;
function aiNote(reason){aiNoteLast=reason;if(!U||U.role!=='staff')return;const e=chatEpoch;
  botChain=botChain.then(()=>{if(e!==chatEpoch)return;const d=document.createElement('div');d.className='ainote';d.textContent='AI: '+reason;put(d)})}

/* the last question sent to the AI: its promise, so the test page can wait for the answer */
let aiLast=null;
/* respond() calls this for a question the engine did not understand (kind 'fb') or understood with low confidence ('dym').
   fallback() is the answer without AI: "I'm not sure" with a ticket, or the "Did you mean…" choices */
function aiAnswer(t,L,fallback,kind){
  const plan=aiPlan(t,L);
  if(!plan){if(aiOn()&&!aiServed()&&!aiPrivate(t))aiLog('fallback');fallback();aiNote('not called');return}
  const e=chatEpoch,q=t;
  aiLast=botChain=botChain.then(async()=>{
    if(e!==chatEpoch)return;
    const ty=aiTyping(L),r=await aiFetch(plan);ty.remove();
    if(e!==chatEpoch)return;
    curQ=q;
    if(r.err){aiLog('fallback');fallback();return aiNote(r.err)}
    if(r.unknown){aiLog('unknown');
      if(kind==='dym')fallback();      /* the closest questions are still a useful answer */
      else{logQ('fb',q);botNow({text:trL('ai.unknown',L),q,fb:true,acts:[[T[L].mkT,()=>startTicket(L)],[T[L].talk,()=>human(L)]]},L)}
      return aiNote('unknown')}
    aiLog('answer');logQ('ai');
    const src=r.sourceIds.map(id=>plan.records.find(x=>x.id===id)).map(x=>x.title+(x.source?' ('+x.source+')':'')).join('; ');
    botNow({text:r.answer,src,ai:true,q,fb:true},L)})}
