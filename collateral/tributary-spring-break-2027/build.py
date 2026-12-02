import pathlib, asyncio
from decimal import Decimal as D, ROUND_HALF_UP
from playwright.async_api import async_playwright
H=pathlib.Path(__file__).parent
def r(x): return D(x).quantize(D('0.01'),ROUND_HALF_UP)
def m(x): return '${:,.2f}'.format(r(x))
P=D('0.75')
LIST={'mini':D(549),'std':D(749),'side':D(998),'bunny':D(399),'stem':D(588)}  # 2-hr weekday-ladder-consistent list prices
PART={k:r(v*P) for k,v in LIST.items()}
# Option A lineup
A={'MON':'mini','TUE':'bunny','WED':'std','THU':'mini','FRI':'side'}
a_list=sum(LIST[v] for v in A.values()); a_part=sum(PART[v] for v in A.values())
a_tot=r(a_part*D('0.90')); a_save=a_list-a_tot
stem_list=LIST['stem']*4; stem_part=PART['stem']*4
ap_tot=r((a_part+stem_part)*D('0.90')); ap_list=a_list+stem_list
def ex(items,pct):
    sub=sum(PART[i] for i in items); return sub, r(sub*(1-D(pct))), sum(LIST[i] for i in items)
E1=ex(['mini','side'],'0.05'); E2=ex(['mini','std','side'],'0.05'); E3=ex(['stem','mini','side'],'0.05')
print('A',a_list,a_part,a_tot,a_save,a_tot/5); print('A+',ap_list,ap_tot); print(E1,E2,E3); print(PART)
FONTS='''@font-face{font-family:"Playfair Display";src:url("assets/PlayfairDisplay-Variable.ttf");font-weight:400 900}
@font-face{font-family:"Playfair Display";src:url("assets/PlayfairDisplay-Italic-Variable.ttf");font-weight:400 900;font-style:italic}
@font-face{font-family:"Source Sans 3";src:url("assets/SourceSans3-Variable.ttf");font-weight:200 900}
@font-face{font-family:"Cinzel";src:url("assets/Cinzel-Variable.ttf");font-weight:400 900}
*{box-sizing:border-box;margin:0;padding:0}
:root{--sage:#4F6559;--accent:#2F4F3E;--cream:#F3EEE4;--gold:#D4B45A;--gold-deep:#B8923A;--ink:#1a241c;--muted:#3c4a41}
@page{size:8.5in 11in;margin:0}
html,body{width:816px;height:1056px;overflow:hidden;background:var(--cream);color:var(--ink);font-family:"Source Sans 3",sans-serif;position:relative;-webkit-print-color-adjust:exact;print-color-adjust:exact}
h1,h2,h3{font-family:"Playfair Display",Georgia,serif;color:var(--accent);letter-spacing:-.01em;line-height:1.05}
.brand{display:flex;align-items:center;justify-content:center;gap:12px;height:52px}
.brand img{width:38px;height:38px;border-radius:50%;object-fit:cover}.brand img.coc{box-shadow:0 0 0 3px var(--gold)}
.brand .nm{font-family:"Playfair Display",serif;font-weight:600;font-size:19px;color:var(--sage)}.brand .dot{color:var(--gold-deep);font-size:19px}
.rule{display:flex;height:6px}.rule .g{flex:1;background:var(--accent)}.rule .y{flex:1;background:var(--gold)}
.badge{display:inline-block;background:var(--ink);color:var(--gold);border:2px solid var(--gold);border-radius:999px;font-family:"Cinzel",serif;font-weight:700;letter-spacing:.14em;text-transform:uppercase;white-space:nowrap;font-size:9.5px;padding:3px 10px 2px}
.card{background:#fff;border:1.5px solid #e2dacb;border-top:6px solid var(--gold);border-radius:12px}
.card.dark{background:var(--accent);border-color:var(--accent);border-top-color:var(--gold);color:var(--cream)}
.card.dark h3{color:var(--cream)}
.price{font-family:"Playfair Display",serif;font-weight:700;color:var(--gold-deep)}.dark .price{color:var(--gold)}
.days{display:grid;grid-template-columns:repeat(5,1fr);gap:7px}
.day{background:#fff;border:1.5px solid #e2dacb;border-radius:10px;overflow:hidden}
.day .d{background:var(--accent);color:var(--cream);font-family:"Cinzel",serif;font-weight:700;letter-spacing:.12em;text-align:center;font-size:10px;padding:4px 0}
.day.show{border-color:var(--gold-deep);box-shadow:0 0 0 2px var(--gold)}.day.show .d{background:var(--gold-deep)}
.day b{display:block;font-family:"Playfair Display",serif;color:var(--accent);font-size:13.5px;line-height:1.1}
.day .t{font-size:9px;font-weight:700;color:var(--gold-deep);letter-spacing:.06em;text-transform:uppercase;margin:3px 0}
.day p{font-size:10px;line-height:1.28;color:var(--muted)}
.day .pr{font-size:10.5px;font-weight:700;color:var(--ink);margin-top:4px}
table{width:100%;border-collapse:collapse}
table th{font-size:9px;letter-spacing:.04em;text-transform:uppercase;color:var(--muted);text-align:center;padding:3px 2px;border-bottom:2px solid var(--gold);line-height:1.2}
table th b{display:block;font-size:11px;color:var(--accent);letter-spacing:0;text-transform:none}
table td{text-align:center;padding:3.5px 2px;border-bottom:1px solid #eee6d6;font-size:12px}
table th:first-child,table td:first-child{text-align:left}
.li{font-size:10.8px;line-height:1.35;color:var(--muted)}.li b{color:var(--ink)}
.ft{background:var(--accent);color:var(--cream);text-align:center;font-weight:650;position:absolute;left:0;right:0;bottom:0;padding:9px 0;font-size:12.5px}.ft i{color:var(--gold);font-style:normal}
'''
def tick(): return '&#9744;'
THEME={'MON':('Meet the Farm','Mini Petting Zoo','At least 6 animals: goats, bunnies and fowl. Kick-off with a spin of the Stead Spin wheel.','mini'),
'TUE':('Fluffy Friends','Bunny Haven','Gentle bunnies and a calm, hands-on animal-care lesson for little ones.','bunny'),
'WED':('Goat Day','Standard Petting Zoo','At least 9 animals, goat feeding and a farm-animal scavenger hunt.','std'),
'THU':('Little Farmers','Mini Petting Zoo','Hands-on animal care: how we feed, groom and check on a farm.','mini'),
'FRI':('Critter Show Day','Standard + Full Side','The grand finale: baby animals when available, plus the free Stead Spin wheel.','side')}
days=''
for k,(th,tier,desc,key) in THEME.items():
    stem='<div style="font-size:9.5px;color:var(--accent);font-weight:700;margin-top:4px">+ STEM block with Ann-Marie available</div>' if k!='FRI' else ''
    days+=f'<div class="day{" show" if k=="FRI" else ""}"><div class="d">{k}</div><div style="padding:6px 7px 7px"><b>{th}</b><div class="t">{tier} &middot; 2 hrs</div><p>{desc}</p><div class="pr">{m(PART[key])} <span style="font-weight:400;color:var(--muted);font-size:9.5px">(list {m(LIST[key])})</span></div>{stem}</div></div>'
