/* On Call Brands CRM. Layout is driven by NAV and the view functions below, so sections can be reordered easily. */
(function(){
'use strict';
const V_CACHE='301d';
const $=s=>document.querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=n=>n==null||n===''?'—':Number(n).toLocaleString('en-US');
const money=n=>n==null||n===''?'—':'$'+Number(n).toLocaleString('en-US',{maximumFractionDigits:0});
const money2=n=>n==null||n===''?'—':'$'+Number(n).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
const today=()=>new Date().toLocaleDateString('en-CA',{timeZone:'America/New_York'});
const nowISO=()=>new Date().toISOString();
const uid=p=>p+Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const STAGES=['Target','Contacted','Qualified','Proposal','Closed won','Closed lost'];
const NE=new Set(['Duval','St. Johns','Clay','Nassau','Baker','Duval, St. Johns']);
const LS='ocb-crm-301';

// ---------- state ----------
const blank=()=>({v:1,me:'Michael',role:'rep',includeFamily:false,companies:{},contacts:{},deals:{},deletedDeals:[],activities:[],tasks:[],audit:[],views:[],newCompanies:[],newContacts:[],projects:{},rates:{}});
let S=blank();
try{const raw=localStorage.getItem(LS); if(raw) S=Object.assign(blank(), JSON.parse(raw));}catch(e){}
function save(){try{localStorage.setItem(LS, JSON.stringify(S));}catch(e){toast('Could not save in this browser');}}
function audit(obj,id,field,from,to){S.audit.unshift({at:nowISO(),who:S.me||'Me',obj,id,field,from:from==null?'':String(from),to:to==null?'':String(to)}); if(S.audit.length>5000) S.audit.length=5000;}
function toast(t){const el=$('#toast'); el.textContent=t; el.style.display='block'; clearTimeout(toast.t); toast.t=setTimeout(()=>el.style.display='none',2200);}

// ---------- data ----------
let CORE=[], CONDO=null, CONTACTS=[], SEED=[], EN=null, GUIDE=null, NETJ=[], NETO=null, PRICING=null, TALENT=null;
let BYID=new Map();
const UI={scope:'ne', view:'tree', q:'', filters:{}, chips:new Set(), adv:[], sort:'name', dir:1, page:0, dealMode:'board', contactScope:'jax', cPage:0, seg:[]};

async function j(url){const r=await fetch(url); if(!r.ok) throw new Error(url+' '+r.status); return r.json();}
async function loadAll(){
  const [core,contacts,seed,en]=await Promise.all([j('data/companies-core.json?v='+V_CACHE), j('data/contacts.json?v='+V_CACHE), j('data/deals-seed.json?v='+V_CACHE), j('data/enablement.json?v='+V_CACHE)]);
  CORE=core.companies; CONTACTS=contacts.contacts; SEED=seed.deals; EN=en;
  try{GUIDE=await j('../community-accounts/guidance.json?v='+V_CACHE);}catch(e){GUIDE={};}
  try{NETJ=(await j('data/network-jax.json?v='+V_CACHE)).contacts;}catch(e){NETJ=[];}
  reindex();
}
let condoLoading=null;
function loadCondo(){
  if(CONDO) return Promise.resolve(CONDO);
  if(!condoLoading) condoLoading=j('data/companies-condo.json?v='+V_CACHE).then(d=>{CONDO=d.companies; reindex(); return CONDO;});
  return condoLoading;
}
let outsideLoading=null;
function loadOutside(){
  if(NETO) return Promise.resolve(NETO);
  if(!outsideLoading) outsideLoading=j('data/network-outside.json?v='+V_CACHE).then(d=>{NETO=d.contacts; return NETO;});
  return outsideLoading;
}
function reindex(){
  BYID=new Map();
  CORE.forEach(c=>BYID.set(c.id,c));
  if(CONDO) CONDO.forEach(c=>BYID.set(c.id,c));
  S.newCompanies.forEach(c=>BYID.set(c.id,c));
}
function allCompanies(){return CORE.concat(CONDO||[], S.newCompanies);}
function co(id){return BYID.get(id);}
function coName(id){const c=co(id); return c?c.name:(S.companies[id]&&S.companies[id].name)||'';}
function prop(c,k){const o=S.companies[c.id]; return o&&o[k]!==undefined?o[k]:c[k];}
function inScope(c){
  if(UI.scope==='all') return true;
  const cty=prop(c,'county')||'';
  return cty.split(',').some(x=>NE.has(x.trim())) || c.region==='Northeast Florida';
}
function scoped(){return allCompanies().filter(inScope);}

// ---------- deals ----------
function allDeals(){
  const out=[];
  SEED.forEach(d=>{ if(S.deletedDeals.includes(d.id)) return; out.push(Object.assign({}, d, S.deals[d.id]||{})); });
  Object.entries(S.deals).forEach(([id,d])=>{ if(!d.seed && !SEED.some(x=>x.id===id) && !S.deletedDeals.includes(id)) out.push(Object.assign({id}, d)); });
  return out;
}
function dealsFor(id){return allDeals().filter(d=>d.co===id);}
function dealStageOfCompany(c){
  const ds=dealsFor(c.id);
  if(!ds.length) return '';
  const open=ds.filter(d=>!d.stage.startsWith('Closed'));
  const pick=open.length?open:ds;
  return pick.map(d=>d.stage).sort((a,b)=>STAGES.indexOf(b)-STAGES.indexOf(a))[0];
}

// ---------- contacts ----------
function contactsFor(id){
  const base=CONTACTS.filter(k=>k.co===id).concat(S.newContacts.filter(k=>k.co===id));
  return base.map(k=>Object.assign({}, k, S.contacts[k.id]||{}));
}
function networkAll(){return NETJ.concat(NETO||[]);}
function netProp(p,k){const o=S.contacts[p.id]; return o&&o[k]!==undefined?o[k]:p[k];}
function isFamily(p){return !!netProp(p,'family');}

// touch tracking
function lastTouch(id){
  let last='';
  S.activities.forEach(a=>{ if(a.co===id && a.at>last) last=a.at; });
  return last;
}
function daysSince(iso){ if(!iso) return null; return Math.floor((Date.now()-new Date(iso).getTime())/86400000); }

// ---------- governance ----------
function dq(c){
  const checks=[
    ['County', !!(prop(c,'county') && prop(c,'county')!=='Not on file')],
    ['Zip', !!prop(c,'zip')],
    ['Segment', !!prop(c,'seg')],
    ['Contact', contactsFor(c.id).length>0 || c.nc>0],
    ['Named contact', !!prop(c,'named')],
    ['Budget or deal value', !!(c.budget || c.opp)],
    ['Owner', !!(S.companies[c.id]&&S.companies[c.id].owner)],
  ];
  const ok=checks.filter(x=>x[1]).length;
  return {score:Math.round(ok/checks.length*100), missing:checks.filter(x=>!x[1]).map(x=>x[0])};
}
function stageBlock(d, stage){
  const miss=[];
  if(d && d.seed && stage==='Closed won') return miss;
  if(stage==='Proposal'){ if(!d.budget_source) miss.push('budget source'); if(!d.decision_maker) miss.push('decision maker'); }
  if(stage==='Closed won'){ if(!(Number(d.amount)>0)) miss.push('amount'); if(!d.close) miss.push('close date'); if(!d.invoice) miss.push('invoice'); }
  if(stage==='Closed lost' && !d.lost_reason) miss.push('lost reason');
  return miss;
}
function normName(s){return String(s||'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();}

// ---------- navigation ----------
const NAV=[
  ['sec','Home'],['tree','All brands'],['home','Market proof'],['whales','Whales'],['rep','Rep view'],['svp','SVP view'],
  ['sec','CRM'],['companies','Companies'],['contacts','Contacts'],['network','Networking'],['deals','Deals'],['projects','Projects'],['calendar','Calendar'],['tasks','Tasks'],
  ['sec','Enablement'],['segments','Segments'],['enable','Playbooks and prices'],
  ['sec','Admin'],['data','Import and export'],['audit','Audit trail'],['about','About']
];
function nav(){
  let h='';
  NAV.forEach(n=>{ h+= n[0]==='sec' ? '<div class="sec">'+n[1]+'</div>' : '<a data-v="'+n[0]+'" class="'+(UI.view===n[0]?'on':'')+'">'+n[1]+'</a>'; });
  h+='<div class="sec">Saved views <button id="saveView" title="Save current company filters">＋</button></div>';
  const views=defaultViews().concat(S.views);
  views.forEach((v,i)=>{ h+='<a data-view="'+i+'">'+esc(v.name)+(v.custom?' <span class="n" data-del="'+esc(v.name)+'">✕</span>':'')+'</a>'; });
  h+=renderTreeNav();
  $('#nav').innerHTML=h;
  bindTreeNav();
  document.querySelectorAll('#nav a[data-v]').forEach(a=>a.onclick=()=>{UI.view=a.dataset.v; UI.page=0; $('#nav').classList.remove('open'); render();});
  document.querySelectorAll('#nav a[data-view]').forEach(a=>a.onclick=e=>{
    if(e.target.dataset.del){ S.views=S.views.filter(v=>v.name!==e.target.dataset.del); save(); nav(); return; }
    const v=views[+a.dataset.view]; applyView(v);
  });
  $('#saveView').onclick=()=>{ const name=prompt('Name this view'); if(!name) return; S.views.push({name, custom:true, scope:UI.scope, filters:Object.assign({},UI.filters), chips:[...UI.chips], adv:UI.adv.slice()}); save(); nav(); toast('View saved'); };
}
function defaultViews(){
  return [
    {name:'Northeast Florida companies', scope:'ne', filters:{}, chips:[]},
    {name:'All Florida companies', scope:'all', filters:{}, chips:[]},
    {name:'Jax Tier 1, published budget', scope:'ne', filters:{}, chips:['tier1','published']},
    {name:'Previous customers', scope:'all', filters:{}, chips:['customer']},
    {name:'Named contact, not a customer', scope:'ne', filters:{customer:'no'}, chips:['named']},
    {name:'Check first', scope:'all', filters:{check:'yes'}, chips:[]},
  ];
}
function applyView(v){
  UI.scope=v.scope||'ne'; UI.filters=Object.assign({}, v.filters||{}); UI.chips=new Set(v.chips||[]); UI.adv=(v.adv||[]).slice(); UI.view='companies'; UI.page=0;
  if(UI.scope==='all'||UI.chips.has('condo')) {}
  syncScope(); $('#nav').classList.remove('open'); render();
}
function syncScope(){ $('#scopeNE').classList.toggle('on', UI.scope==='ne'); $('#scopeAll').classList.toggle('on', UI.scope==='all'); }

// ---------- filters ----------
const CHIPS=[['jax','Jax metro'],['tier1','Tier 1'],['published','Published budget'],['named','Named contact'],['customer','Previous customer'],['notouch','No touch in 90 days']];
function chipPass(c){
  for(const ch of UI.chips){
    if(ch==='jax' && !(inNE(c))) return false;
    if(ch==='tier1' && prop(c,'tier')!==1) return false;
    if(ch==='published' && c.bb!=='published') return false;
    if(ch==='named' && !prop(c,'named')) return false;
    if(ch==='customer' && !prop(c,'cust')) return false;
    if(ch==='notouch'){ const d=daysSince(lastTouch(c.id)); if(d!=null && d<90) return false; }
  }
  return true;
}
function inNE(c){ const cty=prop(c,'county')||''; return cty.split(',').some(x=>NE.has(x.trim())) || c.region==='Northeast Florida'; }
const FIELDS={county:'County', seg:'Segment', icp:'ICP', type:'Type', tier:'Tier', zip:'Zip', mgmt:'Management company', named:'Named contact', cust:'Customer status', stage:'Deal stage', owner:'Owner'};
function fieldVal(c,k){
  if(k==='stage') return dealStageOfCompany(c);
  if(k==='owner') return (S.companies[c.id]&&S.companies[c.id].owner)||'';
  if(k==='named') return prop(c,'named')?'yes':'no';
  if(k==='cust') return prop(c,'cust')?'Previous customer':'Not a customer';
  const v=prop(c,k); return v==null?'':String(v);
}
function advPass(c){
  for(const r of UI.adv){
    if(!r.field) continue;
    let v, target=r.value;
    if(['homes','budget','opp','rec'].includes(r.field)){ v=Number(prop(c,r.field))||0; const t=Number(target)||0;
      if(r.op==='>=' && !(v>=t)) return false; if(r.op==='<=' && !(v<=t)) return false; if(r.op==='=' && v!==t) return false; continue; }
    v=fieldVal(c,r.field).toLowerCase(); target=String(target||'').toLowerCase();
    if(r.op==='is' && v!==target) return false;
    if(r.op==='is not' && v===target) return false;
    if(r.op==='contains' && !v.includes(target)) return false;
    if(r.op==='empty' && v!=='') return false;
    if(r.op==='not empty' && v==='') return false;
  }
  return true;
}
function filteredCompanies(){
  const f=UI.filters, q=(UI.q||'').toLowerCase();
  return scoped().filter(c=>{
    if(!treePass(c)) return false;
    if(UI.bucket){
      const sets=bucketSets(UI.brandHome||'Critters on Call');
      const list=sets[UI.bucket]||[];
      if(!list.some(x=>x.id===c.id)) return false;
    }
    if(!chipPass(c)) return false;
    if(!advPass(c)) return false;
    if(f.county && prop(c,'county')!==f.county) return false;
    if(f.region && c.region!==f.region) return false;
    if(f.seg && prop(c,'seg')!==f.seg) return false;
    if(f.icp && prop(c,'icp')!==f.icp) return false;
    if(f.type && prop(c,'type')!==f.type) return false;
    if(f.tier && String(prop(c,'tier')||'')!==f.tier) return false;
    if(f.zip && !String(prop(c,'zip')||'').startsWith(f.zip)) return false;
    if(f.homes && !((Number(prop(c,'homes'))||0)>=Number(f.homes))) return false;
    if(f.budget && !((Number(prop(c,'budget'))||0)>=Number(f.budget))) return false;
    if(f.mgmt && prop(c,'mgmt')!==f.mgmt) return false;
    if(f.named==='yes' && !prop(c,'named')) return false;
    if(f.named==='no' && prop(c,'named')) return false;
    if(f.customer==='yes' && !prop(c,'cust')) return false;
    if(f.customer==='no' && prop(c,'cust')) return false;
    if(f.stage && dealStageOfCompany(c)!==f.stage) return false;
    if(f.check==='yes' && !c.check) return false;
    if(f.published==='yes' && c.bb!=='published') return false;
    if(f.se==='yes' && !c.se) return false;
    if(f.recorded==='yes' && !(c.rec>0)) return false;
    if(f.opp==='yes' && !(c.opp>0)) return false;
    if(q && !(c.name+' '+(c.aka||[]).join(' ')+' '+(c.city||'')+' '+(prop(c,'mgmt')||'')).toLowerCase().includes(q)) return false;
    return true;
  });
}
function uniq(arr){return [...new Set(arr.filter(x=>x!=null&&x!==''))].sort((a,b)=>String(a).localeCompare(String(b)));}
function opts(list, cur, all){return '<option value="">'+esc(all)+'</option>'+list.map(x=>'<option value="'+esc(x)+'"'+(String(x)===String(cur)?' selected':'')+'>'+esc(x)+'</option>').join('');}

// ---------- render ----------
async function render(){
  nav();
  const m=$('#main');
  if(UI.scope==='all' && !CONDO){ m.innerHTML='<p>Loading Florida condo associations…</p>'; await loadCondo(); }
  const fn={tree:viewTree, slice:viewSlice, brand:viewBrand, home:viewHome, whales:viewWhales, rep:viewRep, svp:viewSvp, companies:viewCompanies, contacts:viewContacts, network:viewNetwork, deals:viewDeals, projects:viewProjects, calendar:viewCalendar, tasks:viewTasks, segments:viewSegments, enable:viewEnable, data:viewData, audit:viewAudit, about:viewAbout}[UI.view]||viewHome;
  await fn();
}

function tile(label, value, sub, go){ return '<button class="tile" data-go="'+esc(JSON.stringify(go||{}))+'">' + '<div class="l">'+esc(label)+'</div><div class="v">'+value+'</div><div class="s">'+esc(sub||'')+'</div></button>'; }
function bindTiles(){
  document.querySelectorAll('.tile[data-go]').forEach(t=>t.onclick=()=>{
    const g=JSON.parse(t.dataset.go);
    if(g.view && g.view!=='companies'){ UI.view=g.view; if(g.contactScope) UI.contactScope=g.contactScope; render(); return; }
    UI.filters=Object.assign({}, g.filters||{}); UI.chips=new Set(g.chips||[]); UI.adv=[]; UI.q='';
    if(g.scope){ UI.scope=g.scope; syncScope(); }
    UI.view='companies'; UI.page=0; render();
  });
}

async function viewHome(){
  if(!CONDO){ $('#main').innerHTML='<h1>Market proof</h1><p>Loading all Florida accounts…</p>'; await loadCondo(); }
  const all=allCompanies();
  const ne=all.filter(inNE);
  const scopeList=UI.scope==='all'?all:ne;
  const pub=scopeList.filter(c=>c.bb==='published');
  const pubTotal=pub.reduce((s,c)=>s+(Number(c.budget)||0),0);
  const se=scopeList.filter(c=>c.se);
  const seTotal=se.reduce((s,c)=>s+c.se,0);
  const named=scopeList.filter(c=>prop(c,'named'));
  const cust=scopeList.filter(c=>prop(c,'cust'));
  const rec=scopeList.reduce((s,c)=>s+(Number(c.rec)||0),0);
  const opp=scopeList.reduce((s,c)=>s+(Number(c.opp)||0),0);
  const net=NETJ.filter(p=>S.includeFamily||!isFamily(p));
  const scopeName=UI.scope==='all'?'All Florida':'Northeast Florida';
  let h='<h1>Market proof</h1><p class="sub">'+scopeName+' · every number is counted from the loaded account lists. Recorded dollars and calculated opportunity are kept separate.</p>';
  h+='<div class="tiles">'+
    tile('Accounts mapped · Northeast Florida', num(ne.length), 'Duval, St. Johns, Clay, Nassau, Baker', {scope:'ne'})+
    tile('Accounts mapped · Florida', num(all.length), 'All loaded accounts', {scope:'all'})+
    tile('Published budgets', num(pub.length), 'accounts with a published budget', {filters:{published:'yes'}})+
    tile('Total published budgets', money(pubTotal), 'sum of published annual budgets', {filters:{published:'yes'}})+
    tile('Published special-events dollars', money(seTotal), se.length+' accounts with a published special events line', {filters:{se:'yes'}})+
    tile('Named contact', num(named.length), 'accounts with a named person', {chips:['named']})+
    tile('Previous customers', num(cust.length), 'customer on record', {chips:['customer']})+
    tile('Recorded dollars', money2(rec), 'paid or invoiced on record', {filters:{recorded:'yes'}})+
    tile('Calculated opportunity', money(opp), 'calculated, not recorded', {filters:{opp:'yes'}})+
    tile('Whales', 'Top 20', 'easy, low friction · calculated whale score', {view:'whales'})+
    tile('Networking contacts · Jax', num(net.length), S.includeFamily?'including family & friends':'family & friends excluded', {view:'network', contactScope:'jax'})+
    '</div>';
  const by=(key)=>{const m=new Map(); scopeList.forEach(c=>{const k=prop(c,key)||'Not set'; m.set(k,(m.get(k)||0)+1);}); return [...m.entries()].sort((a,b)=>b[1]-a[1]);};
  const bars=(rows,key)=>rows.map(([k,n])=>'<div class="bar" data-k="'+esc(k)+'" data-f="'+key+'"><div class="n" title="'+esc(k)+'">'+esc(k)+'</div><div class="t"><div class="f" style="width:'+Math.max(1,n/rows[0][1]*100)+'%"></div></div><div class="a">'+num(n)+'</div></div>').join('');
  const icp=by('icp'), tier=by('tier').sort((a,b)=>String(a[0]).localeCompare(String(b[0]))), seg=by('seg').slice(0,14);
  h+='<div class="grid2"><div class="card"><h3>Accounts by ICP</h3>'+bars(icp,'icp')+'</div><div class="card"><h3>Accounts by tier</h3>'+bars(tier.map(([k,n])=>[k==='Not set'?'No tier (other account lists)':'Tier '+k,n]),'tier')+'</div></div>';
  h+='<div class="card"><h3>Accounts by segment</h3>'+bars(seg,'seg')+'</div>';
  $('#main').innerHTML=h;
  bindTiles();
  document.querySelectorAll('.bar').forEach(b=>b.onclick=()=>{
    UI.filters={}; UI.chips=new Set(); UI.adv=[];
    const k=b.dataset.k, f=b.dataset.f;
    if(f==='tier'){ if(k.startsWith('Tier ')) UI.filters.tier=k.slice(5); }
    else if(k!=='Not set') UI.filters[f]=k;
    UI.view='companies'; UI.page=0; render();
  });
}

// ---------- companies ----------
function viewCompanies(){
  const L=filteredCompanies();
  const f=UI.filters;
  const base=scoped();
  let h='<h1>Companies</h1><p class="sub">'+num(L.length)+' of '+num(base.length)+' companies · '+(UI.scope==='all'?'All Florida':'Northeast Florida')+'</p>';
  h+='<div class="toolbar"><button class="btn pri sm" id="newCo">Create company</button><span class="chips">'+CHIPS.map(([k,l])=>'<button class="btn sm chip'+(UI.chips.has(k)?' pri':'')+'" data-chip="'+k+'">'+l+'</button>').join(' ')+'</span><button class="btn sm" id="advBtn">Advanced filters'+(UI.adv.length?' ('+UI.adv.length+')':'')+'</button><button class="btn sm" id="clrF">Clear</button></div>';
  h+='<div class="toolbar">'+
    '<select data-f="county">'+opts(uniq(base.map(c=>prop(c,'county'))),f.county,'County')+'</select>'+
    '<select data-f="icp">'+opts(uniq(base.map(c=>prop(c,'icp'))),f.icp,'ICP')+'</select>'+
    '<select data-f="seg">'+opts(uniq(base.map(c=>prop(c,'seg'))),f.seg,'Segment')+'</select>'+
    '<select data-f="type">'+opts(uniq(base.map(c=>prop(c,'type'))),f.type,'Type')+'</select>'+
    '<select data-f="tier">'+opts(['1','2','3','4'],f.tier,'Tier')+'</select>'+
    '<input data-f="zip" placeholder="Zip" value="'+esc(f.zip||'')+'" size="6">'+
    '<input data-f="homes" type="number" placeholder="Families / units ≥" value="'+esc(f.homes||'')+'">'+
    '<input data-f="budget" type="number" placeholder="Budget ≥" value="'+esc(f.budget||'')+'">'+
    '<select data-f="mgmt">'+opts(uniq(base.map(c=>prop(c,'mgmt'))),f.mgmt,'Management company')+'</select>'+
    '<select data-f="named">'+opts([['yes','Has named contact'],['no','No named contact']].map(x=>x[0]),f.named,'Named contact').replace('>yes<','>Has named contact<').replace('>no<','>No named contact<')+'</select>'+
    '<select data-f="customer"><option value="">Customer status</option><option value="yes"'+(f.customer==='yes'?' selected':'')+'>Previous customer</option><option value="no"'+(f.customer==='no'?' selected':'')+'>Not a customer</option></select>'+
    '<select data-f="stage">'+opts(STAGES,f.stage,'Deal stage')+'</select>'+
    '</div>';
  h+='<div id="adv"></div>';
  const cols=[['name','Company'],['seg','Segment'],['county','County'],['type','Type'],['tier','Tier'],['homes','Families / units'],['budget','Annual budget'],['mgmt','Management'],['opp','Calculated opportunity'],['rec','Recorded dollars'],['stage','Deal stage'],['owner','Owner'],['dq','Data quality']];
  const sorted=L.slice().sort((a,b)=>{
    const k=UI.sort; let x,y;
    if(k==='stage'){x=dealStageOfCompany(a);y=dealStageOfCompany(b);} else if(k==='owner'){x=fieldVal(a,'owner');y=fieldVal(b,'owner');} else if(k==='dq'){x=dq(a).score;y=dq(b).score;} else {x=prop(a,k);y=prop(b,k);}
    if(typeof x==='number'||typeof y==='number') return ((Number(x)||0)-(Number(y)||0))*UI.dir;
    return String(x||'').localeCompare(String(y||''))*UI.dir;
  });
  const P=50, pg=UI.page, rows=sorted.slice(pg*P, pg*P+P);
  h+='<div class="tablewrap"><table><thead><tr>'+cols.map(([k,l])=>'<th data-sort="'+k+'">'+l+(UI.sort===k?(UI.dir>0?' ▲':' ▼'):'')+'</th>').join('')+'</tr></thead><tbody>'+
    rows.map(c=>{const q=dq(c); return '<tr class="c" data-id="'+esc(c.id)+'"><td class="lk">'+esc(c.name)+(c.aka&&c.aka.length?'<br><span class="note">'+esc(c.aka.join(', '))+'</span>':'')+(c.check?' <span class="pill warn">Check first</span>':'')+(prop(c,'cust')?' <span class="pill won">Customer</span>':'')+'</td><td>'+esc(prop(c,'seg'))+'</td><td>'+esc(prop(c,'county')||'—')+'</td><td>'+esc(prop(c,'type'))+'</td><td>'+(prop(c,'tier')?'Tier '+prop(c,'tier'):'—')+'</td><td class="r">'+num(prop(c,'homes'))+'</td><td class="r">'+money(prop(c,'budget'))+(c.budget?'<br><span class="note">'+(c.bb==='published'?'published':'estimate')+'</span>':'')+'</td><td>'+esc(prop(c,'mgmt')||'')+'</td><td class="r">'+money(c.opp)+'</td><td class="r">'+(c.rec?money2(c.rec):'—')+'</td><td>'+(dealStageOfCompany(c)?'<span class="pill">'+esc(dealStageOfCompany(c))+'</span>':'')+'</td><td>'+esc(fieldVal(c,'owner'))+'</td><td class="r">'+q.score+'%</td></tr>';}).join('')+'</tbody></table></div>';
  const pages=Math.max(1,Math.ceil(sorted.length/P));
  h+='<div class="pager"><button class="btn sm" id="prevP"'+(pg<=0?' disabled':'')+'>◀</button> Page '+(pg+1)+' of '+pages+' <button class="btn sm" id="nextP"'+(pg>=pages-1?' disabled':'')+'>▶</button></div>';
  $('#main').innerHTML=h;
  document.querySelectorAll('[data-chip]').forEach(b=>b.onclick=()=>{const k=b.dataset.chip; UI.chips.has(k)?UI.chips.delete(k):UI.chips.add(k); UI.page=0; render();});
  document.querySelectorAll('[data-f]').forEach(el=>{ el.onchange=()=>{UI.filters[el.dataset.f]=el.value; UI.page=0; render();}; });
  $('#clrF').onclick=()=>{UI.filters={}; UI.chips=new Set(); UI.adv=[]; UI.q=''; $('#q').value=''; UI.page=0; render();};
  $('#advBtn').onclick=()=>{UI.advOpen=!UI.advOpen; drawAdv();};
  if(UI.advOpen) drawAdv();
  $('#newCo').onclick=()=>createCompany();
  document.querySelectorAll('th[data-sort]').forEach(t=>t.onclick=()=>{const k=t.dataset.sort; if(UI.sort===k) UI.dir=-UI.dir; else {UI.sort=k; UI.dir=(k==='name'||k==='county')?1:-1;} render();});
  document.querySelectorAll('tr.c').forEach(r=>r.onclick=()=>openCompany(r.dataset.id));
  $('#prevP').onclick=()=>{UI.page--; render();}; $('#nextP').onclick=()=>{UI.page++; render();};
}
function drawAdv(){
  const box=$('#adv'); if(!box) return;
  if(!UI.advOpen){box.innerHTML=''; return;}
  const fields=Object.assign({}, FIELDS, {homes:'Families / units', budget:'Annual budget', opp:'Calculated opportunity', rec:'Recorded dollars'});
  box.innerHTML='<div class="card"><h3>Advanced filters</h3>'+UI.adv.map((r,i)=>'<div class="toolbar"><select data-ai="'+i+'" data-ak="field">'+opts(Object.keys(fields),r.field,'Field').replace(/value="([^"]+)"/g,(m,k)=>'value="'+k+'"')+'</select></div>').join('')+'<button class="btn sm" id="advAdd">Add condition</button></div>';
  // rebuild with labels
  box.innerHTML='<div class="card"><h3>Advanced filters · all conditions must match</h3>'+UI.adv.map((r,i)=>{
    const numeric=['homes','budget','opp','rec'].includes(r.field);
    const ops=numeric?['>=','<=','=']:['is','is not','contains','empty','not empty'];
    return '<div class="toolbar"><select data-ai="'+i+'" data-ak="field"><option value="">Field</option>'+Object.entries(fields).map(([k,l])=>'<option value="'+k+'"'+(r.field===k?' selected':'')+'>'+l+'</option>').join('')+'</select><select data-ai="'+i+'" data-ak="op">'+ops.map(o=>'<option'+(r.op===o?' selected':'')+'>'+o+'</option>').join('')+'</select>'+valueInput(r,i)+'<button class="btn sm" data-rm="'+i+'">Remove</button></div>';
  }).join('')+'<button class="btn sm" id="advAdd">Add condition</button> <button class="btn sm pri" id="advApply">Apply</button></div>';
  box.querySelectorAll('[data-ak]').forEach(el=>el.onchange=()=>{UI.adv[+el.dataset.ai][el.dataset.ak]=el.value; if(el.dataset.ak==='field'){UI.adv[+el.dataset.ai].op=''; } drawAdv();});
  box.querySelectorAll('[data-rm]').forEach(b=>b.onclick=()=>{UI.adv.splice(+b.dataset.rm,1); drawAdv(); render();});
  $('#advAdd').onclick=()=>{UI.adv.push({field:'county',op:'is',value:''}); drawAdv();};
  $('#advApply').onclick=()=>{box.querySelectorAll('[data-av]').forEach(el=>UI.adv[+el.dataset.av].value=el.value); UI.page=0; render();};
}
function valueInput(r,i){
  const base=scoped();
  const pick={seg:'seg', icp:'icp', type:'type', county:'county', mgmt:'mgmt', tier:'tier'};
  if(pick[r.field] && (r.op==='is'||r.op==='is not'||!r.op)){
    const list=r.field==='tier'?['1','2','3','4']:uniq(base.map(c=>prop(c,pick[r.field])));
    return '<select data-av="'+i+'">'+opts(list,r.value,'Choose')+'</select>';
  }
  if(r.field==='stage' && (r.op==='is'||r.op==='is not'||!r.op)) return '<select data-av="'+i+'">'+opts(STAGES,r.value,'Choose')+'</select>';
  return '<input data-av="'+i+'" value="'+esc(r.value||'')+'">';
}

function createCompany(){
  drawer('<div class="rec"><h2>Create company</h2><div class="form">'+
    '<label>Company name *<input id="nc_name"></label>'+
    '<label>County *<select id="nc_county">'+opts(uniq(allCompanies().map(c=>c.county)).concat(['Duval','St. Johns','Clay','Nassau','Baker']).filter((v,i,a)=>a.indexOf(v)===i),'','Choose county')+'</select></label>'+
    '<label>Segment *<select id="nc_seg">'+opts(uniq(CORE.map(c=>c.seg)),'','Choose segment')+'</select></label>'+
    '<label>Type<select id="nc_type">'+opts(uniq(CORE.map(c=>c.type)),'','Choose type')+'</select></label>'+
    '<label>Zip<input id="nc_zip"></label><label>Owner<input id="nc_owner" value="'+esc(S.me)+'"></label></div>'+
    '<div id="dup"></div><button class="btn pri" id="nc_save">Create</button></div>');
  const check=()=>{
    const n=normName($('#nc_name').value), cty=$('#nc_county').value;
    if(!n){$('#dup').innerHTML=''; return [];}
    const d=allCompanies().filter(c=>normName(c.name)===n && (!cty || c.county===cty));
    $('#dup').innerHTML=d.length?'<p class="pill warn">Possible duplicate: '+d.slice(0,5).map(c=>esc(c.name)+' ('+esc(c.county||'county not on file')+')').join('; ')+'</p>':'';
    return d;
  };
  $('#nc_name').oninput=check; $('#nc_county').onchange=check;
  $('#nc_save').onclick=()=>{
    const name=$('#nc_name').value.trim(), county=$('#nc_county').value, seg=$('#nc_seg').value;
    if(!name||!county||!seg){toast('Company name, county and segment are required'); return;}
    const d=check();
    if(d.length && !confirm('A company with this name already exists. Create anyway?')) return;
    const c={id:'u:'+uid('co'), name, county, seg, icp:'', type:$('#nc_type').value||seg, zip:$('#nc_zip').value.trim(), tier:null, homes:null, budget:null, bb:'', mgmt:'', named:0, nc:0, cust:0, rec:0, opp:0, check:0, src:'created', region:NE.has(county)?'Northeast Florida':'Rest of Florida', aka:[]};
    S.newCompanies.push(c);
    if($('#nc_owner').value.trim()) S.companies[c.id]={owner:$('#nc_owner').value.trim()};
    audit('Company', c.id, 'created', '', name); save(); reindex(); closeDrawer(); render(); toast('Company created');
  };
}

// ---------- drawer ----------
function drawer(h){$('#dbody').innerHTML=h; $('#drawer').classList.add('on');}
function closeDrawer(){$('#drawer').classList.remove('on');}
const DETAILS={}; let MANIFEST=null;
async function detailFor(c){
  if(c.src==='revenue-stack' || c.src==='created' || !c.detail) return null;
  const id=c.id.slice(2);
  let file;
  if(c.detail==='districts') file='detail-districts.json';
  else if(c.detail==='hoa') file='detail-hoa.json';
  else if(c.detail==='condo-metro') file='detail-condo-metro.json';
  else { if(!MANIFEST) MANIFEST=await j('../community-accounts/condo/manifest.json?v='+V_CACHE); file=MANIFEST[c.county]; }
  if(!file) return null;
  if(!DETAILS[file]) DETAILS[file]=await j('../community-accounts/'+file+'?v='+V_CACHE);
  return DETAILS[file][id]||null;
}
function pr(k,v){return '<div class="k">'+esc(k)+'</div><div>'+(v==null||v===''?'—':v)+'</div>';}
function levelsHtml(lv){
  if(!lv) return '<p class="note">No guidance levels for this use case.</p>';
  const li=x=>'<li>'+esc(typeof x==='string'?x:x.t)+(x&&x.src?' <a href="'+esc(x.src)+'" target="_blank" rel="noopener">'+esc(x.srcLabel||'Source')+'</a>':'')+'</li>';
  return '<div class="guide"><div class="gl">Nice to have</div><ul>'+(lv.nice||[]).map(li).join('')+'</ul><div class="gl">Letter of the law</div><ul>'+(lv.law||[]).map(li).join('')+'</ul><div class="gl">Gray area</div><ul>'+(lv.gray||[]).map(li).join('')+'</ul></div>';
}
let DTAB='overview';
async function openCompany(id){
  const c=co(id); if(!c) return;
  drawer('<div class="rec"><p>Loading record…</p></div>');
  let d=null; try{ d=await detailFor(c);}catch(e){}
  const q=dq(c);
  const o=S.companies[id]||{};
  let h='<div class="rec"><span class="pill">Company</span>'+(c.check?' <span class="pill warn">Check first</span>':'')+(prop(c,'cust')?' <span class="pill won">Previous customer</span>':'')+'<h2>'+esc(c.name)+'</h2><div class="note">'+esc(prop(c,'seg'))+' · '+esc(prop(c,'county')||'county not on file')+(c.city?' · '+esc(c.city):'')+'</div>';
  h+=nextStrip(stepForCompany(c), stepForCompany(c)===5?'5 Invoice':stepForCompany(c)===4?'4 Book or quote at the playbook price':stepForCompany(c)===3?'3 Log it':'2 Send touch with the paired B2C offer', 'coNext');
  h+='<div class="toolbar" style="margin-top:8px"><button class="btn sm" data-log="Note">Log note</button><button class="btn sm" data-log="Call">Log call</button><button class="btn sm" data-log="Email">Log email</button><button class="btn sm" id="addTask">Add task</button><button class="btn sm" id="addDeal">Create deal</button></div>';
  h+='<div class="tabs">'+[['overview','Overview'],['contacts','Contacts'],['deals','Deals'],['plan','Account plan'],['guide','IP and guidance'],['activity','Timeline'],['audit','History']].map(([k,l])=>'<button data-tab="'+k+'" class="'+(DTAB===k?'on':'')+'">'+l+'</button>').join('')+'</div>';
  if(DTAB==='overview'){
    h+='<div class="cards3"><div class="mcard"><b>'+money2(c.rec)+'</b><span>recorded dollars</span></div><div class="mcard"><b>'+money(c.opp)+'</b><span>calculated opportunity</span></div>'+(c.se?'<div class="mcard"><b>'+money(c.se)+'</b><span>special events budget, published</span></div>':'')+'<div class="mcard"><b>'+q.score+'%</b><span>data quality'+(q.missing.length?' · missing '+esc(q.missing.join(', ')):'')+'</span></div></div>';
    h+='<h4>Properties</h4><div class="props">'+
      pr('Type', esc(prop(c,'type')))+pr('ICP', esc(prop(c,'icp')))+pr('Use case', esc(c.use))+pr('County', esc(prop(c,'county')))+pr('Zip', esc(prop(c,'zip')))+
      pr('Families / units', num(prop(c,'homes')))+pr('Annual budget', c.budget?money(c.budget)+' ('+(c.bb==='published'?'published':'estimate')+')':'—')+
      (d&&d.amen?pr('Amenity / recreation budget', money(d.amen.amount)+' ('+(d.amen.basis==='published'?'published':'estimate')+')'):'')+
      pr('Management company', esc(prop(c,'mgmt')))+(d&&d.pmc&&d.pmc.district_manager?pr('District manager', esc(d.pmc.district_manager)):'')+
      pr('Tier', prop(c,'tier')?'Tier '+prop(c,'tier'):'—')+pr('Customer status', prop(c,'cust')?'Previous customer':'Not a customer')+
      pr('Deal stage', esc(dealStageOfCompany(c)))+pr('Last touch', lastTouch(id)?esc(lastTouch(id).slice(0,10)):'No touch logged')+
      '</div>';
    h+='<h4>Edit properties</h4><div class="form">'+
      editField(c,'owner','Owner','text')+
      '<label>Segment<select data-edit="seg">'+opts(uniq(CORE.map(x=>x.seg)),prop(c,'seg'),'Choose segment')+'</select></label>'+
      '<label>Tier<select data-edit="tier">'+opts(['1','2','3','4'],prop(c,'tier')||'','No tier')+'</select></label>'+
      editField(c,'zip','Zip','text')+editField(c,'mgmt','Management company','text')+
      '<label>Named contact<select data-edit="named"><option value="1"'+(prop(c,'named')?' selected':'')+'>Yes</option><option value="0"'+(!prop(c,'named')?' selected':'')+'>No</option></select></label>'+
      '<label>Customer status<select data-edit="cust"><option value="1"'+(prop(c,'cust')?' selected':'')+'>Previous customer</option><option value="0"'+(!prop(c,'cust')?' selected':'')+'>Not a customer</option></select></label>'+
      '</div>';
    if(d&&d.signature_events&&d.signature_events.length) h+='<h4>Signature events</h4><ul>'+d.signature_events.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>';
    if(d&&d.key_happenings&&d.key_happenings.length) h+='<h4>Key happenings</h4><ul>'+d.key_happenings.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>';
    if(d&&d.sources) h+='<h4>Sources</h4><ul>'+d.sources.map(s=>'<li>'+(s.url?'<a href="'+esc(s.url)+'" target="_blank" rel="noopener">'+esc(s.label)+'</a>':esc(s.label))+(s.fiscal_year?' · '+esc(s.fiscal_year):'')+'</li>').join('')+'</ul>';
    else h+='<h4>Sources</h4><p class="note">'+(c.src==='created'?'Created in this browser.':'Revenue stack account list.')+'</p>';
  }
  if(DTAB==='contacts'){
    const ks=contactsFor(id);
    h+=ks.length?'<div class="tablewrap"><table><thead><tr><th>Name</th><th>Title</th><th>Email</th><th>Phone</th><th>Source</th></tr></thead><tbody>'+ks.map(k=>'<tr><td>'+esc(k.name||'—')+'</td><td>'+esc(k.title||'')+'</td><td>'+esc(k.email||'')+'</td><td>'+esc(k.phone||'')+'</td><td class="note">'+esc(k.src||'')+'</td></tr>').join('')+'</tbody></table></div>':'<p class="note">No contact on file yet.</p>';
    const net=networkAll().filter(p=>p.company && normName(p.company)===normName(c.name));
    if(net.length) h+='<h4>Networking contacts at this company</h4><ul>'+net.map(p=>'<li><a data-net="'+esc(p.id)+'">'+esc(p.name)+'</a> '+esc(p.title||'')+'</li>').join('')+'</ul>';
    h+='<button class="btn sm" id="addContact">Add contact</button>';
  }
  if(DTAB==='deals'){
    const ds=dealsFor(id);
    h+=ds.length?ds.map(dealCard).join(''):'<p class="note">No deals. Calculated opportunity is a property, not a deal.</p>';
    h+='<p class="note">Calculated opportunity: '+money(c.opp)+' (calculated, not a deal). Recorded dollars: '+money2(c.rec)+'.</p><button class="btn sm" id="addDeal2">Create deal</button>';
  }
  if(DTAB==='plan'){
    if(d){
      if(d.boss_map) h+='<h4>Who is boss</h4><ul>'+d.boss_map.map(b=>'<li><b>'+esc(b.role)+':</b> '+esc(b.who)+(b.reports_to?' <span class="note">→ reports to '+esc(b.reports_to)+'</span>':'')+'</li>').join('')+'</ul>';
      if(d.account_plan){const p=d.account_plan; h+='<h4>Account plan</h4><p><b>Goal:</b> '+esc(p.goal)+'<br><b>Next step:</b> '+esc(p.next_step)+(p.timing?'<br><b>Timing:</b> '+esc(p.timing):'')+'<br><b>Resident upside:</b> '+esc(p.resident_upside)+'</p>';}
      if(d.deal&&d.deal.components) h+='<h4>Target deal, calculated</h4><div class="tablewrap"><table><thead><tr><th>Offering</th><th>Amount</th><th>Price</th></tr></thead><tbody>'+d.deal.components.map(x=>'<tr><td>'+esc(x.offering)+'</td><td class="r">'+money2(x.amount)+'</td><td><span class="pill">'+esc(x.price_basis)+'</span> <span class="note">'+esc(x.note||'')+'</span></td></tr>').join('')+'<tr><td><b>Calculated opportunity</b></td><td class="r"><b>'+money2(d.deal.calculated_opportunity)+'</b></td><td></td></tr><tr><td>Under (your price)</td><td class="r">'+money2(d.deal.under)+'</td><td></td></tr><tr><td>Best case</td><td class="r">'+money2(d.deal.best)+'</td><td></td></tr></tbody></table></div>';
      if(d.best_practices) h+='<h4>Best practices</h4><ul>'+d.best_practices.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>';
    } else {
      h+='<h4>Account plan</h4><textarea id="planText" rows="5" style="width:100%">'+esc(o.plan||'')+'</textarea><button class="btn sm" id="savePlan">Save plan</button>';
      const u=EN.usecases[c.use];
      if(u) h+='<h4>Best practices</h4><ul>'+(u.bp||[]).map(x=>'<li>'+esc(x.t)+'</li>').join('')+'</ul>';
    }
  }
  if(DTAB==='guide'){
    h+='<h4>IP</h4><ul>'+EN.ip.map(x=>'<li><b>'+esc(x.name)+':</b> '+esc(x.line)+'</li>').join('')+'</ul>';
    const g=GUIDE&&GUIDE[c.type];
    const u=EN.usecases[c.use];
    h+='<h4>Guidance · '+esc(g?c.type:(c.use||''))+'</h4>'+levelsHtml(g||(u&&u.levels));
    if(g && u && u.levels) h+='<h4>Guidance · use case '+esc(c.use)+'</h4>'+levelsHtml(u.levels);
    if(u){
      const pbs=(u.playbooks||[]).map(k=>EN.playbooks[k]).filter(Boolean);
      if(pbs.length) h+='<h4>Playbooks</h4>'+pbs.map(p=>'<p><b>'+esc(p.title)+'</b></p><ol>'+p.steps.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ol>').join('');
    }
  }
  if(DTAB==='activity'){
    const ev=S.activities.filter(a=>a.co===id).sort((a,b)=>b.at.localeCompare(a.at));
    h+='<div class="tl">'+(ev.length?ev.map(a=>'<div class="ev"><b>'+esc(a.type)+'</b> · '+esc(a.text)+'<div class="when">'+esc(new Date(a.at).toLocaleString('en-US',{timeZone:'America/New_York'}))+' ET · '+esc(a.who)+'</div></div>').join(''):'<p class="note">No activity logged yet.</p>')+'</div>';
  }
  if(DTAB==='audit'){
    const ev=S.audit.filter(a=>a.id===id || (a.obj==='Deal' && dealsFor(id).some(d=>d.id===a.id)));
    h+=ev.length?'<ul>'+ev.map(a=>'<li>'+esc(new Date(a.at).toLocaleString('en-US',{timeZone:'America/New_York'}))+' ET · '+esc(a.who)+' · '+esc(a.obj)+' · '+esc(a.field)+': '+esc(a.from||'—')+' → '+esc(a.to||'—')+'</li>').join('')+'</ul>':'<p class="note">No changes recorded.</p>';
  }
  h+='</div>';
  drawer(h);
  document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{DTAB=b.dataset.tab; openCompany(id);});
  const coNext=$('#coNext'); if(coNext) coNext.onclick=()=>{ const st=stepForCompany(co(id)); if(st===3) logActivity(id,'Note'); else if(st===4) dealForm(null,id); else if(st===5) { DTAB='deals'; openCompany(id);} else logActivity(id,'Email'); };
  document.querySelectorAll('[data-log]').forEach(b=>b.onclick=()=>logActivity(id, b.dataset.log));
  document.querySelectorAll('[data-edit]').forEach(el=>el.onchange=()=>{
    let v=el.value; if(el.dataset.edit==='named'||el.dataset.edit==='cust') v=Number(v); if(el.dataset.edit==='tier') v=v?Number(v):null;
    S.companies[id]=S.companies[id]||{}; const from=prop(c, el.dataset.edit);
    S.companies[id][el.dataset.edit]=v; audit('Company', id, el.dataset.edit, from, v); save(); toast('Saved'); openCompany(id);
  });
  const sp=$('#savePlan'); if(sp) sp.onclick=()=>{S.companies[id]=S.companies[id]||{}; audit('Company', id, 'plan', S.companies[id].plan||'', $('#planText').value); S.companies[id].plan=$('#planText').value; save(); toast('Plan saved');};
  const at=$('#addTask'); if(at) at.onclick=()=>taskForm(id);
  ['#addDeal','#addDeal2'].forEach(s=>{const b=$(s); if(b) b.onclick=()=>dealForm(null, id);});
  const ac=$('#addContact'); if(ac) ac.onclick=()=>contactForm(id);
  document.querySelectorAll('[data-net]').forEach(a=>a.onclick=()=>openNetwork(a.dataset.net));
  bindDealCards(()=>openCompany(id));
}
function editField(c,k,label,type){return '<label>'+label+'<input type="'+type+'" data-edit="'+k+'" value="'+esc(prop(c,k)==null?'':prop(c,k))+'"></label>';}
function logActivity(id, type, after){
  const text=prompt(type+' notes'); if(text==null || !text.trim()) return;
  S.activities.push({id:uid('a'), co:id, type, text:text.trim(), at:nowISO(), who:S.me});
  audit('Activity', id, type, '', text.trim()); save(); toast(type+' logged');
  if(after) after(); else if(id && co(id)) openCompany(id); else render();
}

// ---------- deals ----------
function dealCard(d){
  return '<div class="deal" draggable="true" data-deal="'+esc(d.id)+'"><b>'+esc(d.name)+'</b><div>'+money2(d.amount)+(d.seed?' · recorded':'')+'</div><div class="m">'+esc(coName(d.co))+'</div><div class="m">'+esc(d.stage)+(d.close?' · close '+esc(d.close):'')+(d.owner?' · '+esc(d.owner):'')+'</div></div>';
}
function dealInScope(d){ const c=co(d.co); return (!c || inScope(c)) && (!c || treePass(c)); }
function viewDeals(){
  const L=allDeals().filter(dealInScope);
  let h='<h1>Deals</h1><p class="sub">'+num(L.length)+' deals · '+money2(L.reduce((s,d)=>s+(Number(d.amount)||0),0))+' · '+(UI.scope==='all'?'All Florida':'Northeast Florida')+'. Seeded from recorded deals only.</p>';
  h+='<div class="toolbar"><button class="btn pri sm" id="newDeal">Create deal</button><span class="seg"><button data-m="board" class="'+(UI.dealMode==='board'?'on':'')+'">Board</button><button data-m="table" class="'+(UI.dealMode==='table'?'on':'')+'">Table</button></span></div>';
  if(UI.dealMode==='board'){
    h+='<div class="board">'+STAGES.map(s=>{const c=L.filter(d=>d.stage===s).sort((a,b)=>b.amount-a.amount); return '<div class="col" data-stage="'+s+'"><h4>'+s+'</h4><div class="tot">'+c.length+' deals · '+money2(c.reduce((x,d)=>x+(Number(d.amount)||0),0))+'</div>'+c.map(dealCard).join('')+'</div>';}).join('')+'</div>';
  } else {
    h+='<div class="tablewrap"><table><thead><tr><th>Deal</th><th>Company</th><th>Stage</th><th>Amount</th><th>Close date</th><th>Owner</th><th>Basis</th></tr></thead><tbody>'+L.map(d=>'<tr class="c" data-deal="'+esc(d.id)+'"><td class="lk">'+esc(d.name)+'</td><td>'+esc(coName(d.co))+'</td><td><span class="pill '+(d.stage==='Closed won'?'won':d.stage==='Closed lost'?'lost':'')+'">'+esc(d.stage)+'</span></td><td class="r">'+money2(d.amount)+'</td><td>'+esc(d.close||'')+'</td><td>'+esc(d.owner||'')+'</td><td class="note">'+esc(d.basis||'')+'</td></tr>').join('')+'</tbody></table></div>';
  }
  $('#main').innerHTML=h;
  $('#newDeal').onclick=()=>dealForm(null, null);
  document.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{UI.dealMode=b.dataset.m; viewDeals();});
  bindDealCards(()=>viewDeals());
  bindBoard();
}
function findDeal(id){return allDeals().find(d=>d.id===id);}
function bindDealCards(after){
  document.querySelectorAll('[data-deal]').forEach(el=>{
    el.onclick=e=>{ if(el.dataset.dragged){delete el.dataset.dragged; return;} openDeal(el.dataset.deal, after); };
    el.ondragstart=e=>{ e.dataTransfer.setData('text/plain', el.dataset.deal); el.dataset.dragged='1'; };
  });
}
function bindBoard(){
  document.querySelectorAll('.col').forEach(col=>{
    col.ondragover=e=>{e.preventDefault(); col.classList.add('over');};
    col.ondragleave=()=>col.classList.remove('over');
    col.ondrop=e=>{e.preventDefault(); col.classList.remove('over'); const id=e.dataTransfer.getData('text/plain'); moveDeal(id, col.dataset.stage, ()=>viewDeals());};
  });
}
function moveDeal(id, stage, after){
  const d=findDeal(id); if(!d || d.stage===stage) return;
  const miss=stageBlock(d, stage);
  if(miss.length){ toast(stage+' needs '+miss.join(', ')); openDeal(id, after, stage); return; }
  setDeal(id, {stage});
  audit('Deal', id, 'stage', d.stage, stage); save();
  S.activities.push({id:uid('a'), co:d.co, type:'Stage change', text:d.name+': '+d.stage+' → '+stage, at:nowISO(), who:S.me}); save();
  toast('Moved to '+stage); after&&after();
}
function setDeal(id, patch){
  const seed=SEED.find(d=>d.id===id);
  if(seed){ S.deals[id]=Object.assign({}, S.deals[id]||{}, patch); }
  else { S.deals[id]=Object.assign({}, S.deals[id]||{id}, patch); }
}
function openDeal(id, after, wantStage){
  const d=findDeal(id); if(!d) return;
  let h='<div class="rec">'+(nextStrip(d.stage==='Closed won'?5:(d.stage==='Proposal'||d.stage==='Qualified'?4:(d.stage==='Contacted'?3:2)), '', ''))+'<span class="pill">Deal</span><span class="deal-next-added" hidden></span>'+(d.seed?' <span class="pill won">Recorded</span>':'')+'<h2>'+esc(d.name)+'</h2><div class="note"><a id="dealCo">'+esc(coName(d.co))+'</a></div>';
  if(wantStage) h+='<p class="pill warn">To move to '+esc(wantStage)+', fill in: '+esc(stageBlock(d,wantStage).join(', '))+'</p>';
  h+='<div class="form">'+
    '<label>Deal name *<input id="d_name" value="'+esc(d.name)+'"></label>'+
    '<label>Amount *<input id="d_amount" type="number" step="0.01" value="'+esc(d.amount==null?'':d.amount)+'"></label>'+
    '<label>Deal stage *<select id="d_stage">'+STAGES.map(s=>'<option'+(s===(wantStage||d.stage)?' selected':'')+'>'+s+'</option>').join('')+'</select></label>'+
    '<label>Close date<input id="d_close" type="date" value="'+esc(d.close||'')+'"></label>'+
    '<label>Owner<input id="d_owner" value="'+esc(d.owner||'')+'"></label>'+
    '<label>Invoice (Closed won)<input id="d_invoice" value="'+esc(d.invoice||'')+'"></label>'+
    '<label>Budget source (Proposal)<input id="d_budget" value="'+esc(d.budget_source||'')+'"></label>'+
    '<label>Decision maker (Proposal)<input id="d_dm" value="'+esc(d.decision_maker||'')+'"></label>'+
    '<label>Lost reason (Closed lost)<input id="d_lost" value="'+esc(d.lost_reason||'')+'"></label>'+
    '</div><p class="note">Stage rules: Proposal needs budget source and decision maker. Closed won needs amount, close date and invoice. Closed lost needs a lost reason.</p>'+
    '<button class="btn pri" id="d_save">Save deal</button> '+(d.seed?'':'<button class="btn" id="d_del">Delete deal</button>')+
    '<h4>Stage history</h4>'+stageHistory(id)+'</div>';
  drawer(h);
  $('#dealCo').onclick=()=>{ if(co(d.co)) openCompany(d.co); };
  $('#d_save').onclick=()=>{
    const patch={name:$('#d_name').value.trim(), amount:Number($('#d_amount').value)||0, stage:$('#d_stage').value, close:$('#d_close').value, owner:$('#d_owner').value.trim(), invoice:$('#d_invoice').value.trim(), budget_source:$('#d_budget').value.trim(), decision_maker:$('#d_dm').value.trim(), lost_reason:$('#d_lost').value.trim()};
    if(!patch.name){toast('Deal name is required'); return;}
    const miss=stageBlock(patch, patch.stage);
    if(miss.length){toast(patch.stage+' needs '+miss.join(', ')); return;}
    Object.keys(patch).forEach(k=>{ if(String(d[k]??'')!==String(patch[k]??'')) audit('Deal', id, k, d[k], patch[k]); });
    if(patch.stage!==d.stage) S.activities.push({id:uid('a'), co:d.co, type:'Stage change', text:patch.name+': '+d.stage+' → '+patch.stage, at:nowISO(), who:S.me});
    setDeal(id, patch); save(); toast('Deal saved'); closeDrawer(); (after||render)();
  };
  const del=$('#d_del'); if(del) del.onclick=()=>{ if(!confirm('Delete this deal?')) return; S.deletedDeals.push(id); audit('Deal', id, 'deleted', d.name, ''); save(); closeDrawer(); (after||render)(); };
}
function stageHistory(id){
  const ev=S.audit.filter(a=>a.obj==='Deal'&&a.id===id);
  return ev.length?'<ul>'+ev.map(a=>'<li>'+esc(new Date(a.at).toLocaleString('en-US',{timeZone:'America/New_York'}))+' ET · '+esc(a.who)+' · '+esc(a.field)+': '+esc(a.from||'—')+' → '+esc(a.to||'—')+'</li>').join('')+'</ul>':'<p class="note">No changes yet.</p>';
}
function dealForm(d, coId){
  let h='<div class="rec"><h2>Create deal</h2><div class="form">'+
    '<label>Company *<input id="nd_co" list="coList" value="'+esc(coId?coName(coId):'')+'" placeholder="Type a company name"><datalist id="coList">'+scoped().slice(0,3000).map(c=>'<option value="'+esc(c.name)+'">').join('')+'</datalist></label>'+
    '<label>Deal name *<input id="nd_name"></label>'+
    '<label>Amount *<input id="nd_amount" type="number" step="0.01"></label>'+
    '<label>Deal stage *<select id="nd_stage">'+STAGES.map(s=>'<option>'+s+'</option>').join('')+'</select></label>'+
    '<label>Close date<input id="nd_close" type="date"></label>'+
    '<label>Owner<input id="nd_owner" value="'+esc(S.me)+'"></label>'+
    '<label>Invoice<input id="nd_invoice"></label><label>Budget source<input id="nd_budget"></label><label>Decision maker<input id="nd_dm"></label><label>Lost reason<input id="nd_lost"></label>'+
    '</div><div id="nd_dup"></div><button class="btn pri" id="nd_save">Create deal</button></div>';
  drawer(h);
  $('#nd_save').onclick=()=>{
    const cname=$('#nd_co').value.trim();
    const c=(coId&&co(coId)&&co(coId).name===cname)?co(coId):(allCompanies().find(x=>normName(x.name)===normName(cname)));
    if(!c){toast('Choose an existing company'); return;}
    const nd={id:uid('deal'), co:c.id, name:$('#nd_name').value.trim(), amount:Number($('#nd_amount').value)||0, stage:$('#nd_stage').value, close:$('#nd_close').value, owner:$('#nd_owner').value.trim(), invoice:$('#nd_invoice').value.trim(), budget_source:$('#nd_budget').value.trim(), decision_maker:$('#nd_dm').value.trim(), lost_reason:$('#nd_lost').value.trim(), basis:'Created in CRM'};
    if(!nd.name || !(nd.amount>0)){toast('Deal name and amount are required'); return;}
    const miss=stageBlock(nd, nd.stage); if(miss.length){toast(nd.stage+' needs '+miss.join(', ')); return;}
    const dup=dealsFor(c.id).filter(x=>normName(x.name)===normName(nd.name));
    if(dup.length && !confirm('This company already has a deal with this name. Create anyway?')) return;
    S.deals[nd.id]=nd; audit('Deal', nd.id, 'created', '', nd.name+' · '+nd.stage); save(); closeDrawer(); toast('Deal created');
    if(coId) openCompany(coId); else {UI.view='deals'; render();}
  };
}

// ---------- contacts ----------
function viewContacts(){
  const q=(UI.q||'').toLowerCase();
  let L=CONTACTS.concat(S.newContacts).map(k=>Object.assign({},k,S.contacts[k.id]||{})).filter(k=>{const c=co(k.co); return !c || inScope(c);});
  if(q) L=L.filter(k=>(k.name+' '+k.title+' '+coName(k.co)).toLowerCase().includes(q));
  const P=100, pg=UI.cPage;
  let h='<h1>Contacts</h1><p class="sub">'+num(L.length)+' contacts linked to companies · '+(UI.scope==='all'?'All Florida':'Northeast Florida')+'. Email and phone show on the record.</p>';
  h+='<div class="toolbar"><button class="btn pri sm" id="newCt">Create contact</button></div>';
  h+='<div class="tablewrap"><table><thead><tr><th>Name</th><th>Title</th><th>Company</th><th>Email type</th><th>Owner</th></tr></thead><tbody>'+
    L.slice(pg*P,pg*P+P).map(k=>'<tr class="c" data-ct="'+esc(k.id)+'"><td class="lk">'+esc(k.name||'(general inbox)')+'</td><td>'+esc(k.title||'')+'</td><td>'+esc(coName(k.co))+'</td><td>'+esc(k.kind||'')+'</td><td>'+esc(k.owner||'')+'</td></tr>').join('')+'</tbody></table></div>';
  const pages=Math.max(1,Math.ceil(L.length/P));
  h+='<div class="pager"><button class="btn sm" id="pc"'+(pg<=0?' disabled':'')+'>◀</button> Page '+(pg+1)+' of '+pages+' <button class="btn sm" id="nc"'+(pg>=pages-1?' disabled':'')+'>▶</button></div>';
  $('#main').innerHTML=h;
  $('#newCt').onclick=()=>contactForm(null);
  document.querySelectorAll('[data-ct]').forEach(r=>r.onclick=()=>openContact(r.dataset.ct));
  $('#pc').onclick=()=>{UI.cPage--; viewContacts();}; $('#nc').onclick=()=>{UI.cPage++; viewContacts();};
}
function findContact(id){ const k=CONTACTS.concat(S.newContacts).find(x=>x.id===id); return k?Object.assign({},k,S.contacts[id]||{}):null; }
function openContact(id){
  const k=findContact(id); if(!k) return;
  let h='<div class="rec"><span class="pill">Contact</span><h2>'+esc(k.name||'(general inbox)')+'</h2><div class="note"><a id="ctCo">'+esc(coName(k.co))+'</a></div><div class="props">'+pr('Title',esc(k.title))+pr('Email',esc(k.email))+pr('Phone',esc(k.phone))+pr('Source',esc(k.src))+pr('Owner',esc(k.owner||''))+'</div>'+
    '<div class="form"><label>Owner<input id="ct_owner" value="'+esc(k.owner||'')+'"></label><label>Title<input id="ct_title" value="'+esc(k.title||'')+'"></label></div><button class="btn pri sm" id="ct_save">Save</button></div>';
  drawer(h);
  $('#ctCo').onclick=()=>{ if(co(k.co)) openCompany(k.co); };
  $('#ct_save').onclick=()=>{ S.contacts[id]=Object.assign({},S.contacts[id]||{}, {owner:$('#ct_owner').value.trim(), title:$('#ct_title').value.trim()}); audit('Contact', id, 'owner/title', '', $('#ct_owner').value.trim()); save(); toast('Saved'); openContact(id); };
}
function contactForm(coId){
  drawer('<div class="rec"><h2>Create contact</h2><div class="form"><label>Name *<input id="nk_name"></label><label>Company *<input id="nk_co" value="'+esc(coId?coName(coId):'')+'"></label><label>Title<input id="nk_title"></label><label>Email<input id="nk_email"></label><label>Phone<input id="nk_phone"></label></div><div id="nk_dup"></div><button class="btn pri" id="nk_save">Create</button></div>');
  $('#nk_save').onclick=()=>{
    const name=$('#nk_name').value.trim(), cname=$('#nk_co').value.trim();
    const c=(coId&&co(coId)&&co(coId).name===cname)?co(coId):allCompanies().find(x=>normName(x.name)===normName(cname));
    if(!name||!c){toast('Name and an existing company are required'); return;}
    const email=$('#nk_email').value.trim();
    const dup=CONTACTS.concat(S.newContacts).filter(k=>(email&&k.email&&k.email.toLowerCase()===email.toLowerCase())||(normName(k.name)===normName(name)&&k.co===c.id));
    if(dup.length && !confirm('A contact with this name or email already exists. Create anyway?')) return;
    const k={id:uid('ct'), co:c.id, name, title:$('#nk_title').value.trim(), email, phone:$('#nk_phone').value.trim(), kind:'', src:'Created in CRM'};
    S.newContacts.push(k); audit('Contact', k.id, 'created', '', name); save(); closeDrawer(); toast('Contact created'); if(coId) openCompany(coId); else render();
  };
}

// ---------- networking ----------
async function viewNetwork(){
  if(UI.contactScope==='outside' && !NETO){ $('#main').innerHTML='<p>Loading contacts outside Jax…</p>'; await loadOutside(); }
  const q=(UI.q||'').toLowerCase();
  let L=(UI.contactScope==='outside'?(NETO||[]):NETJ).map(p=>Object.assign({},p,S.contacts[p.id]||{}));
  if(!S.includeFamily) L=L.filter(p=>!p.family);
  if(UI.netGold) L=L.filter(p=>p.gold===UI.netGold);
  if(UI.netFamilyOnly) L=L.filter(p=>p.family);
  if(UI.netPaper) L=L.filter(p=>p.paper==='yes');
  if(q) L=L.filter(p=>(p.name+' '+p.company+' '+p.title).toLowerCase().includes(q));
  L.sort((a,b)=>(b.last_date||'').localeCompare(a.last_date||''));
  const P=100, pg=UI.cPage;
  const famCount=(UI.contactScope==='outside'?(NETO||[]):NETJ).filter(p=>netProp(p,'family')).length;
  let h='<h1>Networking contacts</h1><p class="sub">'+num(L.length)+' people · '+(UI.contactScope==='outside'?'Outside Jax':'Jacksonville / Northeast Florida')+'. Email and phone show on the record only.</p>';
  h+='<div class="toolbar"><span class="seg"><button data-ns="jax" class="'+(UI.contactScope!=='outside'?'on':'')+'">Jax / Northeast Florida</button><button data-ns="outside" class="'+(UI.contactScope==='outside'?'on':'')+'">Outside Jax</button></span>'+
    '<select id="netGold"><option value="">Gold potential</option>'+['Likely','Possible','Unknown'].map(g=>'<option'+(UI.netGold===g?' selected':'')+'>'+g+'</option>').join('')+'</select>'+
    '<label class="note"><input type="checkbox" id="incFam"'+(S.includeFamily?' checked':'')+'> Include family & friends ('+famCount+')</label>'+
    '<label class="note"><input type="checkbox" id="paperOnly"'+(UI.netPaper?' checked':'')+'> Paper review list</label></div>';
  h+='<div class="tablewrap"><table><thead><tr><th>Name</th><th>Title</th><th>Company</th><th>Last contact</th><th>Channel</th><th>Touches</th><th>Gold potential</th><th>Sponsor / membership</th><th>Tag</th><th>Paper review list</th></tr></thead><tbody>'+
    L.slice(pg*P,pg*P+P).map(p=>'<tr class="c" data-np="'+esc(p.id)+'"><td class="lk">'+esc(p.name)+'</td><td>'+esc(p.title||'')+'</td><td>'+esc(p.company||'')+'</td><td>'+esc(p.last_date||'—')+(p.upcoming?'<br><span class="note">upcoming booking '+esc(p.upcoming)+'</span>':'')+'</td><td>'+esc(p.last_channel||'')+'</td><td class="r">'+num(p.touch_count||0)+'</td><td>'+(p.family&&!S.includeFamily?'<span class="note">—</span>':esc(p.gold))+'</td><td>'+(p.family&&!S.includeFamily?'<span class="note">—</span>':esc(p.sponsor))+'</td><td>'+(p.family?'<span class="pill">Family & friends</span>':'')+'</td><td>'+(p.paper==='yes'?'yes':'')+'</td></tr>').join('')+'</tbody></table></div>';
  const pages=Math.max(1,Math.ceil(L.length/P));
  h+='<div class="pager"><button class="btn sm" id="pn"'+(pg<=0?' disabled':'')+'>◀</button> Page '+(pg+1)+' of '+pages+' <button class="btn sm" id="nn"'+(pg>=pages-1?' disabled':'')+'>▶</button></div>';
  $('#main').innerHTML=h;
  document.querySelectorAll('[data-ns]').forEach(b=>b.onclick=()=>{UI.contactScope=b.dataset.ns; UI.cPage=0; viewNetwork();});
  $('#netGold').onchange=e=>{UI.netGold=e.target.value; UI.cPage=0; viewNetwork();};
  $('#incFam').onchange=e=>{S.includeFamily=e.target.checked; audit('Setting','family','include family & friends','',String(S.includeFamily)); save(); viewNetwork();};
  $('#paperOnly').onchange=e=>{UI.netPaper=e.target.checked; UI.cPage=0; viewNetwork();};
  document.querySelectorAll('[data-np]').forEach(r=>r.onclick=()=>openNetwork(r.dataset.np));
  $('#pn').onclick=()=>{UI.cPage--; viewNetwork();}; $('#nn').onclick=()=>{UI.cPage++; viewNetwork();};
}
function findNet(id){ return networkAll().find(p=>p.id===id); }
function openNetwork(id){
  const p0=findNet(id); if(!p0) return;
  const p=Object.assign({}, p0, S.contacts[id]||{});
  const match=p.company?allCompanies().find(c=>normName(c.name)===normName(p.company)):null;
  let h='<div class="rec"><span class="pill">Contact · Networking</span>'+(p.family?' <span class="pill">Family & friends</span>':'')+'<h2>'+esc(p.name)+'</h2><div class="note">'+esc(p.title||'')+(p.company?' · ':'')+(match?'<a id="netCo">'+esc(p.company)+'</a>':esc(p.company||''))+'</div>';
  h+='<div class="toolbar" style="margin-top:8px"><button class="btn sm" data-nlog="Note">Log note</button><button class="btn sm" data-nlog="Call">Log call</button><button class="btn sm" data-nlog="Email">Log email</button><button class="btn sm" id="netTask">Add task</button></div>';
  h+='<div class="props">'+pr('ICP', esc(p.icp))+pr('Email', esc(p.email))+pr('Phone', esc(p.phone))+pr('LinkedIn', p.linkedin?'<a href="'+esc(p.linkedin)+'" target="_blank" rel="noopener">Profile</a>':'')+
    pr('Last contact', esc(p.last_date||'—'))+pr('Channel', esc(p.last_channel||''))+pr('Touch count', num(p.touch_count||0))+(p.upcoming?pr('Upcoming booking', esc(p.upcoming)):'')+
    pr('Gold membership potential', p.family&&!S.includeFamily?'Excluded (family & friends)':esc(p.gold))+pr('Sponsor / membership potential', p.family&&!S.includeFamily?'Excluded (family & friends)':esc(p.sponsor))+
    pr('Location', p.jax?'Jacksonville / Northeast Florida':'Outside Jax')+pr('Location signal', esc((p.jax_why||[]).join('; ')))+pr('Sources', esc((p.sources||[]).join('; ')))+
    pr('Family & friends', p.family?'Yes'+(p.family_why?' · '+esc(p.family_why):''):'No')+pr('Paper review list', p.paper==='yes'?'yes':'')+pr('Owner', esc(p.owner||''))+'</div>';
  h+='<div class="form"><label>Paper review list<select id="np_paper"><option value=""'+(p.paper!=='yes'?' selected':'')+'></option><option value="yes"'+(p.paper==='yes'?' selected':'')+'>yes</option></select></label>'+
    '<label>Family & friends<select id="np_fam"><option value="0"'+(!p.family?' selected':'')+'>No</option><option value="1"'+(p.family?' selected':'')+'>Family & friends</option></select></label>'+
    '<label>Owner<input id="np_owner" value="'+esc(p.owner||'')+'"></label></div><button class="btn pri sm" id="np_save">Save</button>';
  const ev=S.activities.filter(a=>a.co===id).sort((a,b)=>b.at.localeCompare(a.at));
  h+='<h4>Timeline</h4><div class="tl">'+(ev.length?ev.map(a=>'<div class="ev"><b>'+esc(a.type)+'</b> · '+esc(a.text)+'<div class="when">'+esc(new Date(a.at).toLocaleString('en-US',{timeZone:'America/New_York'}))+' ET · '+esc(a.who)+'</div></div>').join(''):'<p class="note">No activity logged yet.</p>')+'</div></div>';
  drawer(h);
  const nc=$('#netCo'); if(nc) nc.onclick=()=>openCompany(match.id);
  document.querySelectorAll('[data-nlog]').forEach(b=>b.onclick=()=>logActivity(id, b.dataset.nlog, ()=>openNetwork(id)));
  $('#netTask').onclick=()=>taskForm(id);
  $('#np_save').onclick=()=>{
    const o=S.contacts[id]=S.contacts[id]||{};
    const paper=$('#np_paper').value, fam=Number($('#np_fam').value), owner=$('#np_owner').value.trim();
    if((p.paper||'')!==paper) audit('Contact', id, 'Paper review list', p.paper||'', paper);
    if((p.family?1:0)!==fam) audit('Contact', id, 'Family & friends', p.family?'yes':'no', fam?'yes':'no');
    if((p.owner||'')!==owner) audit('Contact', id, 'Owner', p.owner||'', owner);
    Object.assign(o,{paper, family:fam, owner}); save(); toast('Saved'); openNetwork(id);
  };
}

// ---------- tasks ----------
function viewTasks(){
  const t=today();
  let L=S.tasks.slice();
  if(UI.taskMine!==false) L=L.filter(x=>!x.owner || x.owner===S.me);
  if(UI.taskFilter==='today') L=L.filter(x=>x.due===t && !x.done);
  if(UI.taskFilter==='overdue') L=L.filter(x=>x.due && x.due<t && !x.done);
  if(!UI.taskDone) L=L.filter(x=>!x.done);
  L.sort((a,b)=>(a.due||'9999').localeCompare(b.due||'9999'));
  let h='<h1>Tasks</h1><p class="sub">'+L.length+' tasks</p><div class="toolbar"><button class="btn pri sm" id="newTask">Create task</button>'+
    '<span class="seg"><button data-tf="" class="'+(!UI.taskFilter?'on':'')+'">All open</button><button data-tf="today" class="'+(UI.taskFilter==='today'?'on':'')+'">My tasks due today</button><button data-tf="overdue" class="'+(UI.taskFilter==='overdue'?'on':'')+'">Overdue</button></span>'+
    '<label class="note"><input type="checkbox" id="taskDone"'+(UI.taskDone?' checked':'')+'> Show completed</label></div>';
  h+='<div class="tablewrap"><table><thead><tr><th>Done</th><th>Task</th><th>Due</th><th>Owner</th><th>Related to</th></tr></thead><tbody>'+
    L.map(x=>'<tr><td><input type="checkbox" data-done="'+esc(x.id)+'"'+(x.done?' checked':'')+'></td><td>'+esc(x.title)+'</td><td>'+esc(x.due||'')+(x.due&&x.due<t&&!x.done?' <span class="pill lost">overdue</span>':'')+'</td><td>'+esc(x.owner||'')+'</td><td>'+(x.co?(co(x.co)?'<a data-open="'+esc(x.co)+'">'+esc(coName(x.co))+'</a>':(findNet(x.co)?'<a data-opennet="'+esc(x.co)+'">'+esc(findNet(x.co).name)+'</a>':'')):'')+'</td></tr>').join('')+'</tbody></table></div>';
  $('#main').innerHTML=h;
  $('#newTask').onclick=()=>taskForm(null);
  document.querySelectorAll('[data-tf]').forEach(b=>b.onclick=()=>{UI.taskFilter=b.dataset.tf; viewTasks();});
  $('#taskDone').onchange=e=>{UI.taskDone=e.target.checked; viewTasks();};
  document.querySelectorAll('[data-done]').forEach(cb=>cb.onchange=()=>{const x=S.tasks.find(y=>y.id===cb.dataset.done); audit('Task', x.id, 'done', String(!!x.done), String(cb.checked)); x.done=cb.checked; save(); viewTasks();});
  document.querySelectorAll('[data-open]').forEach(a=>a.onclick=()=>openCompany(a.dataset.open));
  document.querySelectorAll('[data-opennet]').forEach(a=>a.onclick=()=>openNetwork(a.dataset.opennet));
}
function taskForm(coId){
  drawer('<div class="rec"><h2>Create task</h2><div class="form"><label>Task *<input id="tk_title"></label><label>Due date *<input id="tk_due" type="date" value="'+today()+'"></label><label>Owner<input id="tk_owner" value="'+esc(S.me)+'"></label></div><button class="btn pri" id="tk_save">Create task</button></div>');
  $('#tk_save').onclick=()=>{
    const title=$('#tk_title').value.trim(), due=$('#tk_due').value;
    if(!title||!due){toast('Task and due date are required'); return;}
    const x={id:uid('task'), title, due, owner:$('#tk_owner').value.trim(), co:coId||null, done:false};
    S.tasks.push(x); audit('Task', x.id, 'created', '', title); save(); closeDrawer(); toast('Task created'); if(UI.view==='tasks'||UI.view==='rep') render();
  };
}

// ---------- rep and SVP ----------
function ownerOf(c){return (S.companies[c.id]&&S.companies[c.id].owner)||'';}
function viewRep(){
  const t=today();
  const mine=scoped().filter(c=>ownerOf(c)===S.me);
  const due=S.tasks.filter(x=>!x.done && x.due===t && (!x.owner || x.owner===S.me));
  const over=S.tasks.filter(x=>!x.done && x.due && x.due<t && (!x.owner || x.owner===S.me));
  const next=scoped().filter(c=>inNE(c) && prop(c,'tier')===1 && c.bb==='published' && !prop(c,'cust'))
    .sort((a,b)=>(Number(b.budget)||0)-(Number(a.budget)||0)).slice(0,15);
  let h='<h1>Rep view</h1><p class="sub">Signed in as '+esc(S.me)+'. Northeast Florida Tier 1 accounts with a published event budget come first.</p>';
  h+='<div class="tiles">'+tile('My accounts', num(mine.length), 'owner is '+S.me, {})+tile('My tasks due today', num(due.length), over.length+' overdue', {view:'tasks'})+'</div>';
  h+='<div class="grid2"><div class="card"><h3>My accounts</h3>'+(mine.length?'<ul>'+mine.slice(0,20).map(c=>'<li><a data-co="'+esc(c.id)+'">'+esc(c.name)+'</a> <span class="note">'+esc(prop(c,'county')||'')+'</span></li>').join('')+'</ul>':'<p class="note">No accounts owned yet. Open a company and set the owner.</p>')+'</div>';
  h+='<div class="card"><h3>My tasks due today</h3>'+(due.length?'<ul>'+due.map(x=>'<li>'+esc(x.title)+(x.co&&co(x.co)?' · <a data-co="'+esc(x.co)+'">'+esc(coName(x.co))+'</a>':'')+'</li>').join('')+'</ul>':'<p class="note">Nothing due today.</p>')+'<button class="btn sm" id="repTask">Create task</button></div></div>';
  h+='<div class="card"><h3>Next best accounts</h3><p class="note">Jax Tier 1 with a published budget, not yet a customer, largest budget first.</p><div class="tablewrap"><table><thead><tr><th>Account</th><th>County</th><th>Published budget</th><th>Special events</th><th>Log</th></tr></thead><tbody>'+
    next.map(c=>'<tr><td><a class="lk" data-co="'+esc(c.id)+'">'+esc(c.name)+'</a></td><td>'+esc(prop(c,'county')||'')+'</td><td class="r">'+money(c.budget)+'</td><td class="r">'+(c.se?money(c.se):'—')+'</td><td><button class="btn sm" data-qlog="Note" data-id="'+esc(c.id)+'">Note</button> <button class="btn sm" data-qlog="Call" data-id="'+esc(c.id)+'">Call</button> <button class="btn sm" data-qlog="Email" data-id="'+esc(c.id)+'">Email</button></td></tr>').join('')+'</tbody></table></div></div>';
  $('#main').innerHTML=h;
  bindTiles();
  document.querySelectorAll('[data-co]').forEach(a=>a.onclick=()=>openCompany(a.dataset.co));
  document.querySelectorAll('[data-qlog]').forEach(b=>b.onclick=()=>logActivity(b.dataset.id, b.dataset.qlog, ()=>viewRep()));
  $('#repTask').onclick=()=>taskForm(null);
}

function viewSvp(){
  const L=allDeals().filter(dealInScope);
  const open=L.filter(d=>!String(d.stage).startsWith('Closed'));
  const won=L.filter(d=>d.stage==='Closed won'), lost=L.filter(d=>d.stage==='Closed lost');
  const wr=(won.length+lost.length)?Math.round(won.length/(won.length+lost.length)*100):null;
  const scope=scoped();
  const rec=scope.reduce((s,c)=>s+(Number(c.rec)||0),0);
  const opp=scope.reduce((s,c)=>s+(Number(c.opp)||0),0);
  const touched=id=>!!lastTouch(id);
  let h='<h1>SVP view</h1><p class="sub">'+(UI.scope==='all'?'All Florida':'Northeast Florida')+'. Recorded dollars and calculated opportunity are separate. Deal amounts are recorded or entered deals only.</p>';
  h+='<div class="tiles">'+
    tile('Open deals', num(open.length), money2(open.reduce((s,d)=>s+(Number(d.amount)||0),0)), {view:'deals'})+
    tile('Closed won', num(won.length), money2(won.reduce((s,d)=>s+(Number(d.amount)||0),0)), {view:'deals'})+
    tile('Win rate', wr==null?'—':wr+'%', won.length+' won · '+lost.length+' lost', {view:'deals'})+
    tile('Recorded dollars', money2(rec), 'paid or invoiced on record', {filters:{recorded:'yes'}})+
    tile('Calculated opportunity', money(opp), 'calculated, not recorded', {filters:{opp:'yes'}})+
    '</div>';
  h+='<div class="card"><h3>Pipeline by stage</h3><div class="tablewrap"><table><thead><tr><th>Stage</th><th>Deals</th><th>Amount</th></tr></thead><tbody>'+
    STAGES.map(s=>{const c=L.filter(d=>d.stage===s); return '<tr><td>'+s+'</td><td class="r">'+c.length+'</td><td class="r">'+money2(c.reduce((x,d)=>x+(Number(d.amount)||0),0))+'</td></tr>';}).join('')+'</tbody></table></div></div>';
  const segs=uniq(L.map(d=>{const c=co(d.co); return c?prop(c,'seg'):'';}));
  h+='<div class="card"><h3>Pipeline by segment</h3><div class="tablewrap"><table><thead><tr><th>Segment</th>'+STAGES.map(s=>'<th>'+s+'</th>').join('')+'<th>Amount</th></tr></thead><tbody>'+
    segs.map(sg=>{const rows=L.filter(d=>{const c=co(d.co); return (c?prop(c,'seg'):'')===sg;}); return '<tr><td>'+esc(sg||'Not set')+'</td>'+STAGES.map(s=>'<td class="r">'+rows.filter(d=>d.stage===s).length+'</td>').join('')+'<td class="r">'+money2(rows.reduce((x,d)=>x+(Number(d.amount)||0),0))+'</td></tr>';}).join('')+'</tbody></table></div></div>';
  const groups=new Map();
  scope.forEach(c=>{const k=(prop(c,'icp')||'Not set')+' · '+(prop(c,'tier')?'Tier '+prop(c,'tier'):'No tier'); const g=groups.get(k)||{n:0,t:0}; g.n++; if(touched(c.id)) g.t++; groups.set(k,g);});
  const cov=[...groups.entries()].sort((a,b)=>b[1].n-a[1].n).slice(0,40);
  h+='<div class="card"><h3>Coverage · touched vs untouched by ICP and tier</h3><p class="note">Touched means a note, call or email logged in this browser.</p><div class="tablewrap"><table><thead><tr><th>ICP · tier</th><th>Accounts</th><th>Touched</th><th>Untouched</th><th>Coverage</th></tr></thead><tbody>'+
    cov.map(([k,g])=>'<tr><td>'+esc(k)+'</td><td class="r">'+num(g.n)+'</td><td class="r">'+num(g.t)+'</td><td class="r">'+num(g.n-g.t)+'</td><td class="r">'+Math.round(g.t/g.n*100)+'%</td></tr>').join('')+'</tbody></table></div></div>';
  const aging=open.map(d=>{const hist=S.audit.filter(a=>a.obj==='Deal'&&a.id===d.id&&a.field==='stage').slice(-1)[0]; const since=hist?hist.at:(d.close||''); return {d, days:since?daysSince(since):null};}).sort((a,b)=>(b.days||0)-(a.days||0));
  h+='<div class="card"><h3>Aging deals</h3><p class="note">Days since the last stage change logged here. Deals with no stage change show days since the close date when one is on file.</p><div class="tablewrap"><table><thead><tr><th>Deal</th><th>Stage</th><th>Amount</th><th>Days</th></tr></thead><tbody>'+
    (aging.length?aging.slice(0,30).map(x=>'<tr class="c" data-deal="'+esc(x.d.id)+'"><td class="lk">'+esc(x.d.name)+'</td><td>'+esc(x.d.stage)+'</td><td class="r">'+money2(x.d.amount)+'</td><td class="r">'+(x.days==null?'—':x.days)+'</td></tr>').join(''):'<tr><td colspan="4">No open deals.</td></tr>')+'</tbody></table></div></div>';
  $('#main').innerHTML=h;
  bindTiles();
  bindDealCards(()=>viewSvp());
}

// ---------- segments ----------
function viewSegments(){
  const brands=['Critters On Call','On Call Brands'];
  const uses=Object.keys(EN.usecases||{});
  const sel=UI.seg||[];
  let h='<h1>Segments</h1><p class="sub">Brand → Use case → ICP / segment → Persona → Account. Each level links to IP, playbook, guidance and price.</p>';
  h+='<div class="card"><h3>Brand</h3><p>'+brands.map(b=>'<span class="pill">'+esc(b)+'</span> ').join('')+'</p><h4>IP</h4><ul>'+(EN.ip||[]).map(x=>'<li><b>'+esc(x.name)+'</b> · '+esc(x.line||'')+'</li>').join('')+'</ul></div>';
  h+='<div class="toolbar"><select id="segUse">'+opts(uses, sel[0]||'', 'Choose a use case')+'</select></div>';
  const u=sel[0] && EN.usecases[sel[0]];
  if(u){
    h+='<div class="card"><h3>Use case · '+esc(sel[0])+'</h3><p>'+esc(u.problem||'')+'</p><p><b>ICP / segment:</b> '+esc(u.icp||'')+'</p>';
    h+='<h4>Playbooks</h4><ul>'+(u.playbooks||[]).map(k=>{const p=EN.playbooks[k]; return '<li>'+(p?esc(p.title):esc(k))+'</li>';}).join('')+'</ul>';
    h+='<h4>Collateral</h4><ul>'+(u.enablement||[]).map(k=>{const e=EN.enablement[k]; return e?'<li><a href="'+esc(e.href)+'" target="_blank" rel="noopener">'+esc(e.label)+'</a></li>':'';}).join('')+'</ul>';
    if(u.levels) h+=levelsHtml(u.levels);
    const pers=(EN.personas||[]).filter(p=>p.seg===sel[0] || p.icp===u.icp);
    h+='<h4>Personas</h4>'+(pers.length?'<ul>'+pers.map(p=>'<li><a data-per="'+esc(p.id)+'"><b>'+esc(p.name)+'</b></a> · '+esc(p.who||'')+' · '+esc(p.price||'')+'</li>').join('')+'</ul>':'<p class="note">No persona on file for this use case.</p>');
    const accts=scoped().filter(c=>c.use===sel[0] || prop(c,'seg')===sel[0] || prop(c,'icp')===u.icp);
    h+='<h4>Accounts</h4><p>'+num(accts.length)+' in '+(UI.scope==='all'?'All Florida':'Northeast Florida')+' · <a id="segAccts">Open in Companies</a></p></div>';
    if(sel[1]){
      const p=(EN.personas||[]).find(x=>x.id===sel[1]);
      if(p) h+='<div class="card"><h3>Persona · '+esc(p.name)+'</h3><p><b>What is in it for them:</b> '+esc(p.wiifm||'')+'</p><p><b>What goes wrong:</b> '+esc(p.wrong||'')+'</p><p><b>Wish:</b> '+esc(p.wish||'')+'</p><p><b>Offer:</b> '+esc(p.offer||'')+'</p><p><b>Price:</b> '+esc(p.price||'')+'</p></div>';
    }
  }
  $('#main').innerHTML=h;
  $('#segUse').onchange=e=>{UI.seg=[e.target.value]; viewSegments();};
  document.querySelectorAll('[data-per]').forEach(a=>a.onclick=()=>{UI.seg=[sel[0], a.dataset.per]; viewSegments();});
  const sa=$('#segAccts'); if(sa) sa.onclick=()=>{ UI.filters={}; UI.chips=new Set(); UI.adv=[]; if(u.icp) UI.filters.icp=u.icp; UI.view='companies'; UI.page=0; render(); };
}

// ---------- enablement ----------
async function viewEnable(){
  if(!PRICING){ try{PRICING=await j('../community-accounts/icp-pricing.json?v='+V_CACHE);}catch(e){PRICING=null;} }
  if(!TALENT){ try{TALENT=await j('../community-accounts/talent.json?v='+V_CACHE);}catch(e){TALENT=null;} }
  let h='<h1>Playbooks and prices</h1><p class="sub">Playbooks, sequences, menus and collateral, prices by buyer, and talent capacity.</p>';
  h+='<div class="card"><h3>Playbooks and sequences</h3>'+Object.values(EN.playbooks||{}).map(p=>'<details><summary><b>'+esc(p.title)+'</b></summary><ol>'+(p.steps||[]).map(s=>'<li>'+esc(s)+'</li>').join('')+'</ol>'+(p.src?'<p><a href="'+esc(p.src)+'" target="_blank" rel="noopener">'+esc(p.srcLabel||'Open')+'</a></p>':'')+'</details>').join('')+'</div>';
  const links=Object.values(EN.enablement||{});
  h+='<div class="card"><h3>Menus and collateral</h3><ul>'+links.map(e=>'<li><a href="'+esc(e.href)+'" target="_blank" rel="noopener">'+esc(e.label)+'</a>'+(e.kind?' <span class="note">'+esc(e.kind)+'</span>':'')+'</li>').join('')+'</ul><p><a href="../community-accounts/?v='+V_CACHE+'#/critters/community">Florida communities (CDD, HOA, amenity)</a> · <a href="../revenue-stack/?v='+V_CACHE+'">Revenue stack</a></p></div>';
  h+='<div class="card"><h3>Prices by buyer</h3>'+priceTable(PRICING)+'</div>';
  h+='<div class="card"><h3>Talent capacity</h3>'+talentBlock(TALENT)+'</div>';
  $('#main').innerHTML=h;
}
function priceTable(p){
  if(!p || !p.prices) return '<p class="note">Price list did not load. <a href="../community-accounts/?v='+V_CACHE+'">Open Florida communities</a>.</p>';
  const icps=p.icps||[];
  const offs=p.offerings||[];
  let h='<p class="note">'+esc((p.notes||[])[0]||'')+'</p><div class="tablewrap"><table class="ptable"><thead><tr><th>Offering</th>'+icps.map(i=>'<th>'+esc(i.name)+'</th>').join('')+'</tr></thead><tbody>';
  offs.forEach(o=>{
    h+='<tr><td>'+esc(o.name)+'</td>'+icps.map(i=>{
      const cell=(p.prices[i.id]||{})[o.id];
      if(!cell) return '<td>—</td>';
      const price=cell.price==null?(i.level==='consumer'?'See family menu':'—'):money2(cell.price);
      return '<td>'+price+'<div class="note">'+esc(cell.basis||'')+'</div></td>';
    }).join('')+'</tr>';
  });
  return h+'</tbody></table></div>';
}
function talentBlock(t){
  if(!t) return '<p class="note">Talent capacity did not load.</p>';
  const roles=t.roles||t.talent||t.people;
  if(Array.isArray(roles)) return '<div class="tablewrap"><table><thead><tr>'+Object.keys(roles[0]||{}).map(k=>'<th>'+esc(k)+'</th>').join('')+'</tr></thead><tbody>'+roles.map(r=>'<tr>'+Object.keys(roles[0]).map(k=>'<td>'+esc(typeof r[k]==='object'?JSON.stringify(r[k]):r[k])+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'+(t.note?'<p class="note">'+esc(t.note)+'</p>':'');
  return '<p class="note">'+esc(t.note||'')+'</p><pre style="white-space:pre-wrap">'+esc(JSON.stringify(t,null,1).slice(0,2500))+'</pre>';
}

// ---------- data in and out ----------
function download(name, text, type){
  const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([text],{type:type||'text/plain'})); a.download=name; a.click(); setTimeout(()=>URL.revokeObjectURL(a.href), 2000);
}
function csvCell(v){ v=v==null?'':String(v); return /[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v; }
function toCSV(headers, rows){ return [headers.map(csvCell).join(',')].concat(rows.map(r=>r.map(csvCell).join(','))).join('\n'); }
function parseCSV(text){
  const rows=[]; let row=[], cur='', q=false;
  for(let i=0;i<text.length;i++){
    const ch=text[i];
    if(q){ if(ch==='"'){ if(text[i+1]==='"'){cur+='"'; i++;} else q=false; } else cur+=ch; }
    else if(ch==='"') q=true;
    else if(ch===','){ row.push(cur); cur=''; }
    else if(ch==='\n'){ row.push(cur); rows.push(row); row=[]; cur=''; }
    else if(ch!=='\r') cur+=ch;
  }
  if(cur||row.length){ row.push(cur); rows.push(row); }
  return rows.filter(r=>r.some(x=>x!==''));
}
function viewData(){
  let h='<h1>Import and export</h1><p class="sub">Changes you make are saved in this browser. Export a backup before switching devices. Networking email addresses and phone numbers are left out of list exports.</p>';
  h+='<div class="card"><h3>Backup</h3><button class="btn pri" id="exJson">Export JSON</button> <button class="btn" id="exCsv">Export CSV</button><p class="note">JSON holds every change: companies, contacts, deals, tasks, activity, audit and saved views. CSV holds the deals, tasks and activity you changed or added.</p></div>';
  h+='<div class="card"><h3>Export for HubSpot import</h3><p class="note">Three files: Companies, Contacts and Deals. Each row carries the company name as the association key.</p><button class="btn" id="hsCo">Companies CSV</button> <button class="btn" id="hsCt">Contacts CSV</button> <button class="btn" id="hsDl">Deals CSV</button> <label class="note"><input type="checkbox" id="hsAll"> Include all Florida companies (large file)</label></div>';
  h+='<div class="card"><h3>Import</h3><input type="file" id="impFile" accept=".json,.csv"><p class="note">A JSON backup replaces the changes saved in this browser. A CSV of deals adds or updates deals by deal name and company.</p></div>';
  $('#main').innerHTML=h;
  $('#exJson').onclick=()=>download('on-call-brands-crm-backup.json', JSON.stringify(S,null,1), 'application/json');
  $('#exCsv').onclick=()=>{
    const rows=[];
    allDeals().forEach(d=>rows.push(['Deal', d.id, d.name, coName(d.co), d.stage, d.amount, d.close||'', d.owner||'']));
    S.tasks.forEach(x=>rows.push(['Task', x.id, x.title, x.co?coName(x.co):'', x.done?'done':'open', '', x.due||'', x.owner||'']));
    S.activities.forEach(a=>rows.push(['Activity', a.id, a.text, co(a.co)?coName(a.co):(findNet(a.co)?findNet(a.co).name:''), a.type, '', a.at, a.who||'']));
    download('on-call-brands-crm.csv', toCSV(['Object','ID','Name','Company','Stage or status','Amount','Date','Owner'], rows), 'text/csv');
  };
  const companiesForExport=async()=>{ if($('#hsAll').checked && !CONDO){ toast('Loading all Florida…'); await loadCondo(); } return $('#hsAll').checked?allCompanies():scoped(); };
  $('#hsCo').onclick=async()=>{
    const L=await companiesForExport();
    download('hubspot-companies.csv', toCSV(['Company name','City','State/Region','Postal Code','Industry','County','Association Key'], L.map(c=>[c.name, c.city||'', 'FL', prop(c,'zip')||'', prop(c,'seg')||'', prop(c,'county')||'', c.name])), 'text/csv');
  };
  $('#hsCt').onclick=async()=>{
    const ids=new Set((await companiesForExport()).map(c=>c.id));
    const rows=CONTACTS.concat(S.newContacts).filter(k=>ids.has(k.co)).map(k=>{const kk=Object.assign({},k,S.contacts[k.id]||{}); const parts=String(kk.name||'').trim().split(/\s+/); return [parts[0]||'', parts.slice(1).join(' '), kk.email||'', kk.phone||'', kk.title||'', coName(kk.co), coName(kk.co)];});
    const nets=NETJ.concat(NETO||[]).map(p=>Object.assign({},p,S.contacts[p.id]||{})).filter(p=>S.includeFamily||!p.family);
    nets.forEach(p=>{const parts=String(p.name||'').trim().split(/\s+/); rows.push([parts[0]||'', parts.slice(1).join(' '), p.personal_email?'':(p.email||''), '', p.title||'', p.company||'', p.company||'']);});
    download('hubspot-contacts.csv', toCSV(['First Name','Last Name','Email','Phone Number','Job Title','Company Name','Association Key'], rows), 'text/csv');
  };
  $('#hsDl').onclick=()=>{
    download('hubspot-deals.csv', toCSV(['Deal Name','Amount','Deal Stage','Close Date','Deal owner','Company Name','Association Key'], allDeals().map(d=>[d.name, d.amount, d.stage, d.close||'', d.owner||'', coName(d.co), coName(d.co)])), 'text/csv');
  };
  $('#impFile').onchange=e=>{
    const f=e.target.files[0]; if(!f) return;
    const rd=new FileReader();
    rd.onload=()=>{
      try{
        if(f.name.toLowerCase().endsWith('.json')){
          const data=JSON.parse(rd.result);
          if(!data || typeof data!=='object' || !('deals' in data)) throw new Error('Not a CRM backup');
          if(!confirm('Replace the changes saved in this browser with this backup?')) return;
          S=Object.assign(blank(), data); reindex(); audit('Import','json','import','',f.name); save(); toast('Backup imported'); render();
        } else {
          const rows=parseCSV(rd.result); const head=rows.shift().map(x=>x.trim().toLowerCase());
          const ix=n=>head.indexOf(n);
          let n=0;
          rows.forEach(r=>{
            const obj=ix('object')>=0?r[ix('object')]:'Deal';
            if(obj && obj!=='Deal') return;
            const name=r[ix('name')]||r[ix('deal name')]||'';
            const cname=r[ix('company')]||r[ix('company name')]||'';
            const c=allCompanies().find(x=>normName(x.name)===normName(cname));
            if(!name || !c) return;
            const stage=r[ix('stage or status')]||r[ix('deal stage')]||'Target';
            const amount=Number(r[ix('amount')])||0;
            const existing=allDeals().find(d=>d.co===c.id && normName(d.name)===normName(name));
            const patch={name, co:c.id, stage:STAGES.includes(stage)?stage:'Target', amount, close:r[ix('date')]||r[ix('close date')]||'', owner:r[ix('owner')]||r[ix('deal owner')]||''};
            if(existing) setDeal(existing.id, patch); else { const id=uid('deal'); S.deals[id]=Object.assign({id, basis:'Imported'}, patch); }
            n++;
          });
          audit('Import','csv','import','',n+' deals'); save(); toast(n+' deals imported'); render();
        }
      }catch(err){ toast('Import failed: '+err.message); }
    };
    rd.readAsText(f);
  };
}

function viewAudit(){
  let h='<h1>Audit trail</h1><p class="sub">'+num(S.audit.length)+' changes saved in this browser. Who changed what, newest first.</p>';
  h+='<div class="tablewrap"><table><thead><tr><th>When (ET)</th><th>Who</th><th>Object</th><th>Record</th><th>Field</th><th>From</th><th>To</th></tr></thead><tbody>'+
    S.audit.slice(0,500).map(a=>'<tr><td>'+esc(new Date(a.at).toLocaleString('en-US',{timeZone:'America/New_York'}))+'</td><td>'+esc(a.who)+'</td><td>'+esc(a.obj)+'</td><td>'+esc(a.id)+'</td><td>'+esc(a.field)+'</td><td>'+esc(a.from)+'</td><td>'+esc(a.to)+'</td></tr>').join('')+'</tbody></table></div>';
  $('#main').innerHTML=h;
}
function viewAbout(){
  $('#main').innerHTML='<h1>About</h1><div class="card"><p>On Call Brands CRM. Companies, contacts, deals and tasks for Northeast Florida and all of Florida, with account plans, guidance and prices.</p><p>Built on standard CRM objects; exports cleanly to HubSpot or Salesforce.</p><p class="note">Your edits stay in this browser until you export them.</p><p><a href="../revenue-stack/?v='+V_CACHE+'">Revenue stack</a> · <a href="../community-accounts/?v='+V_CACHE+'">Florida communities</a></p></div>';
}


// ---------- tree, projects, brand home ----------
let TREE=null, EMAIL_OK=null;
const BRANDS=[
  ['Critters on Call','Critters on Call','#1f5130'],
  ['STEM on Call','STEM on Call','#1d5f8a'],
  ['Sheehan Homestead','Sheehan Homestead · Visit Us and signature events','#8a5a12'],
  ['Critter Gold','Critter Gold','#9a7b12'],
  ['Local GOAT','Local GOAT','#6b3fa0'],
  ['Giving','Giving','#a33b5b'],
  ['Talent management / label','Talent management / label','#3d5c4a'],
  ['Santa','Santa · Santa Randy','#b23a48'],
  ['Photo booth','Photo booth · Patrick','#3a6b8a'],
  ['Wild Oak Explorers','Wild Oak Explorers · Stacey Tappan','#4d7c3a']
];
const STAGE_COLOR={'Target':'#6b7c72','Contacted':'#1d5f8a','Qualified':'#9a7b12','Proposal':'#6b3fa0','Closed won':'#1f5130','Closed lost':'#8a3b3b'};
const USE_PRICE={
  'CDD / HOA':'cdd-hoa','country club':'country-club','senior living':'senior','memory care':'memory',
  'VPK / preschool':'vpk','schools':'schools','PTA':'pta','PPEC':'ppec','church':'church','corporate':'corporate',
  'festivals':'festivals','homeschool co-op':'homeschool','any programmer':'any-prog',
  'venue / local business':'business','local business owner':'business','nonprofit / school / church':'giving'
};
const MILESTONES=[
  {label:'Jan 6, 2027', date:'2027-01-06'},
  {label:'Jan 22, 2027', date:'2027-01-22'},
  {label:'Feb 14/19, 2027', date:'2027-02-14'}
];
function brandColor(b){ const x=BRANDS.find(r=>r[0]===b); return x?x[2]:'#1f5130'; }
function useMeta(use){ return TREE && TREE.uses.find(u=>u.use===use); }
function brandsOfCompany(c){
  const s=new Set();
  if(c.sp) s.add('Local GOAT'); else s.add('Critters on Call');
  const u=useMeta(c.use);
  if(u) (u.brands||[]).forEach(b=>s.add(b));
  if(c.use==='local talent'){ s.add('Talent management / label'); s.add('Santa'); s.add('Photo booth'); }
  if(c.use==='homeschool co-op' || c.use==='homeschool') s.add('Wild Oak Explorers');
  if(/CDD|HOA|club/i.test(String(c.type||'')+' '+String(c.seg||''))) s.add('Sheehan Homestead');
  return s;
}
function problemOf(c){ const u=useMeta(c.use); return u?u.problem:''; }
function icpOfUse(c){ const u=useMeta(c.use); return (u&&u.icp) || prop(c,'icp') || ''; }
function emailIndex(){
  if(EMAIL_OK) return EMAIL_OK;
  EMAIL_OK=new Set();
  CONTACTS.concat(S.newContacts).forEach(k=>{
    const e=String(k.email||'').trim();
    if(e.includes('@') && (k.kind==='named' || k.kind==='generic' || k.kind==='')) EMAIL_OK.add(k.co);
  });
  return EMAIL_OK;
}
function playbookPrice(c){
  const use=c.use||'';
  const tier=Number(prop(c,'tier'))||0;
  if(use==='CDD / HOA' || /CDD|HOA|Condo/i.test(String(c.type||''))){
    if(tier===1) return {amount:5263.49, label:'All Seasons 7 dates $5,263.49', basis:'suggested', why:'Tier 1 mapped to the All Seasons package on record. Tier mapping is suggested.'};
    if(tier===2) return {amount:3772.50, label:'Most Booked 5 dates $3,772.50', basis:'suggested', why:'Tier 2 mapped to the Most Booked package on record. Tier mapping is suggested.'};
    return {amount:1198.49, label:'Starter 3 dates $1,198.49', basis:'suggested', why:'Starter package on record. Used when tier is 3, 4 or not set. Tier mapping is suggested.'};
  }
  const pid=USE_PRICE[use];
  const cell=pid && PRICING && PRICING.prices && PRICING.prices[pid] && PRICING.prices[pid].standard;
  if(cell && cell.price!=null) return {amount:Number(cell.price), label:'Standard Petting Zoo (2 hr)', basis:cell.basis||'list price', why:'Price book standard package for this ICP.'};
  if(c.sp) return {amount:2000, label:'Local GOAT package, about $2,000 list value', basis:'suggested', why:'List value on record is about $2,000. Not a recorded sale price.'};
  return {amount:0, label:'No package price on record', basis:'', why:''};
}
function treePass(c){
  const t=UI.tree||{};
  if(t.brand && !brandsOfCompany(c).has(t.brand)) return false;
  if(t.problem && problemOf(c)!==t.problem) return false;
  if(t.use && c.use!==t.use) return false;
  if(t.icp && icpOfUse(c)!==t.icp && prop(c,'icp')!==t.icp) return false;
  return true;
}
function treeAccounts(){ return scoped().filter(treePass); }
function treeLabel(){
  const t=UI.tree||{};
  const bits=[t.brand, t.problem, t.use, t.icp, t.persona].filter(Boolean);
  return bits.length?bits.join(' › '):'All brands';
}

const PROJECTS=[
  {id:'p-customers', kind:'B2B', name:'Customer offer push', problem:'I\'m a professional programmer, but I am serviced by side hustlers.', goal:'All past customers get the new offerings, keeping the 2-for-1 deals, with the goal of selling out Saturdays.', scope:'Previous customers. Check-first customers stay visible and marked.', brands:['Critters on Call'], icps:'Every segment with a previous customer', match:c=>!!prop(c,'cust'), b2c:'Resident offer: Critter Gold $50, Visit Us tickets $25 / $50, camp early bird, birthday parties.'},
  {id:'p-prospects', kind:'B2B', name:'Prospect push', problem:'I\'m a professional programmer, but I am serviced by side hustlers.', goal:'All prospects in every segment, skipping do-not-contact and check-first accounts.', scope:'Not a customer, and not check-first.', brands:['Critters on Call'], icps:'Every segment', match:c=>!prop(c,'cust') && !c.check, b2c:'Pair every touch with the family offer for that buyer: residents get Critter Gold $50, Visit Us tickets, camp early bird and birthday parties; schools and senior centers get the family or grandparent offer.'},
  {id:'p-camp', kind:'B2B', name:'Summer camp sell-out', problem:'It\'s hard to be a parent.', goal:'30 spots, early-bird bundles with signature events.', target:'30 spots', scope:'Homeschool groups, VPK and childcare, and CDD / HOA communities. Parents are the family audience, not a company list.', brands:['STEM on Call','Sheehan Homestead'], icps:'Homeschool, VPK, parents, CDDs', match:c=>{const s=String(prop(c,'seg')||'')+' '+String(c.use||'')+' '+String(prop(c,'type')||''); return /homeschool/i.test(s)||/VPK|childcare|preschool/i.test(s)||/CDD|HOA|amenity/i.test(s);}, b2c:'Camp early bird for families, plus Critter Gold $50.'},
  {id:'p-visit', kind:'B2B', name:'Visit Us / signature events', problem:'I\'m a professional programmer, but I am serviced by side hustlers.', goal:'Signature events sold out in advance.', scope:'Community accounts: CDD, HOA, amenity and clubs.', brands:['Sheehan Homestead'], icps:'CDD / HOA / amenity manager, clubs', match:c=>c.src==='community'||c.src==='both'||/CDD|HOA|amenity|club/i.test(String(prop(c,'type')||'')+' '+String(prop(c,'seg')||'')), b2c:'Visit Us tickets $25 / $50 and signature-event tickets for residents.'},
  {id:'p-sponsors', kind:'B2B', name:'Sponsorships', problem:'Being a business owner is hard.', goal:'Local GOATs and signature events.', scope:'Sponsor accounts.', brands:['Local GOAT'], icps:'Business owners, sponsors', match:c=>!!c.sp||/sponsor/i.test(String(prop(c,'seg')||'')), b2c:'Family offer alongside the sponsor ask: Critter Gold $50 and Visit Us tickets.'},
  {id:'p-consult', kind:'B2B', name:'Big consulting / app sponsorship', problem:'Being a business owner is hard.', goal:'For example, the JSO app or an app bundle.', scope:'Big employer and foundation sponsors, and corporate HR and events. No Jacksonville Sheriff\'s Office company is on the account list.', brands:['Local GOAT','Giving'], icps:'Business owners, corporate', match:c=>/Big employer|Corporate HR/i.test(String(prop(c,'seg')||'')), b2c:'Community and family offer: Critter Gold $50 and Visit Us tickets.'},
  {id:'p-gold', kind:'B2C', name:'Critter Gold memberships', problem:'It\'s hard to be a parent.', goal:'Gold memberships at $50.', unit:'$50 join, list price', brands:['Critter Gold'], icps:'Parents and families', match:c=>false, b2c:'This is the B2C offer.'},
  {id:'p-tickets', kind:'B2C', name:'Visit Us tickets and farm visits', problem:'It\'s hard to be a parent.', goal:'Farm visits and Visit Us tickets.', unit:'$25 / $50, on record', brands:['Sheehan Homestead'], icps:'Parents and families', match:c=>false, b2c:'This is the B2C offer.'},
  {id:'p-bday', kind:'B2C', name:'Birthday parties', problem:'It\'s hard to be a parent.', goal:'Birthday parties.', unit:'Birthday zoo $499, on record', brands:['Critters on Call'], icps:'Parents and families', match:c=>false, b2c:'This is the B2C offer.'},
  {id:'p-campfam', kind:'B2C', name:'Summer camp family sign-ups', problem:'It\'s hard to be a parent.', goal:'Family sign-ups toward 30 spots.', target:'30 spots', unit:'About $100 per child per day, marked open on record', brands:['STEM on Call'], icps:'Parents and families', match:c=>false, b2c:'This is the B2C offer.'},
  {id:'p-sig', kind:'B2C', name:'Signature-event tickets', problem:'It\'s hard to be a parent.', goal:'Signature-event tickets sold in advance.', unit:'No separate ticket price on record; Visit Us tickets are $25 / $50', brands:['Sheehan Homestead'], icps:'Parents and families', match:c=>false, b2c:'This is the B2C offer.'},
  {id:'p-home', kind:'B2C', name:'Homeschool visits and STEM labs', problem:'It\'s hard to be a parent.', goal:'Homeschool visits and STEM labs.', unit:'Homeschool $40 per class; STEM on Call 2 hr session $300 list price for families', brands:['STEM on Call'], icps:'Parents and families, homeschool', match:c=>/homeschool/i.test(String(c.use||'')+' '+String(prop(c,'seg')||'')), b2c:'This is the B2C offer.'}
];
function projectState(id){ S.projects=S.projects||{}; return S.projects[id]||{}; }
function projectAccounts(p){ return scoped().filter(c=>p.match(c) && (p.id==='p-sponsors' || treePass(c))); }
function bookedOf(accts){ return accts.reduce((s,c)=>s+(Number(c.rec)||0),0); }
function pipelineOf(accts){ return accts.reduce((s,c)=>s+(playbookPrice(c).amount||0),0); }
function oppOf(accts){ return accts.reduce((s,c)=>s+(Number(c.opp)||0),0); }
function reachOf(accts){ return accts.reduce((s,c)=>s+(Number(prop(c,'homes'))||0),0); }
function nextMilestone(saved){
  if(saved) return saved;
  const t=today();
  const m=MILESTONES.find(x=>x.date>=t);
  return m?m.label:MILESTONES[MILESTONES.length-1].label;
}
function workstreams(pid){
  const W={
    'p-customers':[
      ['Outreach','Customer sequence: start with existing customers','On record in the outreach sequence'],
      ['Outreach','One-touch customers page','../exec/one-touch-customers.html'],
      ['Hiring','Regional enterprise seat, hire priority 1','Sep 16, 2026 · HIRE_PRIORITIES'],
      ['Blog','A Mobile Petting Zoo for Jacksonville CDD and HOA Events','Dec 14, 2026']
    ],
    'p-prospects':[
      ['Outreach','Six-week outreach sequence, no more than one touch a week',''],
      ['Outreach','One-touch CDD / HOA campaign','../exec/one-touch-campaign-cdd-hoa.html'],
      ['Outreach','One-touch schools campaign','../exec/one-touch-campaign-schools.html'],
      ['Outreach','One-touch senior forms','../exec/one-touch-campaign-senior-forms.html'],
      ['Blog','Petting Zoo Visits for Senior Centers in the Jacksonville Area','Dec 17, 2026'],
      ['Hiring','Regional enterprise seat, hire priority 1','Sep 16, 2026']
    ],
    'p-camp':[
      ['Outreach','One-touch summer camp campaign','../exec/one-touch-campaign-summer-camp.html'],
      ['Outreach','One-touch summer scholars campaign','../exec/one-touch-campaign-summer-scholars.html'],
      ['Event','Spring Break Farm Camp','Mar 15–19, 2027'],
      ['Event','Summer Scholars on the Farm (3 pods)','Jun 1 – Aug 6, 2027'],
      ['Blog','School, VPK, and Co-op Field Trips to Our Farm near Jacksonville','Dec 28, 2026'],
      ['Hiring','Event Helper / Farm Hand job post, draft, not posted','Nov 30, 2026']
    ],
    'p-visit':[
      ['Event','New Year Goat Yoga Reset','Sat Jan 9, 2027'],
      ['Event','Valentine\'s Goats & Mimosas','Sat Feb 13, 2027'],
      ['Event','Signature event calendar','../on-farm-signature-calendar/'],
      ['Blog','Winter Break Family Fun on a Nassau County Farm','Dec 10, 2026'],
      ['Blog','Mommy & Me Farm Visits for Little Ones in Nassau County','Jan 4, 2027'],
      ['Hiring','Event Helper / Farm Hand job post, draft, not posted','Nov 30, 2026']
    ],
    'p-sponsors':[
      ['Outreach','Vendor campaign: vendors and talent under our shingle','Vendor campaign kit'],
      ['Event','Spring Festival on the Farm & Vendor Village','Sat Apr 10, 2027'],
      ['Blog','Founder blog series plan','Dec 22, 2026'],
      ['Hiring','Partner and small-business seat, later bridge','Sep 16, 2026']
    ],
    'p-consult':[
      ['Blog','JSO Is Hiring: community spotlight','Dec 2026'],
      ['App','JSO Career Jumpstart','../jso/'],
      ['Hiring','Local consulting is Michael\'s closing lane','Sep 16, 2026']
    ],
    'p-gold':[
      ['Hiring','B2C conversion seat, hire priority 4','Sep 16, 2026'],
      ['Blog','Birthday Parties with a Mobile Petting Zoo in Jacksonville','Dec 31, 2026']
    ],
    'p-tickets':[
      ['Event','Signature event calendar','../on-farm-signature-calendar/'],
      ['Blog','Mommy & Me Farm Visits for Little Ones in Nassau County','Jan 4, 2027']
    ],
    'p-bday':[['Blog','Birthday Parties with a Mobile Petting Zoo in Jacksonville','Dec 31, 2026']],
    'p-campfam':[
      ['Outreach','One-touch summer camp campaign','../exec/one-touch-campaign-summer-camp.html'],
      ['Event','Summer Scholars on the Farm (3 pods)','Jun 1 – Aug 6, 2027']
    ],
    'p-sig':[
      ['Event','New Year Goat Yoga Reset','Sat Jan 9, 2027'],
      ['Event','Valentine\'s Goats & Mimosas','Sat Feb 13, 2027'],
      ['Blog','Santa on the Farm near Jacksonville','Dec 7, 2026']
    ],
    'p-home':[
      ['Blog','Florida Homeschool Annual Evaluations in Nassau County','Dec 21, 2026'],
      ['Event','Homeschool Fall Kickoff Open House','Thu Aug 12, 2027']
    ]
  };
  return W[pid]||[];
}
function legendHtml(){
  return '<div class="legend"><b>Brands</b> '+BRANDS.map(b=>'<span><i style="background:'+b[2]+'"></i>'+esc(b[0])+'</span>').join('')+' <b>Stages</b> '+STAGES.map(s=>'<span><i style="background:'+STAGE_COLOR[s]+'"></i>'+s+'</span>').join('')+'</div>';
}
function nextStrip(step, actionLabel, actionId){
  const steps=['1 Pick account','2 Send touch with the paired B2C offer','3 Log it','4 Book or quote at the playbook price','5 Invoice'];
  return '<div class="steps">'+steps.map((s,i)=>'<span class="'+(i+1===step?'now':'')+'">'+s+'</span>').join('')+'</div>'+(actionLabel?'<button class="btn pri" id="'+actionId+'">'+esc(actionLabel)+'</button>':'');
}
function stepForCompany(c){
  const ds=dealsFor(c.id);
  if(ds.some(d=>d.stage==='Closed won')) return 5;
  if(ds.some(d=>d.stage==='Proposal' || d.stage==='Qualified')) return 4;
  if(lastTouch(c.id) || ds.some(d=>d.stage==='Contacted')) return 3;
  return 2;
}

async function ensureTree(){
  if(!TREE){ try{ TREE=await j('data/tree.json?v='+V_CACHE); }catch(e){ TREE={uses:[], events:[]}; } }
  if(!PRICING){ try{ PRICING=await j('../community-accounts/icp-pricing.json?v='+V_CACHE); }catch(e){ PRICING={prices:{}}; } }
  if(!CONDO) await loadCondo();
}
function renderTreeNav(){
  const open=UI.treeOpen||(UI.treeOpen={});
  let h='<div class="sec">Brands</div><a data-tree="all" class="'+(UI.view==='tree' && !(UI.tree&&UI.tree.brand)?'on':'')+'">All brands</a>';
  BRANDS.forEach(([id,label,color])=>{
    const isOpen=!!open[id];
    h+='<div class="tnode"><button class="twist" data-twist="'+esc(id)+'">'+(isOpen?'▾':'▸')+'</button><a data-brand="'+esc(id)+'"><i class="dotb" style="background:'+color+'"></i>'+esc(label)+'</a></div>';
    if(!isOpen || !TREE) return;
    const uses=TREE.uses.filter(u=>(u.brands||[]).includes(id) || (id==='Critters on Call' && !(u.brands||[]).length) || (id==='Santa'||id==='Photo booth'?u.use==='local talent':false) || (id==='Wild Oak Explorers'?(u.use==='homeschool'||u.use==='homeschool co-op'):false) || (id==='Sheehan Homestead' && (u.brands||[]).includes('Sheehan Homestead')));
    const probs=[];
    uses.forEach(u=>{ if(!probs.includes(u.problem)) probs.push(u.problem); });
    probs.forEach(prob=>{
      const pk=id+'|'+prob;
      h+='<div class="tnode l2"><button class="twist" data-twist="'+esc(pk)+'">'+(open[pk]?'▾':'▸')+'</button><a data-brand="'+esc(id)+'" data-problem="'+esc(prob)+'">'+esc(prob)+'</a></div>';
      if(!open[pk]) return;
      uses.filter(u=>u.problem===prob).forEach(u=>{
        const uk=pk+'|'+u.use;
        h+='<div class="tnode l3"><button class="twist" data-twist="'+esc(uk)+'">'+(open[uk]?'▾':'▸')+'</button><a data-brand="'+esc(id)+'" data-problem="'+esc(prob)+'" data-use="'+esc(u.use)+'" data-icp="'+esc(u.icp)+'">'+esc(u.use)+' · '+esc(u.icp)+'</a></div>';
        if(!open[uk]) return;
        (u.personas||[]).forEach(p=>{
          h+='<div class="tnode l4"><a data-brand="'+esc(id)+'" data-problem="'+esc(prob)+'" data-use="'+esc(u.use)+'" data-icp="'+esc(u.icp)+'" data-persona="'+esc(p.name)+'">'+esc(p.name)+'</a></div>';
        });
      });
    });
  });
  return h;
}
function bindTreeNav(){
  document.querySelectorAll('[data-twist]').forEach(b=>b.onclick=e=>{ e.stopPropagation(); const k=b.dataset.twist; UI.treeOpen=UI.treeOpen||{}; UI.treeOpen[k]=!UI.treeOpen[k]; nav(); });
  document.querySelectorAll('[data-tree="all"]').forEach(a=>a.onclick=()=>{ UI.tree={}; UI.view='tree'; UI.project=null; $('#nav').classList.remove('open'); render(); });
  document.querySelectorAll('#nav a[data-brand]').forEach(a=>a.onclick=()=>{
    UI.tree={brand:a.dataset.brand, problem:a.dataset.problem||'', use:a.dataset.use||'', icp:a.dataset.icp||'', persona:a.dataset.persona||''};
    UI.view='slice'; UI.project=null; UI.page=0; $('#nav').classList.remove('open'); render();
  });
}

async function viewTree(){
  await ensureTree();
  let h='<h1>All brands</h1><p class="sub">Pick a brand, then a problem, a use case, an ICP, a persona, or an account. Northeast Florida is the default. Switch to All Florida at the top.</p>'+legendHtml();
  h+='<div class="tiles">'+BRANDS.map(([id,label,color])=>'<button class="tile" data-bhome="'+esc(id)+'" style="border-top:4px solid '+color+'"><div class="l">I am</div><div class="v" style="font-size:18px">'+esc(label)+'</div><div class="s">Customers, open deals, warm by proof, cold</div></button>').join('')+'</div>';
  h+='<div class="card"><h3>Projects</h3><p><a id="goProjects">Open project charters</a></p></div>';
  $('#main').innerHTML=h;
  document.querySelectorAll('[data-bhome]').forEach(b=>b.onclick=()=>{ UI.brandHome=b.dataset.bhome; UI.tree={brand:b.dataset.bhome}; UI.view='brand'; render(); });
  $('#goProjects').onclick=()=>{ UI.view='projects'; UI.project=null; render(); };
}
async function viewSlice(){
  await ensureTree();
  const accts=treeAccounts();
  const ids=new Set(accts.map(c=>c.id));
  const deals=allDeals().filter(d=>ids.has(d.co));
  const t=UI.tree||{};
  const u=t.use?useMeta(t.use):null;
  let h='<h1>'+esc(treeLabel())+'</h1><p class="sub">'+num(accts.length)+' accounts in this slice · '+(UI.scope==='all'?'All Florida':'Northeast Florida')+'</p>'+legendHtml();
  h+=nextStrip(accts.length?2:1, accts.length?'Open the first account':'Show all brands', 'sliceNext');
  if(t.problem) h+='<div class="card"><h3>Problem statement</h3><p>'+esc(t.problem)+'</p><p class="note">In the buyer\'s words, from the revenue stack.</p></div>';
  if(u){
    h+='<div class="card"><h3>Use case · '+esc(u.use)+' · '+esc(u.icp)+'</h3>';
    h+='<p><b>Project and KPIs:</b> '+(u.use==='CDD / HOA' || brandsOfCompany({use:u.use}).has('Critters on Call') && u.icp==='Professional programmers' ? 'Project / KPI on record: $120,000 mobile. ' : '')+'No separate KPI is on record for this use case unless shown here.</p>';
    h+='<p><b>Playbooks:</b> '+esc((u.playbooks||[]).map(k=>(EN.playbooks[k]||{}).title||k).join(', ')||'None listed')+'</p>';
    if(EN.usecases[u.use] && EN.usecases[u.use].levels) h+=levelsHtml(EN.usecases[u.use].levels);
    const persona=(u.personas||[]).find(p=>p.name===t.persona);
    if(persona) h+='<p><b>Persona:</b> '+esc(persona.name)+' · '+esc(persona.price||'')+'<br>'+esc(persona.wiifm||'')+'</p>';
    h+='</div>';
  }
  h+='<div class="cards3"><div class="mcard"><b>'+money2(bookedOf(accts))+'</b><span>booked $, recorded</span></div><div class="mcard"><b>'+money2(pipelineOf(accts))+'</b><span>pipeline, playbook-priced</span></div><div class="mcard"><b>'+money(oppOf(accts))+'</b><span>calculated opportunity</span></div></div>';
  h+='<h3>Pipeline</h3><div class="board">'+STAGES.map(s=>{const c=deals.filter(d=>d.stage===s); return '<div class="col" data-stage="'+s+'" style="border-top:4px solid '+STAGE_COLOR[s]+'"><h4>'+s+'</h4><div class="tot">'+c.length+' recorded deals · '+money2(c.reduce((x,d)=>x+(Number(d.amount)||0),0))+'</div>'+c.slice(0,12).map(dealCard).join('')+'</div>';}).join('')+'</div>';
  h+='<p class="note">Playbook-priced deals are not recorded deals. They start at Target and are counted above as pipeline.</p>';
  const projs=PROJECTS.filter(p=>projectAccounts(p).length || (t.brand && (p.brands||[]).includes(t.brand)));
  h+='<h3>Projects</h3><ul>'+projs.map(p=>'<li><a data-proj="'+p.id+'">'+esc(p.name)+'</a> · '+esc(p.kind)+'</li>').join('')+'</ul>';
  h+='<h3>Accounts</h3>';
  if(!accts.length) h+='<p class="note">No accounts in this slice. Pick another branch, or switch to All Florida.</p>';
  else h+='<div class="tablewrap"><table><thead><tr><th>Account</th><th>Use case</th><th>County</th><th>Booked $</th><th>Playbook price</th></tr></thead><tbody>'+accts.slice(0,40).map(c=>{const pr=playbookPrice(c); return '<tr class="c" data-co="'+esc(c.id)+'"><td class="lk">'+esc(c.name)+'</td><td>'+esc(c.use||'')+'</td><td>'+esc(prop(c,'county')||'')+'</td><td class="r">'+money2(c.rec)+'</td><td class="r">'+money2(pr.amount)+' <span class="note">'+esc(pr.basis)+'</span></td></tr>';}).join('')+'</tbody></table></div>';
  h+='<p><a id="sliceCompanies">Open these accounts in Companies</a></p>';
  $('#main').innerHTML=h;
  const nb=$('#sliceNext'); if(nb) nb.onclick=()=>{ if(accts[0]) openCompany(accts[0].id); else { UI.tree={}; UI.view='tree'; render(); } };
  document.querySelectorAll('[data-co]').forEach(r=>r.onclick=()=>openCompany(r.dataset.co));
  document.querySelectorAll('[data-proj]').forEach(a=>a.onclick=()=>{ UI.project=a.dataset.proj; UI.view='projects'; render(); });
  bindDealCards(()=>viewSlice());
  $('#sliceCompanies').onclick=()=>{ UI.view='companies'; UI.page=0; render(); };
}

function bucketSets(brand){
  const accts=scoped().filter(c=>brandsOfCompany(c).has(brand));
  const customers=accts.filter(c=>prop(c,'cust') || Number(c.rec)>0);
  const openIds=new Set(allDeals().filter(d=>!String(d.stage).startsWith('Closed')).map(d=>d.co));
  const open=accts.filter(c=>openIds.has(c.id));
  const provenUses=new Set(customers.map(c=>c.use).filter(Boolean));
  const provenIcps=new Set(customers.map(c=>icpOfUse(c)).filter(Boolean));
  const emails=emailIndex();
  const warm=accts.filter(c=>!prop(c,'cust') && !(Number(c.rec)>0) && (provenUses.has(c.use) || provenIcps.has(icpOfUse(c))) && !c.check && emails.has(c.id));
  const cold=accts.filter(c=>!prop(c,'cust') && !(Number(c.rec)>0) && !provenUses.has(c.use) && !provenIcps.has(icpOfUse(c)) && !c.check);
  return {customers, open, warm, cold};
}
async function viewBrand(){
  await ensureTree();
  const brand=UI.brandHome||'Critters on Call';
  const sets=bucketSets(brand);
  S.rates=S.rates||{};
  const defaults={customers:60, open:25, warm:10, cold:2.5};
  const buckets=[
    ['customers','Customers (recorded)', sets.customers, ''],
    ['open','Open opportunities', sets.open, 'Deals in stage'],
    ['warm','Warm by proof', sets.warm, 'No history, but this brand already has paid customers in the same use case or ICP. Left out: check-first, and accounts without a named or generic email.'],
    ['cold','Cold', sets.cold, 'Use cases and ICPs with no paid customer yet for this brand.']
  ];
  let h='<h1>I am '+esc(brand)+'</h1><p class="sub">'+(UI.scope==='all'?'All Florida':'Northeast Florida')+'. Booked, playbook-priced pipeline, and calculated opportunity stay separate.</p>'+legendHtml();
  h+='<div class="tiles">'+buckets.map(([k,label,list,note])=>{
    const pipe=k==='customers'?bookedOf(list):pipelineOf(list);
    const rate=S.rates[brand+'|'+k];
    const r=rate==null||rate===''?defaults[k]:Number(rate);
    const exp=pipe*(Number(r)||0)/100;
    return '<div class="tile" style="border-top:4px solid '+brandColor(brand)+';cursor:default"><div class="l">'+esc(label)+'</div><div class="v">'+num(list.length)+'</div><div class="s">'+(k==='customers'?'booked ':'playbook-priced ')+money2(pipe)+'</div><div class="s">'+esc(note)+'</div><label class="note">Conversion rate % <input data-rate="'+k+'" type="number" min="0" max="100" step="0.1" value="'+esc(r)+'" style="width:70px"> <span class="pill">suggested</span></label><div class="s">Expected '+money2(exp)+'</div><button class="btn sm" data-bucket="'+k+'">Open accounts</button></div>';
  }).join('')+'</div>';
  h+='<div class="card"><h3>Third rail · Warm by proof</h3><p>Use named contacts, honor opt-out, one touch per week, no Marketplace, and no do-not-contact or check-first accounts.</p></div>';
  h+=nextStrip(1, 'Open customers', 'brandNext');
  $('#main').innerHTML=h;
  document.querySelectorAll('[data-rate]').forEach(inp=>inp.onchange=()=>{ S.rates[brand+'|'+inp.dataset.rate]=inp.value; audit('Brand', brand, 'conversion '+inp.dataset.rate, '', inp.value); save(); viewBrand(); });
  document.querySelectorAll('[data-bucket]').forEach(b=>b.onclick=()=>{
    UI.bucket=b.dataset.bucket; UI.brandHome=brand; UI.view='companies'; UI.page=0; render();
  });
  $('#brandNext').onclick=()=>{ UI.bucket='customers'; UI.view='companies'; render(); };
}

async function viewProjects(){
  await ensureTree();
  if(UI.project){ renderCharter(UI.project); return; }
  let h='<h1>Projects</h1><p class="sub">Project charters. Booked dollars are recorded. Pipeline is playbook-priced and starts at Target. Calculated opportunity stays separate.</p>'+legendHtml();
  h+='<div class="card"><h3>Milestones</h3><p>'+MILESTONES.map(m=>'<span class="pill">'+esc(m.label)+'</span> ').join('')+'</p></div>';
  h+='<div class="tablewrap"><table><thead><tr><th>Project</th><th>Kind</th><th>Accounts</th><th>Target</th><th>Booked $</th><th>Pipeline, playbook-priced</th><th>Calculated opportunity</th><th>Next milestone</th></tr></thead><tbody>';
  PROJECTS.forEach(p=>{
    const accts=projectAccounts(p);
    const st=projectState(p.id);
    const target=st.target!=null && st.target!==''?st.target:(p.target||'');
    h+='<tr class="c" data-proj="'+p.id+'"><td class="lk">'+esc(p.name)+'</td><td>'+esc(p.kind)+'</td><td class="r">'+num(accts.length)+'</td><td>'+esc(target||'—')+'</td><td class="r">'+money2(bookedOf(accts))+'</td><td class="r">'+money2(pipelineOf(accts))+'</td><td class="r">'+money(oppOf(accts))+'</td><td>'+esc(nextMilestone(st.next))+'</td></tr>';
  });
  h+='</tbody></table></div>';
  $('#main').innerHTML=h;
  document.querySelectorAll('[data-proj]').forEach(r=>r.onclick=()=>{ UI.project=r.dataset.proj; viewProjects(); });
}
function renderCharter(id){
  const p=PROJECTS.find(x=>x.id===id); if(!p){ UI.project=null; viewProjects(); return; }
  const accts=projectAccounts(p).sort((a,b)=>(Number(b.rec)||0)-(Number(a.rec)||0));
  const ids=new Set(accts.map(c=>c.id));
  const deals=allDeals().filter(d=>ids.has(d.co));
  const tasks=S.tasks.filter(x=>x.project===p.id || (x.co && ids.has(x.co)));
  const st=projectState(p.id);
  const target=st.target!=null && st.target!==''?st.target:(p.target||'');
  const reach=reachOf(accts);
  let h='<p><a id="projBack">‹ Projects</a></p><h1>'+esc(p.name)+'</h1><p class="sub">'+esc(p.kind)+' project charter</p>';
  h+=nextStrip(accts.length?2:1, accts.length?'1 Pick account':'Review scope', 'chNext');
  h+='<div class="card"><h3>Problem statement</h3><p>'+esc(p.problem)+'</p>';
  h+='<h3>Goal</h3><p>'+esc(p.goal)+'</p>';
  h+='<h3>Scope</h3><p>'+esc(p.scope||p.icps)+'</p>';
  h+='<p><b>Brands:</b> '+esc((p.brands||[]).join(', '))+'</p><p><b>ICPs:</b> '+esc(p.icps||'')+'</p>';
  if(p.unit) h+='<p><b>Price on record:</b> '+esc(p.unit)+'</p>';
  h+='<p><b>Owner:</b> '+esc(st.owner||S.me)+'</p></div>';
  h+='<div class="cards3"><div class="mcard"><b>'+money2(bookedOf(accts))+'</b><span>booked $, recorded</span></div><div class="mcard"><b>'+money2(pipelineOf(accts))+'</b><span>pipeline, playbook-priced</span></div><div class="mcard"><b>'+money(oppOf(accts))+'</b><span>calculated opportunity</span></div><div class="mcard"><b>'+num(reach)+'</b><span>B2C reach, families/units on record</span></div></div>';
  h+='<div class="form"><label>Target $<input id="pj_target" value="'+esc(target)+'" placeholder="Blank unless a target is on record"></label><label>Owner<input id="pj_owner" value="'+esc(st.owner||S.me)+'"></label><label>Next milestone<select id="pj_next"><option value="">Next upcoming</option>'+MILESTONES.map(m=>'<option'+(st.next===m.label?' selected':'')+'>'+esc(m.label)+'</option>').join('')+'</select></label></div><button class="btn pri sm" id="pj_save">Save charter</button>';
  h+='<h3>Milestones</h3><ul>'+MILESTONES.map(m=>'<li>'+esc(m.label)+(nextMilestone(st.next)===m.label?' · next':'')+'</li>').join('')+'</ul>';
  if(p.kind==='B2B'){
    h+='<div class="card"><h3>Double point · paired B2C offer</h3><p>'+esc(p.b2c)+'</p><p><b>B2C reach:</b> '+num(reach)+' families/units where on record. Enrollment is not on the account list.</p><p class="note">B2C pipeline from these touches is counted separately from B2B booked dollars. No B2C dollar total is recorded from these touches.</p></div>';
    h+='<h3>Sequence steps</h3><ol><li>Email 1 and call 1. Paired B2C offer: '+esc(p.b2c)+'</li><li>Email 2 with the one-page sheet. Paired B2C offer: '+esc(p.b2c)+'</li><li>Call 2. Paired B2C offer: '+esc(p.b2c)+'</li><li>Email 3 with proof. Paired B2C offer: '+esc(p.b2c)+'</li><li>Call 3, then email 4. Paired B2C offer: '+esc(p.b2c)+'</li></ol>';
  }
  h+='<h3>KPIs</h3><p>'+(p.target?esc(p.target):'No KPI number is on record beyond the goal.')+' Booked '+money2(bookedOf(accts))+'. Playbook-priced pipeline '+money2(pipelineOf(accts))+'.</p>';
  h+='<h3>Risks and guardrails</h3><ul><li>Skip check-first accounts on prospect outreach.</li><li>One touch per week.</li><li>Playbook-priced amounts are not recorded dollars.</li>'+(p.id==='p-prospects'?'<li>Third rail: named contacts, opt-out, one touch per week, no Marketplace, no do-not-contact.</li>':'')+'</ul>';
  h+='<h3>Playbook</h3><p><a href="../revenue-stack/?v='+V_CACHE+'">Revenue stack playbooks and prices</a></p>';
  h+='<h3>Linked workstreams</h3><ul>'+workstreams(p.id).map(w=>'<li><b>'+esc(w[0])+'</b> · '+(String(w[2]).startsWith('../')?'<a href="'+esc(w[2])+'" target="_blank" rel="noopener">'+esc(w[1])+'</a>':esc(w[1]))+(w[2] && !String(w[2]).startsWith('../')?' · '+esc(w[2]):'')+'</li>').join('')+'</ul>';
  h+='<h3>Deals in stage</h3><div class="tablewrap"><table><thead><tr><th>Stage</th><th>Recorded deals</th><th>Amount</th></tr></thead><tbody>'+STAGES.map(s=>{const c=deals.filter(d=>d.stage===s); return '<tr><td><span class="pill" style="background:'+STAGE_COLOR[s]+';color:#fff">'+s+'</span></td><td class="r">'+c.length+'</td><td class="r">'+money2(c.reduce((x,d)=>x+(Number(d.amount)||0),0))+'</td></tr>';}).join('')+'</tbody></table></div>';
  h+='<p class="note">Playbook-priced pipeline deals: '+num(accts.filter(c=>playbookPrice(c).amount>0).length)+' · '+money2(pipelineOf(accts))+' · stage Target · not recorded.</p>';
  h+='<h3>Tasks</h3>'+(tasks.length?'<ul>'+tasks.map(x=>'<li>'+esc(x.title)+' · '+esc(x.due||'')+'</li>').join('')+'</ul>':'<p class="note">No tasks yet. Add the next task for this charter.</p>');
  h+='<button class="btn sm" id="pj_task">Add task</button>';
  h+='<h3>Target accounts</h3>';
  if(!accts.length) h+='<p class="note">'+(p.kind==='B2C'?'This B2C project is sold to families, so it has no company list unless homeschool groups are linked. Use B2C reach on the paired B2B charter.':'No target accounts in this region. Switch to All Florida or clear the tree filter.')+'</p>';
  else h+='<div class="tablewrap"><table><thead><tr><th>Account</th><th>Segment</th><th>Booked $</th><th>Playbook price</th><th>B2C reach</th></tr></thead><tbody>'+accts.slice(0,40).map(c=>{const pr=playbookPrice(c); return '<tr class="c" data-co="'+esc(c.id)+'"><td class="lk">'+esc(c.name)+(c.check?' <span class="pill warn">Check first</span>':'')+'</td><td>'+esc(prop(c,'seg')||'')+'</td><td class="r">'+money2(c.rec)+'</td><td class="r">'+money2(pr.amount)+' <span class="note">'+esc(pr.basis)+'</span></td><td class="r">'+num(prop(c,'homes'))+'</td></tr>';}).join('')+'</tbody></table></div>';
  $('#main').innerHTML=h;
  $('#projBack').onclick=()=>{ UI.project=null; viewProjects(); };
  $('#pj_save').onclick=()=>{
    S.projects=S.projects||{};
    S.projects[p.id]=Object.assign({}, st, {target:$('#pj_target').value.trim(), owner:$('#pj_owner').value.trim(), next:$('#pj_next').value});
    audit('Project', p.id, 'charter', '', $('#pj_target').value.trim());
    save(); toast('Charter saved'); renderCharter(p.id);
  };
  $('#pj_task').onclick=()=>taskForm(null);
  const nx=$('#chNext'); if(nx) nx.onclick=()=>{ if(accts[0]) openCompany(accts[0].id); };
  document.querySelectorAll('[data-co]').forEach(r=>r.onclick=()=>openCompany(r.dataset.co));
}


// ---------- calendar ----------
let CAL=null;
async function loadCal(){
  if(CAL) return CAL;
  try{ CAL=await j('data/calendar.json?v='+V_CACHE); }catch(e){ CAL={signature:[], booked:[], communities:[]}; }
  return CAL;
}
const MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'];
function iso(d){ return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); }
function parseSigDate(s){
  const m=String(s||'').match(/(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+(\d{1,2})(?:,\s*(\d{4}))?/i);
  if(!m) return null;
  const mi=['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'].indexOf(m[1].slice(0,3).toLowerCase());
  const y=m[3]?Number(m[3]):2027;
  if(y!==2027) return null;
  return '2027-'+String(mi+1).padStart(2,'0')+'-'+String(m[2]).padStart(2,'0');
}
function inRange(day, a, b){ return day>=a && day<=b; }
function dayInfo(day){
  const dt=new Date(day+'T12:00:00');
  const dow=dt.getDay();
  const reasons=[];
  let score=0;
  if(dow===6){ reasons.push('Saturday'); score+=1; }
  const md=day.slice(5);
  if(md>='10-01' && md<='10-31'){ reasons.push('Fall festival season'); score+=2; }
  if(md>='11-20' && md<='12-31'){ reasons.push('Santa and holiday season'); score+=2; }
  if(inRange(day,'2027-07-19','2027-07-25')){ reasons.push('Christmas in July'); score+=2; }
  if(inRange(day,'2027-03-15','2027-03-19')){ reasons.push('Duval and St. Johns spring break'); score+=2; }
  if(inRange(day,'2027-03-13','2027-03-22')){ reasons.push('Nassau spring break'); score+=1; }
  if(inRange(day,'2027-03-26','2027-03-28')){ reasons.push('Easter weekend, Easter is Mar 28, 2027'); score+=2; }
  if(inRange(day,'2027-05-08','2027-05-09')){ reasons.push("Mother's Day weekend"); score+=2; }
  if(inRange(day,'2027-06-01','2027-08-06')){ reasons.push('Summer camp weeks'); score+=1; }
  const sig=(CAL.signature||[]).filter(e=>parseSigDate(e.date)===day);
  if(sig.length){ reasons.push('Signature event: '+sig.map(e=>e.name).join('; ')); score+=2; }
  const booked=(CAL.booked||[]).filter(b=>b.date===day);
  const tier=score>=3?'Hot':score>=1?'Warm':'Standard';
  const mod=tier==='Hot'?25:tier==='Warm'?10:0;
  return {day, dow, tier, mod, reasons, sig, booked, status: booked.length?'Booked':(sig.length?'Held':'Open')};
}
function likelyAccounts(info){
  const keys=[];
  const text=info.reasons.join(' ').toLowerCase();
  if(text.includes('fall')) keys.push('fall','boo','halloween','october','oct');
  if(text.includes('santa') || text.includes('holiday')) keys.push('holiday','santa','december','tree lighting','christmas');
  if(text.includes('easter') || text.includes('spring')) keys.push('spring','easter','egg');
  if(text.includes('summer') || text.includes('camp')) keys.push('summer','camp');
  if(text.includes('christmas in july')) keys.push('july','freedom');
  if(!keys.length) keys.push('market','festival','event');
  return (CAL.communities||[]).filter(c=>{
    const blob=(c.signature+' '+c.prime).toLowerCase();
    return keys.some(k=>blob.includes(k));
  }).slice(0,8);
}
function projectForDay(info){
  const text=(info.reasons.join(' ')+' '+info.sig.map(e=>e.name).join(' ')).toLowerCase();
  if(text.includes('camp') || text.includes('summer')) return 'p-camp';
  if(text.includes('santa') || text.includes('holiday') || text.includes('christmas')) return 'p-sig';
  return 'p-visit';
}
function calPrice(info){
  const base=749;
  const suggested=Math.round(base*(1+info.mod/100)*100)/100;
  return {base, suggested};
}
async function viewCalendar(){
  await loadCal();
  UI.calMonth=UI.calMonth==null?0:UI.calMonth;
  UI.calMode=UI.calMode||'month';
  const brand=UI.calBrand||'';
  const tierF=UI.calTier||'';
  const statF=UI.calStatus||'';
  let h='<h1>Calendar</h1><p class="sub">2027 dates by month and by week. Hot, Warm and Standard use Saturdays, seasons, signature events and booked dates. Price changes are suggested. List price is the base.</p>'+legendHtml();
  h+='<div class="toolbar"><span class="seg"><button data-cm="month" class="'+(UI.calMode==='month'?'on':'')+'">Month</button><button data-cm="week" class="'+(UI.calMode==='week'?'on':'')+'">Week</button></span>';
  h+='<select id="calBrand"><option value="">All brands</option>'+BRANDS.map(b=>'<option'+(brand===b[0]?' selected':'')+'>'+esc(b[0])+'</option>').join('')+'</select>';
  h+='<select id="calTier"><option value="">All tiers</option>'+['Hot','Warm','Standard'].map(t=>'<option'+(tierF===t?' selected':'')+'>'+t+'</option>').join('')+'</select>';
  h+='<select id="calStatus"><option value="">Open and booked</option><option value="Open"'+(statF==='Open'?' selected':'')+'>Open</option><option value="Booked"'+(statF==='Booked'?' selected':'')+'>Booked</option><option value="Held"'+(statF==='Held'?' selected':'')+'>Held</option></select></div>';
  h+='<p class="note">Suggested modifiers: Hot +25%, Warm +10%, Standard list price. Base shown is the CDD / HOA standard petting zoo list price, $749.</p>';
  if(UI.calMode==='month'){
    h+='<div class="toolbar"><button class="btn sm" id="calPrev">◀</button><b>'+MONTHS[UI.calMonth]+' 2027</b><button class="btn sm" id="calNext">▶</button></div>';
    h+=monthGrid(UI.calMonth, brand, tierF, statF);
  } else {
    UI.calWeek=UI.calWeek||0;
    h+='<div class="toolbar"><button class="btn sm" id="calPrev">◀</button><b>Week '+(UI.calWeek+1)+' of 2027</b><button class="btn sm" id="calNext">▶</button></div>';
    h+=weekGrid(UI.calWeek, brand, tierF, statF);
  }
  if(UI.calDay) h+=dayPanel(UI.calDay);
  $('#main').innerHTML=h;
  document.querySelectorAll('[data-cm]').forEach(b=>b.onclick=()=>{ UI.calMode=b.dataset.cm; viewCalendar(); });
  $('#calBrand').onchange=e=>{ UI.calBrand=e.target.value; viewCalendar(); };
  $('#calTier').onchange=e=>{ UI.calTier=e.target.value; viewCalendar(); };
  $('#calStatus').onchange=e=>{ UI.calStatus=e.target.value; viewCalendar(); };
  $('#calPrev').onclick=()=>{ if(UI.calMode==='month') UI.calMonth=Math.max(0,UI.calMonth-1); else UI.calWeek=Math.max(0,(UI.calWeek||0)-1); viewCalendar(); };
  $('#calNext').onclick=()=>{ if(UI.calMode==='month') UI.calMonth=Math.min(11,UI.calMonth+1); else UI.calWeek=Math.min(52,(UI.calWeek||0)+1); viewCalendar(); };
  document.querySelectorAll('[data-day]').forEach(b=>b.onclick=()=>{ UI.calDay=b.dataset.day; viewCalendar(); });
  const bk=$('#calBook');
  if(bk) bk.onclick=()=>bookDate(UI.calDay);
  const pj=$('#calProj');
  if(pj) pj.onclick=()=>{ UI.project=pj.dataset.proj; UI.view='projects'; render(); };
}
function dayMatches(info, brand, tierF, statF){
  if(tierF && info.tier!==tierF) return false;
  if(statF && info.status!==statF) return false;
  if(brand){
    const tags=info.sig.flatMap(e=>e.tags||[]).join(' ');
    if(brand==='Sheehan Homestead') return true;
    if(brand==='STEM on Call' && /camp|summer|stem/i.test(info.reasons.join(' ')+tags)) return true;
    if(brand==='Critters on Call' && (info.dow===6 || info.booked.length || /petting|goat|bunny/i.test(info.booked.map(b=>b.event).join(' ')))) return true;
    if(brand!=='Sheehan Homestead' && brand!=='STEM on Call' && brand!=='Critters on Call') return info.sig.length>0;
  }
  return true;
}
function cell(day, brand, tierF, statF){
  const info=dayInfo(day);
  if(!dayMatches(info, brand, tierF, statF)) return '<div class="calcell off"></div>';
  const color=info.tier==='Hot'?'#b23a48':info.tier==='Warm'?'#9a7b12':'#1f5130';
  return '<button class="calcell" data-day="'+day+'" style="border-top:4px solid '+color+'"><b>'+Number(day.slice(8))+'</b><span>'+info.tier+'</span><span class="note">'+info.status+'</span></button>';
}
function monthGrid(month, brand, tierF, statF){
  const first=new Date(2027, month, 1);
  const start=first.getDay();
  const days=new Date(2027, month+1, 0).getDate();
  let h='<div class="calgrid"><div class="calhead">Sun</div><div class="calhead">Mon</div><div class="calhead">Tue</div><div class="calhead">Wed</div><div class="calhead">Thu</div><div class="calhead">Fri</div><div class="calhead">Sat</div>';
  for(let i=0;i<start;i++) h+='<div class="calcell off"></div>';
  for(let d=1;d<=days;d++) h+=cell(iso(new Date(2027, month, d)), brand, tierF, statF);
  return h+'</div>';
}
function weekGrid(week, brand, tierF, statF){
  const start=new Date(2027,0,1);
  start.setDate(start.getDate()-start.getDay()+week*7);
  let h='<div class="calgrid">';
  for(let i=0;i<7;i++){
    const d=new Date(start); d.setDate(start.getDate()+i);
    const day=iso(d);
    if(d.getFullYear()!==2027) h+='<div class="calcell off"></div>';
    else h+=cell(day, brand, tierF, statF);
  }
  return h+'</div>';
}
function dayPanel(day){
  const info=dayInfo(day);
  const price=calPrice(info);
  const likely=likelyAccounts(info);
  const proj=projectForDay(info);
  const pname=(PROJECTS.find(p=>p.id===proj)||{}).name||proj;
  let h='<div class="card" id="dayPanel"><h3>'+esc(day)+' · '+info.tier+' · '+info.status+'</h3>';
  h+='<p>'+(info.reasons.length?esc(info.reasons.join(' · ')):'No demand signal beyond a standard date.')+'</p>';
  h+='<p><b>List price base:</b> '+money2(price.base)+' · <b>Suggested price:</b> '+money2(price.suggested)+' <span class="pill">suggested</span> · modifier '+(info.mod?'+'+info.mod+'%':'none')+'</p>';
  if(info.booked.length) h+='<h4>Booked on the payment sheet</h4><ul>'+info.booked.map(b=>'<li>'+esc(b.event)+(b.amount!=null?' · '+money2(b.amount)+' on record':'')+(b.paid?' · payment '+esc(b.paid):'')+'</li>').join('')+'</ul>';
  else h+='<p class="note">No booking on the 2027 payment sheet for this date.</p>';
  if(info.sig.length) h+='<h4>Signature events</h4><ul>'+info.sig.map(e=>'<li>'+esc(e.name)+' · '+esc(e.status||'')+' · '+esc(e.date)+'</li>').join('')+'</ul>';
  h+='<h4>Accounts likely to want this date</h4>'+(likely.length?'<ul>'+likely.map(c=>'<li>'+esc(c.name)+' · '+esc(c.county)+'</li>').join('')+'</ul>':'<p class="note">No community calendar match for this date.</p>');
  h+='<h4>Turnkey sponsor package</h4><p>Local GOAT package, about $2,000 list value, plus the date price '+money2(price.suggested)+'. <span class="pill">suggested</span></p>';
  h+='<h4>Gift package</h4><p>Critter Gold $50 join, and Visit Us tickets $25 / $50. <span class="pill">suggested</span> as a gift bundle.</p>';
  h+='<button class="btn pri" id="calBook">Book this date into a deal</button> <button class="btn" id="calProj" data-proj="'+proj+'">Open '+esc(pname)+'</button></div>';
  return h;
}
function bookDate(day){
  const info=dayInfo(day);
  const price=calPrice(info);
  const cname=prompt('Company for this date');
  if(!cname) return;
  const c=allCompanies().find(x=>normName(x.name)===normName(cname)) || allCompanies().find(x=>normName(x.name).includes(normName(cname)));
  if(!c){ toast('Choose an existing company'); return; }
  const id=uid('deal');
  S.deals[id]={id, co:c.id, name:c.name+' · '+day, amount:price.suggested, stage:'Target', close:day, owner:S.me, basis:'Playbook-priced, suggested date price'};
  audit('Deal', id, 'created from calendar', '', day);
  save(); toast('Deal created for '+day);
}


// ---------- whales ----------
let NET_COS=null;
function sponsorCapacity(c){
  const band=String(c.band||'');
  if(band.includes('$50K+')) return 50000;
  if(band.includes('$10K')) return 10000;
  if(band.includes('$2.5K')) return 2500;
  if(c.sp) return Number(c.best)||Number(c.opp)||0;
  return 0;
}
let GIVING=null, GBY=null;
function givingFor(c){
  if(!GBY) return null;
  const keys=[c.name].concat(c.aka||[]).map(normName);
  for(const k of keys){ if(GBY.has(k)) return GBY.get(k); }
  return null;
}
function isCddAccount(c){
  const t=String(c.type||'')+' '+String(c.use||'')+' '+String(prop(c,'seg')||'');
  return c.use==='CDD / HOA' || /CDD|HOA|Condo|amenity/i.test(t);
}
function ladderAsk(raw){
  if(raw>=50000) return 50000;
  if(raw>=25000) return 25000;
  if(raw>=10000) return 10000;
  if(raw>=5000) return 5000;
  if(raw>=2500) return 2500;
  return 0;
}
function whaleDeal(c){
  const play=playbookPrice(c).amount||0;
  const special=Number(c.se)||0;
  const sponsor=sponsorCapacity(c);
  const g=givingFor(c);
  const hist=g && g.giving ? Number(g.giving) : 0;
  if(isCddAccount(c)){
    return {size:play, basis:'CDD package, calculated ask', play, special, sponsor, hist, g, ask:play};
  }
  let raw=0, basis='sponsor ladder, calculated ask';
  if(hist>0){
    raw=hist*0.03;
    basis='3% of historical giving, capped by sponsor ladder, calculated ask';
  } else if(sponsor>0){
    raw=sponsor;
    basis='sponsor tier ladder, calculated ask';
  } else if(special>0){
    raw=Math.min(special*0.03, 50000);
    basis='3% of published budget, capped by sponsor ladder, calculated ask';
  } else {
    raw=play;
    basis='playbook package, calculated ask';
  }
  let size=ladderAsk(raw);
  if(!size) size=raw>0 ? Math.round(raw) : play;
  if(hist>0 && size>hist) size=hist;
  return {size, basis, play, special, sponsor, hist, g, ask:size};
}
function whaleOffer(c, ask){
  if(isCddAccount(c)){
    const p=playbookPrice(c);
    return {label:p.label, amount:p.amount};
  }
  const seg=String(prop(c,'seg')||'')+' '+String(c.use||'')+' '+String(c.type||'');
  if(/school|VPK|education/i.test(seg) && !c.sp){
    return {label:'Sponsored STEM kits or tele-tutoring for schools', amount:ask||5000};
  }
  if(ask>=50000) return {label:'$50,000 Farm Naming Partner, title sponsor of the signature event series', amount:50000};
  if(ask>=25000) return {label:'$25,000 Gold Membership Title Sponsor', amount:25000};
  if(ask>=10000) return {label:'$10,000 Stead Talks and Giving Wheel Presenter, presenting sponsor', amount:10000};
  if(ask>=5000) return {label:'$5,000 Program Underwriter, title sponsor', amount:5000};
  if(ask>=2500) return {label:'Gold Partner $2,500 for 12 months, Local GOAT giving package', amount:2500};
  return {label:'Local GOAT giving package', amount:ask||0};
}
let CONTACT_BY_CO=null, CONTACT_BY_NAME=null;
function contactIndexes(){
  if(CONTACT_BY_CO) return;
  CONTACT_BY_CO=new Map();
  CONTACT_BY_NAME=new Map();
  const cos=new Map(allCompanies().map(c=>[c.id,c]));
  CONTACTS.forEach(k=>{
    if(!CONTACT_BY_CO.has(k.co)) CONTACT_BY_CO.set(k.co,[]);
    CONTACT_BY_CO.get(k.co).push(k);
    const co=cos.get(k.co);
    if(!co) return;
    [co.name].concat(co.aka||[]).map(normName).forEach(n=>{
      if(!n) return;
      if(!CONTACT_BY_NAME.has(n)) CONTACT_BY_NAME.set(n,[]);
      CONTACT_BY_NAME.get(n).push(k);
    });
  });
}
function whaleContact(c){
  const id=c.id;
  const aka=(c.aka||[]).join(' ')+' '+c.name;
  if(id==='c:coastal-ridge-community-development-district-duval' || id==='c:cypress-bluff-community-development-district-duval-county-duval' || /EverRange|eTown/i.test(aka)){
    if(/Coastal Ridge|Cypress Bluff Community Development District \(Duval|EverRange|eTown/i.test(c.name+' '+aka) && !/Lake County/i.test(c.name)){
      return {person:'Marcy Pollicino', title:'Community Manager, Vesta Property Services', email:'mpollicino@vestapropertyservices.com and thegrove@everrange.com', verify:'in our records', note: id.indexOf('cypress-bluff')>=0 || /eTown|Cypress Bluff/i.test(c.name) ? 'Recorded $500. March 20, 2027 booking, invoice 0297, $798.50.' : ''};
    }
  }
  const g=givingFor(c);
  if(g && g.person){
    let email=g.email||'', verify=g.verify||'';
    if(!email){
      contactIndexes();
      const pool=(CONTACT_BY_CO.get(c.id)||[]).concat([c.name].concat(c.aka||[]).flatMap(n=>CONTACT_BY_NAME.get(normName(n))||[]));
      const same=pool.filter(k=>k.email && normName(k.name)===normName(g.person) && !/^info@/i.test(k.email));
      if(same.length){ email=[...new Set(same.map(k=>k.email))].join(' and '); verify='in our records'; }
    }
    return {person:g.person, title:g.title||'', email, verify, note:''};
  }
  contactIndexes();
  const pool=(CONTACT_BY_CO.get(c.id)||[]).concat([c.name].concat(c.aka||[]).flatMap(n=>CONTACT_BY_NAME.get(normName(n))||[]));
  const named=pool.find(k=>k.name && String(k.name).trim() && !/inbox/i.test(k.name));
  if(named){
    const emails=[...new Set(pool.filter(k=>normName(k.name)===normName(named.name) && k.email).map(k=>k.email))];
    return {person:named.name, title:named.title||'', email:emails.join(' and '), verify:'in our records', note:''};
  }
  return null;
}
function mgmtCounts(){
  const m=new Map();
  allCompanies().forEach(c=>{
    const k=(prop(c,'mgmt')||'').trim();
    if(!k) return;
    m.set(k,(m.get(k)||0)+1);
  });
  return m;
}
function networkCompanies(){
  if(NET_COS) return NET_COS;
  NET_COS=new Set();
  NETJ.concat(NETO||[]).forEach(p=>{ if(p.company) NET_COS.add(normName(p.company)); });
  return NET_COS;
}
function singleDecision(c){
  const t=String(prop(c,'type')||'')+' '+String(prop(c,'seg')||'');
  if(/CDD|Stewardship/i.test(t)) return false;
  return true;
}
function whaleEase(c, provenUses, provenIcps, mgmt, emails, nets){
  const why=[];
  let pts=1;
  if(prop(c,'cust') || Number(c.rec)>0){ pts+=3; why.push(Number(c.rec)>0?'recorded dollars '+money2(c.rec):'past customer'); }
  if(prop(c,'named') && emails.has(c.id)){ pts+=2; why.push('named contact with email'); }
  if(!(prop(c,'cust') || Number(c.rec)>0) && (provenUses.has(c.use) || provenIcps.has(icpOfUse(c)))){ pts+=2; why.push('warm by proof'); }
  if(singleDecision(c)){ pts+=2; why.push('single decision maker'); }
  else why.push('board decision');
  if(c.bb==='published'){ pts+=1; why.push('published budget'); }
  const mk=(prop(c,'mgmt')||'').trim();
  if(mk && (mgmt.get(mk)||0)>=2){ pts+=2; why.push(mk+' runs '+(mgmt.get(mk))+' communities'); }
  if(nets.has(normName(c.name)) || (mk && nets.has(normName(mk)))){ pts+=2; why.push('networking relationship'); }
  const g=givingFor(c);
  if(g && g.similar){ pts+=2; why.push('gave to similar causes'); }
  return {pts, why};
}
function whaleRows(){
  const seenNames=new Set();
  const list=scoped().filter(c=>!c.check);
  const customers=allCompanies().filter(c=>prop(c,'cust') || Number(c.rec)>0);
  const provenUses=new Set(customers.map(c=>c.use).filter(Boolean));
  const provenIcps=new Set(customers.map(c=>icpOfUse(c)).filter(Boolean));
  const mgmt=mgmtCounts();
  const emails=emailIndex();
  const nets=networkCompanies();
  return list.map(c=>{
    const d=whaleDeal(c);
    const e=whaleEase(c, provenUses, provenIcps, mgmt, emails, nets);
    const offer=whaleOffer(c, d.size); return {c, size:d.size, basis:d.basis, ease:e.pts, why:e.why, score:d.size*e.pts, play:offer, hist:d.hist, g:d.g, who:whaleContact(c)};
  }).sort((a,b)=>b.score-a.score || b.size-a.size).filter(r=>{
    const k=normName(r.c.name);
    if(!k || seenNames.has(k)) return false;
    seenNames.add(k);
    return true;
  });
}
function whaleRollups(rows){
  const groups=new Map();
  const mgmt=mgmtCounts();
  rows.forEach(r=>{
    const k=(prop(r.c,'mgmt')||'').trim();
    if(!k || (mgmt.get(k)||0)<2) return;
    const g=groups.get(k)||{name:k, n:0, size:0, score:0};
    g.n++; g.size+=r.size; g.score+=r.score;
    groups.set(k,g);
  });
  return [...groups.values()].sort((a,b)=>b.size-a.size);
}
function b2cPair(c){
  const s=String(prop(c,'seg')||'')+' '+String(c.use||'');
  if(/school|VPK|senior|PPEC/i.test(s)) return 'Family or grandparent offer: Critter Gold $50, Visit Us tickets $25 / $50.';
  return 'Resident offer: Critter Gold $50, Visit Us tickets $25 / $50, camp early bird, birthday parties.';
}
const EMPLOYERS=['Signavio','Ardoq','Orbus','Compliance & Risks','Waste Connections','Canon','Pitney Bowes','Indeed'];
function employerOf(p){
  const co=String(p.company||'');
  return EMPLOYERS.find(e=>co.toLowerCase().includes(e.toLowerCase()))||'';
}
function networkMatches(){
  const people=NETJ.concat(NETO||[]).filter(p=>S.includeFamily||!isFamily(p));
  const by=new Map();
  people.forEach(p=>{
    const k=normName(p.company);
    if(!k) return;
    if(!by.has(k)) by.set(k,[]);
    by.get(k).push(p);
  });
  return by;
}
function nextGeos(){
  const ne=new Set(['Duval','St. Johns','Clay','Nassau','Baker','Duval, St. Johns']);
  const groups=new Map();
  allCompanies().forEach(c=>{
    if(c.check) return;
    const county=prop(c,'county')||'';
    if(!county || county==='Not on file' || county.split(',').some(x=>ne.has(x.trim())) || c.region==='Northeast Florida') return;
    const g=groups.get(county)||{county, accounts:0, whales:0, budget:0, giving:0};
    g.accounts++;
    const d=whaleDeal(c);
    if(d.size>=2500) g.whales++;
    if(c.bb==='published') g.budget+=Number(c.budget)||0;
    const gr=givingFor(c);
    if(gr && gr.giving) g.giving+=Number(gr.giving)||0;
    groups.set(county,g);
  });
  return [...groups.values()].map(g=>{
    g.rank=g.whales*1000 + g.budget/100000 + g.giving/1000;
    return g;
  }).sort((a,b)=>b.rank-a.rank).slice(0,3);
}
function seoStarter(county){
  return {
    keywords:['mobile petting zoo '+county, 'farm field trip '+county, 'STEM kits '+county, 'corporate giving family events '+county],
    titles:[county+' mobile petting zoo and farm visits', 'Family events and STEM kits for '+county+' schools and communities'],
    gbp:'Service area: '+county+' County, Florida. List mobile petting zoo, farm visits, STEM kits and tele-tutoring. Do not claim a storefront outside the farm.'
  };
}

async function viewWhales(){
  if(!CONDO){ $('#main').innerHTML='<h1>Whales</h1><p>Loading accounts…</p>'; await loadCondo(); }
  if(!PRICING){ try{ PRICING=await j('../community-accounts/icp-pricing.json?v='+V_CACHE); }catch(e){ PRICING={prices:{}}; } }
  if(!TREE){ try{ TREE=await j('data/tree.json?v='+V_CACHE); }catch(e){ TREE={uses:[]}; } }
  if(!NETO){ try{ await loadOutside(); }catch(e){} }
  if(!GIVING){ try{ GIVING=await j('data/giving.json?v='+V_CACHE); }catch(e){ GIVING={records:[]}; } GBY=new Map(); (GIVING.records||[]).forEach(g=>GBY.set(normName(g.name), g)); }
  NET_COS=null;
  UI.whaleGeo=UI.whaleGeo||'local';
  UI.whaleTab=UI.whaleTab||'list';
  const savedScope=UI.scope;
  if(UI.whaleGeo==='florida' || UI.whaleGeo==='us') UI.scope='all';
  else UI.scope='ne';
  let rows=whaleRows();
  UI.scope=savedScope;
  if(UI.whaleGeo==='us'){
    const nat=new Set((GIVING.records||[]).filter(g=>/national/i.test(g.area||'')).map(g=>normName(g.name)));
    const nationalRows=rows.filter(r=>nat.has(normName(r.c.name)) || /national/i.test((r.g&&r.g.area)||''));
    rows=nationalRows.length?nationalRows:rows.filter(r=>r.g && r.g.similar && (r.c.sp || /sponsor|corporate|hospital|bank|credit/i.test(String(prop(r.c,'seg')||''))));
  }
  const top=rows.slice(0,20);
  const rolls=whaleRollups(rows);
  let h='<h1>Whales</h1><div class="toolbar"><span class="seg"><button data-wt="list" class="'+(UI.whaleTab==='list'?'on':'')+'">Top 20</button><button data-wt="network" class="'+(UI.whaleTab==='network'?'on':'')+'">My network</button><button data-wt="geo" class="'+(UI.whaleTab==='geo'?'on':'')+'">Next geo</button></span><span class="seg"><button data-wg="local" class="'+(UI.whaleGeo==='local'?'on':'')+'">Local Jax</button><button data-wg="florida" class="'+(UI.whaleGeo==='florida'?'on':'')+'">Florida</button><button data-wg="us" class="'+(UI.whaleGeo==='us'?'on':'')+'">US national</button></span></div>';
  if(UI.whaleTab==='network'){
    const by=networkMatches();
    const warm=rows.map(r=>{
      const people=[]; const seen=new Set(); (by.get(normName(r.c.name))||[]).concat(by.get(normName(prop(r.c,'mgmt')||''))||[]).forEach(p=>{ if(seen.has(p.id)) return; seen.add(p.id); people.push(p); });
      const emp=people.map(employerOf).filter(Boolean);
      return Object.assign({}, r, {people, emp:[...new Set(emp)]});
    }).filter(r=>r.people.length).filter((r,i,arr)=>arr.findIndex(x=>normName(x.c.name)===normName(r.c.name))===i);
    h+='<h3>My network</h3><p class="sub">Whales reachable through Michael\'s networking contacts, LinkedIn, and former employers. Warm intro path is the person at that company.</p>';
    if(!warm.length) h+='<p class="note">No whale in this geo matches a networking contact by company name.</p>';
    else h+='<div class="tablewrap"><table><thead><tr><th>Account</th><th>Warm intro path</th><th>Former employer</th><th>Giving program</th><th>Deal size</th></tr></thead><tbody>'+warm.slice(0,40).map(r=>'<tr class="c" data-co="'+esc(r.c.id)+'"><td class="lk">'+esc(r.c.name)+'</td><td>'+r.people.slice(0,4).map(p=>esc(p.name)+(p.title?' · '+esc(p.title):'')+(p.sources&&p.sources.length?' · '+esc(p.sources.join(', ')):'' )).join('<br>')+'</td><td>'+esc(r.emp.join(', ')||'—')+'</td><td>'+(r.g?esc(r.g.evidence||'Giving record on file'):'No giving record matched')+'</td><td class="r">'+money2(r.size)+'</td></tr>').join('')+'</tbody></table></div>';
    const former=NETJ.concat(NETO||[]).filter(p=>employerOf(p) && (S.includeFamily||!isFamily(p)));
    h+='<h3>Former colleagues and employers</h3><p class="note">'+former.length+' networking contacts list Signavio, Ardoq, Orbus, Compliance & Risks, Waste Connections, Canon, Pitney Bowes or Indeed.</p>';
    h+='<ul>'+EMPLOYERS.map(e=>'<li>'+esc(e)+': '+former.filter(p=>employerOf(p)===e).length+' contacts</li>').join('')+'</ul>';
  } else if(UI.whaleTab==='geo'){
    const geos=nextGeos();
    h+='<h3>Next geo</h3><p class="sub">Next 3 Florida markets outside Northeast Florida, ranked by whale density, published community budgets and giving history. Rank is calculated.</p>';
    geos.forEach((g,i)=>{
      const seo=seoStarter(g.county);
      h+='<div class="card"><h3>'+(i+1)+'. '+esc(g.county)+'</h3><p>'+g.accounts+' accounts · '+g.whales+' whales · published budgets '+money(g.budget)+' · historical giving '+money2(g.giving)+'</p>';
      h+='<p><b>SEO starter keywords:</b> '+esc(seo.keywords.join('; '))+'</p><p><b>Landing page titles:</b> '+esc(seo.titles.join(' · '))+'</p><p><b>Google Business Profile:</b> '+esc(seo.gbp)+'</p><p class="note">Each whale won in this geo should seed that geo\'s SEO page.</p></div>';
    });
    h+='<div class="card"><h3>US national</h3><p>National corporate givers with kids, education or ag programs can fund out of market. The out-of-market offer is mailed STEM kits and tele-tutoring.</p><p class="note">Lina Benfield, Associate Director of Community Engagement at Humana, is on the sponsor record. A separate New York Benfield brief was not found in the sponsor files.</p></div>';
  }
  h+='<p class="sub">'+(UI.whaleGeo==='us'?'US national':UI.whaleGeo==='florida'?'All Florida':'Local Jax')+' · easy, low friction. Whale score = deal size × ease, calculated. Check-first accounts are left out.</p>';
  h+='<p class="note">Deal size is the larger of the playbook-priced package, the published special events budget, and sponsor tier capacity. Ease starts at 1 and adds points for a past customer or recorded dollars, a named contact with email, warm by proof, a single decision maker, a published budget, a management company that runs several communities, and a networking relationship.</p>';
  if(UI.whaleTab==='list'){ h+='<h3>Top 20 call list</h3>';
  h+='<p class="note">Historical giving $ is what the public record says the organization gave or sponsored. Scores are calculated.</p>';
  if(!top.length) h+='<p class="note">No accounts in this region. Switch to All Florida.</p>';
  else {
    h+='<div class="tablewrap"><table><thead><tr><th>#</th><th>Account</th><th>Deal size</th><th>Historical giving $</th><th>Gave to similar causes</th><th>Ease</th><th>Whale score</th><th>Why easy</th><th>Decision maker</th><th>Suggested first offer</th><th>Paired B2C offer</th></tr></thead><tbody>'+
    top.map((r,i)=>{
      const g=r.g;
      const src=g&&g.url?' <a href="'+esc(g.url)+'" target="_blank" rel="noopener">Source</a>':'';
      const who=r.who; const person=who&&who.person?esc(who.person)+(who.title?' · '+esc(who.title):''):'No named decision maker on record';
      const email=who&&who.email?esc(who.email)+(who.verify?' · '+esc(who.verify):''):'No email on record';
      return '<tr class="c" data-co="'+esc(r.c.id)+'"><td>'+(i+1)+'</td><td class="lk">'+esc(r.c.name)+'<div class="note">'+esc(prop(r.c,'county')||'')+'</div></td><td class="r">'+money2(r.size)+'<div class="note">'+esc(r.basis)+'</div></td><td class="r">'+(r.hist?money2(r.hist):'—')+src+'</td><td>'+(g&&g.similar?'Yes':'No record')+'</td><td class="r">'+r.ease+'</td><td class="r">'+money2(r.score)+'<div class="note">calculated</div></td><td>'+esc(r.why.join('; '))+'</td><td>'+person+'<div class="note">'+email+'</div></td><td>'+esc(r.play.label)+' · '+money2(r.play.amount)+'</td><td>'+esc(b2cPair(r.c))+'</td></tr>';
    }).join('')+'</tbody></table></div>';
    h+='<h3>Whale cards</h3><div class="cards3">'+top.map((r,i)=>{
      const g=r.g;
      const mutual=NETJ.concat(NETO||[]).filter(p=>p.company && normName(p.company)===normName(r.c.name) && (S.includeFamily||!isFamily(p)));
      const who=r.who; const person=who&&who.person?esc(who.person)+(who.title?', '+esc(who.title):''):'No named decision maker found on record.';
      const email=(who&&who.email?esc(who.email)+(who.verify?' ('+esc(who.verify)+')':''):'No email on record.')+(who&&who.note?' '+esc(who.note):'');
      const gave=r.hist?money2(r.hist):'No historical giving dollar amount on record';
      const src=g&&g.url?'<a href="'+esc(g.url)+'" target="_blank" rel="noopener">Source</a>':'';
      return '<div class="mcard" data-co="'+esc(r.c.id)+'"><b>'+(i+1)+'. '+esc(r.c.name)+'</b><span>Who they are: '+esc((g&&g.category)||prop(r.c,'seg')||'Account on file')+'</span><span>What they gave: '+gave+(g&&g.evidence?' · '+esc(g.evidence):'')+' '+src+'</span><span>Where our ask fits: '+esc(r.play.label)+' at '+money2(r.play.amount)+'. '+esc(b2cPair(r.c))+'</span><span>Decision maker: '+person+'. '+email+'</span><span>People note: tenure not on record. '+(mutual.length?mutual.length+' networking contact'+(mutual.length===1?'':'s')+' at this company.':'No mutual connection found in the networking contacts.')+'</span><span>Whale score '+money2(r.score)+' calculated · deal size '+money2(r.size)+' · ease '+r.ease+'</span></div>';
    }).join('')+'</div>';
  }
  }
  if(UI.whaleTab==='list'){
  h+='<h3>Management company roll-up</h3><p class="note">One yes can open many communities. Combined value is the sum of calculated deal sizes.</p>';
  h+='<div class="tablewrap"><table><thead><tr><th>Management company</th><th>Communities</th><th>Combined deal size</th><th>Combined whale score</th></tr></thead><tbody>'+
    rolls.map(g=>'<tr><td>'+esc(g.name)+'</td><td class="r">'+g.n+'</td><td class="r">'+money2(g.size)+'</td><td class="r">'+money2(g.score)+' <span class="note">calculated</span></td></tr>').join('')+'</tbody></table></div>';
  }
  $('#main').innerHTML=h;
    document.querySelectorAll('[data-wt]').forEach(b=>b.onclick=()=>{ UI.whaleTab=b.dataset.wt; viewWhales(); });
  document.querySelectorAll('[data-wg]').forEach(b=>b.onclick=()=>{ UI.whaleGeo=b.dataset.wg; viewWhales(); });
document.querySelectorAll('[data-co]').forEach(r=>r.onclick=()=>openCompany(r.dataset.co));
}

// ---------- boot ----------
function boot(){
  $('#scopeNE').onclick=()=>{UI.scope='ne'; UI.page=0; syncScope(); render();};
  $('#scopeAll').onclick=()=>{UI.scope='all'; UI.page=0; syncScope(); render();};
  $('#navToggle').onclick=()=>$('#nav').classList.toggle('open');
  $('#drawerClose').onclick=closeDrawer;
  const wt=$('#whalesTop'); if(wt) wt.onclick=e=>{ e.preventDefault(); UI.view='whales'; render(); };
  let qt=null;
  $('#q').oninput=e=>{ clearTimeout(qt); qt=setTimeout(()=>{ UI.q=e.target.value; UI.page=0; UI.cPage=0; if(!['companies','contacts','network','deals'].includes(UI.view)) UI.view='companies'; render(); }, 200); };
  loadAll().then(()=>render()).catch(err=>{ $('#main').innerHTML='<p>The CRM data did not load. '+esc(err.message)+'</p>'; });
}
boot();
})();
