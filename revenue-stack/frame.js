
(function(){
'use strict';
const $=(s,r)=>(r||document).querySelector(s);
const fm=n=>'$'+Math.round(n||0).toLocaleString('en-US');
const fm2=n=>'$'+(n||0).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const enc=encodeURIComponent, dec=decodeURIComponent;
let D,C,T,W,F,A=[],TA=[];
const SEC=[
 {n:1,t:'What',s:'Community services platform'},
 {n:2,t:'Doing what',s:'Talent management and brand enhancement as a service, with consulting'},
 {n:3,t:'For what ICP / solving what problem',s:'Problem statement tree with use cases, reverse-engineered from empathy-based WIIFM ICP work'},
 {n:4,t:'Forecast and addressable',s:'B2C: camp, 24 signature events, homeschool · B2B: previous customers, then the cold list warm to hot'},
 {n:5,t:'Next, verbals',s:'Stacey (homeschool), Santa, exotics / photo booth · under management, contingency, gentleman\'s agreement'},
 {n:6,t:'In flight',s:'Local GOAT, sponsorship, website, branding, other basic small-business use cases'},
 {n:7,t:'Yellow light and red light',s:'Green, yellow, red, and gray (tracked, not selling)'},
 {n:8,t:'Wish list',s:'If compliance and scale weren\'t an issue'}
];
const BRAND={1:'Critters on Call',2:'STEM on Call',3:'STEM on Call',4:'STEM on Call',5:'STEM on Call',6:'Sheehan Homestead',7:'Sheehan Homestead',8:'Sheehan Homestead',9:'Sheehan Homestead',10:'Sheehan Homestead',11:'Local GOAT',12:'Critter Gold',13:'Giving',14:'Sheehan Homestead',15:'Sheehan Homestead',16:'Talent management / label',17:'Talent management / label',18:'Sheehan Homestead',19:'Sheehan Homestead',20:'Sheehan Homestead',21:'Critters on Call',22:'STEM on Call',23:'Critters on Call',24:'Critters on Call',25:'Sheehan Homestead',26:'Critters on Call',27:'Local GOAT'};
const REVNAME={1:'Critters on Call · mobile',2:'STEM on Call · summer camp',3:'STEM on Call · STEM kits',4:'STEM on Call · tutoring and teletutoring',5:'STEM on Call · homeschool visits incl. Step Up',6:'Sheehan Homestead · farm tour visits',7:'Special programming (Santa, goat yoga)',8:'Farm sales',9:'Accommodations / venue',10:'Merch give / sell',11:'Sponsorship',12:'Memberships (Gold)',13:'Giving retainer',14:'Big animal gains',15:'Due diligence gains',16:'Sign new talent',17:'Nightlife talent, host festivals and classes',18:'Nursery',19:'Farm products (rabbit manure)',20:'Reselling',21:'Bunny Haven standing visits',22:'STEM on Call · school sessions',23:'Mobile birthday parties (B2C)',24:'Marketplace bookings',25:'Photo shoots',26:'Playdates and unlabeled bookings',27:'Local GOAT package'};

Promise.all([
 fetch('data.json').then(r=>r.json()),
 fetch('contacts.json').then(r=>r.json()),
 fetch('../icp-account-tree/data.json').then(r=>r.json()),
 fetch('frame.json?v=301a').then(r=>r.json())
]).then(([d,c,t,f])=>{D=d;C=c;T=t;F=f;boot()}).catch(e=>{const el=$('#screen');if(el)el.innerHTML='<p>Could not load the CRM data: '+esc(e.message)+'</p>'});

function boot(){
 A=D.accounts.map((x,i)=>({i,name:x[0],seg:x[1],area:x[2],band:x[3],mid:x[4],real:x[5],bk:x[6],email:x[7],use:x[8],sp:x[9]}));
 TA=T.accounts;
 A.forEach(a=>{
  const c=C[a.i]||{}, t=TA[a.i]||{};
  a.cust=a.real>0||!!c.c;
  a.named=!!c.p;
  a.reach=!!(a.email||c.e||c.ph);
  a.warm=a.cust?'Previous customer':c.p?'Warm: named contact':'reachable';
  if(!a.cust) a.warm=c.p?'Warm: named contact on file':(a.reach?'Contactable: email or phone, no named contact':'Cold: no contact on file');
  a.under=t.under||0; a.best=t.best||0; a.tmid=t.mid||0;
  a.uc=F.usecases[a.use]||null;
  a.light=lightOf(a);
  a.brands=brandsOf(a);
 });
 window.addEventListener('popstate',()=>route(false));
 window.addEventListener('hashchange',()=>route(false));
 document.addEventListener('click',onClick);
 $('#modeFlow').onclick=()=>go('#/s/1');
 $('#modeFull').onclick=()=>go('#/full');
 if(!location.hash||location.hash==='#') history.replaceState({root:true},'',location.pathname+location.search+'#/s/1');
 route(true);
}
function brandsOf(a){
 const s=new Set();
 if(a.sp) s.add('Local GOAT'); else s.add('Critters on Call');
 const ps=(a.uc&&a.uc.personas)||[];
 ps.forEach(id=>{const p=P(id);(p&&p.revs||[]).forEach(r=>{if(BRAND[r])s.add(BRAND[r])})});
 return [...s];
}
function lightOf(a){
 if(a.sp||a.use==='local business owner') return 'yellow';
 return 'green';
}
const PMAP={}; function P(id){ if(!PMAP[id]) F.personas.forEach(p=>PMAP[p.id]=p); return PMAP[id]; }

// ---------- navigation ----------
function go(h){ history.pushState({},'',location.pathname+location.search+h); route(true); }
function onClick(e){
 const el=e.target.closest('[data-go]');
 if(el){ e.preventDefault(); const h=el.getAttribute('data-go'); if(/^#\/a\//.test(h) && parse()[0]!=='a') setAcctFrom(sectionOf(parse())); go(h); return; }
 const bk=e.target.closest('[data-back]');
 if(bk){ e.preventDefault(); if(history.state&&history.state.root) go('#/s/1'); else history.back(); return; }
 const so=e.target.closest('[data-sort]');
 if(so){ const k=so.getAttribute('data-sort'); LIST.sort=k; render(); return; }
 const mo=e.target.closest('[data-more]');
 if(mo){ LIST.lim+=50; render(true); return; }
 const ch=e.target.closest('[data-chip]');
 if(ch){ const [k,v]=ch.getAttribute('data-chip').split('|'); FIL[k]=FIL[k]===v?'':v; LIST.lim=50; render(); return; }
}

// which section an account was opened from, so its breadcrumb matches
function sectionOf(p){
 const top=p[0]||'s';
 if(top==='s') return Math.min(8,Math.max(1,+p[1]||1));
 if(top==='list'){ const kind=p[1]||'all'; return kind==='prev'||kind.startsWith('cold')||kind==='homeco'?4:(['goat','sponsor','smallbiz'].includes(kind)?6:(kind==='green'||kind==='yellow'||kind==='red'?7:1)); }
 if(top==='ev') return 4;
 if(top==='v') return 5;
 if(top==='uc'||top==='prob'||top==='p') return 3;
 return CURSEC||1;
}
let ACCTFROM=3;
try{ACCTFROM=+sessionStorage.getItem('acctfrom')||3}catch(_){}
function setAcctFrom(n){ ACCTFROM=n||3; try{sessionStorage.setItem('acctfrom',ACCTFROM)}catch(_){} }
function parse(){
 const h=location.hash.replace(/^#\/?/,'');
 const parts=h.split('/').map(x=>{try{return dec(x)}catch(_){return x}});
 return parts;
}
function setFull(on){ document.body.classList.toggle('full',on); $('#modeFull').classList.toggle('on',on); $('#modeFlow').classList.toggle('on',!on); }

// list state
const LIST={key:'',sort:'best',lim:50};
const FIL={sec:'',brand:'',seg:'',use:'',light:'',warm:''};

function route(scroll){
 const p=parse();
 if(p[0]==='full'){ setFull(true); return; }
 setFull(false);
 render(false,p);
 if(scroll!==false) window.scrollTo(0,0);
}

// ---------- helpers ----------
function sum(ids,f){let s=0;for(const i of ids)s+=f(A[i]);return s}
function allIds(){return A.map(a=>a.i)}
function money(ids,label){
 const rec=sum(ids,a=>a.real), u=sum(ids,a=>a.under), m=sum(ids,a=>a.tmid), b=sum(ids,a=>a.best);
 return '<div class="money"><div><b>'+fm2(rec)+'</b><span>Recorded deals'+(label?' · '+esc(label):'')+'</span></div><div><b>'+fm(m)+'</b><span>Calculated if won · over/under</span></div><div><b>'+fm(u)+'</b><span>Calculated if won · under</span></div><div><b>'+fm(b)+'</b><span>Calculated if won · best</span></div></div>';
}
function lt(l){const lab={green:'Green',yellow:'Yellow',red:'Red',gray:'Gray · tracked'}[l]||l;return '<span class="lt '+l+'">'+lab+'</span> '}
function row(h,title,meta){return '<div class="row" data-go="'+h+'"><b>'+title+'</b>'+(meta?'<div class="m">'+meta+'</div>':'')+'</div>'}
function acctMeta(a){const c=C[a.i]||{};return esc(a.seg)+(c.p?' · '+esc(c.p)+(c.t?', '+esc(c.t):''):' · <span class="small">no named contact on file</span>')+'<br>Recorded '+fm2(a.real)+' · if won: under '+fm(a.under)+' · over/under '+fm(a.tmid)+' · best '+fm(a.best)+' · '+lt(a.light)}
function acctList(ids,key,extra){
 if(LIST.key!==key){LIST.key=key;LIST.lim=50;}
 const S={best:a=>a.best,mid:a=>a.tmid,under:a=>a.under,real:a=>a.real};
 const k=S[LIST.sort]?LIST.sort:'best';
 const arr=ids.map(i=>A[i]).sort((x,y)=>(S[k](y)-S[k](x))||x.name.localeCompare(y.name));
 const sorts=[['best','Best if won'],['mid','Over/under'],['under','Under'],['real','Recorded']];
 let h='<div class="chips"><span class="small" style="align-self:center">Sort by deal value:</span>'+sorts.map(([s,l])=>'<button type="button" class="btn'+(k===s?' on':'')+'" data-sort="'+s+'">'+l+'</button>').join('')+'</div>';
 h+='<p class="small">'+arr.length.toLocaleString()+' accounts. Tap an account for the contact, problem, use case, deliverables, playbook, materials, guardrails and deal value.</p><div class="lst">';
 h+=arr.slice(0,LIST.lim).map(a=>row('#/a/'+a.i,esc(a.name)+(a.cust?' <span class="pill">customer</span>':''),acctMeta(a))).join('');
 h+='</div>';
 if(arr.length>LIST.lim) h+='<button type="button" class="btn" data-more="1">Show 50 more ('+(arr.length-LIST.lim).toLocaleString()+' left)</button>';
 return h+(extra||'');
}
function ucIds(u){return A.filter(a=>a.use===u).map(a=>a.i)}
function personaChain(p,compact){
 const price=p.price?esc(p.price):'<span class="gap">Price not on record for this persona.</span>';
 const dl=p.offer||p.meet;
 return '<div class="chain">'+
  '<div><span class="k">Persona · self-interest (WIIFM)</span><br><b>'+esc(p.name)+'</b> · '+esc(p.who)+'<br>'+esc(p.wiifm)+'</div>'+
  '<div><span class="k">What\'s wrong now</span><br>'+esc(p.wrong)+'</div>'+
  '<div><span class="k">What they wish they had</span><br>'+esc(p.wish)+'</div>'+
  '<div><span class="k">Deliverable we hand them</span><br>'+esc(dl)+(p.meet&&p.offer&&p.meet!==p.offer?'<br><span class="small">How we meet it: '+esc(p.meet)+'</span>':'')+'</div>'+
  '<div><span class="k">Product and price on record</span><br>'+(p.revs||[]).map(r=>'Rev '+r+' '+esc(REVNAME[r]||'')).join(' · ')+'<br>'+price+'</div>'+
  '<div><span class="k">Deal value per deal, if won</span><br>Under '+fm(p.deal.under)+' · over/under '+fm(p.deal.mid)+' · best '+fm(p.deal.best)+(p.money&&p.money.rec?'<br><span class="small">Recorded in this segment ('+esc(p.money.segLabel||'')+'): '+fm2(p.money.rec)+' across '+(p.money.recN||0)+' payments</span>':'')+'</div>'+
  '</div>';
}
function chainComplete(p){return !!(p.name&&p.wiifm&&p.wrong&&p.wish&&(p.offer||p.meet)&&p.price&&p.deal)}
function playbookBlock(u){
 const c=F.usecases[u]; if(!c) return '';
 let h='<h3>Playbook</h3>';
 if(!c.playbooks.length) h+='<div class="gap">Gap: no playbook on record for this use case.</div>';
 c.playbooks.forEach(k=>{const p=F.playbooks[k];h+='<div class="row static"><b>'+esc(p.title)+'</b><ol class="steps">'+p.steps.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ol><div class="small">Source: '+(p.src?'<a href="'+p.src+'" target="_blank" rel="noopener">'+esc(p.srcLabel)+'</a>':esc(p.srcLabel))+'</div></div>'});
 return h;
}
function enableBlock(u){
 const c=F.usecases[u]; if(!c) return '';
 let h='<h3>Enablement: materials</h3>';
 if(!c.enablement.length) h+='<div class="gap">Gap: no live one-pager, flyer, script, demo or buy link cleared for this use case.</div>';
 else h+='<div class="chips">'+c.enablement.map(k=>{const e=F.enablement[k];return '<a class="btn" href="'+e.href+'" target="_blank" rel="noopener">'+esc(e.kind)+': '+esc(e.label)+'</a>'}).join('')+'</div>';
 return h;
}
function guardBlock(u){
 const c=F.usecases[u]; if(!c) return '';
 const g=(x)=>'<div class="row static">'+esc(x.t)+'<div class="small">Source: '+(x.src?'<a href="'+x.src+'" target="_blank" rel="noopener">'+esc(x.srcLabel)+'</a>':esc(x.srcLabel))+'</div></div>';
 let h='<h3>Guardrails and light</h3><p>'+lt(c.light)+esc(c.why)+(c.unlock?'<br><b>Unlocks it:</b> '+esc(c.unlock):'')+'</p>';
 h+='<p class="k">Best practice</p>'+(c.bp.length?c.bp.map(g).join(''):'<div class="gap">Gap: no best-practice guardrail on record for this use case.</div>');
 h+='<p class="k">Legal / compliance</p>'+(c.legal.length?c.legal.map(g).join(''):'<div class="gap">Gap: no sourced legal guardrail attached to this use case.</div>');
 if(c.levels){
  const li=(x)=>'<li>'+esc(typeof x==='string'?x:x.t)+(x&&x.src?' <a href="'+esc(x.src)+'" target="_blank" rel="noopener">'+esc(x.srcLabel)+'</a>':'')+'</li>';
  h+='<div class="levels"><p class="k">Nice to have</p><ul>'+c.levels.nice.map(li).join('')+'</ul>';
  h+='<p class="k">Letter of the law</p><ul>'+c.levels.law.map(li).join('')+'</ul>';
  h+='<p class="k">Gray area</p><ul>'+c.levels.gray.map(li).join('')+'</ul></div>';
 }
 h+='<p class="small">Guardrails list the rules that apply. They are not a claim that every item is certified or fully compliant.</p>';
 return h;
}
function ucLinks(u){
 return '<div class="chips">'+
  '<button type="button" class="btn" data-go="#/uc/'+enc(u)+'">Use case: '+esc(u)+'</button>'+
  '<button type="button" class="btn" data-go="#/uc/'+enc(u)+'/chain">ICP chain and deliverables</button>'+
  '<button type="button" class="btn" data-go="#/uc/'+enc(u)+'/play">Playbook and materials</button>'+
  '<button type="button" class="btn" data-go="#/uc/'+enc(u)+'/guard">Guardrails and light</button>'+
  '<button type="button" class="btn" data-go="#/uc/'+enc(u)+'/accts">Real accounts</button></div>';
}

// ---------- sections data ----------
function prevIds(){return A.filter(a=>a.cust).map(a=>a.i)}
function coldIds(){return A.filter(a=>!a.cust).map(a=>a.i)}
function warmGroups(){
 const c=A.filter(a=>!a.cust);
 return [
  ['Warm: named contact on file',c.filter(a=>a.named).map(a=>a.i)],
  ['Contactable: email or phone, no named contact',c.filter(a=>!a.named&&a.reach).map(a=>a.i)],
  ['Cold: no contact on file',c.filter(a=>!a.named&&!a.reach).map(a=>a.i)]
 ];
}
function sponsorIds(){return A.filter(a=>a.sp).map(a=>a.i)}
function useIds(u){return A.filter(a=>a.use===u).map(a=>a.i)}
function sectionIds(n){
 if(n===4) return allIds();
 if(n===5) return [270];
 if(n===6) return [...new Set([...sponsorIds(),...useIds('local business owner'),...useIds('venue / local business')])];
 return allIds();
}
function tileStats(n){
 const ids=sectionIds(n);
 if(n===1||n===2||n===3||n===7) return ids.length.toLocaleString()+' accounts<br>Recorded '+fm2(sum(ids,a=>a.real))+' on accounts<br>Calculated '+fm(sum(ids,a=>a.tmid))+' over/under';
 if(n===4) return 'B2C camp '+fm(135000)+' calculated (3 pods)<br>B2B '+ids.length.toLocaleString()+' accounts · recorded '+fm2(sum(ids,a=>a.real))+'<br>Calculated '+fm(sum(ids,a=>a.tmid))+' over/under';
 if(n===5) return '3 verbal partners · not signed<br>Recorded: none priced<br>$250K+ unpriced planning figure';
 if(n===6) return ids.length.toLocaleString()+' accounts<br>Recorded '+fm2(sum(ids,a=>a.real))+'<br>Calculated '+fm(sum(ids,a=>a.tmid))+' over/under';
 if(n===8) return WISH.length+' wish-list items<br>Not priced unless a price is on record';
 return '';
}
const WISH=[
 {t:'National: licensing and franchise outside Florida',d:'Consulting and licensing-style deals with operators in other markets first, then franchise.',light:'yellow',why:'Yellow on the pipeline roadmap.',unlock:'Fund the franchise/licensing legal work (FDD first).',en:['license']},
 {t:'More talent under the label',d:'Sign and package more local talent and partner brands under On Call Brands.',light:'yellow',why:'Three verbal partners already means more than one represented performer.',unlock:'DBPR talent agency license from the second represented performer.',en:['onecrm']},
 {t:'Nightlife talent, hosted festivals and classes',d:'Singers, comedians and classes (Rev 17).',light:'yellow',why:'No nightlife revenue on record, and it adds represented performers.',unlock:'DBPR talent agency license before representing a second performer.',en:[]},
 {t:'Consulting for local businesses',d:'Brand and talent are the wedge into consulting. The consulting share is not set on record.',light:'green',why:'Consulting is sold as a service; no license step is on record.',unlock:'',en:[]},
 {t:'Hiring and jobs',d:'Attack the market with job postings and hiring, and create jobs and entrepreneurs.',light:'green',why:'Hiring plan; no compliance step on record.',unlock:'',en:[]},
 {t:'Ponies and horses',d:'Upside from new animals. Meet the Ponies depends on the ponies arriving.',light:'yellow',why:'Horses at public assemblies need a negative EIA (Coggins) test within 12 months.',unlock:'Ponies arrive and current EIA test records are on hand.',en:['calendar']},
 {t:'Eggs',d:'Farm product, grayed out: tracked, not actively sold.',light:'gray',why:'Tracked, not selling.',unlock:'Limited egg farm permit, washed and air-dried, 45°F or colder, labeled cartons.',en:[]},
 {t:'Beef',d:'Farm product, grayed out: tracked, not actively sold.',light:'gray',why:'Tracked, not selling.',unlock:'Only in a separate area of the farm, once the business is much larger.',en:[]},
 {t:'Accommodations / venue',d:'Off-site venue plus trailers (Rev 9).',light:'gray',why:'No venue or trailer pricing on record.',unlock:'',en:[]}
];
const LIGHTS={
 green:[
  ['Mobile petting zoo and standing visits (Critters on Call)','Recorded cash on the payment sheet: mobile, Bunny Haven standing, birthdays.','',[1,21,23,26]],
  ['CDD / HOA, senior living, PPEC, VPK, schools, churches, corporate, festivals','Recorded deals on accounts in these use cases.','',[]],
  ['Camp pods (STEM on Call)','Priced on record: $45,000 per pod, 3 pods $135,000.','',[]]
 ],
 yellow:[
  ['Sponsorships','Yellow on the pipeline roadmap.','Confirm the named decision maker and tier on each ask.'],
  ['STEM kits','Yellow on the pipeline roadmap.','Put the kit on a pay link; test prototypes are already live.'],
  ['App work / website','Yellow on the pipeline roadmap.','Set the price for a standalone app build (not on file).'],
  ['Produce (microgreens)','Yellow on the pipeline roadmap.','Get the written answer on selling cut packs and live trays to restaurants.'],
  ['Merchandise','Yellow on the pipeline roadmap.','Set merch SKUs and prices; none are on file.'],
  ['National (outside Florida)','Yellow on the pipeline roadmap.','Fund the franchise/licensing legal work (FDD first).'],
  ['Talent management from the second represented performer','Santa Randy, Patrick and Stacey are three verbal partners, so more than one performer is represented.','DBPR talent agency license before representing the second performer for compensation.'],
  ['Exotics (Patrick)','Exotic animals shown to the public need an FWC exhibition permit.','Confirm Patrick\'s FWC exhibition permit before booking exotics.']
 ],
 red:[
  ['Facebook Marketplace listings and bookings','Stopped by Michael on Dec 28, 2026: "we wont fbmp anymore." Past Marketplace bookings stay in recorded history.','Michael decides to use Facebook Marketplace again.',"Michael's decision, Dec 28, 2026",null]
 ],
 gray:[
  ['Eggs','Tracked, not actively sold.','Limited egg farm permit, washed and air-dried, 45°F or colder, labeled cartons.'],
  ['Beef','Tracked, not actively sold.','Only in a separate area of the farm, once the business is much larger.'],
  ['Farm sales, nursery, farm products','Tracked; no sales on the payment sheets.','']
 ]
};

// ---------- render ----------
function tiles(cur){
 return '<div class="tiles">'+SEC.map(s=>'<button type="button" class="tile'+(s.n===cur?' cur':'')+'" data-go="#/s/'+s.n+'"><span class="n">'+s.n+' of 8</span><b>'+esc(s.t)+'</b><span class="d">'+tileStats(s.n)+'</span></button>').join('')+'</div>';
}
function crumbs(list){
 return '<div class="crumb">'+list.map((c,i)=>i<list.length-1?'<a data-go="'+c[1]+'">'+esc(c[0])+'</a> › ':esc(c[0])).join('')+'</div>';
}
function nav(n){
 return '<div class="nav2"><button type="button" class="btn" data-back="1">‹ Back</button>'+(n<8?'<button type="button" class="btn pri" data-go="#/s/'+(n+1)+'">Next ›</button>':'<button type="button" class="btn pri" data-go="#/s/1">Start over</button>')+'</div>';
}
function progress(n){return '<div class="prog"><i style="width:'+(n/8*100)+'%"></i></div><div class="small">Section '+n+' of 8</div>'}

function render(keepScroll,p){
 p=p||parse();
 const host=$('#screen'); if(!host) return;
 const y=window.scrollY;
 let html='', cur=0, cr=[];
 const top=p[0]||'s';
 if(top==='s'){
  const n=Math.min(8,Math.max(1,+p[1]||1)); cur=n;
  html=progress(n)+tiles(n)+crumbs([['Flow','#/s/1'],[n+'. '+SEC[n-1].t]])+'<div class="screen">'+section(n)+'</div>'+nav(n);
 } else if(top==='uc'){
  const u=p[1], part=p[2]||'';
  const c=F.usecases[u];
  cur=3;
  cr=[['Flow','#/s/1'],['3. ICP / problem','#/s/3']];
  if(c) cr.push([c.problem,'#/prob/'+enc(c.problem)]);
  cr.push([u,'#/uc/'+enc(u)]);
  if(part) cr.push([{chain:'ICP chain',play:'Playbook and materials',guard:'Guardrails and light',accts:'Real accounts'}[part]||part]);
  html=tiles(0)+crumbs(cr)+'<div class="screen">'+(c?useCase(u,part):'<p>Use case not found.</p>')+'</div>'+flowBack();
 } else if(top==='prob'){
  const pr=p[1]; cur=3;
  const us=Object.keys(F.usecases).filter(k=>F.usecases[k].problem===pr);
  html=tiles(0)+crumbs([['Flow','#/s/1'],['3. ICP / problem','#/s/3'],[pr]])+'<div class="screen"><h2>'+esc(pr)+'</h2><p class="small">ICP: '+esc([...new Set(us.map(k=>F.usecases[k].icp))].join(', '))+'</p>'+
   us.map(k=>{const ids=ucIds(k);return row('#/uc/'+enc(k),esc(k)+' '+lt(F.usecases[k].light),(ids.length?ids.length.toLocaleString()+' accounts · recorded '+fm2(sum(ids,a=>a.real))+' · calculated '+fm(sum(ids,a=>a.tmid))+' over/under':'B2C persona use case · no org accounts on this list')+' · '+F.usecases[k].personas.length+' persona'+(F.usecases[k].personas.length===1?'':'s'))}).join('')+'</div>'+flowBack();
 } else if(top==='p'){
  const pr=P(p[1]);
  cur=3;
  const u=pr?pr.seg:'';
  html=tiles(0)+crumbs([['Flow','#/s/1'],['3. ICP / problem','#/s/3'],[u,'#/uc/'+enc(u)],[pr?pr.name:'Persona']])+'<div class="screen">'+(pr?'<h2>'+esc(pr.name)+'</h2><p class="small">'+esc(pr.icp)+' · '+esc(pr.problem)+'</p>'+personaChain(pr)+(chainComplete(pr)?'':'<div class="gap">Gap: '+(pr.price?'':'no price on record for this persona')+'</div>')+ucLinks(u):'<p>Persona not found.</p>')+'</div>'+flowBack();
 } else if(top==='a'){
  const a=A[+p[1]];
  html=tiles(0)+crumbs(acctCrumbs(a))+'<div class="screen">'+(a?account(a,p[2]||''):'<p>Account not found.</p>')+'</div>'+flowBack();
 } else if(top==='list'){
  html=tiles(0)+listScreen(p);
 } else if(top==='ev'){
  html=tiles(0)+crumbs([['Flow','#/s/1'],['4. Forecast and addressable','#/s/4'],['Signature events','#/s/4/events'],['Event '+p[1]]])+ '<div class="screen">'+eventScreen(+p[1])+'</div>'+flowBack();
 } else {
  html=progress(1)+tiles(1)+'<div class="screen">'+section(1)+'</div>'+nav(1);
 }
 host.innerHTML=html;
 bindInputs();
 if(keepScroll) window.scrollTo(0,y);
}
function flowBack(){return '<div class="nav2"><button type="button" class="btn" data-back="1">‹ Back</button><button type="button" class="btn pri" data-go="#/s/'+(CURSEC||1)+'">Back to the flow</button></div>'}
let CURSEC=1;
try{CURSEC=+sessionStorage.getItem('cursec')||1}catch(_){}

function section(n){
 CURSEC=n; try{sessionStorage.setItem('cursec',n)}catch(_){}
 const s=SEC[n-1];
 let h='<div class="k">'+n+' · '+esc(s.t)+'</div><h2>'+esc(s.s)+'</h2>';
 if(n===1){
  const ids=allIds();
  h+='<p class="lead">On Call Brands is a technology-enabled community services platform for brand enhancement and talent management, with the petting zoo as the wedge.</p>';
  h+=money(ids);
  h+='<p class="small">Recorded on accounts: '+A.filter(a=>a.real>0).length+' accounts with recorded deals. Recorded cash by revenue line, 2024–2026: '+fm2(Object.values(D.rec).reduce((x,y)=>x+y,0))+'. Already booked for 2027: '+fm2(Object.values(D.fwd).reduce((x,y)=>x+y,0))+'. Recorded dollars are never added to calculated opportunity.</p>';
  h+=row('#/s/3','Open the problem statement tree','Every ICP, use case and persona');
  h+=row('#/list/all','All '+ids.length.toLocaleString()+' accounts','Sort by deal value, filter by section, brand, segment, use case and light');
  h+='<p><a class="btn" href="../community-accounts/?v=301a#/critters/community">Florida communities (CDD, HOA, amenity)</a> Account planning, budgets, contacts, deals and guidance for Florida CDDs, HOAs, condos and clubs.</p>';
h+='<p class="lead" style="margin-top:10px"><b>The pitch:</b> a fully loaded CRM with all this pipeline, all these playbooks and enablement, and an understanding of guardrails for both best practice and legal compliance.</p>';
  h+='<p class="small">Demo path: pick an account → its problem and use case → the ICP chain and deliverables → the playbook → the materials → the guardrails and light → the deal value.</p>';
 }
 if(n===2){
  const ids=allIds();
  h+='<p class="lead">Talent management and brand enhancement as a service, with consulting. Brand and talent are the wedge into consulting.</p>';
  h+=money(ids);
  const groups=[
   ['Brand enhancement',['Local GOAT','Critter Gold','Giving'],'Local GOAT packages, sponsorship, Gold membership and giving retainers that put a local brand in front of families.'],
   ['Talent management / label',['Talent management / label'],'Signing and packaging local talent and partner brands under On Call Brands.'],
   ['Community services that prove it',['Critters on Call','STEM on Call','Sheehan Homestead'],'The petting zoo wedge: mobile visits, STEM on Call, farm visits and signature events.'],
   ['Consulting',[],'Brand and talent open the consulting conversation. The consulting share is not set on record.']
  ];
  groups.forEach(([g,bs,d])=>{
   const rec=Object.keys(D.rec).filter(k=>bs.includes(BRAND[+k.slice(1)])).reduce((x,k)=>x+D.rec[k],0);
   h+='<div class="row static"><b>'+esc(g)+'</b><div class="m">'+esc(d)+(bs.length?'<br>Recorded by line: '+fm2(rec):'')+'</div></div>';
  });
  h+=row('#/uc/local%20talent','Talent: The Local Talented Person Who Needs Work','ICP chain, playbook, materials, guardrails');
  h+=row('#/uc/local%20business%20owner','Brand: The Owner Who Wants to Be Seen, to Give More, to Operate Better','ICP chain, playbook, materials, guardrails');
  h+=row('#/s/5','Next: the verbal partners under management','Stacey, Santa Randy, Patrick');
 }
 if(n===3){
  h+='<p class="lead">Problem statement tree with use cases: reverse-engineered value creation from empathy-based WIIFM ICP work.</p>';
  h+='<p class="small">Each use case opens the full chain: persona and self-interest → what\'s wrong now → what they wish they had → the deliverable → product and price on record → deal value. Then playbook, materials, guardrails and real accounts.</p>';
  const probs=[...new Set(Object.values(F.usecases).map(c=>c.problem))];
  probs.forEach(pr=>{
   const us=Object.keys(F.usecases).filter(k=>F.usecases[k].problem===pr);
   const ids=A.filter(a=>a.prob===pr||us.includes(a.use)).map(a=>a.i);
   const np=us.reduce((x,k)=>x+F.usecases[k].personas.length,0);
   h+=row('#/prob/'+enc(pr),esc(pr),us.length+' use cases · '+np+' personas · '+ids.length.toLocaleString()+' accounts · recorded '+fm2(sum(ids,a=>a.real))+' · calculated '+fm(sum(ids,a=>a.tmid))+' over/under');
  });
  h+='<p class="small"><a href="../wiifm-icp/" target="_blank" rel="noopener">WIIFM ICP map</a></p>';
 }
 if(n===4){
  const p=parse(); const sub=p[2]||'';
  if(sub==='events') return h+eventsScreen();
  h+='<h3>B2C</h3>';
  h+=row('#/s/4/camp','Camp','3 pods × $45,000 = $135,000 · profit $90,450');
  h+=row('#/s/4/events','24 signature events, expected visits','30 signature events built for 2027 on the calendar');
  h+=row('#/s/4/home','Homeschool','Homeschool personas and co-op accounts');
  if(sub==='camp') h+=campBlock();
  if(sub==='home') h+=homeBlock();
  h+='<h3>B2B</h3>';
  const pv=prevIds();
  h+=row('#/list/prev','Previous customers · '+pv.length,'Recorded '+fm2(sum(pv,a=>a.real))+' · calculated '+fm(sum(pv,a=>a.tmid))+' over/under');
  h+='<p class="small" style="margin-top:8px"><b>Cold list, warm to hot.</b> Rule used here: previous customers first (recorded deal or customer flag). Then warm = a named contact on file. Then contactable = email or phone but no named contact. Then cold = no contact on file.</p>';
  warmGroups().forEach(([lab,ids],i)=>{
   h+=row('#/list/cold'+i,esc(lab)+' · '+ids.length.toLocaleString(),'Recorded '+fm2(sum(ids,a=>a.real))+' · calculated '+fm(sum(ids,a=>a.tmid))+' over/under · best '+fm(sum(ids,a=>a.best)));
  });
  h+=money(allIds(),'all accounts');
 }
 if(n===5){
  h+='<p class="lead">Verbal, not signed. Under management, contingency, gentleman\'s agreement model.</p>';
  h+=row('#/v/stacey','Stacey · homeschool','Wild Oak Explorers · verbal');
  h+=row('#/v/santa','Santa · Santa Randy','Verbal yes to represent and sell him for Christmas in July');
  h+=row('#/v/patrick','Exotics / photo booth · Patrick','Verbal partner under management');
  h+='<div class="row static"><b>$250K+ addressable under management</b><div class="m">Unpriced planning figure across Santa Randy, Patrick\'s photo booth and Stacey\'s homeschool. No priced records behind it. Not recorded.</div></div>';
  h+='<p>'+lt('yellow')+'Three verbal partners means more than one represented performer. '+esc(F.guardrails.talent.t)+' <a href="'+F.guardrails.talent.src+'" target="_blank" rel="noopener">'+esc(F.guardrails.talent.srcLabel)+'</a></p>';
 }
 if(n===6){
  const sp=sponsorIds(), lb=useIds('local business owner'), vn=useIds('venue / local business');
  h+=row('#/list/goat','Local GOAT','Free / name your price promotion package for local businesses');
  h+=row('#/list/sponsor','Sponsorship · '+sp.length+' sponsor accounts','Recorded '+fm2(sum(sp,a=>a.real))+' · calculated '+fm(sum(sp,a=>a.tmid))+' over/under '+lt('yellow'));
  h+=row('#/s/6/web','Website','App work and website builds for local businesses '+lt('yellow'));
  h+=row('#/s/6/brand','Branding','Co-branding, blogs and reels');
  h+=row('#/list/smallbiz','Other basic small-business use cases · '+(lb.length+vn.length).toLocaleString(),'Local business owners and venues');
  const sub=parse()[2];
  if(sub==='web') h+='<div class="row static"><b>Website / app work</b><div class="m">Yellow on the pipeline roadmap. Unlocks it: set the price for a standalone app build (not on file). Local GOAT package list value ~$2,000 (free game, SEO blog, reel, co-branding).</div></div>';
  if(sub==='brand') h+='<div class="chips"><a class="btn" target="_blank" rel="noopener" href="../collateral/local-goat/">Become a Local GOAT</a><a class="btn" target="_blank" rel="noopener" href="../demo/giving-retainer.html">Giving retainer placement</a></div>';
 }
 if(n===7){
  h+='<p class="small">Yellow light = minor due diligence unlocks it. Gray = tracked, not selling yet. Assignments come from the pipeline roadmap or the official rule linked.</p>';
  h+='<h3>'+lt('green')+'Green</h3>';
  LIGHTS.green.forEach(x=>{h+='<div class="row static"><b>'+esc(x[0])+'</b><div class="m">'+esc(x[1])+'</div></div>'});
  h+=row('#/list/green','Green accounts','Accounts whose use case is green');
  h+='<h3>'+lt('yellow')+'Yellow</h3>';
  LIGHTS.yellow.forEach(x=>{h+='<div class="row static"><b>'+esc(x[0])+'</b><div class="m">'+esc(x[1])+(x[2]?'<br><b>Unlocks it:</b> '+esc(x[2]):'')+'</div></div>'});
  h+=row('#/list/yellow','Yellow accounts','Sponsor and local business owner accounts');
  h+='<h3>'+lt('red')+'Red</h3>';
  if(!LIGHTS.red.length) h+='<div class="gap">No red-light item is defined in the records on file. Nothing is marked red rather than guessing.</div>';
  LIGHTS.red.forEach(x=>{h+='<div class="row static"><b>'+esc(x[0])+'</b><div class="m">'+esc(x[1])+(x[3]?'<br>Source: '+(x[4]?'<a href="'+x[4]+'" target="_blank" rel="noopener">'+esc(x[3])+'</a>':esc(x[3])):'')+(x[2]?'<br><b>Turns it yellow:</b> '+esc(x[2]):'')+'</div></div>'});
  h+='<h3>'+lt('gray')+'Gray · tracked, not selling</h3>';
  LIGHTS.gray.forEach(x=>{h+='<div class="row static"><b>'+esc(x[0])+'</b><div class="m">'+esc(x[1])+(x[2]?'<br><b>Unlocks it:</b> '+esc(x[2]):'')+'</div></div>'});
 }
 if(n===8){
  h+='<p class="small">Items from the wish list Michael has named. Lights show what stands in the way today.</p>';
  WISH.forEach(w=>{
   h+='<div class="row static"><b>'+esc(w.t)+' '+lt(w.light)+'</b><div class="m">'+esc(w.d)+'<br>'+esc(w.why)+(w.unlock?'<br><b>Unlocks it:</b> '+esc(w.unlock):'')+'</div>'+(w.en.length?'<div class="chips">'+w.en.map(k=>{const e=F.enablement[k];return '<a class="btn" target="_blank" rel="noopener" href="'+e.href+'">'+esc(e.label)+'</a>'}).join('')+'</div>':'')+'</div>';
  });
 }
 return h;
}

function campBlock(){
 return '<div class="row static"><b>Camp pods</b><div class="kv"><div>One pod</div><div>$45,000 revenue · $30,150 profit</div><div>3 pods</div><div>$135,000 revenue · $90,450 profit</div><div>Recorded</div><div>'+fm2(D.rec.R2||0)+'</div></div><div class="small">Calculated capacity from the pod price on record. Fill rate is not on record.</div></div>';
}
function homeBlock(){
 const ids=useIds('homeschool co-op');
 const ps=F.personas.filter(p=>/homeschool/.test(p.seg));
 return '<div class="row static"><b>Homeschool</b><div class="m">2027 floor on file: $20,000 (pipeline roadmap). Co-op visit $299 small / $499 large; homeschool class $40 recorded.</div></div>'+
  ps.map(p=>row('#/p/'+p.id,esc(p.name),esc(p.who))).join('')+
  row('#/list/homeco','Homeschool co-op accounts · '+ids.length,'Recorded '+fm2(sum(ids,a=>a.real))+' · calculated '+fm(sum(ids,a=>a.tmid)));
}
function eventsScreen(){
 const ev=F.events.filter(e=>e.id>=1);
 let h='<h3>Signature events · '+ev.length+' built for 2027</h3><p class="small">Michael asked for at least 24. Expected visits are not on record, so they are an editable planning input. Revenue = expected visits × the ticket price on record that you choose. Nothing here is recorded.</p>';
 h+='<div class="calc row static"><b>Planning input</b><div class="m">Expected visits per event <input type="number" id="evVisits" min="0" step="1" placeholder="—"> × ticket <select id="evPrice" style="width:auto"><option value="25">$25 pair</option><option value="50">$50 car</option></select></div><div id="evOut" class="m"></div></div>';
 h+=ev.map(e=>row('#/ev/'+e.id,esc(e.name),'<span class="small">'+esc(e.date)+' · '+esc(e.st)+' · '+esc((e.tags||[]).join(', '))+'</span>')).join('');
 return h;
}
function eventScreen(id){
 const e=F.events.find(x=>x.id===id); if(!e) return '<p>Event not found.</p>';
 return '<h2>'+esc(e.name)+'</h2><p>'+esc(e.date)+' · '+esc(e.st)+'</p><p>'+esc(e.farm)+'</p><p><span class="k">B2B demo</span><br>'+esc(e.demo)+'</p>'+(e.note?'<p class="small">'+esc(e.note)+'</p>':'')+'<p class="small">Expected visits: not on record. Use the planning input on the events list.</p>';
}
function bindInputs(){
 const v=$('#evVisits'), p=$('#evPrice');
 if(v&&p){
  const upd=()=>{const n=parseFloat(v.value);const ev=F.events.filter(e=>e.id>=1).length;const o=$('#evOut');
   if(!isFinite(n)||v.value===''){o.textContent='Enter expected visits to calculate. Not on record.';return}
   o.textContent='Calculated: '+n.toLocaleString()+' visits × '+fm(+p.value)+' = '+fm(n*+p.value)+' per event · × '+ev+' events = '+fm(n*+p.value*ev)+'. Planning input, not recorded.';
   try{localStorage.setItem('evPlan',JSON.stringify({v:v.value,p:p.value}))}catch(_){}
  };
  try{const s=JSON.parse(localStorage.getItem('evPlan')||'null');if(s){v.value=s.v;p.value=s.p}}catch(_){}
  v.oninput=upd;p.onchange=upd;upd();
 }
 const q=$('#lq'); if(q){q.oninput=()=>{FIL.q=q.value;LIST.lim=50;const box=$('#lbox');if(box)box.innerHTML=listBody(CURKIND)};}
}

function useCase(u,part){
 const c=F.usecases[u];
 const ids=ucIds(u);
 let h='<div class="k">Use case</div><h2>'+esc(u)+' '+lt(c.light)+'</h2><p class="small">Problem: '+esc(c.problem)+' · ICP: '+esc(c.icp)+'</p>';
 if(ids.length) h+=money(ids,ids.length.toLocaleString()+' accounts'); else h+='<p class="small">B2C use case: families are not org accounts on this list.</p>';
 h+=ucLinks(u);
 if(u==='CDD / HOA') h+='<p><a class="btn" href="../community-accounts/?v=301a#/critters/community">Florida communities (CDD, HOA, amenity)</a></p>';
 if(!part||part==='chain'){
  h+='<h3>ICP reverse-engineered chain</h3>';
  c.personas.forEach(id=>{const p=P(id);h+='<details class="row static"'+(c.personas.length===1||part==='chain'?' open':'')+'><summary><b>'+esc(p.name)+'</b></summary>'+personaChain(p)+(p.price?'':'<div class="gap">Gap: no price on record for this persona.</div>')+'<button type="button" class="btn" data-go="#/p/'+p.id+'">Open persona</button></details>'});
 }
 if(!part||part==='play'){ h+=playbookBlock(u)+enableBlock(u); }
 if(!part||part==='guard'){ h+=guardBlock(u); }
 if(part==='accts'||(!part&&ids.length)){
  h+='<h3>Real accounts</h3>'+(ids.length?acctList(ids,'uc:'+u):'<p class="small">No org accounts on this list.</p>');
 }
 return h;
}

function acctCrumbs(a){
 if(!a) return [['Flow','#/s/1']];
 const c=F.usecases[a.use];
 const n=ACCTFROM||3;
 const head=n===3?['3. ICP / problem','#/s/3']:[n+'. '+SEC[n-1].t,'#/s/'+n];
 return [['Flow','#/s/1'],head,[c?c.problem:'','#/prob/'+enc(c?c.problem:'')],['Use case: '+a.use,'#/uc/'+enc(a.use)],[a.name]];
}
function account(a,step){
 const c=C[a.i]||{}, u=F.usecases[a.use]||{};
 const steps=[['','Account'],['problem','Problem and use case'],['chain','ICP chain and deliverables'],['play','Playbook'],['mat','Materials'],['guard','Guardrails and light'],['deal','Deal value']];
 const ix=Math.max(0,steps.findIndex(s=>s[0]===step));
 let h='<div class="k">Account · demo path</div><h2>'+esc(a.name)+(a.cust?' <span class="pill">customer</span>':'')+' '+lt(a.light)+'</h2>';
 h+='<div class="chips">'+steps.map((s,i)=>'<button type="button" class="btn'+(i===ix?' on':'')+'" data-go="#/a/'+a.i+(s[0]?'/'+s[0]:'')+'">'+(i+1)+'. '+s[1]+'</button>').join('')+'</div>';
 const f=(k,v)=>'<div>'+esc(k)+'</div><div>'+(v?esc(v):'<span class="small">not on file</span>')+'</div>';
 if(ix===0){
  h+='<div class="kv">'+f('Segment',a.seg)+f('Area',a.area)+f('Band',a.band)+f('Contact',c.p)+f('Title',c.t)+f('Email',a.email||c.e)+f('Phone',c.ph)+f('Status',a.warm)+'</div>';
  h+=money1(a);
 }
 if(ix===1){ h+='<p><span class="k">Problem</span><br>'+esc(u.problem||'')+'</p><p><span class="k">Use case</span><br>'+esc(a.use)+' · ICP '+esc(u.icp||'')+'</p>'+ucLinks(a.use); }
 if(ix===2){ (u.personas||[]).forEach(id=>{const p=P(id);h+='<details open><summary><b>'+esc(p.name)+'</b></summary>'+personaChain(p)+(p.price?'':'<div class="gap">Gap: no price on record for this persona.</div>')+'</details>'}); }
 if(ix===3){ h+=playbookBlock(a.use); }
 if(ix===4){ h+=enableBlock(a.use); }
 if(ix===5){ h+=guardBlock(a.use); if(a.sp) h+='<p>'+lt('yellow')+'Sponsor account: sponsorships are yellow. Unlocks it: confirm the named decision maker and tier on each ask.</p>'; }
 if(ix===6){ h+=money1(a)+'<p class="small">Under, over/under and best are the account deal-value tree figures if won. Recorded is paid or invoiced on record. They are never added together.</p>'; }
 const nx=steps[ix+1], pv=steps[ix-1];
 h+='<div class="nav2">'+(pv?'<button type="button" class="btn" data-go="#/a/'+a.i+(pv[0]?'/'+pv[0]:'')+'">‹ '+pv[1]+'</button>':'')+(nx?'<button type="button" class="btn pri" data-go="#/a/'+a.i+'/'+nx[0]+'">'+nx[1]+' ›</button>':'')+'</div>';
 return h;
}
function money1(a){return '<div class="money"><div><b>'+fm2(a.real)+'</b><span>Recorded deal'+(a.bk?' · '+a.bk+' booking'+(a.bk===1?'':'s'):'')+'</span></div><div><b>'+fm(a.tmid)+'</b><span>If won · over/under</span></div><div><b>'+fm(a.under)+'</b><span>If won · under</span></div><div><b>'+fm(a.best)+'</b><span>If won · best</span></div></div>'}

let CURKIND='all';
function listScreen(p){
 const kind=p[1]||'all'; CURKIND=kind;
 const names={all:'All accounts',prev:'Previous customers',cold0:'Cold list · warm: named contact on file',cold1:'Cold list · contactable',cold2:'Cold list · cold: no contact on file',goat:'Local GOAT',sponsor:'Sponsorship',smallbiz:'Small-business use cases',homeco:'Homeschool co-op accounts',green:'Green accounts',yellow:'Yellow accounts'};
 const sec=kind==='prev'||kind.startsWith('cold')?4:(['goat','sponsor','smallbiz'].includes(kind)?6:kind==='green'||kind==='yellow'?7:1);
 return crumbs([['Flow','#/s/1'],[sec+'. '+SEC[sec-1].t,'#/s/'+sec],[names[kind]||kind]])+'<div class="screen"><h2>'+esc(names[kind]||kind)+'</h2><div id="lbox">'+listBody(kind)+'</div></div>'+flowBack();
}
function baseIds(kind){
 if(kind==='prev') return prevIds();
 if(kind==='cold0') return warmGroups()[0][1];
 if(kind==='cold1') return warmGroups()[1][1];
 if(kind==='cold2') return warmGroups()[2][1];
 if(kind==='sponsor'||kind==='goat') return sponsorIds();
 if(kind==='smallbiz') return [...new Set([...useIds('local business owner'),...useIds('venue / local business')])];
 if(kind==='homeco') return useIds('homeschool co-op');
 if(kind==='green') return A.filter(a=>a.light==='green').map(a=>a.i);
 if(kind==='yellow') return A.filter(a=>a.light==='yellow').map(a=>a.i);
 return allIds();
}
function listBody(kind){
 let ids=baseIds(kind);
 const q=(FIL.q||'').toLowerCase();
 ids=ids.filter(i=>{const a=A[i],c=C[i]||{};
  if(FIL.brand&&!a.brands.includes(FIL.brand))return false;
  if(FIL.seg&&a.seg!==FIL.seg)return false;
  if(FIL.use&&a.use!==FIL.use)return false;
  if(FIL.light&&a.light!==FIL.light)return false;
  if(FIL.sec&&!sectionIds(+FIL.sec).includes(i))return false;
  if(q&&!(a.name.toLowerCase().includes(q)||(c.p||'').toLowerCase().includes(q)||(a.email||'').includes(q)))return false;
  return true});
 const brands=[...new Set(A.flatMap(a=>a.brands))].sort();
 const segs=[...new Set(A.map(a=>a.seg))].sort();
 const uses=[...new Set(A.map(a=>a.use))].sort();
 const sel=(k,lab,vals)=>'<select data-f="'+k+'" style="width:auto;min-width:120px;max-width:100%"><option value="">'+lab+': all</option>'+vals.map(v=>'<option'+(FIL[k]===v[0]?' selected':'')+'>'+esc(v[0])+'</option>').join('')+'</select>';
 let h='<div class="chips"><input id="lq" placeholder="Search org or contact" value="'+esc(FIL.q||'')+'" style="min-width:140px;flex:1">'+
  '<select data-f="sec" style="width:auto"><option value="">Section: all</option>'+SEC.map(s=>'<option value="'+s.n+'"'+(FIL.sec===String(s.n)?' selected':'')+'>'+s.n+'. '+esc(s.t)+'</option>').join('')+'</select>'+
  sel('brand','Brand',brands.map(b=>[b]))+sel('seg','Segment',segs.map(b=>[b]))+sel('use','Use case',uses.map(b=>[b]))+
  '<select data-f="light" style="width:auto"><option value="">Light: all</option>'+['green','yellow'].map(v=>'<option'+(FIL.light===v?' selected':'')+'>'+v+'</option>').join('')+'</select></div>';
 h+=money(ids);
 h+=acctList(ids,'list:'+kind+JSON.stringify(FIL));
 setTimeout(()=>{document.querySelectorAll('#lbox select[data-f]').forEach(s=>s.onchange=()=>{const k=s.dataset.f;FIL[k]=k==='sec'?s.value:s.value;LIST.lim=50;const box=$('#lbox');box.innerHTML=listBody(CURKIND);bindInputs()})},0);
 return h;
}

// verbal partners
function verbal(k){
 const V={
  stacey:{t:'Stacey · homeschool',who:'Stacey Tappan · Wild Oak Explorers',pts:['Verbal partner for homeschool under management.','Homeschool pods Monday–Thursday at the ARC.','Model: under management, contingency, gentleman\'s agreement.','Each verbal partner is automatically a Local GOAT: about $2,000 of SEO blogs, reels, co-branded pieces and game placement.'],acct:270,uc:'homeschool co-op'},
  santa:{t:'Santa · Santa Randy',who:'Santa Randy',pts:['Verbal yes to represent and sell Santa for Christmas in July.','Inventory: 9 weekend days.','Model: under management, contingency, gentleman\'s agreement.'],acct:null,uc:'local talent'},
  patrick:{t:'Exotics / photo booth · Patrick',who:'Patrick · photo booth and exotics',pts:['Verbal partner under management.','Model: under management, contingency, gentleman\'s agreement.'],acct:null,uc:'local talent'}
 };
 return V[k];
}
const _render=render;
render=function(keep,p){
 p=p||parse();
 if(p[0]==='v'){
  setFull(false);
  const v=verbal(p[1]);
  const host=$('#screen');
  let h=tiles(0)+crumbs([['Flow','#/s/1'],['5. Next, verbals','#/s/5'],[v?v.t:'Verbal']])+'<div class="screen">';
  if(v){
   h+='<div class="k">Verbal · not signed</div><h2>'+esc(v.t)+'</h2><p>'+esc(v.who)+'</p><ul class="steps">'+v.pts.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>';
   h+='<div class="money"><div><b>Not priced</b><span>Recorded: no priced record</span></div><div><b>Unpriced</b><span>Part of the $250K+ planning figure for all three</span></div></div>';
   if(v.acct!=null){const a=A[v.acct];h+=row('#/a/'+a.i,'Account: '+esc(a.name),acctMeta(a));}
   h+=ucLinks(v.uc);
   h+='<h3>Guardrails and light</h3><p>'+lt('yellow')+esc(F.guardrails.talent.t)+' <a href="'+F.guardrails.talent.src+'" target="_blank" rel="noopener">DBPR</a></p>';
   if(p[1]==='patrick') h+='<p>'+lt('yellow')+esc(F.guardrails.fwc.t)+' <a href="'+F.guardrails.fwc.src+'" target="_blank" rel="noopener">FWC</a></p>';
  } else h+='<p>Not found.</p>';
  h+='</div>'+flowBack();
  host.innerHTML=h; if(keep!==false) window.scrollTo(0,0);
  return;
 }
 return _render(keep,p);
};
})();