rows=''
for k,(th,tier,desc,key) in THEME.items():
    stemc = f'<td>{tick()}</td>' if k!='FRI' else '<td>&mdash;</td>'
    rows+=f'<tr><td style="font-weight:700;color:var(--accent);font-size:11.5px">{k.title()} &middot; {th}</td><td>{tick()}</td><td>{tick()}</td><td>{tick()}</td><td>{tick()}</td><td>{tick()}</td>{stemc}</tr>'
html=f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Tributary Spring Break 2027 | Critters on Call</title><style>{FONTS}</style></head><body>
<div class="brand"><img src="assets/sh.png"><span class="nm">Sheehan Homestead</span><span class="dot">&middot;</span><img class="coc" src="assets/coc.png"><span class="nm">Critters on Call</span></div>
<div class="rule"><div class="g"></div><div class="y"></div></div>
<div style="padding:13px 24px 0;display:flex;justify-content:space-between;align-items:flex-end;gap:14px">
 <div><span class="badge">Mon&ndash;Fri &middot; March 15&ndash;19, 2027 &middot; On-site</span>
 <h1 style="font-size:35px;margin-top:8px">Spring Break at <span style="color:var(--gold-deep);font-style:italic">Tributary</span></h1>
 <p style="font-family:'Playfair Display',serif;font-style:italic;color:var(--accent);font-size:14.5px;margin-top:6px">A different farm experience each day, brought to your residents. Choose the full week or build your own.</p></div>
 <div style="text-align:right;font-size:10.8px;color:var(--muted);line-height:1.45;white-space:nowrap"><b style="color:var(--ink)">Prepared for Tributary</b><br>Community Partner rate: 25% off services<br>Travel waived &middot; No sales tax (CDD)</div></div>

