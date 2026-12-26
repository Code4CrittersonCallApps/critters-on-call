
(function(){
const $=s=>document.querySelector(s);
const money=n=>'$'+(Math.round((+n||0)*100)/100).toLocaleString(undefined,{minimumFractionDigits:0,maximumFractionDigits:2});
const num=id=>{const e=document.getElementById(id);return e?+e.value||0:0;};
const val=id=>{const e=document.getElementById(id);return e?e.value:'';};
function inp(id,label,v,attrs){return '<label class="cf"><span>'+label+'</span><input type="number" id="'+id+'" value="'+v+'" '+(attrs||'')+'></label>';}
function sel(id,label,opts,v){return '<label class="cf"><span>'+label+'</span><select id="'+id+'">'+opts.map(o=>'<option value="'+o[0]+'"'+(String(o[0])===String(v)?' selected':'')+'>'+o[1]+'</option>').join('')+'</select></label>';}
function row(a,b){return '<tr style="cursor:default"><td>'+a+'</td><td class="n">'+b+'</td></tr>';}

// ---- Summer Scholars calculator (OFFICIAL SUMMER SCHOLARS CALCULATOR 4.21.26) ----
function scholars(){
 const rate=num('ss_rate'), hpd=num('ss_hpd'), weeks=num('ss_weeks'), add=num('ss_add'), dep=num('ss_dep')/100, pays=num('ss_pays')||1, promo=num('ss_promo'), kids=num('ss_kids'), coh=num('ss_coh');
 const hours=hpd*5*weeks;
 const cost=hours*rate;
 const total=cost+add;
 const deposit=dep*total;
 const weekly=0.75*total/pays;
 const afterPromo=cost-promo;
 const depAfter=dep*afterPromo;
 const gifts=0.2*total;
 const eff=afterPromo-gifts;
 const season=total*kids*coh;
 $('#ss_out').innerHTML='<table><tbody>'+
  row('Total hours (hours/day × 5 days × weeks)',hours.toLocaleString())+
  row('Cost per child (total hours × hourly base rate)',money(cost))+
  row('Total program cost per child (with add-ons)',money(total))+
  row('Deposit amount',money(deposit))+
  row('Weekly payment (75% of cost ÷ payments)',money(weekly))+
  row('Total after promotions',money(afterPromo))+
  row('Deposit after promotions',money(depAfter))+
  row('Real hourly after promotions',money(hours?afterPromo/hours:0))+
  row('20% free gifts',money(gifts))+
  row('Effective total after gifts',money(eff))+
  row('Effective hourly after gifts',money(hours?eff/hours:0))+
  row('<b>Season revenue: cost per child × scholars per cohort × cohorts</b>','<b>'+money(season)+'</b>')+
  '</tbody></table>';
}

// ---- Official Pricing Calculator ----
const PKG={BH:['Bunny Haven 60 min',225,50],MZ:['Mini petting zoo 75 min',325,0],SPZ:['Standard petting zoo 90 min',499,0]};
const TRAVEL={BH:[40,70,99],MZ:[125,175,180],SPZ:[175,225,250]};
function pricing(){
 const mode=val('pc_mode'), pk=val('pc_pkg'), band=+val('pc_band'), svcIn=num('pc_svc'), feeIn=num('pc_fee');
 let svc, fee, name;
 if(pk==='CUSTOM'){svc=svcIn;fee=feeIn;name='Custom services and fees';}
 else {svc=PKG[pk][1];fee=feeIn||TRAVEL[pk][band];name=PKG[pk][0];}
 let svcOff, feeOff, svcLabel, feeLabel;
 if(mode==='VIOLET'){svcOff=0.5;feeOff=0.75;svcLabel='50% off';feeLabel='75% off';}
 else {svcOff=0.25;feeOff=0.5;svcLabel='25% off';feeLabel='50% off';}
 const list=svc+fee;
 const ds=svc*(1-svcOff), df=fee*(1-feeOff);
 const disc=ds+df;
 $('#pc_out').innerHTML='<table><tbody>'+
  row('Package',name)+
  row('List services',money(svc))+
  row('List fees (travel)',money(fee))+
  row('List total',money(list))+
  row((mode==='VIOLET'?'Violet':'Golden')+' Ticket services ('+svcLabel+')',money(ds))+
  row((mode==='VIOLET'?'Violet':'Golden')+' Ticket fees ('+feeLabel+')',money(df))+
  row('Discounted total',money(disc))+
  row('<b>Total savings</b>','<b>'+money(list-disc)+'</b>')+
  '</tbody></table><p class="note">'+(mode==='VIOLET'?'Violet Ticket: 50% off services and 75% off fees, for schools, churches and nonprofits.':'Golden Ticket: 25% off services and 50% off fees.')+' Travel bands from the calculator: Bunny Haven $40 / $70 / $99; Mini $125 / $175 / $180; Standard $175 / $225 / $250 (under 20, 20–40, 40–60 miles).</p>';
}

// ---- Helper pay calculator ----
function helper(){
 const rate=+val('hp_rate'), hrs=num('hp_hrs'), drive=num('hp_drive'), miles=num('hp_miles'), mpg=num('hp_mpg')||1, gas=num('hp_gas'), gigs=num('hp_gigs'), helpers=num('hp_helpers');
 const paid=hrs+drive;
 const pay=paid*rate;
 const fuel=miles/mpg*gas;
 const other=paid*15+miles*0.76;
 $('#hp_out').innerHTML='<table><tbody>'+
  row('Paid hours (gig hours + driving and loading)',paid.toLocaleString())+
  row('<b>Helper pay for this gig</b> ('+paid+' hrs × '+money(rate)+')','<b>'+money(pay)+'</b>')+
  row('Gas for '+miles+' miles at '+money(gas)+'/gal, '+mpg+' mpg',money(fuel))+
  row('Helper keeps after gas',money(pay-fuel))+
  row('Comparison:  gig hours × $15 Florida minimum wage + miles × $0.76 IRS rate',money(other))+
  row('Helper cost for '+gigs+' gigs a week × '+helpers+' helpers × 52 weeks',money(pay*gigs*helpers*52))+
  '</tbody></table><p class="note">Helper hub rates: $20/hr lighter gigs, $25/hr delivery or heavier gigs; every hour counts, driving included. Gig worker rate calculator sheet: easy job $20/hr, gas $0.50 per round-trip mile. Comparison uses Florida minimum wage $15 (from Sep 30, 2026) and the IRS mileage rate of 76 cents.</p>';
}

// ---- Melesia seller calculator ----
function melesia(){
 const kind=val('mc_kind'), day=val('mc_day'), quoted=num('mc_quoted'), travel=num('mc_travel'), hay=num('mc_hay'), mkt=val('mc_mkt')==='1', charity=val('mc_charity')==='1', n=num('mc_n')||1;
 let price=0, floor=0, earn=0, note='';
 if(kind==='MONTHLY'){price=quoted||185;floor=150;earn=25+Math.max(0,price-floor)/2;note='Recurring: $25 for every visit the client pays for, plus half of anything over the $150 monthly floor.';}
 else if(kind==='QUARTERLY'){price=quoted||250;floor=200;earn=25+Math.max(0,price-floor)/2;note='Recurring: $25 for every visit the client pays for, plus half of anything over the $200 quarterly floor.';}
 else {
  const list=quoted||(day==='WE'?549:359);
  price=list+travel+hay;
  if(kind==='VIOLET'){price=list*0.5+(travel+hay)*0.25;note='Violet: 50% off services and 75% off travel and fees. ';}
  earn=Math.max(100,0.2*price)+(mkt?50:0);
  note+='Events pay 20% of the price the client pays, $100 minimum, plus $50 if worked as B2C marketing.';
 }
 if(charity) note+=' Small charity includes 3 to 5 Gold cards, value $100 each.';
 $('#mc_out').innerHTML='<table><tbody>'+
  row('Client price',money(price))+
  row('Floor',floor?money(floor):'—')+
  row('<b>Seller earns per account</b>','<b>'+money(earn)+'</b>')+
  row('Seller earns across '+n+' accounts',money(earn*n))+
  '</tbody></table><p class="note">'+note+' Paid when Sheehan Homestead is paid. Custom work, STEM, assemblies and after school go to Michael.</p>';
}

window.OCB_CALC={render:function(){
 $('#main').innerHTML='<h1>Calculators</h1><p class="sub">The working calculators already built for summer camp, pricing, helper pay and seller pay, rebuilt here with the same inputs and formulas. Change any input and the result updates.</p>'+
 '<div class="grid2">'+
 '<div class="card" id="calc-scholars"><h3>Summer Scholars calculator</h3><p class="small">Source: OFFICIAL SUMMER SCHOLARS CALCULATOR (4.21.26). List $25 an hour; 5, 7 or 9 hours a day; 8-week season.</p><div class="cform">'+
  inp('ss_rate','Hourly base rate $',25)+sel('ss_hpd','Hours per day',[[5,'5'],[7,'7'],[9,'9']],7)+inp('ss_weeks','Weeks',8)+inp('ss_add','Add-ons $ (299–2,499)',0)+
  sel('ss_dep','Deposit %',[[25,'25%'],[50,'50%'],[100,'100%']],25)+sel('ss_pays','Weekly payments',[[8,'8'],[10,'10'],[12,'12'],[4,'4 (2-week cohort)']],10)+inp('ss_promo','Promotions applied $ (up to 2,500)',0)+
  inp('ss_kids','Scholars per cohort',10)+inp('ss_coh','Cohorts',3)+
 '</div><div id="ss_out"></div><p class="note">Promotions on record: questionnaire thank-you $500 add-on / $300 credit; early bird $750 / $500; 100% deposit $1,000 / $750; 50% deposit $750 / $500; review $500 / $250. Counselors in training 14–16 pay $10/hr, 16+ pay $7.77/hr. Drop-in hourly rates $33, $27, $25, $22, $15 by volume.</p></div>'+
 '<div class="card" id="calc-pricing"><h3>Official Pricing Calculator</h3><p class="small">Source: Official Pricing Calculator. Golden Ticket and Violet Ticket discounts on services and fees.</p><div class="cform">'+
  sel('pc_mode','Ticket',[['GOLDEN','Golden Ticket'],['VIOLET','Violet Ticket']],'GOLDEN')+
  sel('pc_pkg','Package',[['BH','Bunny Haven 60 min · $225'],['MZ','Mini petting zoo 75 min · $325'],['SPZ','Standard petting zoo 90 min · $499'],['CUSTOM','Custom']],'MZ')+
  sel('pc_band','Travel band',[[0,'Under 20 miles'],[1,'20–40 miles'],[2,'40–60 miles']],0)+
  inp('pc_svc','Custom services $',325)+inp('pc_fee','Travel fee $ (0 = band rate)',0)+
 '</div><div id="pc_out"></div></div>'+
 '<div class="card" id="calc-helper"><h3>Helper pay calculator</h3><p class="small">Sources: Helper hub pay sheet and the Gig worker rate calculator.</p><div class="cform">'+
  sel('hp_rate','Rate',[[20,'$20/hr lighter gig'],[25,'$25/hr delivery or heavier gig']],20)+
  inp('hp_hrs','Gig hours',3,'step="0.5"')+inp('hp_drive','Driving and loading hours',0,'step="0.5"')+inp('hp_miles','Round-trip miles',0)+inp('hp_mpg','Vehicle mpg',20)+inp('hp_gas','Gas $/gal',4,'step="0.1"')+
  inp('hp_gigs','Gigs per helper per week',3)+inp('hp_helpers','Helpers',23)+
 '</div><div id="hp_out"></div></div>'+
 '<div class="card" id="calc-melesia"><h3>Seller pricing calculator</h3><p class="small">Source: the Melesia pricing calculator. Client price, floor and what the seller earns.</p><div class="cform">'+
  sel('mc_kind','What is being sold',[['EVENT','One-time event (list price)'],['VIOLET','Violet event'],['MONTHLY','Monthly subscription visit'],['QUARTERLY','Quarterly subscription visit']],'EVENT')+
  sel('mc_day','Service day',[['WD','Weekday Standard $359'],['WE','Weekend Standard $549']],'WD')+
  inp('mc_quoted','Price quoted $ (0 = default)',0)+inp('mc_travel','Travel $',0)+inp('mc_hay','Hay fee $',0)+
  sel('mc_mkt','Worked as B2C marketing',[[0,'No'],[1,'Yes, $50']],0)+sel('mc_charity','Small charity',[[0,'No'],[1,'Yes']],'0')+inp('mc_n','Accounts',1)+
 '</div><div id="mc_out"></div></div>'+
 '</div>'+
 '<h2>What the documented camp work produces</h2><table><thead><tr><th>Source</th><th>Math</th><th class="n">Result</th></tr></thead><tbody>'+
 '<tr style="cursor:default"><td>Summer Scholars calculator, 7-hour day</td><td>7 hrs × 5 days × 8 weeks × $25 = $7,000 per child × 10 scholars × 3 cohorts</td><td class="n">$210,000</td></tr>'+
 '<tr style="cursor:default"><td>Summer Scholars calculator, 9-hour day</td><td>9 × 5 × 8 × $25 = $9,000 per child × 10 × 3 cohorts</td><td class="n">$270,000</td></tr>'+
 '<tr style="cursor:default"><td>Summer Scholars calculator, 5-hour day</td><td>5 × 5 × 8 × $25 = $5,000 per child × 10 × 3 cohorts</td><td class="n">$150,000</td></tr>'+
 '<tr style="cursor:default"><td>CPO Products/Pricing, Revamped Summer sheet</td><td>Cohort mix $63,091 × 3 cohorts</td><td class="n">$189,273</td></tr>'+
 '<tr style="cursor:default"><td>Summer Scholars 2027 quota (Dec 1)</td><td>10 campers × $100 a child-day × 5 days × 10 weeks = $50,000 per cohort × 3</td><td class="n">$150,000</td></tr>'+
 '<tr style="cursor:default"><td>CPO Products/Pricing, 2026 Summer Camp sheet</td><td>20 students × $3,920 lowest camper price</td><td class="n">$78,400</td></tr>'+
 '</tbody></table><p class="note">The largest documented camp figure is $270,000 for 3 cohorts at the 9-hour day. The single-location stack already carries camp at $338,000, so the documented camp work does not raise the single-location total above $2,985,625.</p>';
 $('#main').querySelectorAll('input,select').forEach(e=>{e.addEventListener('input',run);e.addEventListener('change',run);});
 run();
}};
function run(){scholars();pricing();helper();melesia();}
})();
