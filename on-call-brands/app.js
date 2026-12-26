(function(){
const D=window.OCB;
const $=s=>document.querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const k=n=>(+n||0).toLocaleString();
const m=n=>{n=+n||0;const a=Math.abs(n);if(a>=1e6)return '$'+(n/1e6).toFixed(2).replace(/\.?0+$/,'')+'M';if(a>=1e4)return '$'+Math.round(n/1e3)+'K';return '$'+Math.round(n).toLocaleString();};
const md=n=>'$'+Math.round(+n||0).toLocaleString();
const COPY=['Orlando','Tampa Bay','South Florida','Daytona','Gainesville','Tallahassee'];
const SEG=D.segs;
const A=D.rows.map((r,i)=>({i,n:r[0],seg:SEG[r[1]],city:D.cities[r[2]],county:D.counties[r[3]],mk:D.mk[r[4]],b:(SEG[r[1]].startsWith('CDD')&&Math.max(r[10]||0,r[14]||0)>r[5])?Math.max(r[10]||0,r[14]||0):r[5],b0:r[5],lo:r[6],hi:r[7],sz:r[8],st:r[9],crm:r[10],role:D.roles[r[11]],fl:r[12],fb:r[13],spend:r[14],person:r[17]===2?D.people[r[15]]:'',prole:r[17]===2?D.proles[r[16]]:'',named:r[17]===2}));
const isCopy=a=>COPY.includes(a.mk);
const isHOA=a=>a.seg.startsWith('CDD')&&/\bhoa\b|homeowners|home owners|association/i.test(a.n)&&!/\bcdd\b|community development district/i.test(a.n);
const isCDD=a=>a.seg.startsWith('CDD')&&/\bcdd\b|community development district|stewardship district/i.test(a.n);
const BR={
 COC:{name:'Critters on Call',kind:'Owned · represented now'},
 STEM:{name:'STEM on Call · kits + teletutoring',kind:'Owned'},
 CAMP:{name:'Camp / Summer Scholars (farm or host venue)',kind:'Owned · come-here and hosted'},
 VIS:{name:'Sheehan Homestead Visit Us',kind:'Venue · 100% family, host fees to the farm'},
 MBA:{name:'MBA on Call · funding the giving',kind:'Owned · consulting + sponsor-funded programs'},
 HS:{name:'Homeschool on Call',kind:'Verbal · under management'},
 PB:{name:'Photo booth & exotics on Call',kind:'Verbal · under management'},
 SANTA:{name:'Santa on Call · summer listings',kind:'Verbal · under management'},
 FP:{name:'Face painter',kind:'Extrapolation · not signed'},
 GUIT:{name:'Acoustic guitarist',kind:'Extrapolation · not signed'},
 TRIV:{name:'Trivia host',kind:'Extrapolation · not signed'},
 GOLD:{name:'Critter Gold membership (B2C)',kind:'Owned · consumer'}
};
const EXTRA=['FP','GUIT','TRIV'];
function fits(a){
 const g=a.seg, out=[];
 out.push({b:'COC',amt:a.b,why:'Animal experience budget: segment range from the Florida buyer universe, moved toward the top of the range when a public size signal is on record.'});
 if(/schools|VPK|Homeschool|Libraries|PPEC|CDD|Parks|Colleges/.test(g)) out.push({b:'STEM',amt:499,why:'Modeled: one teletutoring semester seat at $499, or about ten $50 STEM kits.'});
 if(/VPK|schools|Homeschool|CDD|Churches|Parks/.test(g)) out.push({b:'CAMP',amt:/CDD|Churches/.test(g)?5000:2500,why:/CDD|Churches/.test(g)?'Modeled: host-venue camp week. One Summer Scholars cohort is 10 campers × $100 a child-day × 5 days = $5,000 a week; a CDD clubhouse or church basement can host it.':'Modeled: camp seats or a camp day for the group, about half a cohort-week.'});
 if(/VPK|schools|Homeschool|Libraries|Churches/.test(g)) out.push({b:'VIS',amt:300,why:'Modeled: one group Visit Us trip at about $300 (the homeschool-group anchor in the universe).'});
 if(/Corporate|Sponsorship|Foundations|Colleges|Golf|CDD/.test(g)) out.push({b:'MBA',amt:a.fb?Math.min(a.fb,30000):3000,why:a.fb?'Funded-budget record: this sponsor publicly paid '+md(a.fb)+' for a sponsorship tier'+(a.fb>30000?', counted here at a $30,000 cap':'')+'. Giving Retainer tiers are $1,000, $2,500 and $5,000 a month.':'Modeled: entry Giving Retainer at $1,000 a month for one quarter ($3,000), funding community programs through MBA on Call.'});
 if(/Homeschool|VPK|Private|Churches|Libraries/.test(g)) out.push({b:'HS',amt:/Homeschool/.test(g)?4200:1200,why:/Homeschool/.test(g)?'Modeled from the homeschool partner record: one two-day-year seat at $4,200.':'Modeled: enrichment seats or a co-op class block.'});
 if(/CDD|Churches|Parks|Fairs|Golf|Hotels|Senior centers|Corporate|Sponsorship|Foundations|Colleges|schools/.test(g)) out.push({b:'PB',amt:600,why:'Modeled placeholder: photo booth and exotics add-on per event season. Patrick\'s rate card is not on record.'});
 if(/CDD|Churches|Parks|Fairs|Golf|Hotels|Senior centers|VPK|schools|Corporate/.test(g)) out.push({b:'SANTA',amt:1600,why:'Modeled: one Christmas-in-July Santa date, 4 hrs × $400 (Santa site rate).'});
 if(/CDD|Churches|Parks|Fairs|Golf|Hotels|Senior centers|VPK|schools|Corporate/.test(g)){out.push({b:'FP',amt:300,why:'Extrapolation: one face-painter event add-on. No signed rate on record.'});out.push({b:'GUIT',amt:400,why:'Extrapolation: one acoustic set. No signed rate on record.'});}
 if(/CDD|Senior living|Senior centers|Corporate|Golf|Churches|Colleges/.test(g)) out.push({b:'TRIV',amt:350,why:'Extrapolation: one trivia night. No signed rate on record.'});
 if(/Churches|CDD|Homeschool|Corporate/.test(g)) out.push({b:'GOLD',amt:0,why:'B2C path: families reached through this organization can join Critter Gold.'});
 return out;
}
function brandAmt(a,brand){
 if(brand==='ALL') return fits(a).filter(f=>!EXTRA.includes(f.b)).reduce((s,f)=>s+f.amt,0);
 const f=fits(a).find(x=>x.b===brand); return f?f.amt:0;
}
function brandFits(a,brand){ if(brand==='ALL') return true; return fits(a).some(x=>x.b===brand && (x.amt>0||brand==='GOLD')); }
const F={brand:'ALL',geo:'FL',market:'',seg:'ALL',fc:'floor',q:'',contact:'all',sort:'rank',dir:-1,page:0};
const PER=50;
const GEOS={FL:'All Florida',JAX:'Metro Jacksonville',COPY:'Copycat CDD markets',OTHER:'Rest of Florida + unassigned'};
function geoOk(a){
 if(F.geo==='FL') return true;
 if(F.geo==='JAX') return a.mk==='Metro Jax';
 if(F.geo==='COPY') return isCopy(a) && (!F.market || a.mk===F.market);
 if(F.geo==='OTHER') return a.mk==='Rest of Florida'||a.mk==='Unassigned county';
 return true;
}
function segOk(a){
 if(F.seg==='ALL') return true;
 if(F.seg==='CDDONLY') return isCDD(a);
 if(F.seg==='HOAONLY') return isHOA(a);
 if(F.seg==='PROVEN') return a.seg.startsWith('CDD')||a.seg.startsWith('Corporate');
 return a.seg===F.seg;
}
function filtered(){
 const q=F.q.trim().toLowerCase();
 return A.filter(a=>geoOk(a)&&segOk(a)&&brandFits(a,F.brand)&&(F.contact==='all'||(F.contact==='named')===a.named)&&(!q||a.n.toLowerCase().includes(q)||a.city.toLowerCase().includes(q)||a.person.toLowerCase().includes(q)));
}
const FC={
 floor:{name:'Bare minimum floor',v:250000,d:'2027 Plan B low: no outside capital, one crew plus the helper bench. Capacity × price, not past results.'},
 mvp:{name:'MVP',v:400000,d:'2027 Plan B base: the bootstrap MVP brands (Critters on Call, STEM on Call, Sheehan Homestead venue) at base execution.'},
 weighted:{name:'Weighted forecast',v:625000,d:'Midpoint of the self-funded base ($400K) and the funded base ($800K) for 2027.'},
 addr:{name:'Full addressable',v:69237267,d:'Florida conservative annual opportunity, 130,347 organizations, 6 services.'}
};
const TABS=[['home','Mothership'],['pipeline','Pipeline'],['forecast','2027 forecast'],['cdd','CDDs'],['brands','Brands under management'],['blend','Blending'],['location','Single-location stack'],['calc','Calculators'],['pitch','Pitch story'],['allies','JSO & local business path'],['b2c','B2C'],['sources','The work behind it']];
let TAB='home';
function nav(){$('#tabs').innerHTML=TABS.map(t=>'<a data-t="'+t[0]+'" class="'+(TAB===t[0]?'on':'')+'">'+t[1]+'</a>').join('');}
document.addEventListener('click',e=>{
 const t=e.target.closest('[data-t]'); if(t){TAB=t.dataset.t;history.replaceState(null,'','#'+TAB);render();window.scrollTo(0,0);return;}
 const go=e.target.closest('[data-go]'); if(go){TAB=go.dataset.go; if(go.dataset.set){Object.assign(F,JSON.parse(go.dataset.set));F.page=0;} history.replaceState(null,'','#'+TAB);render();window.scrollTo(0,0);return;}
 const row=e.target.closest('tr[data-i]'); if(row){openAcct(+row.dataset.i);return;}
 const bar=e.target.closest('[data-seg]'); if(bar){F.seg=bar.dataset.seg;F.page=0;TAB='pipeline';render();return;}
 const fc=e.target.closest('[data-fc]'); if(fc){F.fc=fc.dataset.fc;render();return;}
});
$('#gq').addEventListener('keydown',e=>{if(e.key==='Enter'){F.q=e.target.value;F.page=0;TAB='pipeline';render();}});
function render(){nav();const f={home:vHome,pipeline:vPipeline,forecast:vForecast,cdd:vCDD,brands:vBrands,blend:vBlend,location:vLocation,calc:()=>window.OCB_CALC.render(),pitch:vPitch,allies:vAllies,b2c:vB2C,sources:vSources}[TAB]||vHome;f();$('#main').insertAdjacentHTML('beforeend',footer());}
function footer(){return '<p class="note" style="margin-top:28px">On Call Brands · stage: <b>Transplant</b> · company worth $5M+ today · raising $250K. Pipeline figures are addressable opportunity, not cash. Account budgets are modeled from the Florida buyer universe segment ranges and public size signals; see The work behind it.</p>';}
function who(a){return a.named?esc(a.person)+(a.prole?'<div class="small">'+esc(a.prole)+'</div>':''):'<span class="gen">General inbox</span>'+(a.role&&!/main line|general inbox/i.test(a.role)?'<div class="small">Ask for: '+esc(a.role)+'</div>':'');}
function dept(t,d,go,set){return '<div class="card dept" data-go="'+go+'" data-set=\''+JSON.stringify(set)+'\'><h3>'+t+'</h3><div class="small">'+d+'</div></div>';}
function vHome(){
 const named=A.filter(a=>a.named).length;
 $('#main').innerHTML='<h1>On Call Brands</h1>'+
 '<p class="sub">A technology-enabled community services platform for brand enhancement and talent management. The petting zoo was the wedge. The mothership holds every brand, every department and every budget that can buy from them, across metro Jacksonville and Florida. Stage: <b>Transplant</b>. A 914 and a 904, a multi-category owner in Jacksonville and Florida.</p>'+
 '<div class="story"><b class="q">"I need help converting this pipeline. What pipeline? This pipeline."</b> <a data-go="pipeline" data-set=\'{"brand":"COC","geo":"FL","seg":"ALL"}\'>Open the Critters on Call pipeline →</a></div>'+
 '<div class="kpis">'+Object.entries(FC).map(([key,f])=>'<div class="card kpi '+(F.fc===key?'on':'')+'" data-fc="'+key+'"><div class="l">'+f.name+'</div><div class="v">'+m(f.v)+'</div><div class="d">'+f.d+'</div></div>').join('')+'</div>'+
 '<div>'+fcDetail()+'</div>'+
 '<h2>All company, all department</h2><div class="grid3">'+
 dept('Critters on Call · mobile B2B','Every church, CDD, HOA, school, VPK, senior center and corporate budget that can buy an animal experience.','pipeline',{brand:'COC',geo:'FL',seg:'ALL'})+
 dept('CDDs and HOAs · proven','The buyers who showed Critters on Call was a real business.','cdd',{})+
 dept('Corporate · proven','Family days, employee events, sponsorships and Giving Retainers.','pipeline',{brand:'COC',seg:'Corporate HR & events',geo:'FL'})+
 dept('Education · STEM on Call','Schools, VPK, STEM kits at $50, teletutoring at $499 a semester.','pipeline',{brand:'STEM',geo:'FL',seg:'ALL'})+
 dept('Camp · Summer Scholars','On the farm, or hosted at a CDD clubhouse, a church basement or a failing arcade.','pipeline',{brand:'CAMP',geo:'FL',seg:'ALL'})+
 dept('Venue · Sheehan Homestead Visit Us','Come-here business: tours, classes, retreats, Hipcamp stays. Stays 100% family.','location',{})+
 dept('MBA on Call · funding the giving','Sponsors fund community programs; consulting and apps come with it.','pipeline',{brand:'MBA',geo:'FL',seg:'ALL'})+
 dept('Brands under management','Homeschool on Call, photo booth & exotics on Call, Santa on Call summer listings.','brands',{})+
 dept('B2C distribution','Critter Gold, Stead Spin, Facebook reach, warm contacts. Kept to the side.','b2c',{})+
 '</div><h2>Adjustable pipeline views</h2><div class="frow">'+
 [['Just Critters on Call · Florida',{brand:'COC',geo:'FL',seg:'ALL',market:''}],['Critters on Call · metro Jacksonville',{brand:'COC',geo:'JAX',seg:'ALL',market:''}],['Every CDD in metro Jacksonville',{brand:'ALL',geo:'JAX',seg:'CDDONLY',market:''}],['Every CDD and HOA in metro Jacksonville',{brand:'ALL',geo:'JAX',seg:'CDD / HOA / master-planned',market:''}],['Copycat CDD markets',{brand:'ALL',geo:'COPY',seg:'CDD / HOA / master-planned',market:''}],['Proven use cases: CDD, HOA, corporate',{brand:'COC',geo:'FL',seg:'PROVEN',market:''}]].map(x=>'<button class="chip" data-go="pipeline" data-set=\''+JSON.stringify(x[1])+'\'>'+x[0]+'</button>').join('')+
 '<button class="chip" data-go="forecast">Amount commandable with current offerings</button></div>'+
 '<h2>Contacts</h2><p class="sub">'+k(named)+' of '+k(A.length)+' accounts have a named decision-maker on record (lifestyle director, activities director, principal, pastor, center director, owner, or the principal officer on the IRS filing). The other '+k(A.length-named)+' are marked <span class="gen">General inbox</span>. Names and roles only; no emails or phone numbers are published.</p>';
}
function fcDetail(){
 const f=F.fc;
 if(f==='floor') return '<div class="card"><h3>How the $250,000 bare minimum is built (2027, self-funded)</h3>'+
 '<div class="lane"><b>Line</b><b class="n">Low</b><b></b></div>'+
 '<div class="lane"><span>Mobile events and senior route (about $600 average ticket)</span><span class="n">$132,000</span><span>mobile</span></div>'+
 '<div class="lane"><span>Visit Us, on-site come-here business</span><span class="n">$50,000</span><span>come-here</span></div>'+
 '<div class="lane"><span>Summer Scholars (1 cohort = $50,000) and break programs</span><span class="n">$35,000</span><span>camp</span></div>'+
 '<div class="lane"><span>Sponsors and Giving Retainers</span><span class="n">$16,000</span><span></span></div>'+
 '<div class="lane"><span>Consulting and expert networks</span><span class="n">$10,000</span><span></span></div>'+
 '<div class="lane"><span>Memberships, kits, store and merch</span><span class="n">$7,000</span><span></span></div>'+
 '<div class="lane"><b>Bare minimum floor</b><b class="n">$250,000</b><b></b></div>'+
 '<p class="note">Camp + mobile + come-here alone are $217,000. The floor is built from capacity and price, not from past results. It reflects 1.5 people: one crew plus the helper bench, paced by cash. It also reflects the systems now in place: the CRM of 3,468 metro accounts, booking and checkout pages, the helper bench of 23 paid helpers able to cover up to 8 gigs at once, the senior route, and the camp program. Source: 2027 Plan B, investor annual report.</p></div>';
 if(f==='mvp') return '<div class="card"><h3>MVP · $400,000</h3><p>The bootstrap MVP brands run at base execution with no outside capital: mobile and senior route $198,000, Visit Us $80,000, Summer Scholars and break programs $65,000, sponsors and Giving Retainers $24,000, consulting $20,000, memberships, kits and store $13,000.</p></div>';
 if(f==='weighted') return '<div class="card"><h3>Weighted forecast · $625,000</h3><p>Midpoint of the two 2027 base cases: $400,000 self-funded and $800,000 with the $250K raise. The funded plan adds founders on payroll, second and third crews, vehicle and animal capacity, outbound across the full metro CRM, three Summer Scholars cohorts and the first copycat market.</p><p class="note">The CRM stage-weighted figure ($135K) is a probability score on deals, not the forecast, and is not used as the pipeline.</p></div>';
 return '<div class="card"><h3>Full addressable · $69.24M conservative, $223.5M upside</h3><p>130,347 Florida organizations across 6 services. Metro Jacksonville: 8,514 organizations, $4.62M conservative, $12.61M upside. Size-adjusted account budgets on this page sum to '+m(A.reduce((s,a)=>s+a.b,0))+' across '+k(A.length)+' accounts.</p></div>';
}
function vPipeline(){
 const rows=filtered();
 const amt=a=>F.brand==='ALL'?fits(a).filter(f=>f.b!=='COC').reduce((s,f)=>s+f.amt,0):brandAmt(a,F.brand);
 const tot=F.brand==='ALL'?rows.reduce((s,a)=>s+a.b,0):rows.reduce((s,a)=>s+amt(a),0);
 const named=rows.filter(a=>a.named).length;
 const chip=(f,v,l,cls)=>'<button class="chip '+(cls||'')+(F[f]===v?' on':'')+'" data-f="'+f+'" data-v="'+esc(v)+'">'+esc(l)+'</button>';
 let h='<h1>Pipeline</h1><p class="sub">Click any account to see its budget, who to ask for, and which On Call brand fits. Pipeline is opportunity, not cash.</p><div class="filters">'+
 '<div class="frow"><span class="lab">Brand</span>'+[['ALL','All On Call Brands'],['COC','Critters on Call'],['STEM','STEM on Call'],['CAMP','Camp'],['VIS','Visit Us'],['MBA','MBA on Call'],['HS','Homeschool on Call'],['PB','Photo booth & exotics'],['SANTA','Santa on Call'],['FP','Face painter*'],['GUIT','Guitarist*'],['TRIV','Trivia*']].map(b=>chip('brand',b[0],b[1])).join('')+'</div>'+
 '<div class="frow"><span class="lab">Geography</span>'+Object.entries(GEOS).map(g=>chip('geo',g[0],g[1])).join('')+(F.geo==='COPY'?COPY.map(c=>'<button class="chip alt'+(F.market===c?' on':'')+'" data-f="market" data-v="'+(F.market===c?'':c)+'">'+c+'</button>').join(''):'')+'</div>'+
 '<div class="frow"><span class="lab">Segment</span>'+[['ALL','All segments'],['PROVEN','Proven: CDD/HOA + corporate'],['CDDONLY','CDDs only'],['HOAONLY','HOAs only']].concat(SEG.map(s=>[s,s.replace(' / master-planned','').replace(' (ALF / nursing / memory / IL)','').replace(' / places of worship','')])).map(s=>chip('seg',s[0],s[1])).join('')+'</div>'+
 '<div class="frow"><span class="lab">Contact</span>'+[['all','All'],['named','Named person'],['general','General inbox']].map(c=>chip('contact',c[0],c[1])).join('')+'<input class="s" id="pq" placeholder="Search organization, city, person" value="'+esc(F.q)+'"></div></div>'+
 '<div class="kpis"><div class="card"><div class="l">Accounts in view</div><div class="v">'+k(rows.length)+'</div><div class="d">'+k(named)+' with a named person · '+k(rows.length-named)+' general inbox</div></div>'+
 '<div class="card"><div class="l">'+(F.brand==='ALL'?'Budget in view (Critters on Call basis)':esc(BR[F.brand].name)+' budget in view')+'</div><div class="v">'+m(tot)+'</div><div class="d">Annual, modeled per account. Opportunity, not cash.</div></div>'+
 '<div class="card"><div class="l">Critters on Call budget in view</div><div class="v">'+m(rows.reduce((s,a)=>s+a.b,0))+'</div><div class="d">Size-adjusted segment budgets</div></div>'+
 '<div class="card"><div class="l">Bare minimum floor</div><div class="v">$250K</div><div class="d">2027 floor, never under $200K</div></div></div>';
 const sorters={amt:(a,b)=>amt(a)-amt(b),b:(a,b)=>a.b-b.b,n:(a,b)=>a.n.localeCompare(b.n),seg:(a,b)=>a.seg.localeCompare(b.seg)};
 const rk=x=>(x.fl&1?4:0)+(x.fl&2?3:0)+(x.st>=3?2:0)+(x.named?1:0)+(x.fb?2:0);
 rows.sort((a,b)=>{ if(F.sort==='rank'){return (rk(b)-rk(a))||(amt(b)-amt(a));} return sorters[F.sort](a,b)*F.dir;});
 const pages=Math.max(1,Math.ceil(rows.length/PER)); if(F.page>=pages)F.page=pages-1;
 const view=rows.slice(F.page*PER,(F.page+1)*PER);
 h+='<table><thead><tr><th data-s="n">Organization</th><th data-s="seg">Segment</th><th>City</th><th>Market</th><th>Who to ask for</th><th>Size signal</th><th class="n" data-s="b">Critters budget</th><th class="n" data-s="amt">'+(F.brand==='ALL'?'Modeled cross-brand fit':'Brand budget')+'</th><th>Best fit</th></tr></thead><tbody>';
 view.forEach(a=>{const fs=fits(a).filter(f=>f.amt>0&&!EXTRA.includes(f.b)).sort((x,y)=>y.amt-x.amt);const best=fs[0];
  h+='<tr data-i="'+a.i+'"><td><b>'+esc(a.n)+'</b>'+(a.fl&1?' <span class="pill g">customer</span>':(a.fl&2?' <span class="pill o">winback</span>':''))+(a.st>=3?' <span class="pill b">'+D.stages[a.st]+'</span>':'')+'</td><td>'+esc(a.seg.replace(' (ALF / nursing / memory / IL)',''))+(isCDD(a)?' <span class="pill">CDD</span>':isHOA(a)?' <span class="pill">HOA</span>':'')+'</td><td>'+esc(a.city)+'</td><td>'+esc(a.mk)+'</td><td>'+who(a)+'</td><td class="small">'+esc(a.sz||'—')+'</td><td class="n">'+md(a.b)+'</td><td class="n"><b>'+md(amt(a))+'</b></td><td class="small">'+esc(best?BR[best.b].name.split(' ·')[0]:'')+'</td></tr>';});
 h+='</tbody></table><div class="pager"><button class="btn" id="prev">◀ Prev</button> Page '+(F.page+1)+' of '+k(pages)+' <button class="btn" id="next">Next ▶</button> <button class="btn" id="rank">Juiciest first</button><span>* extrapolation, not signed</span></div>';
 $('#main').innerHTML=h;
 $('#main').querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{const f=b.dataset.f;F[f]=b.dataset.v;if(f==='geo')F.market='';F.page=0;vPipeline();});
 $('#main').querySelectorAll('th[data-s]').forEach(th=>th.onclick=()=>{const s=th.dataset.s;if(F.sort===s)F.dir=-F.dir;else{F.sort=s;F.dir=s==='n'||s==='seg'?1:-1;}vPipeline();});
 $('#pq').onchange=e=>{F.q=e.target.value;F.page=0;vPipeline();};
 $('#prev').onclick=()=>{F.page=Math.max(0,F.page-1);vPipeline();};
 $('#next').onclick=()=>{F.page=Math.min(pages-1,F.page+1);vPipeline();};
 $('#rank').onclick=()=>{F.sort='rank';vPipeline();};
}
function openAcct(i){
 const a=A[i]; const fs=fits(a).sort((x,y)=>y.amt-x.amt);
 const best=fs.filter(f=>!EXTRA.includes(f.b))[0];
 let h='<h2 style="margin-top:0">'+esc(a.n)+'</h2><div>'+esc(a.seg)+(a.city?' · '+esc(a.city):'')+(a.county?' · '+esc(a.county)+' County':'')+' · '+esc(a.mk)+'</div>'+
 '<div class="props"><div>Who to ask for</div><div>'+(a.named?'<b>'+esc(a.person)+'</b>'+(a.prole?' · '+esc(a.prole):''):'<span class="gen">General inbox</span>'+(a.role&&!/main line|general inbox/i.test(a.role)?' · ask for the '+esc(a.role):''))+'</div>'+
 '<div>Critters on Call budget</div><div><b>'+md(a.b)+'</b> a year'+(a.b>a.b0?'<div class="small">Raised from the '+md(a.b0)+' segment figure to the '+((a.spend||0)>(a.crm||0)?'past spend on record':'CRM deal on this account')+', the amount commandable with current offerings.</div>':'')+'</div>'+
 '<div>Segment range</div><div>'+md(a.lo)+' conservative to '+md(a.hi)+' upside</div>'+
 '<div>Size signal</div><div>'+(a.sz?esc(a.sz)+' · placed within the segment range by size':'No public size signal on record · segment conservative used')+'</div>'+
 '<div>CRM stage</div><div>'+(a.st?D.stages[a.st]+(a.crm?' · CRM deal '+md(a.crm):''):'Not yet loaded as a metro CRM deal')+'</div>'+
 (a.spend?'<div>Past spend on record</div><div>'+md(a.spend)+'</div>':'')+
 (a.fb?'<div>Funded budget</div><div>'+md(a.fb)+' sponsorship on public record</div>':'')+
 '<div>Relationship</div><div>'+(a.fl&1?'Customer':a.fl&2?'Winback':a.fl&4?'Verify customer status':'Prospect')+'</div></div>'+
 '<h3>Which On Call brand fits</h3><table><thead><tr><th>Brand</th><th>Status</th><th class="n">Modeled amount</th></tr></thead><tbody>'+
 fs.map(f=>'<tr style="cursor:default"><td><b>'+esc(BR[f.b].name)+'</b>'+(best&&best.b===f.b?' <span class="pill g">best fit</span>':'')+'<div class="small">'+esc(f.why)+'</div></td><td class="small">'+esc(BR[f.b].kind)+'</td><td class="n">'+(f.amt?md(f.amt):'—')+'</td></tr>').join('')+
 '</tbody></table>'+
 (a.fl&16?'<p class="note"><b>Blending:</b> a Montessori or small school may have a modest Critters on Call budget, but it buys education: STEM kits, teletutoring, homeschool-style classes and camp. That is a different On Call brand with different services.</p>':'')+
 '<p class="note">Budgets are annual opportunity, not cash. Contact details are kept off this public page.</p>';
 $('#dbody').innerHTML=h; $('#drawer').classList.add('open'); $('#mask').classList.add('on');
}
function closeD(){$('#drawer').classList.remove('open');$('#mask').classList.remove('on');}
$('#dx').onclick=closeD; $('#mask').onclick=closeD;
function vForecast(){
 $('#main').innerHTML='<h1>2027 forecast, planned before the year starts</h1><p class="sub">The real forecast, built from capacity and the systems in place, not trimmed to a tax return.</p>'+
 '<div class="grid2"><div class="card"><h3>Progression</h3><table><tbody><tr><td>2024 filed</td><td class="n">$16,200</td></tr><tr><td>2025</td><td class="n">about $36,000</td></tr><tr><td>2026 cash, best documented</td><td class="n">$79,643</td></tr><tr><td>2026 planned finish, with barter and promotional value delivered</td><td class="n">$148,000</td></tr><tr><td><b>2027 bare minimum floor</b></td><td class="n"><b>$250,000</b></td></tr></tbody></table>'+
 '<p class="note">The gains built beyond invoices are catalogued at about $300,000: technology replacement cost of $100,000 to $300,000+, plus media, reviews and rankings. First-year capacity was only what one person could do. Capacity now is higher because of 23 paid helpers (up to 8 gigs at once), 8 events run in one day, and the booking, CRM and app systems. That capacity belongs in the CRM.</p></div>'+
 '<div class="card"><h3>2027 cases</h3><table><thead><tr><th>Case</th><th class="n">Self-funded</th><th class="n">With the $250K raise</th></tr></thead><tbody><tr><td>Low</td><td class="n">$250,000</td><td class="n">$450,000</td></tr><tr><td>Base</td><td class="n">$400,000</td><td class="n">$800,000</td></tr><tr><td>High</td><td class="n">$600,000</td><td class="n">$1,300,000</td></tr></tbody></table><p class="note">Weighted forecast on this page: $625,000, the midpoint of the two base cases.</p></div></div>'+
 '<h2>What fills 2027</h2><div class="grid3">'+[['SEO and search','#1 to #2 rankings on top keywords in metro Jacksonville and statewide; 43,285 impressions over 13 months.'],['Clicks and inbound','Booking pages, prize-wheel flyers and landing articles turn search into bookings.'],['Programming','Senior route, CDD and HOA calendars, school and VPK visits, churches.'],['Outreach','The full 3,468-account metro CRM, then 8,514 metro organizations and the copycat markets.'],['Spring and fall festivals','Spring break programs, fall festivals, trunk or treats, holiday events.'],['Compliance for the other lines','Entity, license, host and partner papers set before new lines scale.'],['Summer camp','Filling and mobilizing Summer Scholars, on the farm and at host venues.'],['Sponsorships','Giving Retainer tiers at $1,000, $2,500 and $5,000 a month; Local GOAT sponsors.'],['Consulting with apps','MBA on Call builds apps, recruiting sites and launch plans.'],['Giving retainers','Sponsor-funded community programs.'],['Signing new vendors','Homeschool, photo booth and exotics, Santa, then face painter, guitarist, trivia.'],['STEM kits and teletutoring','4 kits at $50 with bulk quotes; teletutoring $60 a seat-hour, $149 starter, $499 semester.']].map(x=>'<div class="card"><h3>'+x[0]+'</h3><div class="small">'+x[1]+'</div></div>').join('')+'</div>'+
 '<h2>How capacity increases</h2><div class="card"><ul><li>First year: one person, only what he could do himself.</li><li>Now: 23 paid helpers, up to 8 gigs at once, plus booking, CRM, helper app and checkout systems.</li><li>With the raise: founders on payroll, second and third crews led by the gig bench, vehicle, trailer and animal capacity so 8 gigs at once becomes the normal Saturday.</li><li>On one peak Saturday, 72+ public family events ran in the metro and the company worked 4 of them. The demand is there; the constraint is selling and crew capacity.</li></ul></div>';
}
function miniTable(rows){return '<table><thead><tr><th>Organization</th><th>City</th><th>Market</th><th>Who to ask for</th><th class="n">Critters budget</th></tr></thead><tbody>'+rows.map(a=>'<tr data-i="'+a.i+'"><td><b>'+esc(a.n)+'</b>'+(a.fl&1?' <span class="pill g">customer</span>':(a.fl&2?' <span class="pill o">winback</span>':''))+'</td><td>'+esc(a.city)+'</td><td>'+esc(a.mk)+'</td><td>'+who(a)+'</td><td class="n">'+md(a.b)+'</td></tr>').join('')+'</tbody></table>';}
function vCDD(){
 const all=A.filter(a=>a.seg.startsWith('CDD'));
 const cdd=all.filter(isCDD), hoa=all.filter(isHOA);
 const bym={}; all.forEach(a=>{bym[a.mk]=bym[a.mk]||{n:0,b:0};bym[a.mk].n++;bym[a.mk].b+=a.b;});
 const sized=all.filter(a=>/IRS revenue/.test(a.sz));
 const revSum=sized.reduce((s,a)=>s+(+a.sz.replace(/\D/g,'')),0);
 const mx=Math.max(...Object.values(bym).map(x=>x.b));
 $('#main').innerHTML='<h1>CDDs: the buyers who proved the business</h1><p class="sub">When we say addressable pipeline, we mean address it. CDDs are who showed that Critters on Call was a real business, because they were underserved.</p>'+
 '<div class="grid2"><div class="card"><h3>What a CDD is</h3><p>CDD stands for Community Development District. It is Florida nomenclature: a local special-purpose government that builds and runs a master-planned community\'s amenities, paid for by assessments on the properties in the district. Elsewhere the same buyer is an HOA, a municipality, or a community association.</p><p>In Florida, a CDD\'s budget is public money overseen by the state. Its meetings, budgets and spending are public record. That is why the vendor standard matters.</p></div>'+
 '<div class="card"><h3>How much budget CDDs have</h3><p><b>'+k(all.length)+'</b> CDD, HOA and master-planned accounts on this page, with <b>'+m(all.reduce((s,a)=>s+a.b,0))+'</b> of annual Critters on Call budget. By name, '+k(cdd.length)+' are CDDs and '+k(hoa.length)+' are HOAs or associations.</p>'+
 '<p>'+k(sized.length)+' of these accounts carry IRS revenue on the public record, totaling <b>'+m(revSum)+'</b>. That is the organizations\' revenue, the pool their event and amenity budgets come from, not a quote for events.</p>'+
 '<p>Critters on Call prices a CDD or HOA on the Most Booked plan: 5 dates, Your price $3,772.50. The universe range is $1,500 conservative to $5,000 upside a year per district. Where the CRM deal or past spend on an account is higher than its segment figure, the budget shown is that higher amount, because that is what current offerings already command there.</p></div></div>'+
 '<h2>CDD and HOA accounts by market</h2><div class="card">'+Object.entries(bym).sort((a,b)=>b[1].b-a[1].b).map(([mk,v])=>'<div class="bar" data-go="pipeline" data-set=\''+JSON.stringify({seg:'CDD / HOA / master-planned',geo:mk==='Metro Jax'?'JAX':COPY.includes(mk)?'COPY':'FL',market:COPY.includes(mk)?mk:'',brand:'ALL'})+'\'><span class="nm">'+esc(mk)+'</span><span class="t"><i style="width:'+Math.round(100*v.b/mx)+'%"></i></span><span class="v">'+k(v.n)+' · '+m(v.b)+'</span></div>').join('')+'</div>'+
 '<h2>The standard</h2><div class="card"><p>We built a product for these communities, at a standard. Most operators do a good job; not all do. When a district spends public funds, hiring a cut-rate vendor is a risk worth being careful about. The only safe way to know the vendor meets the standard is to buy from us: insured, reviewed, repeat-booked, and documented.</p><p class="note">Proof: 287 bookings with zero incidents, 36 repeat venues, about 51% repeat rate, and written reviews from CDD and HOA community managers.</p></div>'+
 '<div class="frow" style="margin-top:12px"><button class="chip" data-go="pipeline" data-set=\'{"seg":"CDDONLY","geo":"FL","brand":"ALL"}\'>Open every CDD →</button><button class="chip" data-go="pipeline" data-set=\'{"seg":"CDD / HOA / master-planned","geo":"JAX","brand":"ALL"}\'>Every CDD and HOA in metro Jacksonville →</button></div>'+
 '<h2>Largest CDD and HOA accounts</h2>'+miniTable(all.slice().sort((a,b)=>(b.fl&3?1:0)-(a.fl&3?1:0)||b.b-a.b).slice(0,25));
}
function vBrands(){
 $('#main').innerHTML='<h1>Brands under management</h1><p class="sub">Three brands with verbals. Figures are addressable pipeline under management: opportunity, not cash.</p>'+
 '<table><thead><tr><th>Brand</th><th>Partner</th><th>Math on record</th><th class="n">Addressable</th><th class="n">Weighted, on record</th></tr></thead><tbody>'+
 '<tr style="cursor:default"><td><b>Homeschool on Call</b></td><td>Stacey, Wild Oak Explorers</td><td>29 students × $4,200 two-day year to $7,300 four-day year</td><td class="n">$121,800–$211,700</td><td class="n">$33,600</td></tr>'+
 '<tr style="cursor:default"><td><b>Photo booth & exotics on Call</b></td><td>Patrick</td><td>About $7–$10 per photo; rate card not locked</td><td class="n">not on record</td><td class="n">$0</td></tr>'+
 '<tr style="cursor:default"><td><b>Santa on Call · summer listings</b></td><td>Santa Randy, Christmas in July</td><td>9 days × 4 hrs × $400–$500</td><td class="n">$14,400–$18,000</td><td class="n">$14,400–$18,000</td></tr>'+
 '<tr style="cursor:default"><td><b>Partners subtotal</b></td><td></td><td></td><td class="n"><b>$136,200–$229,700</b></td><td class="n">$48,000–$51,600</td></tr>'+
 '<tr style="cursor:default"><td>Plus Sheehan Homestead homeschool seats (owned)</td><td></td><td>5 classes × 8 seats × $40 × 36 weeks</td><td class="n">$57,600</td><td class="n"></td></tr>'+
 '<tr style="cursor:default"><td><b>All three lanes</b></td><td></td><td></td><td class="n"><b>$193,800–$287,300</b></td><td class="n"></td></tr></tbody></table>'+
 '<p class="note">The "several hundred thousand dollars more under management" holds as addressable pipeline only when Stacey\'s whole book and the farm\'s own homeschool seats are counted. It does not hold weighted. Source: partner economics page.</p>'+
 '<h2>Extrapolation: talent that could be signed next</h2><div class="grid3">'+EXTRA.map(b=>{const rows=A.filter(a=>brandFits(a,b)&&a.mk==='Metro Jax');return '<div class="card dept" data-go="pipeline" data-set=\''+JSON.stringify({brand:b,geo:'JAX',seg:'ALL'})+'\'><h3>'+BR[b].name+' <span class="tagm">extrapolation</span></h3><div class="big">'+m(rows.reduce((s,a)=>s+brandAmt(a,b),0))+'</div><div class="small">'+k(rows.length)+' metro Jacksonville accounts that already buy community events. Modeled at one add-on per account; no signed rate on record.</div></div>';}).join('')+'</div>'+
 '<p class="note">Each new talent brand sells into the same buyers Critters on Call already serves. That is how the markets compound without new demand having to be found.</p>'+
 '<h2>How the platform earns from partner brands</h2><div class="card"><p>List contingency 20% of booked gross. Giving Retainer: 1.5% of pipeline under management a year plus 11%. Giving Covenant: 12.5% plus a giving commitment. This is talent management.</p></div>';
}
function vBlend(){
 const mont=A.filter(a=>a.fl&16);
 const rows=mont.map(a=>{const fs=fits(a);const edu=fs.filter(f=>['STEM','HS','CAMP','VIS'].includes(f.b)).reduce((s,f)=>s+f.amt,0);return {a,edu};}).sort((x,y)=>(y.edu-y.a.b)-(x.edu-x.a.b));
 $('#main').innerHTML='<h1>Blending: the right brand for each account</h1><p class="sub">A small Montessori may not have much budget for Critters on Call, but it may have more for another On Call brand with different services. The platform sells the account what fits.</p>'+
 '<div class="kpis"><div class="card"><div class="l">Montessori accounts</div><div class="v">'+k(mont.length)+'</div></div><div class="card"><div class="l">Their Critters on Call budget</div><div class="v">'+m(mont.reduce((s,a)=>s+a.b,0))+'</div></div><div class="card"><div class="l">Their modeled education-brand fit</div><div class="v">'+m(rows.reduce((s,r)=>s+r.edu,0))+'</div><div class="d">STEM kits + teletutoring, homeschool, camp, Visit Us · modeled</div></div></div>'+
 '<table><thead><tr><th>Organization</th><th>Segment</th><th>Market</th><th>Who to ask for</th><th class="n">Critters budget</th><th class="n">Education-brand fit</th></tr></thead><tbody>'+
 rows.slice(0,60).map(r=>'<tr data-i="'+r.a.i+'"><td><b>'+esc(r.a.n)+'</b></td><td>'+esc(r.a.seg)+'</td><td>'+esc(r.a.mk)+'</td><td>'+who(r.a)+'</td><td class="n">'+md(r.a.b)+'</td><td class="n"><b>'+md(r.edu)+'</b></td></tr>').join('')+
 '</tbody></table><p class="note">Showing the 60 Montessori accounts where the education brands add the most over Critters on Call. Click any row for the full brand fit.</p>';
}
function vLocation(){
 const L=[
 ['Mobile business, all types','8 gigs at once (helper bench capacity) × $705 average 2026 mobile job ($29,624 across 42 jobs) × 3 days a week × 50 weeks = 8 × $705 × 3 × 50.','m',846000],
 ['Come-here Visit Us','Top of the on-site capacity on record, $3,000 a day × 250 operating days. Tours, classes, field trips, goat yoga, Santa on the Farm and farm days.','m',750000],
 ['Camp','6 Summer Scholars cohorts × $50,000 a cohort (10 campers × $100 a day × 5 days × 10 weeks), on the farm = $300,000. Break camps: 4 weeks × 20 children × $475 Spring Break week = $38,000.','m',338000],
 ['Accommodations: Hipcamp stays and RVs','Up to ten RVs. 10 sites × $75 a night × 70% occupancy × 365 nights. Hipcamp stays have run since March 2026.','m',191625],
 ['Building another home on site','One manufactured house as event space and stays: 150 event or stay days × $1,000.','m',150000],
 ['Incubator retreats','2 retreats a month × $10,000, the top of the $5,000–$10,000 Incubator Retreat range × 12 months.','m',240000],
 ['Vendor residencies on site','8 resident vendors × $1,000 a month × 12. Local GOAT Farm Days already bring local vendors on site.','m',96000],
 ['Bigger animals','Larger animals raise ticket size and draw on the same site. Modeled at a $50,000 annual lift; no rate card on record.','m',50000],
 ['Marketing and sponsors','4 sponsors at the $5,000 a month Giving Retainer tier × 12, sold on the farm\'s reach: 1 million Facebook views and 8 unpaid TV segments in 2026.','m',240000],
 ['Consulting from the prototype','2 advisory retainers × $3,500 a month × 12, delivered from the one site. No licenses, franchises or other markets.','m',84000]];
 const farm=L.reduce((s,r)=>s+r[3],0);
 const campFarm=338000, mobFarm=846000, rest=farm-campFarm-mobFarm;
 const rows=L.map(r=>'<tr style="cursor:default"><td><b>'+r[0]+'</b></td><td>'+r[1]+'</td><td><span class="tagm">modeled</span></td><td class="n">'+md(r[3])+'</td></tr>').join('')+
  '<tr style="cursor:default"><td><b>One-farm physical stack</b></td><td>Sum of the lanes above. What the farm itself holds. One line of the capacity build, not the ceiling.</td><td></td><td class="n"><b>'+md(farm)+'</b></td></tr>';
 // Camp pods: 8 pods is the documented upside pod count; 10 campers a pod.
 const pods=8, kids=10;
 const campTiers=[[5000,'5-hour day'],[7000,'7-hour day'],[9000,'9-hour day']].map(t=>[t[0],t[1],t[0]*kids*pods]);
 const camp=9000*kids*pods, breaks=38000, campAll=camp+breaks;
 const campBase=45000*pods;
 // Mobile pods: upside crew count 5; mature pod $187K (10 events a week × 46 weeks × $406).
 const crews=5, podBase=149000, podMat=187000, mob=crews*podMat;
 const cap=rest+campAll+mob;
 const tierRows=campTiers.map(t=>'<tr style="cursor:default"><td>Camp, 8 pods at the Summer Scholars '+t[1]+'</td><td>'+md(t[0])+' per child × 10 campers × 8 pods</td><td><span class="tagm">modeled</span></td><td class="n">'+md(t[2])+'</td></tr>').join('');
 const build=
  '<tr style="cursor:default"><td><b>Farm lanes other than camp and mobile</b></td><td>One-farm physical stack '+md(farm)+' minus its camp lane '+md(campFarm)+' minus its mobile lane '+md(mobFarm)+': Visit Us, accommodations and RVs, another home on site, incubator retreats, vendor residencies, bigger animals, marketing and sponsors, consulting.</td><td><span class="tagm">modeled</span></td><td class="n">'+md(rest)+'</td></tr>'+
  '<tr style="cursor:default"><td><b>Camp pods, on the farm and off site</b></td><td>8 pods (the documented upside pod count; pods past three need an off-campus site and trailers) × 10 campers × $9,000, the Summer Scholars 9-hour day = '+md(camp)+'. Plus break camps '+md(breaks)+' (4 weeks × 20 children × $475).</td><td><span class="tagm">modeled</span></td><td class="n">'+md(campAll)+'</td></tr>'+
  '<tr style="cursor:default"><td><b>Mobile pods, added crews</b></td><td>5 crews (the documented upside crew count) × $187,000, the mature mobile pod: 10 events a week × 46 weeks × $406 real average ticket.</td><td><span class="tagm">modeled</span></td><td class="n">'+md(mob)+'</td></tr>'+
  '<tr style="cursor:default"><td><b>Capacity the prototype can run</b></td><td>'+md(rest)+' + '+md(campAll)+' + '+md(mob)+'. One market. No licenses, franchises or other markets.</td><td></td><td class="n"><b>'+md(cap)+'</b></td></tr>';
 $('#main').innerHTML='<h1>Capacity the prototype can run</h1><p class="sub">The prototype, run to the fullest with camp pods on and off the farm and added mobile crews: <b>'+md(cap)+'</b> a year. The one-farm physical stack is <b>'+md(farm)+'</b>, shown below as its own line, not as the ceiling. Camp can be hosted off the farm, in a church basement, a failing arcade or another site, so farm square footage does not cap camp. Each lane uses a price, pod value or count on record, with the volume modeled and labeled modeled.</p>'+
 '<table><thead><tr><th>Capacity build</th><th>Math</th><th>Type</th><th class="n">Annual</th></tr></thead><tbody>'+build+'</tbody></table>'+
 '<h2>Camp pods: the price tiers on record</h2>'+
 '<table><thead><tr><th>Camp case</th><th>Math</th><th>Type</th><th class="n">Season</th></tr></thead><tbody>'+
 '<tr style="cursor:default"><td>Camp pod at $45,000</td><td>$45,000 per pod × 8 pods. The 2027 targets base camp line is $45,000, one pod.</td><td></td><td class="n">'+md(campBase)+'</td></tr>'+
 '<tr style="cursor:default"><td>Camp upside, 2027 targets</td><td>8 pods, which need the off-campus site and trailers plus DCF licensing.</td><td></td><td class="n">$500,000</td></tr>'+
 tierRows+
 '<tr style="cursor:default"><td>Break camps</td><td>4 weeks × 20 children × $475 Spring Break week</td><td><span class="tagm">modeled</span></td><td class="n">'+md(breaks)+'</td></tr>'+
 '</tbody></table>'+
 '<p class="note">The Summer Scholars calculator (Apr 21, 2026) prices camp at $25 an hour: $5,000, $7,000 or $9,000 per child for a 5, 7 or 9 hour day over 8 weeks. A pod sells out at 10 campers. The capacity build uses the 9-hour price, the top of the calculator. At the 7-hour price the same 8 pods are '+md(7000*kids*pods)+'; at the 5-hour price, '+md(5000*kids*pods)+'.</p>'+
 '<h2>Mobile pods: added crews</h2>'+
 '<table><thead><tr><th>Mobile case</th><th>Math</th><th>Type</th><th class="n">Annual</th></tr></thead><tbody>'+
 '<tr style="cursor:default"><td>One mobile pod, base</td><td>8 events a week × 46 weeks × $406 real average ticket</td><td></td><td class="n">$149,000</td></tr>'+
 '<tr style="cursor:default"><td>One mobile pod, mature</td><td>10 events a week × 46 weeks × $406</td><td></td><td class="n">$187,000</td></tr>'+
 '<tr style="cursor:default"><td>Mature market, 4 pods</td><td>4 × $187,000</td><td><span class="tagm">modeled</span></td><td class="n">'+md(4*podMat)+'</td></tr>'+
 '<tr style="cursor:default"><td>Upside, 5 crews at the mature pod</td><td>5 × $187,000. Used in the capacity build.</td><td><span class="tagm">modeled</span></td><td class="n">'+md(mob)+'</td></tr>'+
 '<tr style="cursor:default"><td>Upside, 5 crews at the base pod</td><td>5 × $149,000</td><td><span class="tagm">modeled</span></td><td class="n">'+md(crews*podBase)+'</td></tr>'+
 '<tr style="cursor:default"><td>Mobile lane inside the one-farm stack</td><td>8 gigs at once × $705 × 3 days a week × 50 weeks</td><td><span class="tagm">modeled</span></td><td class="n">'+md(mobFarm)+'</td></tr>'+
 '</tbody></table>'+
 '<p class="note">A mobile pod is one lead, four helpers, one vehicle, one animal kit and one STEM kit. The pod page puts one pod at about $149,000 a year. The pricing calculators set per-event prices (Bunny Haven $225, Mini $325, Standard 90 min $499) and the helper-pay calculators set helper cost ($20 or $25 an hour); both sit on the <a data-go="calc">Calculators tab</a>.</p>'+
 '<h2>One-farm physical stack</h2><p class="sub">What the farm itself holds, run to the fullest: <b>'+md(farm)+'</b>. One line of the capacity build above, not the ceiling.</p>'+
 '<table><thead><tr><th>Lane</th><th>Math</th><th>Type</th><th class="n">Annual</th></tr></thead><tbody>'+rows+'</tbody></table>'+
 '<p class="note">For comparison, the 2027 Plan A high of $1,300,000 is the first year with the raise, not the fullest case.</p>'+
 '<div class="card" style="margin-top:12px"><h3>The full-prototype ceiling</h3><p>The founder names $100 million in one market from a single little farm, without multiples, as ridiculous but possible, and very hard with 1.5 people and gig workers. That is a ceiling he named, not a forecast. The defensible numbers sit underneath it: the '+md(cap)+' capacity the prototype can run, the '+md(farm)+' one-farm physical stack, the $250,000 floor, $400,000 MVP, $625,000 weighted, $1.3M Plan A high, and $69.24M of conservative Florida addressable opportunity.</p></div>';
}
function vPitch(){
 const cust=xs=>xs.filter(a=>a.fl&3).sort((a,b)=>b.spend-a.spend||b.b-a.b);
 $('#main').innerHTML='<h1>Pitch story</h1><div class="story"><b class="q">"I need help converting this pipeline. What pipeline? This pipeline."</b></div>'+
 '<h2>1. The most proven use case: Critters on Call at CDDs and HOAs</h2>'+miniTable(cust(A.filter(a=>a.seg.startsWith('CDD'))).slice(0,8))+
 '<h2>2. Another Critters use case: corporate</h2>'+miniTable(cust(A.filter(a=>a.seg.startsWith('Corporate'))).slice(0,6))+
 '<h2>3. Another Critters use case: senior living and schools</h2>'+miniTable(cust(A.filter(a=>/Senior living|schools/.test(a.seg))).slice(0,6))+
 '<h2>4. What the market is worth</h2><div class="card"><p>Florida: 130,347 organizations, $69.24M conservative and $223.5M upside a year. Metro Jacksonville: 8,514 organizations, $4.62M to $12.61M. Loaded 2027 metro pipeline: $3.83M raw across 3,468 accounts.</p></div>'+
 '<h2>5. The proof</h2><div class="card"><ul><li>287 bookings with zero incidents; 210+ paying customers; 36 repeat venues; about 51% repeat.</li><li>280+ five-star reviews across platforms; 15 written organizational testimonials.</li><li>#1 to #2 search rankings in metro Jacksonville and statewide; 8 unpaid TV segments in 2026; 1 million Facebook views.</li><li>Progression: $16,200 filed (2024), about $36,000 (2025), $148,000 planned finish (2026).</li></ul></div>'+
 '<h2>6. Who is already being beaten by being tech-enabled</h2><div class="card"><p>Local operators compete on animals and price. We compete with search rankings, a CRM of every buyer, booking and checkout, apps, games and a prize wheel. The technology increases alone carry a replacement cost of $100,000 to $300,000+.</p></div>'+
 '<h2>7. Structure</h2><div class="card"><p>The investor buys into On Call Brands. Under the planned S-corp setup, the investor holds shares and does not take on the operating liability. The family holding company keeps control. With investment, the company can reach the levels that let it write the rules for the category.</p></div>'+
 '<h2>8. The ask</h2><div class="card"><p>Company worth $5M+ today. Raising $250K. Stage: <b>Transplant</b>, not pre-seed: the business is already grown, with customers, proof and a CRM full of opportunity, and the money moves it into bigger ground.</p></div>';
}
function vAllies(){
 const spons=A.filter(a=>a.fb).sort((a,b)=>b.fb-a.fb);
 $('#main').innerHTML='<h1>A path to yes for JSO and local-business do-gooders</h1><p class="sub">A plan and a pipeline view. Nothing here has been sent, and no one has been contacted.</p><div class="grid3">'+
 '<div class="card"><h3>JSO</h3><p>Career Prep product, valued at $25,000 to $40,000 in blind tests. Yes path: a sponsor or nonprofit funds it as a community program, or a Giving Retainer at $1,000, $2,500 or $5,000 a month spreads the cost. MBA on Call delivers the build.</p></div>'+
 '<div class="card"><h3>Local businesses</h3><p>A local business puts part of its Facebook ad spend toward sponsoring a community event, STEM kits or animal visits. It gets placement on reels, blogs, games, the prize wheel and event pages, and the community gets the program.</p></div>'+
 '<div class="card"><h3>Local GOATs</h3><p>Free work first, up to $2,000 of unsolicited work or barter for community pillars. If one later wants representation, the take is 25%.</p></div></div>'+
 '<h2>Funded-budget sponsors on public record</h2><p class="sub">'+k(spons.length)+' organizations with '+m(spons.reduce((s,a)=>s+a.fb,0))+' of publicly recorded sponsorship. Click any row.</p>'+
 '<table><thead><tr><th>Organization</th><th>City</th><th>Who to ask for</th><th class="n">Funded budget on record</th></tr></thead><tbody>'+spons.slice(0,30).map(a=>'<tr data-i="'+a.i+'"><td><b>'+esc(a.n)+'</b></td><td>'+esc(a.city)+'</td><td>'+who(a)+'</td><td class="n">'+md(a.fb)+'</td></tr>').join('')+'</tbody></table>'+
 '<h2>Investor view</h2><div class="card"><p>Sponsors, JSO-type institutions and local businesses are a second buyer for the same pipeline. Every sponsor dollar funds programs delivered by the brands, and every program puts the brands in front of families. The pipeline is addressable now; the constraint is selling capacity, which the $250K raise funds.</p></div>';
}
function vB2C(){
 $('#main').innerHTML='<h1>B2C, kept to the side</h1><p class="sub">The consumer side has distribution systems that exist and are underused.</p><div class="grid3">'+
 '<div class="card"><h3>Contact base</h3><div class="big">66,151</div><div class="small">deduplicated contacts, 2,277 of them warm</div></div>'+
 '<div class="card"><h3>Facebook reach</h3><div class="big">1M views</div><div class="small">June 14 to December 14, 53,000 engagements, 7,000 new follows</div></div>'+
 '<div class="card"><h3>Consumer sales on record</h3><div class="big">$16,657</div><div class="small">B2C sales recorded for the year</div></div>'+
 '<div class="card"><h3>Critter Gold</h3><div class="small">Membership and app, Google Play-ready Android build, member perks and partner offers.</div></div>'+
 '<div class="card"><h3>Stead Spin prize wheel</h3><div class="small">Live online and at events; the base of a referral engine.</div></div>'+
 '<div class="card"><h3>Visit Us and Hipcamp</h3><div class="small">Farm tours, Mommy & Me, Santa on the Farm, Hipcamp stays.</div></div></div>'+
 '<p class="note">B2C is a separate path from the B2B pipeline and is not added into the B2B totals.</p>';
}
function vSources(){
 const named=A.filter(a=>a.named).length;
 const segRows=SEG.map(s=>{const xs=A.filter(a=>a.seg===s);return '<tr data-seg="'+esc(s)+'"><td>'+esc(s)+'</td><td class="n">'+k(xs.length)+'</td><td class="n">'+k(xs.filter(a=>a.mk==='Metro Jax').length)+'</td><td class="n">'+k(xs.filter(isCopy).length)+'</td><td class="n">'+m(xs.reduce((t,a)=>t+a.b,0))+'</td><td class="n">'+k(xs.filter(a=>a.named).length)+'</td></tr>';}).join('');
 $('#main').innerHTML='<h1>The work behind it</h1><h2>Accounts by segment</h2><table><thead><tr><th>Segment</th><th class="n">Florida</th><th class="n">Metro Jax</th><th class="n">Copycat markets</th><th class="n">Critters budget</th><th class="n">Named person</th></tr></thead><tbody>'+segRows+'</tbody></table>'+
 '<h2>How budgets were set</h2><div class="card"><ul><li>Each account starts with its segment\'s conservative and upside annual budget from the Florida B2B buyer universe (Dec 1), anchored to list prices: for example CDD/HOA $1,500 to $5,000, corporate $1,049 to $5,000, churches $300 to $600.</li><li>Where a public size signal is on record (IRS revenue, enrollment, licensed capacity, beds, employees), the account is placed within its segment range by its size rank in that segment. A big church, school or employer lands higher than a small one.</li><li>Where no size signal is on record, the segment conservative is used.</li><li>Other brands are modeled from published prices: teletutoring $499 a semester, STEM kits $50, Summer Scholars $100 a child-day, Santa $400 an hour, Giving Retainer tiers. Photo booth, face painter, guitarist and trivia amounts are placeholders and marked modeled or extrapolation.</li></ul></div>'+
 '<h2>Contacts</h2><div class="card"><p>'+k(named)+' accounts show a named decision-maker from public records: the Florida buyer universe and its Contacts sheet, the enriched metro Jacksonville TAM, the six copycat-market TAMs, the BDR contacts master and the merged LinkedIn master contacts. Names that were organization names, teams or role labels were left out. '+k(A.length-named)+' are marked General inbox because no named person is on file. No names were invented. Emails and phone numbers are not published.</p></div>'+
 '<h2>Sources</h2><div class="card"><ul><li>Florida B2B buyer universe, Dec 1: 130,347 organizations.</li><li>CRM rendering: 3,468 accounts, 3,471 deals, $3.83M raw; customer floor $88.6K across 187 customers; funded budgets across 271 organizations.</li><li>Copycat-market TAMs, Nov 15: Orlando, Tampa Bay, South Florida, Daytona/Volusia, Gainesville, Tallahassee.</li><li>Investor annual report: 2026 results, 2027 Plan A and Plan B.</li><li>Partner economics: verbal brands, takes, seat inventory.</li></ul></div>';
}
TAB=(location.hash||'#home').slice(1); if(!TABS.some(t=>t[0]===TAB))TAB='home';
render();
})();