<div style="display:flex;gap:12px;padding:9px 24px 0">
 <div class="card dark" style="flex:1;padding:11px 14px 11px"><span class="badge" style="font-size:9px">Option A &middot; Best value</span>
  <h3 style="font-size:20px;margin-top:6px">The Full 5-Day Series</h3>
  <div style="display:flex;align-items:baseline;gap:8px;margin-top:3px"><span class="price" style="font-size:36px">{m(a_tot)}</span><span style="font-size:12px;color:#cfd8cf">all 5 days &middot; {m(a_tot/5)} a day</span></div>
  <p style="font-size:11px;line-height:1.35;margin-top:3px"><s style="color:#aab5aa">List {m(a_list)}</s> &middot; Partner rate {m(a_part)} &middot; <b style="color:var(--gold)">extra 10% off for booking all five = you save {m(a_save)} (32.5%)</b></p>
  <p style="font-size:10.8px;line-height:1.35;margin-top:4px;border-top:1px solid rgba(243,238,228,.25);padding-top:4px"><b style="color:var(--gold)">Add Ann-Marie&rsquo;s STEM blocks, Mon&ndash;Thu</b> (2 hrs each, hands-on science with Ann-Marie Sheehan, M.Ed.): +{m(r(stem_part*D('0.9')))}. Whole week with STEM: <b style="color:var(--gold)">{m(ap_tot)}</b></p></div>
 <div class="card" style="flex:1;padding:11px 14px 11px"><span class="badge" style="font-size:9px">Option B &middot; Your call</span>
  <h3 style="font-size:20px;margin-top:6px">Pick Your Days</h3>
  <div style="display:flex;align-items:baseline;gap:8px;margin-top:3px"><span class="price" style="font-size:36px">from {m(PART['bunny'])}</span><span style="font-size:12px;color:var(--muted)">a day</span></div>
  <p class="li" style="margin-top:3px">Choose any days and mix tiers: <b>Mini {m(PART['mini'])}</b>, <b>Standard {m(PART['std'])}</b>, <b>Standard + Full Side {m(PART['side'])}</b>, <b>Bunny Haven {m(PART['bunny'])}</b>. Add a <b>2-hr STEM block {m(PART['stem'])}</b> to any Mon&ndash;Thu.</p>
  <p class="li" style="margin-top:4px;border-top:1px solid #eee6d6;padding-top:4px"><b>Multi-day savings, taken off your total:</b> 2&ndash;3 days 5% &middot; 4 days 7.5% &middot; all 5 days 10% (that&rsquo;s Option A).</p></div>
</div>

<div style="padding:9px 24px 0"><div class="days">{days}</div>
<p class="li" style="margin-top:5px;font-size:10px">Each day is a 2-hour program in the time window you choose . Prices shown are the Community Partner rate before any multi-day savings. Option A includes all five days above.</p></div>

