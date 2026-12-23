(function(){
"use strict";
var D=window.JSO_DATA, L=D.links;
var $=function(s,r){return (r||document).querySelector(s)}, $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
function LS(k,d){try{var v=localStorage.getItem("jsov2:"+k);return v?JSON.parse(v):d}catch(e){return d}}
function SV(k,v){try{localStorage.setItem("jsov2:"+k,JSON.stringify(v))}catch(e){}}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
function srcLink(k,label){return '<a class="src" href="'+L[k]+'" target="_blank" rel="noopener">Source: '+(label||"JSO")+' &#8599;</a>'}
function toast(m){var t=$("#toast");t.textContent=m;t.hidden=false;clearTimeout(toast.h);toast.h=setTimeout(function(){t.hidden=true},2200)}
function todayKey(d){d=d||new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")}

/* ---------- progress state ---------- */
var P=LS("p",{days:{},xp:0,rounds:[],best:{},scen:0,talk:0,daily:{}});
function save(){SV("p",P)}
function markDay(){P.days[todayKey()]=1}
function addXP(n){P.xp=(P.xp||0)+n}
function streak(){var s=0,d=new Date();if(!P.days[todayKey(d)])d.setDate(d.getDate()-1);while(P.days[todayKey(d)]){s++;d.setDate(d.getDate()-1)}return s}
function daysCount(){return Object.keys(P.days).length}

var BADGES=[
 {id:"first",ic:"&#127919;",n:"First round",f:function(){return P.rounds.length>=1}},
 {id:"daily3",ic:"&#128293;",n:"3-day streak",f:function(){return streak()>=3||bestStreak()>=3}},
 {id:"daily7",ic:"&#9889;",n:"7-day streak",f:function(){return bestStreak()>=7}},
 {id:"sharp",ic:"&#129351;",n:"Sharp: 90%+ round",f:function(){return P.rounds.some(function(r){return r.n>=5&&r.s/r.n>=0.9})}},
 {id:"memory",ic:"&#128065;&#65039;",n:"Memory master",f:function(){return (P.best.mem||0)>=4}},
 {id:"mock",ic:"&#128221;",n:"Mock exam done",f:function(){return P.rounds.some(function(r){return r.k==="mock"})}},
 {id:"scen",ic:"&#9878;&#65039;",n:"Scenario solver",f:function(){return (P.scen||0)>=5}},
 {id:"mile",ic:"&#127939;",n:"Mile plan started",f:function(){return Object.keys(LS("lad",{})).filter(function(k){return LS("lad",{})[k]}).length>=3}},
 {id:"talk",ic:"&#128172;",n:"Mindset reps",f:function(){return (P.talk||0)>=10}},
 {id:"ready",ic:"&#9989;",n:"Checklist 80%",f:function(){return ckPercent()>=80}}
];
function bestStreak(){var ks=Object.keys(P.days).sort(),b=0,c=0,prev=null;ks.forEach(function(k){var d=new Date(k+"T12:00:00");if(prev&&(d-prev)===86400000)c++;else c=1;if(c>b)b=c;prev=d});return b}
function badgeHTML(){return BADGES.map(function(b){var on=false;try{on=b.f()}catch(e){}return '<div class="badge'+(on?" on":"")+'"><span class="ic">'+b.ic+'</span>'+b.n+'</div>'}).join("")}
function checkBadges(){var got=LS("badges",{});var newly=[];BADGES.forEach(function(b){var on=false;try{on=b.f()}catch(e){}if(on&&!got[b.id]){got[b.id]=1;newly.push(b.n)}});SV("badges",got);if(newly.length)toast("Badge earned: "+newly[0])}

/* ---------- navigation ---------- */
var VIEWS=["home","roles","facts","prep","physical","scenarios","real","check","apply","progress","faq"];
function go(v,sub){
  if(v==="daily"){show("prep");startDaily();window.scrollTo(0,0);return}
  if(VIEWS.indexOf(v)<0)v="home";
  show(v); if(sub){}
  if(location.hash!=="#"+v)history.replaceState(null,"","#"+v);
  window.scrollTo(0,0);
}
function show(v){
  $$(".view").forEach(function(s){s.classList.toggle("on",s.dataset.view===v)});
  $$(".bn button").forEach(function(b){b.classList.toggle("on",b.dataset.go===v)});
  if(v==="home")drawHome(); if(v==="progress")drawProgress();
}
document.addEventListener("click",function(e){var b=e.target.closest("[data-go]");if(b){e.preventDefault();go(b.dataset.go)}});
window.addEventListener("hashchange",function(){var v=location.hash.slice(1);if(v==="daily"){go("daily")}else if(v.indexOf("faq-")===0){faqOpen(v)}else show(VIEWS.indexOf(v)>=0?v:"home")});

/* LinkedIn buttons hidden until LES_LINKEDIN_URL is set */
if(typeof LES_LINKEDIN_URL==="string"&&/^https:\/\/([a-z]+\.)?linkedin\.com\//i.test(LES_LINKEDIN_URL)){
  $$(".js-li").forEach(function(a){a.href=LES_LINKEDIN_URL;a.hidden=false});
}

/* ---------- apply notice & events ---------- */
function noticeHTML(){return '<b>Applying right now:</b> '+esc(D.applyNotice)+' <a href="mailto:JSORecruiter@jaxsheriff.org">Email JSORecruiter@jaxsheriff.org</a> or call <a href="tel:9046305711">904.630.5711</a>. '+srcLink("careers","JSO careers page")}
$("#applyNotice").innerHTML=noticeHTML();$("#applyNotice2").innerHTML=noticeHTML();
(function(){var now=new Date();
 $("#eventList").innerHTML=D.events.map(function(e){var past=new Date(e.iso)<now;return '<div class="payrow"'+(past?' style="opacity:.55"':'')+'><span>'+esc(e.d)+(past?' (passed)':'')+'</span><b>'+esc(e.t)+'</b></div>'}).join("");
 $("#virtList").innerHTML=D.virtualEvents.map(function(e){return '<p><b>'+esc(e.d)+', '+esc(e.t)+'</b>: '+esc(e.what)+'</p>'}).join("");
})();

/* ---------- home ---------- */
function statsHTML(){return '<div class="stat streak"><b>&#128293; '+streak()+'</b><span>day streak</span></div><div class="stat"><b>'+(P.xp||0)+'</b><span>points</span></div><div class="stat"><b>'+P.rounds.length+'</b><span>rounds done</span></div><div class="stat"><b>'+ckPercent()+'%</b><span>checklist</span></div>'}
function dailyDone(){return !!P.daily[todayKey()]}
function drawHome(){
  $("#homeStats").innerHTML=statsHTML();
  var dd=dailyDone();
  $("#dailyCard").innerHTML='<h3>Today\'s challenge</h3><p class="small muted">Five quick questions across the CJBAT skills, plus one scenario. About 3 minutes. Come back tomorrow to keep your streak.</p>'+
   (dd?'<p><b>&#9989; Done today.</b> Nice work. Practice more any time.</p><button class="btn btn-ghost" data-go="prep">More practice</button>':'<button class="btn btn-navy" data-go="daily">Start today\'s challenge</button>');
  $("#homeBadges").innerHTML=badgeHTML();
}
function drawProgress(){
  $("#progStats").innerHTML=statsHTML();$("#progBadges").innerHTML=badgeHTML();
  var h=P.rounds.slice(-12).reverse().map(function(r){return '<div class="payrow"><span>'+esc(r.d)+' &middot; '+esc(r.label)+'</span><b>'+r.s+'/'+r.n+'</b></div>'}).join("");
  $("#histList").innerHTML=h||'<p class="muted">No rounds yet. Try today\'s challenge.</p>';
}
$("#resetAll").onclick=function(){if(confirm("Reset all progress, checklist and training on this device?")){try{Object.keys(localStorage).filter(function(k){return k.indexOf("jsov2:")===0}).forEach(function(k){localStorage.removeItem(k)})}catch(e){}location.reload()}};

/* ---------- roles & finder ---------- */
function roleCard(r,match){
  var link=L[r.link]||L.careers;
  return '<details class="role'+(match?" match":"")+'" id="role-'+r.id+'"><summary><div><div class="nm">'+esc(r.name)+'</div><div class="ct">'+esc(r.cat)+' &middot; '+esc(r.posting)+'</div></div><div class="py">'+esc(r.pay)+'<small>'+esc(r.payNote)+'</small></div></summary><div class="bd">'+
   (r.open?'<p class="small"><span class="tag warn">Check status</span>'+esc(r.open)+'</p>':'')+
   '<div>'+r.steps.map(function(s){return '<div class="payrow"><span>'+esc(s[0])+'</span><b>'+esc(s[1])+'</b></div>'}).join("")+'</div>'+
   '<h4 style="margin-top:10px">Requirements</h4><ul class="clean small">'+r.req.map(function(x){return '<li>'+esc(x)+'</li>'}).join("")+'</ul>'+
   '<p class="small"><b>Testing:</b> '+esc(r.tests)+'</p><p class="small"><b>Training:</b> '+esc(r.academy)+'</p>'+
   '<a class="btn btn-navy btn-sm" href="'+link+'" target="_blank" rel="noopener">JSO page for this role &#8599;</a></div></details>';
}
function drawRoles(order,matches){$("#roleList").innerHTML=(order||D.roles).map(function(r){return roleCard(r,matches&&matches.indexOf(r.id)>=0)}).join("")}
drawRoles();

var FQ=[
 {k:"age",q:"How old are you?",o:[["u18","Under 18"],["18","18 to 20"],["21","21 or older"]]},
 {k:"setting",q:"Where do you picture yourself working?",o:[["street","Out in the community, on patrol"],["facility","Inside a facility, supervising people"],["desk","At a desk or console, helping by phone and radio"],["any","Open to anything"]]},
 {k:"active",q:"How do you feel about running a mile and physical training?",o:[["yes","I like it or I'm ready to train"],["maybe","I'd rather not, or I can't right now"]]},
 {k:"time",q:"What are you looking for?",o:[["career","A full-time career"],["part","Part-time or seasonal work"],["serve","A way to volunteer or serve while I study"]]},
 {k:"student",q:"Are you a college student?",o:[["yes","Yes"],["no","No"]]}
];
var FA=LS("finder",{});
function drawFinder(){
  var h='<h3>Role finder</h3><p class="small muted">Answer a few questions. If police or corrections isn\'t the right fit, we\'ll point you to other real JSO paths.</p>';
  FQ.forEach(function(f){h+='<p class="small" style="margin:10px 0 6px"><b>'+esc(f.q)+'</b></p><div class="chips">'+f.o.map(function(o){return '<button class="chip'+(FA[f.k]===o[0]?" on":"")+'" data-fk="'+f.k+'" data-fv="'+o[0]+'">'+esc(o[1])+'</button>'}).join("")+'</div>'});
  var done=FQ.every(function(f){return FA[f.k]});
  h+='<div style="margin-top:12px"><button class="btn btn-navy" id="finderGo"'+(done?"":" disabled") +'>Show my matches</button></div><div id="finderOut" style="margin-top:10px"></div>';
  $("#finder").innerHTML=h;
  $$("#finder .chip").forEach(function(c){c.onclick=function(){FA[c.dataset.fk]=c.dataset.fv;SV("finder",FA);var keep=$("#finderOut").innerHTML;drawFinder();if(keep)$("#finderOut").innerHTML=keep}});
  $("#finderGo").onclick=runFinder;
}
function runFinder(){
  var sc={};D.roles.forEach(function(r){sc[r.id]=0});
  var why={};
  if(FA.age==="u18"){sc.explorers+=6;why.explorers="The Police Explorers Program is open to ages 14 to 18."}
  if(FA.age==="18"){sc.police-=5;sc.auxiliary-=5;sc.corrections+=2;sc.dispatcher+=2;sc.cso+=2;why.police="Police officers must be at least 21."}
  if(FA.age==="21"){sc.police+=2}
  if(FA.setting==="street"){sc.police+=3;sc.cso+=2;sc.crossing+=1}
  if(FA.setting==="facility"){sc.corrections+=3;sc.judicial+=2}
  if(FA.setting==="desk"){sc.dispatcher+=3;sc.records+=3}
  if(FA.setting==="any"){sc.dispatcher+=1;sc.corrections+=1;sc.police+=1}
  if(FA.active==="maybe"){sc.police-=2;sc.corrections-=2;sc.cso-=1;sc.dispatcher+=2;sc.records+=2;why.dispatcher="No mile run is listed for dispatchers."}
  if(FA.active==="yes"){sc.police+=1;sc.corrections+=1}
  if(FA.time==="part"){sc.crossing+=5;sc.auxiliary+=2}
  if(FA.time==="serve"){sc.auxiliary+=3;sc.intern+=2;sc.explorers+=1;sc.cso+=1}
  if(FA.time==="career"){sc.police+=1;sc.corrections+=1;sc.dispatcher+=1}
  if(FA.student==="yes"){sc.intern+=2}
  if(FA.age==="u18"){Object.keys(sc).forEach(function(k){if(k!=="explorers")sc[k]-=100})}
  var sorted=D.roles.slice().sort(function(a,b){return sc[b.id]-sc[a.id]});
  var top=sorted.slice(0,3).filter(function(r){return FA.age==="u18"?r.id==="explorers":sc[r.id]>-5});
  var ids=top.map(function(r){return r.id});
  $("#finderOut").innerHTML='<div class="notice"><b>Your best matches:</b> '+top.map(function(r){return esc(r.name)+' ('+esc(r.pay)+')'}).join(", ")+'. '+(why.police&&FA.age==="18"?'Police requires age 21, so corrections, dispatch, CSO or a civilian role can be a path in the meantime. ':'')+(FA.age==="u18"?'Most JSO jobs need you to be at least 18. The Police Explorers Program lets teens 14 to 18 train and learn about law enforcement now. ':'')+'Open each role below for requirements, and confirm openings with a recruiter.</div>';
  drawRoles(top.concat(D.roles.filter(function(r){return ids.indexOf(r.id)<0})),ids);
  var el=$("#role-"+ids[0]); if(el){el.open=true}
}
drawFinder();

/* ---------- facts & leadership ---------- */
var SRCNAME={police:"JSO Police Officer page",corrections:"JSO Corrections Officer page",faq:"JSO FAQ",veterans:"JSO Veterans page",office:"JSO Sheriff's Office page",stateBonus:"FloridaCommerce recruitment bonus program"};
$("#factList").innerHTML=D.facts.map(function(f){return '<div class="card"><h3>'+esc(f.t)+'</h3><p class="small">'+esc(f.d)+'</p>'+srcLink(f.src,SRCNAME[f.src])+(f.src==="police"?' &middot; <a class="src" href="'+L.corrections+'" target="_blank" rel="noopener">JSO Corrections page &#8599;</a>':'')+'</div>'}).join("");
$("#leaderList").innerHTML=D.leadership.map(function(f){return '<div class="card"><h3>'+esc(f.t)+'</h3><p class="small">'+esc(f.d)+'</p></div>'}).join("");

/* ---------- question bank ---------- */
function bank(track){return (window.JSO_Q_BASE[track]||[]).concat(window.JSO_Q_EXTRA[track]||[])}
var SKILLS=["Behavioral attributes","Memorization","Comprehension","Written expression","Deductive reasoning","Inductive reasoning"];
var SKILL_LABEL={"Comprehension":"Reading comprehension"};
function prepQ(q){ // shuffle options, keep answer
  var idx=q.o.map(function(_,i){return i}); idx=shuffle(idx);
  return {s:q.s,p:q.p,m:q.m,q:q.q,o:idx.map(function(i){return q.o[i]}),a:idx.indexOf(q.a),w:q.w};
}

/* ---------- prep hub ---------- */
var prepTrack=LS("track","police");
function drawPrepHub(){
  $$("#prepTrack button").forEach(function(b){b.classList.toggle("on",b.dataset.t===prepTrack)});
  var best=P.best||{};
  var h='<div class="card"><h3>Daily challenge</h3><p class="small muted">5 questions + 1 scenario. Builds your streak.</p><button class="btn btn-navy" id="goDaily">'+(dailyDone()?"Play again (streak already counted)":"Start today's challenge")+'</button></div>';
  h+='<div class="card"><h3>Practice by skill</h3><p class="small muted">Short rounds of 5 with explanations after every answer.</p><div class="tiles">'+SKILLS.map(function(s){var k=prepTrack+"|"+s;return '<button class="tile" data-skill="'+esc(s)+'"><b>'+esc(SKILL_LABEL[s]||s)+'</b><span>'+(best[k]?'Best '+best[k]:'Not tried yet')+'</span></button>'}).join("")+'</div></div>';
  h+='<div class="card"><h3>Mixed round</h3><p class="small muted">10 questions across all skills.</p><button class="btn btn-ghost" id="goMixed">Start mixed round'+(best[prepTrack+"|mixed"]?' (best '+best[prepTrack+"|mixed"]+')':'')+'</button></div>';
  h+='<div class="card"><h3>Timed mock exam</h3><p class="small muted">20 questions in 18 minutes, weighted like the real test: behavioral attributes, memory, reading, writing and reasoning. At the end you see a practice estimate against the 70% line. The real CJBAT is 97 questions in 90 minutes and reports pass or fail only.</p><button class="btn btn-ghost" id="goMock">Start mock exam'+(best[prepTrack+"|mock"]?' (best '+best[prepTrack+"|mock"]+')':'')+'</button></div>';
  h+='<div class="card"><h3>Memory flash</h3><p class="small muted">Study a scene, then answer from memory. Beat your best.</p><button class="btn btn-ghost" id="goMem">Start memory flash'+(best.mem!=null?' (best '+best.mem+')':'')+'</button></div>';
  $("#prepBody").innerHTML=h;
  $("#goDaily").onclick=startDaily; $("#goMixed").onclick=function(){startRound("mixed")}; $("#goMock").onclick=function(){startRound("mock")}; $("#goMem").onclick=startMemory;
  $$("#prepBody [data-skill]").forEach(function(b){b.onclick=function(){startRound("skill",b.dataset.skill)}});
}
$$("#prepTrack button").forEach(function(b){b.onclick=function(){prepTrack=b.dataset.t;SV("track",prepTrack);drawPrepHub()}});

/* ---------- generic round engine ---------- */
var R=null, tick=null;
function pickFrom(track,skill,n,exclude){var pool=bank(track).filter(function(q){return (!skill||q.s===skill)&&(!exclude||exclude.indexOf(q)<0)});return shuffle(pool).slice(0,n)}
function startRound(kind,skill){
  var qs=[], label="";
  if(kind==="skill"){qs=pickFrom(prepTrack,skill,5).map(prepQ);label=(SKILL_LABEL[skill]||skill)+" round";}
  else if(kind==="mixed"){qs=shuffle(bank(prepTrack)).slice(0,10).map(prepQ);label="Mixed round";}
  else if(kind==="mock"){
    var plan=[["Behavioral attributes",5],["Memorization",2],["Comprehension",4],["Written expression",3],["Deductive reasoning",3],["Inductive reasoning",3]];
    plan.forEach(function(p){qs=qs.concat(pickFrom(prepTrack,p[0],p[1]))});
    qs=qs.map(prepQ);label="Timed mock exam";
  }
  R={kind:kind,skill:skill,qs:qs,i:0,score:0,label:label,track:prepTrack,answers:[],timeLeft:kind==="mock"?18*60:null,start:Date.now()};
  drawQ();
  clearInterval(tick);
  if(R.timeLeft!=null){tick=setInterval(function(){if(!R){clearInterval(tick);return}R.timeLeft--;var t=$("#tleft");if(t)t.textContent=fmt(R.timeLeft);if(R.timeLeft<=0){clearInterval(tick);finishRound(true)}},1000)}
}
function fmt(s){s=Math.max(0,s);return Math.floor(s/60)+":"+String(s%60).padStart(2,"0")}
function startDaily(){
  var seed=todayKey();
  var dayNum=Math.floor(new Date(seed+"T12:00:00").getTime()/86400000);
  var all=bank(prepTrack);
  var qs=[];SKILLS.forEach(function(s,j){var pool=all.filter(function(q){return q.s===s});if(pool.length)qs.push(pool[(dayNum+j)%pool.length])});
  qs=shuffle(qs).slice(0,5).map(prepQ);
  R={kind:"daily",qs:qs,i:0,score:0,label:"Daily challenge",track:prepTrack,answers:[],timeLeft:null,start:Date.now()};
  show("prep");drawQ();
}
function drawQ(){
  var q=R.qs[R.i];
  var h='<div class="card"><div class="q-top"><span>'+esc(R.label)+' &middot; '+(R.track==="police"?"Police":"Corrections")+'</span><span>Question '+(R.i+1)+' of '+R.qs.length+(R.timeLeft!=null?' &middot; <span class="timer" id="tleft">'+fmt(R.timeLeft)+'</span>':'')+'</span></div><div class="bar"><i style="width:'+Math.round(R.i/R.qs.length*100)+'%"></i></div>';
  h+='<div style="margin-top:12px"><span class="skill">'+esc(SKILL_LABEL[q.s]||q.s)+'</span></div>';
  if(q.m){h+='<div id="memoBox"><div class="memo">'+esc(q.m)+'</div><p class="small muted">Study the scene. Questions appear when you tap ready, or after 30 seconds.</p><button class="btn btn-navy" id="memoReady">I\'m ready, hide the scene</button></div><div id="memoQ" hidden></div>';}
  else { if(q.p)h+='<div class="passage">'+esc(q.p)+'</div>'; h+=qHTML(q); }
  h+='</div><button class="btn btn-ghost btn-sm" id="quitRound">Back to test prep</button>';
  $("#prepBody").innerHTML=h;
  $("#quitRound").onclick=function(){R=null;clearInterval(tick);drawPrepHub()};
  if(q.m){var done=false;var hide=function(){if(done)return;done=true;$("#memoBox").hidden=true;var mq=$("#memoQ");mq.hidden=false;mq.innerHTML=qHTML(q);bindOpts()};$("#memoReady").onclick=hide;setTimeout(hide,30000)}
  else bindOpts();
}
function qHTML(q){return '<div class="qtext">'+esc(q.q)+'</div>'+q.o.map(function(o,i){return '<button class="opt" data-i="'+i+'">'+esc(o)+'</button>'}).join("")+'<div id="whyBox"></div>'}
function bindOpts(){
  var q=R.qs[R.i];
  $$("#prepBody .opt").forEach(function(b){b.onclick=function(){
    var i=+b.dataset.i, ok=i===q.a;
    $$("#prepBody .opt").forEach(function(x,j){x.disabled=true;if(j===q.a)x.classList.add("right")});
    if(!ok)b.classList.add("wrong");
    if(ok)R.score++;
    R.answers.push({q:q,ok:ok});
    $("#whyBox").innerHTML='<div class="why"><b>'+(ok?"Correct. ":"Not quite. ")+'</b>'+esc(q.w)+'</div><button class="btn btn-navy" id="nextQ" style="margin-top:10px">'+(R.i+1<R.qs.length?"Next question":"See results")+'</button>';
    $("#nextQ").onclick=function(){R.i++;if(R.i<R.qs.length)drawQ();else finishRound(false)};
  }});
}
function finishRound(timedOut){
  clearInterval(tick);
  var n=R.qs.length, s=R.score, pct=Math.round(s/n*100);
  var key=R.kind==="skill"?R.track+"|"+R.skill:R.track+"|"+R.kind;
  if(R.kind==="daily")key=null;
  P.best=P.best||{};
  if(key){var cur=P.best[key];var val=s+"/"+n;if(!cur||parseInt(cur)<s)P.best[key]=val}
  P.rounds.push({d:todayKey(),label:R.label+" ("+(R.track==="police"?"police":"corrections")+")",s:s,n:n,k:R.kind});
  addXP(s*10+(pct>=80?20:0)); markDay();
  var extra="";
  if(R.kind==="daily"){var first=!P.daily[todayKey()];P.daily[todayKey()]=1;extra=first?'<p><b>&#128293; Streak: '+streak()+' day'+(streak()===1?"":"s")+'.</b> Come back tomorrow.</p>':'';}
  save();
  var miss=R.answers.filter(function(a){return !a.ok});
  var h='<div class="card result"><div class="big">'+s+' / '+n+'</div><p>'+pct+'%'+(timedOut?' &middot; time ran out':'')+'</p>'+extra;
  if(R.kind==="mock"){var cog=R.answers.filter(function(a){return a.q.s!=="Behavioral attributes"});var cogOk=cog.filter(function(a){return a.ok}).length;var pass=pct>=70&&(cogOk/Math.max(1,cog.length))>=0.6;
    h+='<p class="small">Practice estimate: <b>'+(pass?"at or above":"below")+' the 70% line</b>. Memory, reading, writing and reasoning: '+cogOk+' of '+cog.length+' correct. This is practice only; the real test reports pass or fail.</p>'}
  h+='<p class="small muted">'+(pct>=90?"Excellent.":pct>=70?"Solid. Review the misses below.":"Keep going. Every round builds the skill.")+'</p>';
  if(R.kind==="daily"){h+='<button class="btn btn-navy" id="dailyScen" style="margin-top:8px">Finish with one scenario</button>'}
  h+='<div class="two" style="margin-top:10px"><button class="btn btn-ghost" id="againRound">Try again</button><button class="btn btn-ghost" id="hubRound">Test prep menu</button></div></div>';
  if(miss.length){h+='<div class="card"><h3>Review</h3>'+miss.map(function(a){return '<div style="margin-top:10px"><span class="skill">'+esc(SKILL_LABEL[a.q.s]||a.q.s)+'</span><div><b>'+esc(a.q.q)+'</b></div><div class="small">Answer: '+esc(a.q.o[a.q.a])+'</div><div class="small muted">'+esc(a.q.w)+'</div></div>'}).join("")+'</div>'}
  $("#prepBody").innerHTML=h;
  var kind=R.kind, skill=R.skill; R=null;
  $("#againRound").onclick=function(){if(kind==="daily")startDaily();else startRound(kind,skill)};
  $("#hubRound").onclick=drawPrepHub;
  if($("#dailyScen"))$("#dailyScen").onclick=function(){scenTrack=(prepTrack==="corrections"?"corrections":"police");show("scenarios");location.hash="scenarios";startScen(true)};
  checkBadges();
}

/* ---------- memory flash ---------- */
var MEM=null;
function startMemory(){
  var scenes=bank("police").concat(bank("corrections")).filter(function(q){return q.m});
  // build extra questions per scene by reusing its text with generated detail questions
  var sc=shuffle(scenes)[0];
  var qs=scenes.filter(function(q){return q.m===sc.m}).map(prepQ);
  MEM={scene:sc.m,qs:qs,i:0,score:0,secs:20};
  drawMemStudy();
}
function drawMemStudy(){
  $("#prepBody").innerHTML='<div class="card"><div class="q-top"><span>Memory flash</span><span class="timer" id="memT">'+MEM.secs+'</span></div><div class="memo">'+esc(MEM.scene)+'</div><p class="small muted">Like CJBAT Section II: study the scene, then answer from memory. Here you get 20 seconds.</p><button class="btn btn-navy" id="memHide">Hide the scene</button></div><button class="btn btn-ghost btn-sm" id="quitMem">Back to test prep</button>';
  $("#quitMem").onclick=function(){clearInterval(tick);drawPrepHub()};
  $("#memHide").onclick=drawMemQ;
  clearInterval(tick);tick=setInterval(function(){MEM.secs--;var t=$("#memT");if(t)t.textContent=MEM.secs;if(MEM.secs<=0){clearInterval(tick);drawMemQ()}},1000);
}
function drawMemQ(){
  clearInterval(tick);
  var list=MEM.qs.concat(detailQs(MEM.scene).map(prepQ));
  MEM.all=list; MEM.i=0; MEM.score=0;
  renderMemQ();
}
function detailQs(m){
  var out=[];var colors=["red","blue","green","black","white","gray","yellow","brown","orange","silver"];
  var nouns=["sedan","van","truck","cap","dog","jacket","hoodie","SUV","motorcycle","shirt","chair","door","bucket","cone","pickup","bench"];
  var re=/\b(red|blue|green|black|white|gray|yellow|brown|orange|silver)\s+(?:\w+\s+)?(sedan|van|truck|cap|dog|jacket|hoodie|SUV|motorcycle|shirt|chair|door|bucket|cone|pickup|bench)\b/gi, mm;
  while((mm=re.exec(m))&&out.length<2){var c=mm[1].toLowerCase(),n=mm[2];var opts=shuffle([c].concat(shuffle(colors.filter(function(x){return x!==c})).slice(0,3))).map(function(x){return x.charAt(0).toUpperCase()+x.slice(1)});
    out.push({s:"Memorization",q:"What color was the "+n+"?",o:opts,a:opts.indexOf(c.charAt(0).toUpperCase()+c.slice(1)),w:"The "+n+" was "+c+"."})}
  var tm=m.match(/\b(\d{1,2}:\d{2})\b/);
  if(tm){var t=tm[1];var parts=t.split(":");var alt=[( (+parts[0])%12+1)+":"+parts[1], parts[0]+":"+String((+parts[1]+15)%60).padStart(2,"0"), parts[0]+":"+String((+parts[1]+30)%60).padStart(2,"0")];
    var o=shuffle([t].concat(alt.filter(function(x){return x!==t}).slice(0,3)));out.push({s:"Memorization",q:"What time did the clock show?",o:o,a:o.indexOf(t),w:"The clock showed "+t+"."})}
  return out;
}
function renderMemQ(){
  var q=MEM.all[MEM.i];
  $("#prepBody").innerHTML='<div class="card"><div class="q-top"><span>Memory flash</span><span>Question '+(MEM.i+1)+' of '+MEM.all.length+'</span></div><span class="skill">From memory</span>'+qHTML(q)+'</div>';
  $$("#prepBody .opt").forEach(function(b){b.onclick=function(){var i=+b.dataset.i,ok=i===q.a;$$("#prepBody .opt").forEach(function(x,j){x.disabled=true;if(j===q.a)x.classList.add("right")});if(!ok)b.classList.add("wrong");if(ok)MEM.score++;
    $("#whyBox").innerHTML='<div class="why">'+esc(q.w)+'</div><button class="btn btn-navy" id="memNext" style="margin-top:10px">'+(MEM.i+1<MEM.all.length?"Next":"See results")+'</button>';
    $("#memNext").onclick=function(){MEM.i++;if(MEM.i<MEM.all.length)renderMemQ();else finishMem()}}});
}
function finishMem(){
  var n=MEM.all.length,s=MEM.score;P.best=P.best||{};if(P.best.mem==null||P.best.mem<s)P.best.mem=s;
  P.rounds.push({d:todayKey(),label:"Memory flash",s:s,n:n,k:"mem"});addXP(s*10);markDay();save();
  $("#prepBody").innerHTML='<div class="card result"><div class="big">'+s+' / '+n+'</div><p class="small muted">Best: '+P.best.mem+'</p><div class="two"><button class="btn btn-navy" id="memAgain">New scene</button><button class="btn btn-ghost" id="memHub">Test prep menu</button></div></div>';
  $("#memAgain").onclick=startMemory;$("#memHub").onclick=drawPrepHub;checkBadges();
}
drawPrepHub();

/* ---------- scenarios ---------- */
var scenTrack="police", S=null;
$$("#scenTrack button").forEach(function(b){b.onclick=function(){scenTrack=b.dataset.t;$$("#scenTrack button").forEach(function(x){x.classList.toggle("on",x===b)});drawScenHub()}});
function drawScenHub(){
  var list=window.JSO_SCEN[scenTrack]||[];
  $("#scenBody").innerHTML='<div class="card"><h3>'+list.length+' scenarios</h3><p class="small muted">Each choice earns points for safety, calm, policy and honesty. Your best: '+esc((P.best||{})["scen|"+scenTrack]||"not tried yet")+'</p><button class="btn btn-navy" id="scenStart">Start scenarios</button></div>'+
   list.map(function(s,i){return '<div class="card"><h3>'+(i+1)+'. '+esc(s.t)+'</h3><p class="small muted">'+esc(s.real)+'</p></div>'}).join("");
  $("#scenStart").onclick=function(){startScen(false)};
}
function startScen(single){var list=window.JSO_SCEN[scenTrack]||[];S={list:single?[shuffle(list)[0]]:list,i:0,pts:0,max:0,single:single};drawScen()}
function drawScen(){
  var s=S.list[S.i];
  $("#scenBody").innerHTML='<div class="card"><div class="q-top"><span>'+(S.single?"Daily scenario":"Scenario "+(S.i+1)+" of "+S.list.length)+'</span></div><h3>'+esc(s.t)+'</h3><p>'+esc(s.s)+'</p>'+shuffle(s.o).map(function(o){return '<button class="opt" data-p="'+o.p+'" data-w="'+esc(o.w)+'">'+esc(o.x)+'</button>'}).join("")+'<div id="scenWhy"></div></div><button class="btn btn-ghost btn-sm" id="scenQuit">Back</button>';
  $("#scenQuit").onclick=function(){S=null;drawScenHub()};
  $$("#scenBody .opt").forEach(function(b){b.onclick=function(){var p=+b.dataset.p;$$("#scenBody .opt").forEach(function(x){x.disabled=true;if(+x.dataset.p===2)x.classList.add("right")});if(p<2)b.classList.add("wrong");
    S.pts+=p;S.max+=2;P.scen=(P.scen||0)+1;
    $("#scenWhy").innerHTML='<div class="why"><b>'+(p===2?"Best choice. ":p===1?"Partly. ":"Risky choice. ")+'</b>'+esc(b.dataset.w)+'<br><br><b>On the job:</b> '+esc(s.real)+'</div><button class="btn btn-navy" id="scenNext" style="margin-top:10px">'+(S.i+1<S.list.length?"Next scenario":"Finish")+'</button>';
    $("#scenNext").onclick=function(){S.i++;if(S.i<S.list.length)drawScen();else finishScen()}}});
}
function finishScen(){
  P.best=P.best||{};var k="scen|"+scenTrack;var val=S.pts+"/"+S.max;if(!S.single&&(!P.best[k]||parseInt(P.best[k])<S.pts))P.best[k]=val;
  addXP(S.pts*5);markDay();save();
  $("#scenBody").innerHTML='<div class="card result"><div class="big">'+S.pts+' / '+S.max+'</div><p class="small muted">Points for safe, calm, honest choices.</p><div class="two"><button class="btn btn-ghost" id="scenAgain">Try again</button><button class="btn btn-navy" data-go="real">What the job really involves</button></div></div>';
  S=null;$("#scenAgain").onclick=drawScenHub;checkBadges();
}
drawScenHub();

/* ---------- real job ---------- */
var realTrack="police";
$$("#realTrack button").forEach(function(b){b.onclick=function(){realTrack=b.dataset.t;$$("#realTrack button").forEach(function(x){x.classList.toggle("on",x===b)});drawReal()}});
function drawReal(){var d=D.daylife[realTrack];var link={police:"police",corrections:"corrections",dispatcher:"dispatcher",cso:"cso"}[realTrack];
 $("#realBody").innerHTML='<div class="card"><h3>'+esc(d.title)+'</h3><ul class="clean small">'+d.items.map(function(x){return '<li>'+esc(x)+'</li>'}).join("")+'</ul>'+srcLink(link,"JSO "+D.roles.filter(function(r){return r.id===realTrack})[0].name+" page")+' &middot; <a class="src" href="'+L.faq+'" target="_blank" rel="noopener">JSO FAQ &#8599;</a></div>'+
 '<div class="card"><h3>Try it yourself</h3><p class="small muted">Scenario practice shows how these moments feel.</p><button class="btn btn-ghost" data-go="scenarios">Open tough scenarios</button></div>'}
drawReal();

/* ---------- physical ---------- */
var physTab="mile";
$$("#physSeg button").forEach(function(b){b.onclick=function(){physTab=b.dataset.t;$$("#physSeg button").forEach(function(x){x.classList.toggle("on",x===b)});drawPhys()}});
var WK=[
 ["Week 1","Build the habit","Jog 1 minute, walk 2 minutes, repeat 6 times (18 min)","Same session, 6 rounds","Same session, and add a 5 minute easy walk after"],
 ["Week 2","Longer jogs","Jog 2 minutes, walk 2 minutes, repeat 5 times","Jog 2 minutes, walk 1 minute, repeat 6 times","Benchmark: one mile, run or walk as needed. Log your time"],
 ["Week 3","Stretch the jog","Jog 3 minutes, walk 90 seconds, repeat 5 times","Jog 4 minutes, walk 90 seconds, repeat 4 times","Jog 5 minutes, walk 1 minute, repeat 3 times"],
 ["Week 4","First big step","Jog 6 minutes, walk 1 minute, repeat 3 times","Jog 8 minutes, walk 2 minutes, repeat 2 times","Benchmark: one mile. Aim to run most of it"],
 ["Week 5","Run continuously","Jog 12 minutes without stopping","Jog 10 minutes easy, then 4 x 30 second faster strides","Jog 15 minutes without stopping"],
 ["Week 6","Add pace","Jog 15 minutes easy","Quarter mile (400 m) at goal pace, jog 2 minutes, repeat 3 times","Benchmark: one mile. Target 13:00 or better"],
 ["Week 7","Goal pace","Jog 20 minutes easy","400 m at goal pace (about 2:45), jog 2 minutes, repeat 4 times","Jog 15 minutes easy, then one mile at steady effort"],
 ["Week 8","Test day","Easy 15 minute jog","Rest day, hydrate, sleep, lay out your gear","Benchmark: one mile. Standard: under 12:00. Cushion: 11:00"]];
var ladS=LS("lad",{});
var PATW=[
 ["Week 1","Base","Brisk walk or easy jog 15 minutes, then 2 rounds: 10 bodyweight squats, 10 step-ups on a sturdy step, 20 second plank","Easy jog 15 minutes","Walk 20 minutes, stretch"],
 ["Week 2","Legs and grip","3 rounds: 12 squats, 10 lunges each leg, farmer carry (two heavy bags or dumbbells) 30 yards","Mile ladder session","Mobility: hips, ankles, shoulders 10 minutes"],
 ["Week 3","Power","4 rounds: 8 squat jumps (or fast sit-to-stands), 10 step-ups, sled-style push: push a heavy object or wall drive 15 seconds","Easy jog 20 minutes","Walk 20 minutes"],
 ["Week 4","Course practice","Set up cones: sprint 50 yards, drag or carry weight 15 yards, up and down stairs, lift a weight to table height, broad jump, serpentine sprints","Mile ladder session","Rest and stretch"],
 ["Week 5","Speed","6 x 25 yard sprints with full recovery, then stairs or step-ups 3 x 30 seconds","Easy jog 20 minutes","Mobility 10 minutes"],
 ["Week 6","Repeat efforts","2 practice runs of your course setup, rest 5 minutes between","Mile ladder session","Walk 20 minutes"],
 ["Week 7","Sharpen","1 timed practice run, then 4 x 25 yard sprints","Easy jog 15 minutes, strides","Rest"],
 ["Week 8","Test week","Light practice run early in the week","Rest, hydrate, sleep","Screening day: warm up, then give a clean effort"]];
var patS=LS("pat",{});
function ladderHTML(plan,state,key){
  var tot=0,h="";
  plan.forEach(function(w,i){var n=0;for(var d=0;d<3;d++)if(state[i+"-"+d])n++;tot+=n;
    h+='<div class="wk'+(n===3?" fin":"")+'"><div class="n">'+(i+1)+'</div><div class="bx"><b>'+esc(w[0])+': '+esc(w[1])+'</b><div class="small muted">'+n+' of 3 sessions done</div><div class="days">'+[2,3,4].map(function(c,d){var on=!!state[i+"-"+d];return '<button class="day'+(on?" done":"")+'" data-k="'+i+"-"+d+'" aria-pressed="'+on+'"><span class="bx2">'+(on?"&#10003;":"")+'</span><span><b>Session '+(d+1)+':</b> '+esc(w[c])+'</span></button>'}).join("")+'</div></div></div>'});
  return {h:h,tot:tot};
}
function drawPhys(){
  var B=$("#physBody");
  if(physTab==="mile"){
    var L1=ladderHTML(WK,ladS);
    B.innerHTML='<div class="card"><h3>8-week mile ladder</h3><p class="small">JSO requires a mile in under 12 minutes for police, corrections, CSO and auxiliary applicants. This plan is our own suggestion, three sessions a week, to build toward it with a cushion.</p><div class="bar"><i style="width:'+Math.round(L1.tot/24*100)+'%"></i></div><div class="small muted" style="margin-top:4px">'+L1.tot+' of 24 sessions &middot; pace guide: 12:00 is about 3:00 per quarter mile</div>'+srcLink("police","JSO Police Officer page")+'</div>'+L1.h;
    $$("#physBody .day").forEach(function(b){b.onclick=function(){ladS[b.dataset.k]=!ladS[b.dataset.k];SV("lad",ladS);if(ladS[b.dataset.k]){markDay();addXP(5);save()}drawPhys();checkBadges()}});
  } else if(physTab==="pat"){
    var L2=ladderHTML(PATW,patS);
    B.innerHTML='<div class="card"><h3>Police Physical Abilities Test</h3><p class="small">JSO describes a continuous outdoor course of 250 yards. In JSO\'s video: start seated in a chair, sprint 50 yards to a 165 lb weighted sled, drag it 15 yards, sprint 15 yards to stairs, go up six stairs and back down (handrails may be used), sprint 35 yards, lift a 70 lb weight from the ground to a 4 ft table, sprint 20 to 25 yards, jump a simulated 4 ft ditch, then sprint four 25 yard legs in a serpentine pattern, then run a mile in under 12 minutes. The video\'s captions give a failing score for the course as "9.66 or greater" without a clear unit, so confirm the passing time with JSO.</p><a class="src" href="'+L.patPolice+'" target="_blank" rel="noopener">Watch: JSO police PAT video &#8599;</a></div>'+
    '<div class="card"><h3>Corrections Physical Abilities Test</h3><p class="small">In JSO\'s video: sprint 25 yards to a 165 lb weighted sled, drag it 15 yards, sprint 15 yards to stairs, up six stairs and back down, sprint 35 yards, lift a 70 lb weight to a 4 ft table, sprint 8 yards and put on a Scott Air pack mounted on a simulated wall. A score of 62.51 seconds or greater is a failing score. Then run a mile in under 12 minutes.</p><a class="src" href="'+L.patCorr+'" target="_blank" rel="noopener">Watch: JSO corrections PAT video &#8599;</a></div>'+
    '<div class="card"><h3>8-week abilities plan</h3><p class="small">Our own suggestion to build legs, grip, stairs and sprint speed for the course. Use safe substitutes for the sled and weights. CSO applicants must also be able to lift up to 50 lbs.</p><div class="bar"><i style="width:'+Math.round(L2.tot/24*100)+'%"></i></div><div class="small muted" style="margin-top:4px">'+L2.tot+' of 24 sessions</div></div>'+L2.h;
    $$("#physBody .day").forEach(function(b){b.onclick=function(){patS[b.dataset.k]=!patS[b.dataset.k];SV("pat",patS);if(patS[b.dataset.k]){markDay();addXP(5);save()}drawPhys()}});
  } else if(physTab==="talk"){
    drawTalk();
  } else {
    drawLog();
  }
}
var talkKey="mile", talkI=0, talkTimer=null;
function drawTalk(){
  var T=D.talk[talkKey];
  $("#physBody").innerHTML='<div class="card"><h3>Self-talk scripts</h3><p class="small muted">Short lines to repeat before and during hard efforts. Read them aloud or play them as a slow slideshow. These are our own suggestions.</p><div class="chips">'+Object.keys(D.talk).map(function(k){return '<button class="chip'+(k===talkKey?" on":"")+'" data-tk="'+k+'">'+esc(D.talk[k].title)+'</button>'}).join("")+'</div></div>'+
   '<div class="talk" id="talkCard"><span>'+esc(T.lines[talkI%T.lines.length])+'</span></div>'+
   '<div class="two" style="margin-top:10px"><button class="btn btn-ghost" id="talkPrev">Previous</button><button class="btn btn-navy" id="talkNext">Next line</button></div>'+
   '<button class="btn btn-ghost" id="talkAuto" style="margin-top:10px">Play slideshow</button>'+
   '<div class="card" style="margin-top:12px"><h3>Full script: '+esc(T.title)+'</h3><ol class="small">'+T.lines.map(function(l){return '<li>'+esc(l)+'</li>'}).join("")+'</ol><button class="btn btn-ghost btn-sm" id="talkSay">Read aloud</button></div>';
  $$("#physBody [data-tk]").forEach(function(b){b.onclick=function(){talkKey=b.dataset.tk;talkI=0;clearInterval(talkTimer);talkTimer=null;drawTalk()}});
  function bump(){talkI++;P.talk=(P.talk||0)+1;save();drawTalk();checkBadges()}
  $("#talkNext").onclick=bump;
  $("#talkPrev").onclick=function(){talkI=(talkI-1+T.lines.length)%T.lines.length;drawTalk()};
  $("#talkAuto").onclick=function(){if(talkTimer){clearInterval(talkTimer);talkTimer=null;this.textContent="Play slideshow";return}this.textContent="Pause slideshow";talkTimer=setInterval(function(){if(physTab!=="talk"){clearInterval(talkTimer);talkTimer=null;return}talkI++;P.talk=(P.talk||0)+1;save();var T2=D.talk[talkKey];var c=$("#talkCard span");if(c)c.textContent=T2.lines[talkI%T2.lines.length]},4000)};
  $("#talkSay").onclick=function(){try{if(!window.speechSynthesis){toast("Read-aloud isn't available in this browser");return}speechSynthesis.cancel();T.lines.forEach(function(l){var u=new SpeechSynthesisUtterance(l);u.rate=.9;speechSynthesis.speak(u)})}catch(e){}};
}
function drawLog(){
  var logs=LS("milelog",[]);
  $("#physBody").innerHTML='<div class="card"><h3>Log a mile time</h3><p class="small muted">Track your progress toward under 12:00. Times stay on this device.</p><div class="two"><input id="mMin" type="number" min="4" max="40" placeholder="Minutes" style="padding:12px;border:2px solid var(--line);border-radius:10px;font-size:16px"><input id="mSec" type="number" min="0" max="59" placeholder="Seconds" style="padding:12px;border:2px solid var(--line);border-radius:10px;font-size:16px"></div><button class="btn btn-navy" id="mSave" style="margin-top:10px">Save time</button></div>'+
   '<div class="card"><h3>Your times</h3>'+(logs.length?logs.slice().reverse().map(function(l){var tot=l.m*60+l.s;return '<div class="payrow"><span>'+esc(l.d)+'</span><b'+(tot<720?' style="color:var(--good)"':'')+'>'+l.m+':'+String(l.s).padStart(2,"0")+(tot<720?' &#10003; under 12:00':'')+'</b></div>'}).join(""):'<p class="muted small">No times yet.</p>')+'</div>';
  $("#mSave").onclick=function(){var m=parseInt($("#mMin").value,10),s=parseInt($("#mSec").value||"0",10);if(isNaN(m)||m<1||isNaN(s)||s<0||s>59){toast("Enter minutes and seconds");return}logs.push({d:todayKey(),m:m,s:s});SV("milelog",logs);markDay();save();drawLog()};
}
drawPhys();

/* ---------- checklist ---------- */
var CK={
 police:[["Eligibility",["At least 21 years old","U.S. citizen","Valid driver's license in your state of residence","High school diploma or GED (official transcripts ready)","One police education path: bachelor's degree; associate's plus qualifying experience; Edward Waters University 3+1 Criminal Justice program; 3 years active military (DD 214); 3 years full-time law enforcement; or 4 years as a JSO corrections officer, CSO, certified bailiff or judicial officer","No felony conviction, and no misdemeanor for false statement, perjury or domestic violence","No dishonorable discharge"]],
  ["Documents",["Official high school or GED transcripts","Official college transcripts, if using a degree path","DD 214, if using a military path or the veteran test exemption","Degree copy and transcripts showing it was conferred, if claiming the education exemption from the police basic abilities test","If certified: Florida certification and state exam score"]],
  ["Testing and physical",["CJBAT law enforcement version passed, or exemption documented","Mile run under 12 minutes","Police Physical Abilities Test: 250 yard outdoor course","Background review: credit, past drug use, social media, driving, work history","Tattoo policy checked"]]],
 corrections:[["Eligibility",["At least 18 years old","U.S. citizen","Valid driver's license in your state of residence","High school diploma or GED (official transcripts ready)","No felony conviction, and no misdemeanor for false statement, perjury or domestic violence","No dishonorable discharge"]],
  ["Documents",["Official high school or GED transcripts","If certified: Florida corrections certification and state exam score"]],
  ["Testing and physical",["Basic abilities test passed with 70% or better (JSO names the COBAT and links the CJBAT; confirm with a recruiter)","Mile run under 12 minutes","Corrections Physical Abilities Test","Background review: credit, past drug use, social media, driving, work history","Tattoo policy checked"]]],
 dispatcher:[["Eligibility",["At least 18 years old","Type at least 30 words per minute","Able to work all shifts, weekends and holidays","High school diploma or GED (preferred)"]],
  ["Testing and background",["Practice typing speed","Pre-employment skills test (listed on the posting)","Background review: credit, past drug use, social media, driving, work history","Tattoo policy checked"]]],
 cso:[["Eligibility",["At least 18 years old","Valid driver's license in your state of residence","High school diploma or GED (official transcripts ready)","No felony conviction, and no misdemeanor for false statement, perjury or domestic violence"]],
  ["Physical",["Mile run under 12 minutes","Able to lift up to 50 lbs","Confirmed with a recruiter whether a CSO class is open"]]]
};
var ckTrack=LS("cktrack","police"), ckDone=LS("ck",{});
function ckItems(t){var a=[];CK[t].forEach(function(g){g[1].forEach(function(x,i){a.push(t+"|"+g[0]+"|"+i)})});return a}
function ckPercent(){var best=0;Object.keys(CK).forEach(function(t){var it=ckItems(t);var d=it.filter(function(k){return ckDone[k]}).length;best=Math.max(best,Math.round(d/it.length*100))});return best}
$$("#ckSeg button").forEach(function(b){b.onclick=function(){ckTrack=b.dataset.t;SV("cktrack",ckTrack);drawCk()}});
function drawCk(){
  $$("#ckSeg button").forEach(function(b){b.classList.toggle("on",b.dataset.t===ckTrack)});
  var all=0,dn=0,h="";
  CK[ckTrack].forEach(function(g){var d=g[1].filter(function(x,i){return ckDone[ckTrack+"|"+g[0]+"|"+i]}).length;all+=g[1].length;dn+=d;
    h+='<div class="grp"><h3>'+esc(g[0])+'<span>'+d+' / '+g[1].length+'</span></h3>'+g[1].map(function(x,i){var k=ckTrack+"|"+g[0]+"|"+i,on=!!ckDone[k];return '<button class="ck'+(on?" done":"")+'" data-k="'+esc(k)+'" aria-pressed="'+on+'"><span class="bx">'+(on?"&#10003;":"")+'</span><span class="tx">'+esc(x)+'</span></button>'}).join("")+'</div>'});
  $("#ckList").innerHTML=h;
  var pct=Math.round(dn/all*100);$("#ckPct").textContent=pct+"%";$("#ckCnt").textContent=dn+" of "+all+" ready";$("#ckBar").style.width=pct+"%";
  $$("#ckList .ck").forEach(function(b){b.onclick=function(){var k=b.dataset.k;ckDone[k]=!ckDone[k];SV("ck",ckDone);drawCk();checkBadges()}});
}
$("#ckReset").onclick=function(){if(confirm("Clear this checklist?")){ckItems(ckTrack).forEach(function(k){delete ckDone[k]});SV("ck",ckDone);drawCk()}};
drawCk();

/* ---------- install + service worker ---------- */
var dp=null,ib=$("#inst"),ih=$("#ihint");
window.addEventListener("beforeinstallprompt",function(e){e.preventDefault();dp=e;ib.style.display="inline-block"});
var ios=/iphone|ipad|ipod/i.test(navigator.userAgent),sa=window.matchMedia&&window.matchMedia("(display-mode: standalone)").matches;
if(ios&&!sa){ib.style.display="inline-block"}
ib.onclick=function(){if(dp){dp.prompt();dp=null;ib.style.display="none"}else{ih.hidden=false}};

/* ---------- FAQ quick taps ---------- */
function faqScroll(el){if(!el)return;var top=document.querySelector(".top");var off=(top?top.offsetHeight:0)+10;var y=el.getBoundingClientRect().top+window.pageYOffset-off;window.scrollTo({top:Math.max(0,y),behavior:"smooth"})}
function faqOpen(id){
  show("faq");
  var d=document.getElementById(id);
  if(d&&d.tagName==="DETAILS"){$$("#faqList details.fq").forEach(function(x){x.hidden=false});var fs=$("#faqSearch");if(fs&&fs.value){fs.value="";faqFilter("")}d.open=true;$$("#faqKeys .fk").forEach(function(b){b.classList.toggle("on",b.dataset.faq===id.slice(4))});setTimeout(function(){faqScroll(d)},30)}
  else window.scrollTo(0,0);
}
function faqFilter(q){
  q=(q||"").trim().toLowerCase();var n=0;
  $$("#faqList details.fq").forEach(function(d){var t=(d.textContent+" "+(d.dataset.keys||"")).toLowerCase();var hit=!q||q.split(/\s+/).every(function(w){return t.indexOf(w)>=0});d.hidden=!hit;if(hit)n++;if(q&&hit)d.open=true});
  $$("#faqList .faq-grp").forEach(function(g){var any=false,e=g.nextElementSibling;while(e&&!e.classList.contains("faq-grp")){if(e.classList.contains("fq")&&!e.hidden)any=true;e=e.nextElementSibling}g.hidden=!any});
  var nn=$("#faqNone");if(nn)nn.hidden=n>0;
}
(function(){
  var keys=$("#faqKeys");if(!keys)return;
  keys.addEventListener("click",function(e){var b=e.target.closest(".fk");if(!b)return;var id="faq-"+b.dataset.faq;if(location.hash!=="#"+id)history.replaceState(null,"","#"+id);faqOpen(id)});
  $$("#faqList details.fq").forEach(function(d){d.addEventListener("toggle",function(){if(d.open&&d.id&&location.hash!=="#"+d.id)history.replaceState(null,"","#"+d.id)})});
  var fs=$("#faqSearch");if(fs)fs.addEventListener("input",function(){faqFilter(fs.value)});
  var all=$("#faqAll"),openAll=false;if(all)all.addEventListener("click",function(){openAll=!openAll;$$("#faqList details.fq").forEach(function(d){d.open=openAll});all.textContent=openAll?"Close all":"Open all"});
})();
if("serviceWorker" in navigator){window.addEventListener("load",function(){navigator.serviceWorker.register("sw.js",{scope:"./"}).catch(function(){})})}

/* start */
var hv=location.hash.slice(1);
if(hv==="daily")go("daily"); else if(hv.indexOf("faq-")===0)faqOpen(hv); else show(VIEWS.indexOf(hv)>=0?hv:"home");
drawHome();
})();
