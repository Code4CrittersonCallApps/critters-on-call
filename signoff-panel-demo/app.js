(function(){
const D=window.SPD;
const $=s=>document.querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const k=n=>(+n||0).toLocaleString();
const md=n=>'$'+Math.round(+n||0).toLocaleString();
const m=n=>{n=+n||0;const a=Math.abs(n);if(a>=1e6)return '$'+(n/1e6).toFixed(2).replace(/\.?0+$/,'')+'M';if(a>=1e4)return '$'+Math.round(n/1e3)+'K';return '$'+Math.round(n).toLocaleString();};
const SEG=D.segs;
const SIDX={};SEG.forEach((s,i)=>SIDX[s]=i);
const nf=t=>'<span class="nf">'+t+' not on file</span>';

// ---------- accounts ----------
const SEN=SIDX['Senior centers & adult day'];
const A=D.rows.map((r,i)=>{
 const seg=SEG[r[1]];
 let b=r[5], basis='Segment budget from the Florida buyer universe, placed by public size signal where one is on record';
 if(r[1]===SEN){
  const own=Math.max(r[10]||0,r[11]||0);
  if(own>=800){b=own;basis=(r[11]||0)>=(r[10]||0)?'Past spend on record for this account':'CRM deal on this account';}
  else if(r[5]>=800){b=r[5];basis='Size-placed senior center budget';}
  else {b=2100;basis='Senior center standing path: monthly visits at $175 × 12 = $2,100 (universe upside for senior centers). The old blanket $500 is not used.'+(own?' CRM deal on this account: '+md(own)+'.':'');}
 }
 return {i,n:r[0],si:r[1],seg,city:D.cities[r[2]],county:D.counties[r[3]],mk:D.mk[r[4]],b,basis,b0:r[5],lo:r[6],hi:r[7],sz:r[8],st:r[9],crm:r[10],spend:r[11],fl:r[12],fb:r[13],
  email:D.emails[r[14]],phone:D.phones[r[15]],addr:D.addrs[r[16]],title:D.titles[r[17]],person:D.people[r[18]],named:!!r[19],esrc:D.srcs[r[20]],web:r[21]};
});
const zipOf=a=>{const z=String(a.addr||'').match(/\b(3\d{4})(-\d{4})?\b/g);return z?z[z.length-1].slice(0,5):'';};
A.forEach(a=>a.zip=zipOf(a));
const nameZips={};A.forEach(a=>{if(!a.zip)return;const key=a.n.trim().toLowerCase();(nameZips[key]=nameZips[key]||new Set()).add(a.zip);});

// multi-state footprints documented on the major-account scenarios page
const FOOT=[
 [/^sinceri senior living/i,'Multi-state','Sinceri Senior Living: multi-state operator. 14 bookings across two contacts, booked into Dec 2027.'],
 [/legend senior living|windsor at ortega/i,'Regional, 8 states','Legend Senior Living: 80+ communities in 8 states. 7 bookings, $1,299, booked into Dec 2027.'],
 [/discovery village|discovery senior/i,'National, nearly 40 states','Discovery Senior Living: nearly 40 states. 12 bookings, $2,226 on the book.'],
 [/life care center/i,'National, 27 states','Life Care Centers of America: 256 locations in 27 states. Life Care Center of Orange Park is a past buyer.'],
 [/\bbrookdale\b/i,'National','Brookdale Senior Living: largest U.S. senior housing operator. CRM marks Brookdale as a past buyer.'],
 [/primrose school/i,'National, 550+ schools','Primrose Schools: 550+ schools. Two Primrose schools are past buyers.'],
 [/goddard school/i,'National, 37 states + DC','Goddard School: 37 states + DC. 7 events, $5,194 across Sunshine-run schools.'],
 [/learning experience/i,'National','The Learning Experience: national preschool franchise. Past buyer (Flagler Center).'],
 [/^sysco\b/i,'National, 10 countries','Sysco: 340 distribution centers in 10 countries. Sysco Jacksonville booked holiday events in 2025 and 2026.'],
 [/\bpublix\b/i,'Southeast, 1,458 stores','Publix: 1,458 stores across the Southeast. CRM marks Publix as a past buyer.'],
 [/safariland/i,'National','Safariland: national. Corporate on-site goat visit, public review (Aug 2025).'],
 [/\bymca\b/i,'National brand, 2,700 YMCAs','YMCA: national brand, 2,700 YMCAs. First Coast YMCA is a past buyer.'],
 [/mcdonald/i,'National brand','McDonald\'s: national brand. Franchisee DCC Lee Enterprises is a past buyer.'],
 [/american legion/i,'National organization','American Legion: national organization. Post 9 is a repeat buyer two years running.'],
 [/firstservice/i,'National, U.S. and Canada','FirstService Residential: about 8,000 communities in the U.S. and Canada.'],
 [/\bassocia\b(?!tion)/i,'National HOA manager','Associa: national HOA manager. Inquiry on record in the CRM.'],
 [/concert golf|marsh landing country club/i,'National, 40+ clubs','Concert Golf Partners (Marsh Landing Country Club): 40+ private clubs. Repeat buyer.']
];
A.forEach(a=>{a.foot=null;for(const f of FOOT){if(f[0].test(a.n)){a.foot={label:f[1],text:f[2]};break;}}
 const zs=nameZips[a.n.trim().toLowerCase()];a.zips=zs?zs.size:0;});

const BAR=/\b(brewery|brewing|brewpub|taproom|tavern|saloon|bar & grill|bar and grill|sports bar|wine bar|cocktail)\b|& bar\b|\blounge\b/i;
const NOTBAR=/bar association|bar foundation|bar-b-q|barbecue|sand bar|snack bar|sushi bar|salad bar|juice bar|oyster bar|coffee/i;
A.forEach(a=>{a.bar=BAR.test(a.n)&&!NOTBAR.test(a.n);});

// ---------- brands and specialties ----------
const BR={
 COC:{name:'Critters on Call',kind:'Owned · represented now',lane:'Mobile animal experiences. Critters on Call is mostly the mobile business.'},
 STEM:{name:'STEM on Call · kits + teletutoring',kind:'Owned',lane:'Recurring STEM: kits at $50, teletutoring at $499 a semester.'},
 CAMP:{name:'Camp / Summer Scholars',kind:'Owned · on the farm or hosted off site',lane:'Summer season. A pod is 10 campers × $100 a day × 5 days = $5,000 a week.'},
 VIS:{name:'Sheehan Homestead Visit Us',kind:'Venue · come-here',lane:'Come-here business: tours, classes, field trips, goat yoga.'},
 MBA:{name:'MBA on Call',kind:'Owned · consulting + sponsor-funded programs',lane:'Giving Retainers at $1,000, $2,500 and $5,000 a month. Builds apps, recruiting sites and launch plans.'},
 HS:{name:'Homeschool on Call',kind:'Under management · verbal',lane:'Partner: Stacey, Wild Oak Explorers.'},
 PB:{name:'Photo booth & exotics on Call',kind:'Under management · verbal',lane:'Partner: Patrick.'},
 SANTA:{name:'Santa on Call · summer listings',kind:'Under management · verbal',lane:'Partner: Santa Randy, Christmas in July.'},
 FP:{name:'Face painter',kind:'Could be signed · not signed',lane:'Talent that could be signed next.'},
 GUIT:{name:'Acoustic guitarist',kind:'Could be signed · not signed',lane:'Talent that could be signed next.'},
 TRIV:{name:'Trivia host',kind:'Could be signed · not signed',lane:'Talent that could be signed next.'},
 GOLD:{name:'Critter Gold membership',kind:'Owned · B2C',lane:'Consumer membership and app.'},
 APP:{name:'After-school app',kind:'Planned',lane:'An app for after-school programs. Planned, not priced on record.'},
 DEPT:{name:'Department recruiting / career prep app',kind:'Custom tech · planned',lane:'Recruiting, career or promotion-test prep apps for public departments, the same product as JSO Career Prep.'}
};
const EXTRA=['FP','GUIT','TRIV'];
function fits(a){
 const g=a.seg,out=[];
 out.push({b:'COC',amt:a.b,why:a.si===SEN?a.basis:'Critters on Call budget: '+a.basis+'.'});
 if(/schools|VPK|Homeschool|Libraries|PPEC|CDD|Parks|Colleges/.test(g)) out.push({b:'STEM',amt:499,why:'One teletutoring semester seat at $499, or about ten $50 STEM kits. Modeled on the mothership.'});
 if(/VPK|schools|Homeschool|CDD|Churches|Parks/.test(g)) out.push({b:'CAMP',amt:/CDD|Churches/.test(g)?5000:2500,why:/CDD|Churches/.test(g)?'Host-venue camp week: 10 campers × $100 × 5 days = $5,000.':'Camp seats or a camp day, about half a cohort-week.'});
 if(/VPK|schools|Homeschool|Libraries|Churches/.test(g)) out.push({b:'VIS',amt:300,why:'One group Visit Us trip, about $300.'});
 if(/Corporate|Sponsorship|Foundations|Colleges|Golf|CDD/.test(g)) out.push({b:'MBA',amt:a.fb?Math.min(a.fb,30000):3000,why:a.fb?'Funded-budget record: this sponsor publicly paid '+md(a.fb)+' for a sponsorship tier'+(a.fb>30000?', counted at a $30,000 cap':'')+'.':'Entry Giving Retainer, $1,000 a month for one quarter.'});
 if(/Homeschool|VPK|Private|Churches|Libraries/.test(g)) out.push({b:'HS',amt:/Homeschool/.test(g)?4200:1200,why:/Homeschool/.test(g)?'One two-day-year seat at $4,200.':'Enrichment seats or a co-op class block.'});
 if(/CDD|Churches|Parks|Fairs|Golf|Hotels|Senior centers|Corporate|Sponsorship|Foundations|Colleges|schools/.test(g)) out.push({b:'PB',amt:600,why:'Photo booth and exotics add-on per event season. Placeholder; partner rate card not on record.'});
 if(/CDD|Churches|Parks|Fairs|Golf|Hotels|Senior centers|VPK|schools|Corporate/.test(g)) out.push({b:'SANTA',amt:1600,why:'One Christmas-in-July Santa date, 4 hrs × $400.'});
 if(/CDD|Churches|Parks|Fairs|Golf|Hotels|Senior centers|VPK|schools|Corporate/.test(g)){out.push({b:'FP',amt:300,why:'One face-painter add-on. Not signed; no rate on record.'});out.push({b:'GUIT',amt:400,why:'One acoustic set. Not signed; no rate on record.'});}
 if(/CDD|Senior living|Senior centers|Corporate|Golf|Churches|Colleges/.test(g)) out.push({b:'TRIV',amt:350,why:'One trivia night. Not signed; no rate on record.'});
 if(/schools/.test(g)) out.push({b:'APP',amt:0,why:'Planned: an app for after-school programs. Not priced on record.'});
 if(a.bar) out.push({b:'TRIV',amt:350,why:'Bar use case: trivia night or a solo musician. Not signed; no On Call rate on record.'});
 return out;
}
const blend=a=>fits(a).filter(f=>!EXTRA.includes(f.b)).reduce((s,f)=>s+f.amt,0);

// ---------- problem statements and use cases ----------
const PROB=[
 {id:'prog',t:'"I\'m a professional programmer, but I am serviced by side hustlers."',d:'Professional programmers have pro budgets and amateur supply. Planners with a board to answer to want someone vetted who shows up and does the show they sold.',
  uses:[['cdd','CDD / HOA / master-planned',a=>a.seg.startsWith('CDD')],['corp','Corporate',a=>a.seg.startsWith('Corporate')],['bar','Bar (also a small business)',a=>a.bar],
   ['school','Schools (petting zoo + recurring STEM + maybe MBA on Call or an after-school app)',a=>/schools/.test(a.seg)],['senior','Senior centers & adult day',a=>a.si===SEN],['sl','Senior living',a=>a.seg.startsWith('Senior living')],
   ['church','Churches',a=>a.seg.startsWith('Churches')],['vpk','VPK, daycare & childcare',a=>a.seg.startsWith('VPK')],['ppec','PPEC',a=>a.seg==='PPEC'],['college','Colleges & universities',a=>a.seg.startsWith('Colleges')],
   ['lib','Libraries',a=>a.seg==='Libraries'],['parks','Parks & recreation',a=>a.seg.startsWith('Parks')],['fairs','Fairs & festivals',a=>a.seg.startsWith('Fairs')],['golf','Golf & country clubs',a=>a.seg.startsWith('Golf')],
   ['hotel','Hotels & resorts',a=>a.seg.startsWith('Hotels')],['hs','Homeschool groups & co-ops',a=>a.seg.startsWith('Homeschool')]]},
 {id:'biz',t:'"Being a business owner is hard."',d:'Small-business owners are overwhelmed and short on a kind way to be seen. The gateway is free advertising plus a small donation. A bar is a small business too.',
  uses:[['spon','Sponsorship / local business',a=>a.seg.startsWith('Sponsorship')],['bar2','Bars, breweries & taprooms',a=>a.bar],['corp2','Corporate sponsors',a=>a.seg.startsWith('Corporate')]]},
 {id:'fam',t:'"It\'s hard to be a parent."',d:'Families, especially moms. A trusted place for real time, real learning and real memories, from free to camp. This is the B2C tile, the bigger knot.',b2c:true,uses:[]},
 {id:'animal',t:'"A loved animal has nowhere trusted to go."',d:'Households that move or develop an allergy, and the animals. The animal gets a home on a working farm and goes out into the community.',uses:[['farm','Farm and animal organizations',a=>/farm|rescue|sanctuary|animal/i.test(a.n)]]},
 {id:'give',t:'"Worthy nonprofits and willing sponsors don\'t find each other."',d:'Nonprofits, schools, churches, sponsors and philanthropists. We match the two sides, deliver the day, and report back with proof.',
  uses:[['np','Foundations & nonprofits',a=>a.seg.startsWith('Foundations')],['spon2','Sponsors / local business',a=>a.seg.startsWith('Sponsorship')],['church2','Churches',a=>a.seg.startsWith('Churches')]]}
];
const USE={};PROB.forEach(p=>p.uses.forEach(u=>USE[u[0]]={p,u}));

// ---------- totals ----------
const TOT={all:A.length,bud:A.reduce((s,a)=>s+a.b,0),blend:A.reduce((s,a)=>s+blend(a),0),
 email:A.filter(a=>a.email).length,addr:A.filter(a=>a.addr).length,both:A.filter(a=>a.email&&a.addr).length,
 bothTitle:A.filter(a=>a.email&&a.addr&&a.title).length,named:A.filter(a=>a.named).length,
 zip:new Set(A.map(a=>a.zip).filter(Boolean)).size,foot:A.filter(a=>a.foot).length,multizip:A.filter(a=>a.zips>1).length};
const JAX=A.filter(a=>a.mk==='Metro Jax');

// ---------- filters ----------
const F={brand:'ALL',geo:'ALL',seg:'ALL',contact:'all',tag:'all',stage:'all',q:'',sort:'b',dir:-1,page:0,use:''};
const PER=50;
function brandFits(a,b){if(b==='ALL')return true;if(b==='DEPT')return false;return fits(a).some(x=>x.b===b);}
function listRows(){
 const q=F.q.trim().toLowerCase();
 let rows=A.filter(a=>{
  if(F.use&&USE[F.use]&&!USE[F.use].u[2](a))return false;
  if(!brandFits(a,F.brand))return false;
  if(F.geo==='JAX'&&a.mk!=='Metro Jax')return false;
  if(F.geo==='COPY'&&!['Orlando','Tampa Bay','South Florida','Daytona','Gainesville','Tallahassee'].includes(a.mk))return false;
  if(F.seg!=='ALL'&&a.seg!==F.seg)return false;
  if(F.contact==='both'&&!(a.email&&a.addr))return false;
  if(F.contact==='named'&&!a.named)return false;
  if(F.contact==='email'&&!a.email)return false;
  if(F.stage==='crm'&&!(a.st>0))return false;
  if(F.stage==='cust'&&!(a.fl&1))return false;
  if(F.stage==='win'&&!(a.fl&2))return false;
  if(F.tag==='foot'&&!a.foot)return false;
  if(F.tag==='zip'&&!(a.zips>1))return false;
  if(F.tag==='multi'&&fits(a).filter(f=>f.amt>0).length<3)return false;
  if(F.tag==='bar'&&!a.bar)return false;
  if(q&&!(a.n+' '+a.city+' '+a.person+' '+a.email+' '+a.county).toLowerCase().includes(q))return false;
  return true;});
 const s=F.sort,d=F.dir;
 rows.sort((x,y)=>{let r=0;if(s==='b')r=x.b-y.b;else if(s==='bl')r=blend(x)-blend(y);else if(s==='n')r=x.n.localeCompare(y.n);else if(s==='c')r=(x.city||'').localeCompare(y.city||'');return r*d||x.n.localeCompare(y.n);});
 return rows;
}
function who(a){return a.person?esc(a.person)+(a.title?' <span class="note">· '+esc(a.title)+'</span>':''):'<span class="note">General inbox</span>';}
function pills(a){let h='';if(a.fl&1)h+='<span class="pill g">customer</span>';else if(a.fl&2)h+='<span class="pill o">winback</span>';if(a.st)h+='<span class="pill b">'+esc(D.stages[a.st])+'</span>';if(a.foot)h+='<span class="pill p">other states</span>';if(a.zips>1)h+='<span class="pill y">'+a.zips+' FL zip codes</span>';if(a.bar)h+='<span class="pill gray">bar</span>';return h;}
function table(rows){
 const p=F.page,sl=rows.slice(p*PER,(p+1)*PER);
 const th=(s,t,c)=>'<th class="'+(c||'')+'" data-sort="'+s+'">'+t+(F.sort===s?(F.dir<0?' ▼':' ▲'):'')+'</th>';
 return '<div class="pager"><span class="note">'+k(rows.length)+' accounts · '+k(rows.filter(a=>a.email&&a.addr).length)+' with email and address on file · deal budgets '+m(rows.reduce((s,a)=>s+a.b,0))+' · blended '+m(rows.reduce((s,a)=>s+blend(a),0))+'</span></div>'+
 '<table><thead><tr>'+th('n','Organization')+'<th>Segment</th>'+th('c','City')+'<th>Contact · title</th><th>Email</th>'+th('b','Deal','n')+th('bl','Blended','n')+'</tr></thead><tbody>'+
 sl.map(a=>'<tr data-i="'+a.i+'"><td><b>'+esc(a.n)+'</b> '+pills(a)+'</td><td>'+esc(a.seg)+'</td><td>'+esc(a.city)+'</td><td>'+who(a)+'</td><td>'+(a.email?esc(a.email):nf('Email'))+'</td><td class="n"><b>'+md(a.b)+'</b></td><td class="n">'+md(blend(a))+'</td></tr>').join('')+
 '</tbody></table><div class="pager"><button class="btn sm" id="prev"'+(p===0?' disabled':'')+'>◀ Prev</button><span class="note">Page '+(p+1)+' of '+Math.max(1,Math.ceil(rows.length/PER))+'</span><button class="btn sm" id="next"'+((p+1)*PER>=rows.length?' disabled':'')+'>Next ▶</button></div>';
}
function chip(f,v,t){return '<button class="chip'+(F[f]===v?' on':'')+'" data-f="'+f+'" data-v="'+esc(v)+'">'+esc(t)+'</button>';}
function filters(){
 return '<div class="card"><div class="frow"><span class="lab">Brand</span><div class="chips">'+[['ALL','All brands'],['COC','Critters on Call'],['STEM','STEM on Call'],['CAMP','Camp'],['VIS','Visit Us'],['MBA','MBA on Call'],['HS','Homeschool on Call'],['PB','Photo booth & exotics'],['SANTA','Santa on Call'],['FP','Face painter*'],['GUIT','Guitarist*'],['TRIV','Trivia*']].map(b=>chip('brand',b[0],b[1])).join('')+'</div></div>'+
 '<div class="frow"><span class="lab">Market</span><div class="chips">'+[['ALL','All Florida'],['JAX','Metro Jacksonville'],['COPY','Copycat markets']].map(b=>chip('geo',b[0],b[1])).join('')+'</div></div>'+
 '<div class="frow"><span class="lab">Segment</span><div class="chips">'+chip('seg','ALL','All segments')+SEG.map(s=>chip('seg',s,s.replace(' / master-planned','').replace(' (ALF / nursing / memory / IL)','').replace(' / places of worship',''))).join('')+'</div></div>'+
 '<div class="frow"><span class="lab">Contact</span><div class="chips">'+[['all','All'],['both','Email + address on file'],['email','Email on file'],['named','Named person']].map(b=>chip('contact',b[0],b[1])).join('')+'</div></div>'+
 '<div class="frow"><span class="lab">Stage</span><div class="chips">'+[['all','All'],['crm','In the CRM pipeline'],['cust','Customer'],['win','Winback']].map(b=>chip('stage',b[0],b[1])).join('')+'</div></div>'+
 '<div class="frow"><span class="lab">Tags</span><div class="chips">'+[['all','All'],['foot','Footprint in other states'],['zip','Multi-zip in Florida'],['multi','3+ specialties'],['bar','Bars']].map(b=>chip('tag',b[0],b[1])).join('')+'</div></div>'+
 '<div class="frow"><span class="lab">Search</span><input class="chip" style="min-width:260px" id="lq" placeholder="Organization, city, person, email" value="'+esc(F.q)+'"></div></div>';
}

// ---------- drawer ----------
function openA(i){
 const a=A[i];const fs=fits(a);
 const paid=fs.filter(f=>f.amt>0);
 let h='<div class="tile-h">'+esc(a.seg)+' · '+esc(a.mk)+'</div><h2 style="margin-top:2px">'+esc(a.n)+'</h2><div>'+pills(a)+'</div>';
 h+='<h3 style="margin-top:14px">Contact on file</h3><div class="kv">'+
  '<div class="k">Contact</div><div>'+(a.person?esc(a.person):(a.email?'General inbox':nf('Named person')))+'</div>'+
  '<div class="k">Title</div><div>'+(a.title?esc(a.title):nf('Title'))+'</div>'+
  '<div class="k">Email</div><div>'+(a.email?'<a href="mailto:'+esc(a.email)+'">'+esc(a.email)+'</a>'+(a.esrc?' <span class="note">('+esc(a.esrc)+')</span>':''):nf('Email'))+'</div>'+
  '<div class="k">Phone</div><div>'+(a.phone?esc(a.phone):nf('Phone'))+'</div>'+
  '<div class="k">Address</div><div>'+(a.addr?esc(a.addr):nf('Address'))+'</div>'+
  (a.web?'<div class="k">Website</div><div><a href="'+esc(a.web)+'" target="_blank" rel="noopener">'+esc(a.web)+'</a></div>':'')+
  (a.sz?'<div class="k">Size signal</div><div>'+esc(a.sz)+'</div>':'')+
  '<div class="k">County</div><div>'+esc(a.county||'')+'</div></div>';
 h+='<h3 style="margin-top:14px">Deal next to this account</h3><div class="kpis"><div class="card kpi"><div class="l">Critters on Call deal</div><div class="v">'+md(a.b)+'</div><div class="s">'+esc(a.basis)+'</div></div>'+
  '<div class="card kpi"><div class="l">Blended, all specialties</div><div class="v">'+md(blend(a))+'</div><div class="s">'+paid.length+' priced specialties on this account</div></div>'+
  (a.crm?'<div class="card kpi"><div class="l">CRM deal</div><div class="v">'+md(a.crm)+'</div><div class="s">Stage: '+esc(D.stages[a.st]||'—')+'</div></div>':'')+
  (a.spend?'<div class="card kpi"><div class="l">Past spend</div><div class="v">'+md(a.spend)+'</div><div class="s">On the customer ledger</div></div>':'')+'</div>'+
  '<div class="note">Segment range: '+md(a.lo)+' conservative to '+md(a.hi)+' upside a year.</div>';
 if(a.foot) h+='<div class="box blue"><b>Footprint in other states: '+esc(a.foot.label)+'</b><br>'+esc(a.foot.text)+' <span class="note">Source: major-account scenarios record.</span></div>';
 if(a.zips>1) h+='<div class="box"><b>Multi-zip within Florida:</b> organizations with this name are on file in '+a.zips+' Florida zip codes'+(a.zip?', this one in '+a.zip:'')+'. Obvious growth is in Florida: teachers are everywhere, and STEM kits can be sent everywhere.</div>';
 h+='<h3 style="margin-top:14px">Specialties / product segments on this account</h3><table><thead><tr><th>Specialty</th><th>Status</th><th class="n">Amount</th><th>Basis</th></tr></thead><tbody>'+
  fs.map(f=>'<tr style="cursor:default"><td><b>'+esc(BR[f.b].name)+'</b></td><td>'+esc(BR[f.b].kind)+'</td><td class="n">'+(f.amt?md(f.amt):'not priced')+'</td><td class="note">'+esc(f.why)+'</td></tr>').join('')+'</tbody></table>';
 h+='<p class="note">Records only. A field that is not in the records shows as not on file. Nothing here was filled in by guess.</p>';
 $('#dbody').innerHTML=h;$('#drawer').classList.add('open');$('#mask').classList.add('on');$('#drawer').scrollTop=0;
}
function closeD(){$('#drawer').classList.remove('open');$('#mask').classList.remove('on');}

// ---------- meeting ----------
const MEET=[
 ['open','Sit-down · open'],['ceo','1 · CEO: the frame'],['cpo','2 · CPO: product'],['cro','3 · CRO: revenue'],['coo','4 · COO: operations'],['annmarie','5 · Ann-Marie: dopamine'],['cmo','6 · CMO light'],['cfo','7 · CFO: the hard part'],['close','8 · CEO closes']
];
function steps(cur){return '<div class="steps">'+MEET.map(s=>'<a data-go="'+s[0]+'" class="'+(s[0]===cur?'on':'')+'">'+s[1]+'</a>').join('')+'</div>';}
function meetnav(cur){const i=MEET.findIndex(s=>s[0]===cur);return '<div class="meetnav">'+(i>0?'<button class="btn" data-go="'+MEET[i-1][0]+'">◀ '+MEET[i-1][1]+'</button>':'<span></span>')+(i<MEET.length-1?'<button class="btn orange" data-go="'+MEET[i+1][0]+'">'+MEET[i+1][1]+' ▶</button>':'')+'</div>';}
const LINKS={mother:'https://code4crittersoncallapps.github.io/critters-on-call/on-call-brands/',crm:'https://code4crittersoncallapps.github.io/critters-on-call/crm-demo/',ceo:'https://code4crittersoncallapps.github.io/critters-on-call/ceo-frame-deck/',tree:'https://code4crittersoncallapps.github.io/critters-on-call/signoff-talk-tree/',prez:'https://code4crittersoncallapps.github.io/critters-on-call/prez-panels/',fam:'https://code4crittersoncallapps.github.io/critters-on-call/icp-empathy-visuals/families.html',jso:'https://code4crittersoncallapps.github.io/critters-on-call/jso-v2/',jobs:'https://code4crittersoncallapps.github.io/critters-on-call/jax-jobs-department-apps/',partner:'https://code4crittersoncallapps.github.io/critters-on-call/partner-economics/',major:'https://code4crittersoncallapps.github.io/critters-on-call/exec/assets/major-account-scenarios/'};
const linkrow=()=>'<div class="chips"><a class="chip" href="'+LINKS.mother+'" target="_blank">Pipeline mothership →</a><a class="chip" href="'+LINKS.crm+'" target="_blank">CRM demo →</a><a class="chip" href="'+LINKS.ceo+'" target="_blank">CEO frame deck →</a><a class="chip" href="'+LINKS.tree+'" target="_blank">Short sign-off talk tree →</a><a class="chip" href="'+LINKS.prez+'" target="_blank">Ways into the 45-minute presentation →</a></div>';

function vOpen(){
 return steps('open')+'<div class="persona">Sit-down</div><h1>We are here to talk about this. This is why it is credible.</h1>'+
 '<p class="sub">On Call Brands is a technology-enabled community services platform for brand enhancement and talent management. The petting zoo was the wedge.</p>'+
 '<div class="say"><p>We are here to talk about this.</p><p>This is why it is credible.</p></div>'+
 '<div class="kpis"><div class="card kpi click" data-go="lists"><div class="l">Accounts in this CRM</div><div class="v">'+k(TOT.all)+'</div><div class="s">'+k(TOT.named)+' with a named person</div></div>'+
 '<div class="card kpi click" data-go="pipeline"><div class="l">Addressable pipeline, Florida</div><div class="v">$69.24M</div><div class="s">Conservative annual, 130,347 organizations, 6 services</div></div>'+
 '<div class="card kpi click" data-go="lists" data-set=\'{"contact":"both"}\'><div class="l">Clickable with email + address</div><div class="v">'+k(TOT.both)+'</div><div class="s">From the records only</div></div>'+
 '<div class="card kpi"><div class="l">Stage</div><div class="v">Transplant</div><div class="s">Post-money pre-seed · company worth $5M+ today · raising $250K</div></div></div>'+
 '<h2>Who presents</h2><div class="grid">'+MEET.slice(1).map(s=>'<div class="card click" data-go="'+s[0]+'"><b>'+s[1]+'</b></div>').join('')+'</div>'+
 '<p class="note">Order used: CEO frame, CPO, CRO, COO, Ann-Marie (dopamine), CMO light, CFO, CEO close. CRO before COO is the order used.</p>'+
 '<h2>One CRM, several silos</h2><p>Enablement, operations, lists, capabilities, and tags or attributes are separate silos inside the same CRM. Like Excel filters or a graph database, you are just filtering. Every tile below opens the same accounts.</p>'+silos()+linkrow()+meetnav('open');
}
function silos(){
 return '<div class="grid">'+[['lists','Lists','Every account, with the deal next to it. Filter by brand, market, segment, contact, stage and tag.'],['brands','Brands','All the brands underneath one CRM. Click a brand, then its use cases.'],['problems','Problem statements','Use cases sit under each problem statement.'],['enablement','Enablement','How the team sells: the frame, the objection handler, playbooks, calculators.'],['operations','Operations','Capacity, helpers, seasons, camp pods, the audit trail.'],['capabilities','Capabilities','What the platform can do, including custom tech and department apps.'],['tags','Tags & attributes','Footprint in other states, multi-zip in Florida, customers, winback, bars, 3+ specialties.'],['b2c','B2C · the bigger knot','The consumer market and the family journey map.'],['pipeline','Addressable pipeline','The definition and the number.'],['plan90','90-day plan','Why this works in the next 90 days.'],['standards','Standards','The upside tile: we are the standard.']].map(s=>'<div class="card click" data-go="'+s[0]+'"><div class="tile-h">Silo</div><h3>'+s[1]+'</h3><div class="note">'+s[2]+'</div></div>').join('')+'</div>';
}
function vCeo(){
 return steps('ceo')+'<div class="persona">CEO · Michael Sheehan, sole founder of On Call Brands</div><h1>The unbreakable frame, and the deal space</h1>'+
 '<div class="say"><p>The CEO sets the unbreakable frame and the deal space.</p><p>If they cannot keep their hands inside the cart, they do not get to ride the rest of the ride. They comply with that, or they are not the customer.</p><p>Then, and only then, you start to back up everything that was built. And you let them fill in the logic.</p><p>We only sell to people who are emotionally open. If they are not leaning forward, if they are fighting over grammar in the blind search, that is someone we are wasting our time with.</p></div>'+
 '<div class="card"><p>On Call Brands is a technology-enabled community services platform for brand enhancement and talent management. The petting zoo was the wedge.</p><p>Michael Sheehan, sole founder of On Call Brands, and co-founder of Sheehan Homestead with Ann-Marie Sheehan · 20+ years of sales experience.</p><a class="btn orange" href="'+LINKS.ceo+'" target="_blank">Open the CEO unbreakable frame deck →</a></div>'+
 '<h2>The five blind assertions</h2><div class="card"><p>If they want to say we are not credible, they run a blind check of the proofs. The five questions are in the <a href="'+LINKS.ceo+'" target="_blank">CEO frame deck</a>, each with its public proof.</p></div>'+
 '<h2>Objection handler</h2><div class="say"><p>Listen, there are a lot of reasons. You don\'t need to say you\'re going to buy. I just need you to look at these, because I don\'t accept being told I\'m not credible in these four or five ways.</p><p>You can say you don\'t want to do it, and that won\'t hurt my feelings. But don\'t insult me by saying I didn\'t do my due diligence here.</p><p>If you don\'t do that, you\'re not complying with the sales process, and you can\'t buy from me. That\'s how that works.</p></div>'+
 '<h2>Then the logic</h2><p>Once the frame is accepted, the personas fill in the logic: product, revenue, operations, the animals and the dopamine, marketing, and the CFO.</p>'+meetnav('ceo');
}
function vCpo(){
 return steps('cpo')+'<div class="persona">CPO · product</div><h1>How everything was built, and why owning a niche matters</h1>'+
 '<div class="say"><p>How everything was built: products are reverse engineered from the customer. Empathy-based "what\'s in it for me" customer journey mapping, then design thinking, and only then products and services.</p><p>Why owning a niche or two matters: they are dominoes. It does not matter which niche. Each niche has different money, but it does not matter which one is which.</p><p>Own one niche, you have a belt, you are a champ. We have at least two or three belts. If you are a challenger in three weight classes, you are a champ.</p></div>'+
 '<h2>The belts, with the proof</h2><div class="grid"><div class="card click" data-go="lists" data-set=\'{"seg":"CDD / HOA / master-planned"}\'><div class="tile-h">Proven</div><h3>CDDs and HOAs</h3><div class="note">The buyers who showed Critters on Call was a real business. 1,940 Florida accounts.</div></div>'+
 '<div class="card click" data-go="lists" data-set=\'{"seg":"Corporate HR & events"}\'><div class="tile-h">Proven</div><h3>Corporate</h3><div class="note">10,680 Florida accounts.</div></div>'+
 '<div class="card"><div class="tile-h">Built</div><h3>#1 to #2 search rankings</h3><div class="note">Metro Jacksonville and statewide, logged-out search. 287 bookings with zero incidents. 280+ five-star reviews.</div></div></div>'+
 '<h2>Proven use cases we can speak to</h2><div class="chips">'+[['ppec','PPEC'],['vpk','VPK'],['corp','Corporate'],['cdd','CDDs'],['vpk','Daycare'],['','Family']].map(u=>u[0]?'<button class="chip" data-use="'+u[0]+'">'+u[1]+' →</button>':'<button class="chip" data-go="b2c">'+u[1]+' →</button>').join('')+'</div><p class="note">Penetration is not scaled yet. This is new business, a prototype.</p>'+
 '<h2>How it was built: the technology</h2><div class="card"><p>Search rankings, a CRM of every buyer, booking and checkout, apps, games and a prize wheel. The technology increases alone carry a replacement cost of $100,000 to $300,000+.</p><p>Progression: 2024 filed $16,200 · 2025 about $36,000 · last year, planned finish with barter and promotional value delivered, $148,000.</p></div>'+
 '<h2>Bigger products</h2><div class="say"><p>By opening the CRM this way and creating bigger products, mobile and come-here can just be revenue. If we sign people who do this work, where the money comes from is less important. Once over the hump, it only takes a deal or two.</p></div>'+
 brandTiles()+meetnav('cpo');
}
function brandTiles(){
 const keys=Object.keys(BR);
 return '<div class="grid">'+keys.map(b=>{const rows=b==='DEPT'?[]:A.filter(a=>brandFits(a,b));return '<div class="card click" data-brand="'+b+'"><div class="tile-h">'+esc(BR[b].kind)+'</div><h3>'+esc(BR[b].name)+'</h3><div class="note">'+esc(BR[b].lane)+'</div>'+(b==='DEPT'?'<div class="big">Open →</div>':'<div class="big">'+k(rows.length)+'</div><div class="note">accounts this brand fits · blended '+m(rows.reduce((s,a)=>s+(fits(a).find(f=>f.b===b)||{amt:0}).amt,0))+'</div>')+'</div>';}).join('')+
 '<div class="card gray"><div class="tile-h">Category we could own · not owned today</div><h3>Insurance</h3><div class="note">Shown as a category we have the chance to own. Not a claim that we own it.</div></div>'+
 '<div class="card gray"><div class="tile-h">Category we could own · not owned today</div><h3>Banking</h3><div class="note">Shown as a category we have the chance to own. Not a claim that we own it.</div></div></div>';
}
function vBrands(){return '<h1>Brands underneath one CRM</h1><p class="sub">Click a brand, then the use cases. Use cases sit under each problem statement.</p>'+brandTiles()+'<h2>Problem statements</h2>'+probTiles();}
function probTiles(){return '<div class="grid">'+PROB.map(p=>'<div class="card click" data-prob="'+p.id+'"><div class="tile-h">Problem statement</div><h3>'+esc(p.t)+'</h3><div class="note">'+esc(p.d)+'</div></div>').join('')+'</div>';}
function vProblems(){return '<h1>Problem statements</h1><p class="sub">"I\'m a professional programmer, but I am serviced by side hustlers." Okay, which one? You\'re a CDD one. You\'re corporate. You\'re a bar. So you\'re a bar, you\'re also a small business.</p>'+probTiles();}
function vProb(id){
 const p=PROB.find(x=>x.id===id)||PROB[0];
 if(p.b2c) return vB2C();
 return '<p><a data-go="problems">← Problem statements</a></p><div class="tile-h">Problem statement</div><h1>'+esc(p.t)+'</h1><p class="sub">'+esc(p.d)+'</p><h2>Which one? Use cases</h2><div class="grid">'+p.uses.map(u=>{const rows=A.filter(u[2]);return '<div class="card click" data-use="'+u[0]+'"><h3>'+esc(u[1])+'</h3><div class="big">'+k(rows.length)+'</div><div class="note">accounts · deals '+m(rows.reduce((s,a)=>s+a.b,0))+' · blended '+m(rows.reduce((s,a)=>s+blend(a),0))+' · '+k(rows.filter(a=>a.email&&a.addr).length)+' with email + address</div></div>';}).join('')+'</div>';
}
function vBrand(b){
 if(b==='DEPT') return vDept();
 const rows=A.filter(a=>brandFits(a,b));
 return '<p><a data-go="brands">← Brands</a></p><div class="tile-h">'+esc(BR[b].kind)+'</div><h1>'+esc(BR[b].name)+'</h1><p class="sub">'+esc(BR[b].lane)+'</p>'+
 '<div class="kpis"><div class="card kpi"><div class="l">Accounts this brand fits</div><div class="v">'+k(rows.length)+'</div></div><div class="card kpi"><div class="l">Email + address on file</div><div class="v">'+k(rows.filter(a=>a.email&&a.addr).length)+'</div></div></div>'+
 '<h2>Use cases under each problem statement</h2>'+PROB.filter(p=>!p.b2c).map(p=>'<div class="card"><b>'+esc(p.t)+'</b><div class="chips" style="margin-top:6px">'+p.uses.map(u=>{const n=A.filter(a=>u[2](a)&&brandFits(a,b)).length;return n?'<button class="chip" data-use="'+u[0]+'" data-brandf="'+b+'">'+esc(u[1])+' · '+k(n)+'</button>':'';}).join('')+'</div></div>').join('')+
 '<button class="btn orange" data-go="lists" data-set=\''+JSON.stringify({brand:b,use:''})+'\'>Open every account for this brand →</button>';
}
function vUse(id){
 const U=USE[id];if(!U)return vProblems();
 F.use=id;
 const rows=listRows();
 return '<p><a data-prob="'+U.p.id+'">← '+esc(U.p.t)+'</a></p><div class="tile-h">Use case · '+esc(U.p.t)+'</div><h1>'+esc(U.u[1])+'</h1>'+
 (id==='senior'?'<div class="box amber"><b>Senior centers are not priced at a blanket $500.</b> Where the account has its own CRM deal or past spend of $800 or more, that amount is used. Otherwise the standing path is used: monthly visits at $175 × 12 = $2,100.</div>':'')+
 (id==='bar'||id==='bar2'?'<div class="box">A bar is also a small business. Bars are matched by name (brewery, taproom, bar & grill, tavern, lounge) from the account list.</div>':'')+
 filters()+table(rows);
}
function vLists(){const rows=listRows();return '<h1>Lists · every account, with the deal next to it</h1><p class="sub">Click any row to see the contact, title, email, phone, address, the deal, and the specialties on that account.</p>'+(F.use&&USE[F.use]?'<div class="box">Filtered to use case: <b>'+esc(USE[F.use].u[1])+'</b> <button class="btn sm" data-clearuse="1">Clear</button></div>':'')+filters()+table(rows);}
function vSearch(q){F.q=q;F.use='';F.page=0;return vLists();}

function vCro(){
 return steps('cro')+'<div class="persona">CRO · revenue, distribution and go-to-market</div><h1>Distribution, go-to-market, and the pipeline</h1><p class="note">CRO before COO is the order used.</p>'+
 '<div class="say"><p>It is our third time through the order. We have the mobile seasons that we know are hot, the summer season, people we can represent, sponsorships we can sell, and custom tech work that would cost $50,000 that we could sell at 90% off in theory.</p><p>We need deals next to these accounts, and we know each and every one.</p><p>If we can see $100 million in addressable pipeline, we are not going to make a few hundred thousand dollars by accident, even at our current capacities.</p></div>'+
 pipeBlock()+
 '<h2>Third time through the order</h2><div class="grid"><div class="card click" data-go="lists" data-set=\'{"brand":"COC"}\'><h3>Hot mobile seasons</h3><div class="note">Critters on Call is mostly the mobile business. Mobile petting zoo jobs: 18 in 2024, 27 in 2025, 42 in 2026.</div></div>'+
 '<div class="card click" data-go="lists" data-set=\'{"brand":"CAMP"}\'><h3>The summer season</h3><div class="note">Camp / Summer Scholars, on the farm or hosted off site. $45K per pod.</div></div>'+
 '<div class="card click" data-brand="HS"><h3>People we can represent</h3><div class="note">Homeschool on Call, photo booth & exotics on Call, Santa on Call: $136,200–$229,700 addressable under management.</div></div>'+
 '<div class="card click" data-go="lists" data-set=\'{"seg":"Sponsorship / local business"}\'><h3>Sponsorships we can sell</h3><div class="note">1,548 Florida sponsorship / local business accounts, $1.01M annual budget.</div></div>'+
 '<div class="card click" data-go="dept"><h3>Custom tech work</h3><div class="note">Work that would cost $50,000, and could be sold at 90% off in theory. JSO pricing options are quantified on the department tile.</div></div></div>'+
 '<h2>Representation lanes</h2><table><thead><tr><th>Lane</th><th>Rate</th></tr></thead><tbody><tr><td>We build the brand from the ground up (white-label)</td><td>We keep the spread over a guaranteed floor, often 50–70%</td></tr><tr><td>They have their own business and we deliver it (list contingency)</td><td>20% of booked gross</td></tr><tr><td>Giving Retainer · Your price · they pay to be represented</td><td>1.5% of pipeline under management a year + 11%</td></tr><tr><td>Giving Covenant · barter, give back</td><td>1.5% + 12.5%</td></tr><tr><td>Local GOAT</td><td>Free, or name your price</td></tr><tr><td>Local GOAT conversion</td><td>25% of booked gross</td></tr><tr><td>Owned brands</td><td>100%</td></tr></tbody></table>'+
 '<h2>Blended budgets</h2>'+blendBlock()+
 '<h2>Click the CRM</h2>'+probTiles()+meetnav('cro');
}
function pipeBlock(){
 return '<div class="kpis"><div class="card kpi click" data-go="pipeline"><div class="l">Addressable pipeline · Florida conservative</div><div class="v">$69.24M</div><div class="s">130,347 organizations × 6 services, Florida buyer universe</div></div>'+
 '<div class="card kpi click" data-go="lists"><div class="l">Deals next to accounts in this CRM</div><div class="v">'+m(TOT.bud)+'</div><div class="s">'+k(TOT.all)+' accounts · blended across specialties '+m(TOT.blend)+'</div></div>'+
 '<div class="card kpi"><div class="l">Florida upside</div><div class="v">$223.5M</div><div class="s">Universe upside annual</div></div>'+
 '<div class="card kpi"><div class="l">Ceiling named</div><div class="v">$100M</div><div class="s">The ceiling named for addressable pipeline. Not a forecast.</div></div>'+
 '<div class="card kpi"><div class="l">Metro Jacksonville mobile pipeline</div><div class="v">$3.83M</div><div class="s">CRM: 3,471 deals across 3,468 accounts, raw</div></div>'+
 '<div class="card kpi click" data-go="operations"><div class="l">Capacity the prototype can run</div><div class="v">$3,494,625</div><div class="s">Camp pods on and off the farm + added mobile crews</div></div></div>';
}
function blendBlock(){
 return '<div class="card"><p><b>Rivertown, the illustration given:</b> budget $200K. With the current offering, maybe $15,000 to $20,000, including what is being added. Petting zoos alone, maybe only $5,000.</p>'+
 '<table><thead><tr><th>Illustration</th><th class="n">Amount</th><th class="n">Share of $200K</th></tr></thead><tbody><tr><td>Petting zoos alone</td><td class="n">$5,000</td><td class="n">2.5%</td></tr><tr><td>Current offering, including what is being added</td><td class="n">$15,000–$20,000</td><td class="n">7.5%–10%</td></tr></tbody></table>'+
 '<p><b>Rivertown in the records:</b> Rivers Edge CDD (RiverTown), FY2026 adopted budget: operating $3,365,863, all funds $7,193,183, events / holiday / lifestyle lines $145,342. Rivers Edge II and Rivers Edge III each list Special Events $30,000. The CRM deal on the RiverTown accounts is $3,772.50 (Most Booked, 5 dates). RiverTown / Rivers Edge CDD (Vesta) shows $1,554 past spend.</p>'+
 '<table><thead><tr><th>Against the recorded $145,342 events lines</th><th class="n">Amount</th><th class="n">Share</th></tr></thead><tbody><tr><td>Illustration: petting zoos alone</td><td class="n">$5,000</td><td class="n">3.4%</td></tr><tr><td>Illustration: current offering, including additions</td><td class="n">$15,000–$20,000</td><td class="n">10.3%–13.8%</td></tr><tr><td>CRM deal on the account</td><td class="n">$3,772.50</td><td class="n">2.6%</td></tr></tbody></table>'+
 '<p class="note">Partition and blend by which services can be offered, and what percentage of the total published budget could be commanded. The records differ from the $200K in the illustration, so both are shown.</p>'+
 '<div class="chips"><button class="chip" data-open="7323">Open Rivers Edge CDD (RiverTown) →</button><button class="chip" data-open="130372">Open RiverTown / Rivers Edge CDD (Vesta) →</button><a class="chip" href="'+LINKS.mother+'#blend" target="_blank">Mothership blending →</a></div></div>';
}
function vCoo(){
 return steps('coo')+'<div class="persona">COO · planning, dashboards and operations</div><h1>Planning, dashboards, operations</h1>'+
 '<div class="say"><p>Then being able to talk about the distribution, the go-to-market, the planning, the dashboards, the operations.</p></div>'+
 '<h2>Tribal knowledge: the railroad tracks</h2><div class="say"><p>We created railroad tracks for a place that was not previously navigable. You needed to be a local. We are codifying how to operate in Jacksonville.</p><p>That blueprint is IP: how to operate in these places, then staffing, then management, making money from five, six, seven ways, like Gartner. A color-by-numbers decoder ring for these markets.</p><p>We are very confident in Jacksonville. Only so much can be colored in with 1.5 people and helpers. We need a couple of people to help fill it in.</p></div>'+
 '<h2>Capacity</h2><div class="kpis"><div class="card kpi"><div class="l">Capacity the prototype can run</div><div class="v">$3,494,625</div><div class="s">One market</div></div><div class="card kpi"><div class="l">One-farm physical stack</div><div class="v">$2,985,625</div><div class="s">One line of the capacity build</div></div><div class="card kpi"><div class="l">Helper bench</div><div class="v">23</div><div class="s">Paid helpers, up to 8 gigs at once</div></div></div>'+
 '<div class="chips"><a class="chip" href="'+LINKS.mother+'#location" target="_blank">Capacity build on the mothership →</a><a class="chip" href="'+LINKS.mother+'#calc" target="_blank">Calculators →</a><button class="chip" data-go="operations">Operations silo →</button><button class="chip" data-go="plan90">90-day plan →</button></div>'+meetnav('coo');
}
function vAnn(){
 return steps('annmarie')+'<div class="persona">Ann-Marie Sheehan · co-founder of the farm with Michael</div><h1>The animals and the dopamine</h1>'+
 '<div class="say"><p>The team is Michael and Ann-Marie. Ann-Marie is co-founder of the farm. She is a STEM teacher and a mom, and the education lane exists because of her. The wedge was built around her education background, and she is the primary practitioner until teachers are recruited.</p><p>Michael is the sole founder of On Call Brands.</p></div>'+
 '<div class="grid"><div class="card click" data-go="b2c"><h3>Family journey map</h3><div class="note">From a tantrum to a $10K summer.</div></div><div class="card"><h3>Demo: the animals</h3><div class="note">Live animal demo. Do you want me to stop doing the animal stuff, or assign someone else to do it? Fine, no problem. We\'ll talk about the economics of that. The animal stuff is the first of a number of related niche categories that are not that hard to own.</div></div>'+
 '<div class="card click" data-go="lists" data-set=\'{"brand":"CAMP"}\'><h3>Camp</h3><div class="note">Summer Scholars. Ann-Marie and Michael oversee each pod.</div></div></div>'+
 '<div class="chips"><a class="chip" href="'+LINKS.fam+'" target="_blank">Moms & families journey →</a></div>'+meetnav('annmarie');
}
function vCmo(){
 return steps('cmo')+'<div class="persona">CMO light · marketing</div><h1>Marketing, leading into the CFO</h1>'+
 '<div class="grid"><div class="card"><h3>Earned media</h3><div class="big">1M</div><div class="note">Facebook views, June 14 to December 14, 53,000 engagements, 7,000 new follows. 8 unpaid TV segments.</div></div>'+
 '<div class="card"><h3>Reviews</h3><div class="big">280+</div><div class="note">Five-star reviews. 15 written organizational testimonials.</div></div>'+
 '<div class="card"><h3>Paid marketing</h3><div class="big">$1,356</div><div class="note">Paid-marketing budget, with 1.5 people.</div></div>'+
 '<div class="card"><h3>Local GOAT</h3><div class="note">Today\'s Local GOAT, sponsor a week, and Local GOAT of the Month. Free promotion package: market intelligence report, blurbs, SEO articles, cross-branded flyer and post.</div></div></div>'+
 '<button class="btn" data-go="plan90">See the 90-day plan →</button>'+meetnav('cmo');
}
function vCfo(){
 return steps('cfo')+'<div class="persona">CFO · the hard part</div><h1>The structure, the audit trail, and the ask</h1>'+
 '<div class="say"><p>We organize in this structure, in this way. We have been trying to operate this way because this is what we thought you were supposed to do.</p><p>To cover it, we created this audit trail. If you want to see an LLC that reports better than some of the publicly traded companies we have seen over the years, we are willing to do that. That is the level of scrutiny we would go to.</p></div>'+
 '<h2>The structure</h2><div class="grid2"><div class="card"><h3>Side A · charitable giving and sanctuary</h3><p>The rescue and farm-education nonprofit sits beside the company. It is not owned by the S-corp. It holds sanctuary, rehome and farm-education giving.</p></div>'+
 '<div class="card"><h3>Side B · the S-corp operating company</h3><p>Planned as a parent LLC taxed as an S-corp, with brand LLCs under it. Land stays in a separate property LLC and leases to the operating company.</p><ul class="tight"><li>Pass-through asset: owned brands, names, customer book, apps, equipment.</li><li>Contracted brand under management: owned by the talent or partner; the company earns a retainer and a percent.</li><li>Pipeline under management: opportunities in the CRM, not cash until collected.</li></ul></div></div>'+
 '<p class="note">Source: annual-report structure record, Dec 24, 2026.</p>'+
 '<h2>Stage: Transplant</h2><div class="card"><p><b>Transplant.</b> This is post-money pre-seed, and that is an advantage: we see the whole field. A transplant is a grown business, not a normal pre-seed. It can become an oak tree quickly, because it isn\'t starting from a seed.</p></div>'+
 '<h2>The questions</h2><div class="grid">'+
 '<div class="card click" data-go="lists"><h3>What are you buying?</h3><div class="note">Access to a CRM, and the CRM includes all of the addressable revenue of talent: our own brands, the label we manage, and every account with a deal next to it.</div></div>'+
 '<div class="card"><h3>What is the ask?</h3><div class="big">Raising $250K</div><div class="note">Company worth $5M+ today.</div></div>'+
 '<div class="card click" data-go="pipeline"><h3>What is it based on?</h3><div class="note">Addressable pipeline of $69.24M conservative in Florida, deals next to '+k(TOT.all)+' accounts, and capacity of $3,494,625.</div></div>'+
 '<div class="card"><h3>What are the inputs?</h3><div class="note">287 bookings with zero incidents · 210+ paying customers · about 51% repeat · 280+ five-star reviews · customer floor $88,585 paid across 187 customers · 1.5 people · $1,356 paid marketing.</div></div>'+
 '<div class="card click" data-go="operations"><h3>Why would a CFO sign off on this?</h3><div class="note">The structure is documented, the audit trail covers it, and the pipeline is mapped account by account.</div></div>'+
 '<div class="card click" data-go="plan90"><h3>Why would a CFO help sell this?</h3><div class="note">The 90-day plan: activity already in motion, and a system designed to keep feeding itself.</div></div></div>'+meetnav('cfo');
}
function vClose(){
 return steps('close')+'<div class="persona">CEO · close</div><h1>The CEO closes</h1>'+
 '<div class="say"><p>What we\'re asking you to buy into, one way or another, is a CRM filled with opportunity, under an S-corp, with plans to grow. It\'s the seed of an enterprise.</p><p>The company is worth $5M+ today. We\'re raising $250K.</p><p>Now we\'re asking you to help us ride the dragon.</p></div>'+
 linkrow()+meetnav('close');
}

// ---------- silos ----------
function vPipeline(){
 return '<h1>Addressable pipeline</h1><p class="sub">Definition: every organization in the mapped buyer universe, with a deal next to it, across the services the platform sells. It is opportunity, not cash, until collected. No close rate is applied.</p>'+pipeBlock()+
 '<div class="card"><h3>How the number is built</h3><ul class="tight"><li>Florida buyer universe, Dec 1: 130,347 organizations, conservative annual $69,237,267, upside $223,524,375, across 6 services: mobile petting zoo, Visit Us, STEM on Call, Critter Gold membership, sponsorships, MBA on Call consulting.</li><li>Metro Jacksonville: 8,514 organizations, $4.62M conservative, $12.61M upside.</li><li>This CRM holds '+k(TOT.all)+' accounts. Deals next to them sum to '+md(TOT.bud)+' on the Critters on Call budget, and '+md(TOT.blend)+' blended across specialties.</li><li>The $100 million is the ceiling named for addressable pipeline, not a forecast.</li></ul></div>'+
 '<h2>Critters on Call: real counts by organization type</h2><table><thead><tr><th>Segment</th><th class="n">Florida accounts</th><th class="n">Metro Jax</th><th class="n">Deals</th><th class="n">Email + address</th></tr></thead><tbody>'+
 SEG.map((s,i)=>{const xs=A.filter(a=>a.si===i);return '<tr data-seg="'+esc(s)+'"><td>'+esc(s)+'</td><td class="n">'+k(xs.length)+'</td><td class="n">'+k(xs.filter(a=>a.mk==='Metro Jax').length)+'</td><td class="n">'+m(xs.reduce((t,a)=>t+a.b,0))+'</td><td class="n">'+k(xs.filter(a=>a.email&&a.addr).length)+'</td></tr>';}).join('')+'</tbody></table>'+
 '<p class="note">Nonprofits: '+k(A.filter(a=>a.seg.startsWith('Foundations')).length)+' foundations & nonprofits. Churches: '+k(A.filter(a=>a.seg.startsWith('Churches')).length)+' churches / places of worship.</p>';
}
function vB2C(){
 return '<div class="tile-h">Separate tile · the bigger knot</div><h1>B2C · families and the come-here business</h1>'+
 '<div class="say"><p>I would rather systematize that. I don\'t feel like building this $300 at a time anymore. If the systems work, we remove the friction, and the come-here business takes off, and we just get $1,000 a day like it\'s supposed to be. That should be captured. The B2C should be captured that way. The camp should be included.</p></div>'+
 '<div class="kpis"><div class="card kpi"><div class="l">Come-here target</div><div class="v">$1,000 / day</div><div class="s">About $250,000 over 250 operating days</div></div><div class="card kpi"><div class="l">Contact base</div><div class="v">66,151</div><div class="s">Deduplicated contacts, 2,277 warm</div></div><div class="card kpi"><div class="l">Consumer sales on record</div><div class="v">$16,657</div><div class="s">B2C sales recorded for the year</div></div><div class="card kpi"><div class="l">Camp pod</div><div class="v">$45K</div><div class="s">Per pod, top use case for revenue next year</div></div></div>'+
 '<h2>The journey map</h2><table><thead><tr><th>Moment</th><th>What meets it</th><th class="n">Price</th></tr></thead><tbody>'+
 '<tr><td>A tantrum</td><td>A safe Critter Gold game resets the moment.</td><td class="n">Free</td></tr><tr><td>A weekend outing</td><td>Farm tour, Mommy & Me, Critter Gold, a STEM kit.</td><td class="n">$25–$50</td></tr><tr><td>A birthday or Bunny Haven</td><td>We come to the yard and run the hour.</td><td class="n">$235–$499</td></tr><tr><td>A community season</td><td>CDD, HOA, school and senior plans across the year.</td><td class="n">$1K–$5K</td></tr><tr><td>A sudden disruption</td><td>Mobile goats come to the family on the day everything falls apart.</td><td class="n">About $2K</td></tr><tr><td>The whole summer</td><td>A $10K summer. Family path: more than $10K a year.</td><td class="n">Up to $10K</td></tr></tbody></table>'+
 '<p>The ladder: $5 STEM kits, $10 so they come here, a $500 birthday, a $10,000 tutoring package, a $20,000 camp.</p>'+
 '<div class="chips"><a class="chip" href="'+LINKS.fam+'" target="_blank">Moms & families journey map →</a><a class="chip" href="'+LINKS.mother+'#b2c" target="_blank">Mothership B2C →</a></div>'+
 '<p class="note">B2C is a separate path from the B2B pipeline and is not added into the B2B totals.</p>';
}
function vDept(){
 return '<p><a data-go="brands">← Brands</a></p><div class="tile-h">Custom tech · planned</div><h1>Department recruiting, career and promotion-test apps</h1>'+
 '<div class="say"><p>Maybe we solve a problem for cheap or free for someone. Same thing as the JSO thing. If JSO doesn\'t have an app, probably their firefighters don\'t have an app, right? And does Tampa have an app? Does Ocala have an app? There is a limitless amount to fish in.</p></div>'+
 '<h2>What the search found</h2><table><thead><tr><th>Department</th><th>App found</th><th>Recruiting, career or lieutenant-test app</th></tr></thead><tbody>'+
 '<tr><td>Jacksonville Sheriff\'s Office (JSO)</td><td>No official JSO app found in App Store or Google Play searches.</td><td>None found. JSO careers run through recruiter email and phone.</td></tr>'+
 '<tr><td>Jacksonville Fire and Rescue (JFRD)</td><td>Yes, staff apps: "JFRD App" (medical protocol app for employees, updated Oct 15, 2026) and "JFRD Inspection" (hydrant inspection).</td><td>No recruiting, career or promotion-test app found.</td></tr>'+
 '<tr><td>Tampa Police Department</td><td>Yes: "Tampa PD" (anonymous tips, crime alerts, web and social content).</td><td>No recruiting, career or lieutenant-test app found.</td></tr>'+
 '<tr><td>Tampa Fire Rescue</td><td>"Tampa Alerting" (911 emergency notifications for the city).</td><td>No recruiting or career app found.</td></tr>'+
 '<tr><td>Ocala Police Department</td><td>City of Ocala publishes "Ocala Strong", a mental-health and peer-support resource app. Not confirmed as a police app.</td><td>No recruiting, career or lieutenant-test app found.</td></tr>'+
 '<tr><td>Ocala Fire Rescue</td><td>No department app found in search.</td><td>No recruiting or career app found.</td></tr></tbody></table>'+
 '<p class="note">Searched Dec 26, 2026, plus the Dec 24 department app scan. "None found" is not proof that no app exists. Promotion-test prep apps found in search (RankUp, NextRank, Flip Pro for NYPD) are third-party, not department apps.</p>'+
 '<h2>JSO / custom tech pricing, quantified</h2><table><thead><tr><th>Option</th><th>Documented value</th><th>Note</th></tr></thead><tbody>'+
 '<tr><td>Value of the work</td><td>$25,000–$40,000</td><td>What the work was valued at.</td></tr>'+
 '<tr><td>Tied to giving</td><td>Not priced</td><td>Considered. The open question is whether tying it to giving cheapens it.</td></tr>'+
 '<tr><td><b>Recommended: $40,000, with more included</b></td><td>$40,000</td><td>Top of the documented value, with more included.</td></tr></tbody></table>'+
 '<p class="note">An offshore build might cost $10,000 to $15,000. That is a cost comparison, not the offer.</p>'+
 '<div class="chips"><a class="chip" href="'+LINKS.jso+'" target="_blank">JSO Career Prep →</a><a class="chip" href="'+LINKS.jobs+'" target="_blank">Department app pipeline →</a></div>';
}
function vEnable(){
 return '<div class="tile-h">Silo · enablement</div><h1>Enablement</h1><p class="sub">How the team sells, inside the same CRM.</p><div class="grid">'+
 '<div class="card click" data-go="ceo"><h3>The frame and the objection handler</h3></div><div class="card click" data-go="open"><h3>The meeting, persona by persona</h3></div>'+
 '<div class="card"><h3>Calculators</h3><div class="note">Summer Scholars, pricing, helper pay, seller pricing.</div><a href="'+LINKS.mother+'#calc" target="_blank">Open →</a></div>'+
 '<div class="card"><h3>Partner economics</h3><a href="'+LINKS.partner+'" target="_blank">Open →</a></div>'+
 '<div class="card"><h3>Short sign-off talk tree</h3><a href="'+LINKS.tree+'" target="_blank">Open →</a></div>'+
 '<div class="card"><h3>Blind leading questions</h3><a href="../blind-leading-questions/" target="_blank">Open →</a></div></div>';
}
function vOps(){
 return '<div class="tile-h">Silo · operations</div><h1>Operations</h1><div class="kpis"><div class="card kpi"><div class="l">Capacity the prototype can run</div><div class="v">$3,494,625</div></div><div class="card kpi"><div class="l">One-farm physical stack</div><div class="v">$2,985,625</div></div><div class="card kpi"><div class="l">Helper bench</div><div class="v">23 paid helpers</div><div class="s">Up to 8 gigs at once</div></div><div class="card kpi"><div class="l">Customers on the ledger</div><div class="v">187</div><div class="s">$88,585 paid</div></div></div>'+
 '<div class="chips"><a class="chip" href="'+LINKS.mother+'#location" target="_blank">Capacity build →</a><a class="chip" href="'+LINKS.mother+'#forecast" target="_blank">2027 forecast →</a><button class="chip" data-go="plan90">90-day plan →</button></div>'+
 '<h2>Audit trail</h2><div class="card"><p>To cover the structure, we created this audit trail. Barter is recorded at fair value, and the costs of those animals are tracked against it, so the reporting is audit-ready.</p></div>';
}
function vCaps(){
 return '<div class="tile-h">Silo · capabilities</div><h1>Capabilities</h1><div class="grid">'+
 [['Mobile animal experiences','Critters on Call, mostly the mobile business.'],['Come-here and camp','Visit Us, Summer Scholars, pods on and off the farm.'],['Recurring STEM','Kits and teletutoring, sent anywhere in Florida.'],['Talent management and label','Sign, vet and manage local talent under On Call brands.'],['Sponsorship and giving','Giving Retainers, Local GOAT, sponsored visits.'],['Custom tech','Apps, recruiting sites and launch plans. JSO Career Prep.']].map(c=>'<div class="card"><h3>'+c[0]+'</h3><div class="note">'+c[1]+'</div></div>').join('')+
 '<div class="card click" data-go="dept"><h3>Department apps</h3><div class="note">JSO, firefighters, Tampa, Ocala: what the search found, and the pricing options.</div></div>'+
 '<div class="card"><div class="tile-h">Category we could own · not owned today</div><h3>Insurance</h3></div><div class="card"><div class="tile-h">Category we could own · not owned today</div><h3>Banking</h3></div></div>'+
 '<h2>Planned work and low-hanging fruit for signing people</h2><div class="card"><ul class="tight"><li>Sign the next talent: face painter, acoustic guitarist, trivia host.</li><li>After-school app for schools.</li><li>Department recruiting and career prep apps.</li><li>Resellers and Amazon sellers: sign them, market for them, do the blog. The system is designed to keep feeding itself.</li><li>Teachers are everywhere, and STEM kits can be sent everywhere. That is pipeline.</li></ul></div>';
}
function vTags(){
 const t=[['foot','Footprint in other states',TOT.foot],['zip','Multi-zip within Florida',TOT.multizip],['multi','3+ specialties on the account',A.filter(a=>fits(a).filter(f=>f.amt>0).length>=3).length],['bar','Bars',A.filter(a=>a.bar).length]];
 return '<div class="tile-h">Silo · tags & attributes</div><h1>Tags & attributes</h1><div class="grid">'+t.map(x=>'<div class="card click" data-go="lists" data-set=\''+JSON.stringify({tag:x[0],use:''})+'\'><h3>'+x[1]+'</h3><div class="big">'+k(x[2])+'</div></div>').join('')+
 '<div class="card click" data-go="lists" data-set=\'{"stage":"cust","use":""}\'><h3>Customers</h3><div class="big">'+k(A.filter(a=>a.fl&1).length)+'</div></div><div class="card click" data-go="lists" data-set=\'{"stage":"win","use":""}\'><h3>Winback</h3><div class="big">'+k(A.filter(a=>a.fl&2).length)+'</div></div>'+
 '<div class="card click" data-go="lists" data-set=\'{"contact":"both","use":""}\'><h3>Email + address on file</h3><div class="big">'+k(TOT.both)+'</div></div><div class="card"><h3>Florida zip codes on file</h3><div class="big">'+k(TOT.zip)+'</div></div></div>'+
 '<h2>Multi-state footprint, and multi-zip within Florida</h2><div class="box blue">Obvious growth is in Florida. Teachers are everywhere. STEM kits can be sent everywhere. That is pipeline. People who resell, and Amazon sellers: is there a way to sign them, market for them, do the blog? The system should be designed to keep feeding itself.</div>'+
 '<p class="note">Footprint in other states is shown only where the major-account scenarios record documents it. Multi-zip counts organizations with the same name on file in more than one Florida zip code.</p><a href="'+LINKS.major+'" target="_blank">Major-account scenarios →</a>';
}
function vStd(){
 return '<div class="tile-h">Upside tile · standards</div><h1>We are the standard</h1>'+
 '<div class="say"><p>Codify at the highest level that we are the standard on these things, so if a buyer does not buy from us, the other supplier should meet those standards.</p><p>A peace-of-mind mandate from up high, aimed at tribalism and favoritism at low levels.</p><p>The truth, naming no names: most people have been a dream to work with, but a few places do not realize they are dealing with state funds, hire friends, or cut corners.</p><p>The product was made for them, designed for them, validated by their people. Compliance at that level.</p></div>'+
 '<div class="card"><h3>The standard</h3><p>Insured, reviewed, repeat-booked, and documented. Proof: 287 bookings with zero incidents, 36 repeat venues, about 51% repeat rate, and written reviews from CDD and HOA community managers.</p></div>';
}
function vPlan(){
 return '<div class="tile-h">90-day plan</div><h1>Why this works in the next 90 days</h1>'+
 '<p class="sub">Based on 2026 activity and growth from the marketing, the ad spend, and the memberships given out.</p>'+
 '<div class="grid"><div class="card"><h3>People like the goats</h3><p>People like the goats but have not all called yet. We handed out hundreds, probably a thousand chips, and thousands more cards.</p></div>'+
 '<div class="card"><h3>The tail on SEO</h3><p>#1 to #2 search rankings in metro Jacksonville and statewide, logged-out. The pages keep working after they are published.</p></div>'+
 '<div class="card"><h3>The tail on reviews</h3><p>280+ five-star reviews and 15 written organizational testimonials keep selling after the event.</p></div>'+
 '<div class="card"><h3>Growth in mobile jobs</h3><p>Mobile petting zoo jobs: 18 in 2024, 27 in 2025, 42 in 2026. 2026 planned finish $148,000, from 1.5 people.</p></div>'+
 '<div class="card"><h3>Distribution</h3><p>Facebook and other channels: 1 million Facebook views, 53,000 engagements, 7,000 new follows (June 14 to December 14). A free cartoon on YouTube if video can go past short clips.</p></div>'+
 '<div class="card"><h3>Direct outreach, managed</h3><p>Direct outreach is paced so it does not overwhelm the servers. '+k(TOT.both)+' accounts have an email and address on file to work in batches.</p></div></div>'+
 '<p class="note">Documented 2026 activity only. Chip and card counts are as stated: hundreds, probably a thousand chips, and thousands more cards.</p>';
}

// ---------- routing ----------
const NAV=[['Meeting',MEET],['CRM silos',[['lists','Lists'],['brands','Brands'],['problems','Problem statements'],['enablement','Enablement'],['operations','Operations'],['capabilities','Capabilities'],['tags','Tags & attributes'],['b2c','B2C · the bigger knot'],['pipeline','Addressable pipeline'],['plan90','90-day plan'],['standards','Standards'],['dept','Department apps & JSO pricing']]]];
let CUR='open';
function nav(){$('#nav').innerHTML=NAV.map(g=>'<div class="sec">'+g[0]+'</div>'+g[1].map(s=>'<a data-go="'+s[0]+'" class="'+(s[0]===CUR?'on':'')+(g[0]==='Meeting'?' sub':'')+'">'+s[1]+'</a>').join('')).join('');}
function route(){
 const h=(location.hash||'#open').slice(1);const [v,arg]=h.split('/');
 CUR=v;let html='';
 if(v==='open')html=vOpen();else if(v==='ceo')html=vCeo();else if(v==='cpo')html=vCpo();else if(v==='cro')html=vCro();else if(v==='coo')html=vCoo();else if(v==='annmarie')html=vAnn();else if(v==='cmo')html=vCmo();else if(v==='cfo')html=vCfo();else if(v==='close')html=vClose();
 else if(v==='lists')html=vLists();else if(v==='brands')html=vBrands();else if(v==='brand')html=vBrand(arg);else if(v==='problems')html=vProblems();else if(v==='prob')html=vProb(arg);else if(v==='use')html=vUse(arg);
 else if(v==='b2c')html=vB2C();else if(v==='pipeline')html=vPipeline();else if(v==='dept')html=vDept();else if(v==='enablement')html=vEnable();else if(v==='operations')html=vOps();else if(v==='capabilities')html=vCaps();else if(v==='tags')html=vTags();else if(v==='standards')html=vStd();else if(v==='plan90')html=vPlan();
 else if(v==='search')html=vSearch(decodeURIComponent(arg||''));
 else html=vOpen();
 if(v!=='use'&&v!=='lists'&&v!=='search')F.use='';
 $('#main').innerHTML=html+'<p class="note" style="margin-top:30px">On Call Brands · stage: <b>Transplant</b> · company worth $5M+ today · raising $250K. Pipeline figures are addressable opportunity, not cash. Contacts, emails and addresses come from the records; a missing field says not on file.</p>';
 nav();window.scrollTo(0,0);
}
function go(h){if(location.hash==='#'+h)route();else location.hash=h;}
document.addEventListener('click',e=>{
 const t=e.target.closest('[data-go],[data-i],[data-f],[data-sort],[data-use],[data-brand],[data-prob],[data-open],[data-seg],[data-clearuse],#prev,#next,#dx,#mask,#meetBtn');
 if(!t)return;
 if(t.id==='dx'||t.id==='mask'){closeD();return;}
 if(t.id==='meetBtn'){go('open');return;}
 if(t.dataset.open){openA(+t.dataset.open);return;}
 if(t.dataset.i!==undefined&&t.closest('tbody')){openA(+t.dataset.i);return;}
 if(t.dataset.seg){F.seg=t.dataset.seg;F.use='';F.page=0;go('lists');return;}
 if(t.dataset.clearuse){F.use='';F.page=0;route();return;}
 if(t.dataset.use){F.page=0;F.brand=t.dataset.brandf||'ALL';go('use/'+t.dataset.use);return;}
 if(t.dataset.brand){go('brand/'+t.dataset.brand);return;}
 if(t.dataset.prob){go('prob/'+t.dataset.prob);return;}
 if(t.dataset.f){const f=t.dataset.f;F[f]=t.dataset.v;F.page=0;route();return;}
 if(t.dataset.sort){const s=t.dataset.sort;if(F.sort===s)F.dir=-F.dir;else{F.sort=s;F.dir=(s==='n'||s==='c')?1:-1;}route();return;}
 if(t.id==='prev'){F.page=Math.max(0,F.page-1);route();return;}
 if(t.id==='next'){F.page++;route();return;}
 if(t.dataset.go){if(t.dataset.set){Object.assign(F,JSON.parse(t.dataset.set));F.page=0;}go(t.dataset.go);return;}
});
document.addEventListener('input',e=>{
 if(e.target.id==='lq'){F.q=e.target.value;F.page=0;const pos=e.target.selectionStart;route();const x=$('#lq');if(x){x.focus();x.setSelectionRange(pos,pos);}}
});
$('#gq').addEventListener('keydown',e=>{if(e.key==='Enter'){go('search/'+encodeURIComponent(e.target.value));}});
window.addEventListener('hashchange',route);
route();
})();