<div style="display:flex;gap:12px;padding:8px 24px 0">
 <div class="card" style="flex:1.55;padding:8px 11px 7px"><h3 style="font-size:15.5px;margin-bottom:3px">Build your week <span style="font-size:10.5px;font-family:'Source Sans 3';font-weight:600;color:var(--muted)">(tick one animal box per day, STEM optional)</span></h3>
 <table><tr><th>Day</th><th>Skip</th><th>Bunny Haven<b>{m(PART['bunny'])}</b></th><th>Mini<b>{m(PART['mini'])}</b></th><th>Standard<b>{m(PART['std'])}</b></th><th>Std + Side<b>{m(PART['side'])}</b></th><th>+ STEM add-on<b>{m(PART['stem'])}</b></th></tr>{rows}</table></div>
 <div class="card" style="flex:1;padding:8px 11px 7px"><h3 style="font-size:15.5px;margin-bottom:3px">Sample weeks</h3>
 <p class="li"><b>Taste of Spring Break (2 days)</b><br>Mon Mini + Fri Std + Side: {m(E1[1])} <s>{m(E1[2])} list</s></p>
 <p class="li" style="margin-top:4px"><b>Three-Day Mix</b><br>Mon Mini + Wed Standard + Fri Std + Side: {m(E2[1])} <s>{m(E2[2])} list</s></p>
 <p class="li" style="margin-top:4px"><b>Learn &amp; Meet</b><br>Tue STEM + Thu Mini + Fri Std + Side: {m(E3[1])} <s>{m(E3[2])} list</s></p>
 <p class="li" style="margin-top:4px">Want a longer day? 3.5-hr Standard {m(D('899.25'))}, 3.5-hr Std + Side {m(D('1086.00'))}.</p></div>
</div>

<div style="display:flex;gap:12px;padding:8px 24px 0">
 <div class="card" style="flex:1;padding:8px 12px 7px"><h3 style="font-size:15.5px;margin-bottom:3px">Every booked day includes</h3><p class="li">Animal handlers and a facilitator &middot; arrival 30 min early, set-up in 10&ndash;15 min &middot; free Stead Spin prize wheel for residents (every spin wins) &middot; COI and W-9 on request &middot; fingerprinted staff available for an extra fee &middot; hundreds of happy events behind us.</p></div>
 <div class="card" style="flex:1;padding:8px 12px 7px"><h3 style="font-size:15.5px;margin-bottom:3px">What we need from you</h3><p class="li">A 15&ndash;20 ft square of grass or dirt and a water spigot nearby (pavement? hay from $30). <b>50% deposit holds your dates.</b> Free weather reschedules with 48 hours&rsquo; notice. Billable once critters and helpers leave the farm.</p></div>
</div>

<div style="display:flex;align-items:center;gap:14px;padding:9px 24px 0">
 <img src="assets/qr-services.png" style="width:74px;height:74px;border:1.5px solid #e2dacb;border-radius:8px;background:#fff;padding:3px">
 <div><div style="font-family:'Playfair Display',serif;font-weight:700;color:var(--accent);font-size:19px;line-height:1.1">One quick reply: &ldquo;Option A&rdquo; or &ldquo;Option B&rdquo; plus your days.</div>
 <div style="font-size:13.5px;font-weight:700;margin-top:4px">Reply to this email &middot; call or text <span style="color:var(--gold-deep)">914-263-1311</span> &middot; sheehanhomestead@gmail.com</div>
 <div style="font-size:10.8px;color:var(--muted);margin-top:3px">Or book at sheehanhomestead.com/services. Rates apply to March 15&ndash;19, 2027 dates.</div></div>
</div>
<div class="ft">Critters on Call <i>&middot;</i> by Sheehan Homestead <i>&middot;</i> STEM on Call <i>&middot;</i> Callahan, Florida</div>
</body></html>'''
(H/'tributary-spring-break-2027.html').write_text(html)
async def render():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        pg=await b.new_page(viewport={'width':816,'height':1056},device_scale_factor=2)
        await pg.goto(f'file://{H}/tributary-spring-break-2027.html'); await pg.wait_for_timeout(700)
        await pg.screenshot(path=str(H/'tributary-spring-break-2027.png'))
        await pg.pdf(path=str(H/'tributary-spring-break-2027.pdf'),width='8.5in',height='11in',print_background=True)
        print(await pg.evaluate('''()=>{const f=document.querySelector('.ft').getBoundingClientRect().top;const els=[...document.body.children].filter(e=>!e.classList.contains('ft'));return {ft:f,last:Math.max(...els.map(e=>e.getBoundingClientRect().bottom))}}'''))
        await b.close()
asyncio.run(render())
