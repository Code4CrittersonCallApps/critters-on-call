import pathlib, asyncio
from playwright.async_api import async_playwright
H=pathlib.Path(__file__).parent
FONTS='''@font-face{font-family:"Playfair Display";src:url("assets/PlayfairDisplay-Variable.ttf");font-weight:400 900}
@font-face{font-family:"Playfair Display";src:url("assets/PlayfairDisplay-Italic-Variable.ttf");font-weight:400 900;font-style:italic}
@font-face{font-family:"Source Sans 3";src:url("assets/SourceSans3-Variable.ttf");font-weight:200 900}
@font-face{font-family:"Cinzel";src:url("assets/Cinzel-Variable.ttf");font-weight:400 900}
*{box-sizing:border-box;margin:0;padding:0}
:root{--sage:#4F6559;--accent:#2F4F3E;--cream:#F3EEE4;--gold:#D4B45A;--gold-deep:#B8923A;--ink:#1a241c;--muted:#3c4a41}
body{background:var(--cream);color:var(--ink);font-family:"Source Sans 3",sans-serif;position:relative;overflow:hidden}
.brand{display:flex;align-items:center;justify-content:center;gap:12px}
.brand img{border-radius:50%;object-fit:cover}.brand img.coc{box-shadow:0 0 0 3px var(--gold)}
.brand .nm{font-family:"Playfair Display",Georgia,serif;font-weight:600;color:var(--sage)}.brand .dot{color:var(--gold-deep)}
.rule{display:flex;height:6px}.rule .g{flex:1;background:var(--accent)}.rule .y{flex:1;background:var(--gold)}
.badge{display:inline-block;background:var(--ink);color:var(--gold);border:2px solid var(--gold);border-radius:999px;font-family:"Cinzel",serif;font-weight:700;letter-spacing:.14em;text-transform:uppercase;white-space:nowrap}
h1,h2,h3{font-family:"Playfair Display",Georgia,serif;color:var(--accent);letter-spacing:-.01em;line-height:1.05}
h1 em{color:var(--gold-deep);font-style:italic}
.card{background:#fff;border:1.5px solid #e2dacb;border-top:6px solid var(--gold);border-radius:12px}
.card.dark{background:var(--accent);border-color:var(--accent);border-top-color:var(--gold);color:var(--cream)}
.card.dark h3,.card.dark .price{color:var(--cream)}.card.dark .price em{color:var(--gold)}
.price{font-family:"Playfair Display",serif;font-weight:700;color:var(--accent)}.price em{font-style:normal;color:var(--gold-deep)}
.ft{background:var(--accent);color:var(--cream);text-align:center;font-weight:650;position:absolute;left:0;right:0;bottom:0}
.ft i{color:var(--gold);font-style:normal}
.days{display:grid;grid-template-columns:repeat(5,1fr);gap:8px}
.day{background:#fff;border:1.5px solid #e2dacb;border-radius:10px;overflow:hidden}
.day .d{background:var(--accent);color:var(--cream);font-family:"Cinzel",serif;font-weight:700;letter-spacing:.12em;text-align:center}
.day b{display:block;font-family:"Playfair Display",serif;color:var(--accent);line-height:1.1}
.day.show{border-color:var(--gold-deep);box-shadow:0 0 0 2px var(--gold)}.day.show .d{background:var(--gold-deep)}
'''
SHORT={'MON':'Feed, groom and meet the herd','TUE':'Build, measure and weigh','WED':'Grow and take home microgreens','THU':'Eggs, candling, meet the chicks','FRI':'Kids host the show for families'}
DAYS0=[('MON','Barn Boss','Animal Care','Feed &amp; water rounds, goat handling, grooming, meet the herd.'),
('TUE','Farm Engineers','STEM','Ann-Marie&rsquo;s build challenge: simple machines, measure &amp; weigh, design a goat-proof gate.'),
('WED','Grow Lab','Garden &amp; Microgreens','Plant and harvest microgreens, seed-to-plate science, pollinators. Take a tray home.'),
('THU','Egg to Chick','Eggs &amp; Life Cycle','Gather eggs, candling &amp; float tests, life-cycle journals, meet the chicks.'),
('FRI','Critter Show Day','Show Day','Campers host a mini petting zoo and present animal facts to families at 2:15. Certificates + Stead Spin prizes.')]

DAYS=[d+(SHORT[d[0]],) for d in DAYS0]
def letter():
    days=''.join(f'<div class="day{" show" if d[0]=="FRI" else ""}"><div class="d" style="font-size:10.5px;padding:4px 0">{d[0]}</div><div style="padding:7px 8px 8px"><b style="font-size:14px">{d[1]}</b><div style="font-size:9.5px;font-weight:700;color:var(--gold-deep);letter-spacing:.06em;text-transform:uppercase;margin:3px 0">{d[2]}</div><p style="font-size:10.5px;line-height:1.28;color:var(--muted)">{d[3]}</p></div></div>' for d in DAYS)
    rows=''.join(f'<tr><td style="font-weight:700;color:var(--accent)">{d[0].title()} &middot; {d[1]}</td><td>&#9744;</td><td>&#9744;</td><td>{"&#8212;" if d[0]=="FRI" else "&#9744;"}</td></tr>' for d in DAYS)
    return f'''<!DOCTYPE html><html><head><meta charset="utf-8"><title>Spring Break Farm Camp 2027 | Sheehan Homestead</title><style>{FONTS}
@page{{size:8.5in 11in;margin:0}}
html,body{{width:816px;height:1056px}}
.brand{{height:52px}}.brand img{{width:38px;height:38px}}.brand .nm{{font-size:19px}}.brand .dot{{font-size:19px}}
.hero{{display:flex;height:206px}}.hero .ph{{width:300px;position:relative;overflow:hidden}}.hero .ph img{{width:100%;height:100%;object-fit:cover;object-position:center 40%}}
.hero .tx{{flex:1;padding:16px 22px 0 22px}}
table.b{{width:100%;border-collapse:collapse;font-size:11.5px}}table.b th{{font-size:9.5px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted);text-align:center;padding:3px 2px;border-bottom:2px solid var(--gold)}}
table.b th:first-child,table.b td:first-child{{text-align:left}}table.b td{{text-align:center;padding:3.4px 2px;border-bottom:1px solid #eee6d6;font-size:12px}}
.li{{font-size:11px;line-height:1.35;color:var(--muted)}}.li b{{color:var(--ink)}}
</style></head><body>
<div class="brand"><img src="assets/sh.png"><span class="nm">Sheehan Homestead</span><span class="dot">&middot;</span><img class="coc" src="assets/coc.png"><span class="nm">Critters on Call</span></div>
<div class="rule"><div class="g"></div><div class="y"></div></div>
<div class="hero"><div class="ph"><img src="assets/festival-kids.jpg"></div>
<div class="tx"><span class="badge" style="font-size:10px;padding:5px 13px 4px">Mon&ndash;Fri &middot; March 15&ndash;19, 2027</span>
<h1 style="font-size:40px;margin-top:10px">Spring Break <em>Farm Camp</em></h1>
<p style="font-family:'Playfair Display',serif;font-style:italic;color:var(--accent);font-size:15.5px;margin-top:8px;line-height:1.3">Animals, STEM and a show day on our small-acre homestead in Callahan. Teacher-led, groups of 10, ages 5&ndash;12.</p>
<p style="font-size:12px;margin-top:8px;font-weight:650;color:var(--muted)">9:00&ndash;3:00 drop-off camp &middot; snack included &middot; bring a lunch &amp; water bottle</p></div></div>

<div style="display:flex;gap:12px;padding:19px 22px 0">
 <div class="card dark" style="flex:1;padding:12px 14px 12px"><span class="badge" style="font-size:9.5px;padding:3px 10px 2px">Option A</span>
  <h3 style="font-size:21px;margin-top:6px">Full-Week Scholar</h3>
  <div class="price" style="font-size:38px;margin-top:4px"><em>$475</em> <span style="font-size:13px;font-weight:600;font-family:'Source Sans 3'">per child &middot; 5 days</span></div>
  <p style="font-size:11.5px;line-height:1.35;margin-top:4px">Same small group all week, all five days, 9&ndash;3. Includes Show Day with your family, a take-home microgreens tray and a free Critter Gold membership. <b style="color:var(--gold)">Early-bird $425</b> through Jan 31. <b style="color:var(--gold)">10 seats.</b></p></div>
 <div class="card" style="flex:1;padding:12px 14px 12px"><span class="badge" style="font-size:9.5px;padding:3px 10px 2px">Option B</span>
  <h3 style="font-size:21px;margin-top:6px">Build Your Week</h3>
  <div class="price" style="font-size:38px;margin-top:4px"><em>$100</em> <span style="font-size:13px;font-weight:600;font-family:'Source Sans 3'">a day &middot; $95 each for 2+</span></div>
  <p style="font-size:11.5px;line-height:1.35;margin-top:4px;color:var(--muted)">Pick the days that fit, full day 9&ndash;3 or a morning 9&ndash;12:30 for <b>$55</b> (5 mornings $250). Mix full and half days as you like. <b style="color:var(--accent)">Early-bird $10 off each full day</b> through Jan 31. <b style="color:var(--accent)">10 seats a day.</b></p></div>
</div>

<div style="padding:19px 22px 0"><div class="days">{days}</div></div>

<div style="display:flex;gap:12px;padding:19px 22px 0">
 <div class="card" style="flex:1.25;padding:9px 12px 8px"><h3 style="font-size:16px;margin-bottom:4px">Build your week <span style="font-size:11px;font-family:'Source Sans 3';font-weight:600;color:var(--muted)">(tick one box per day)</span></h3>
 <table class="b"><tr><th>Day &amp; theme</th><th>Skip</th><th>Morning<br>9&ndash;12:30 &middot; $55</th><th>Full day<br>9&ndash;3 &middot; $100</th></tr>{rows}</table>
 <p style="font-size:10px;color:var(--muted);margin-top:4px;line-height:1.3">Examples: Mon + Fri full days = <b>$190</b> &middot; Tue/Wed/Thu full days = <b>$285</b> &middot; all five full days = Option A at <b>$475</b>. Show Day is a full-day event.</p></div>
 <div style="flex:1;display:flex;flex-direction:column;gap:8px">
  <div class="card" style="padding:9px 12px 8px"><h3 style="font-size:16px;margin-bottom:3px">Savings</h3><p class="li"><b>Early-bird:</b> $50 off the week or $10 off each full day through Jan 31, 2027.<br><b>Siblings:</b> $50 off each additional child for the week, $10 off per full day.<br><b>Critter Gold members:</b> about 40% off camp (full week $285). The larger discount applies; they don&rsquo;t stack.</p></div>
  <div class="card" style="padding:9px 12px 8px;flex:1"><h3 style="font-size:16px;margin-bottom:3px">Every camper gets</h3><p class="li">Teacher-led days with Ann-Marie Sheehan, M.Ed. &middot; hands-on time with goats, chickens, ducks and more &middot; daily snack &middot; take-home microgreens tray (full week or Wed full day) &middot; a free Critter Gold membership with any booking.</p></div>
 </div>
</div>

<div style="display:flex;align-items:center;gap:14px;padding:18px 22px 0">
 <img src="assets/qr-services.png" style="width:86px;height:86px;border:1.5px solid #e2dacb;border-radius:8px;background:#fff;padding:3px">
 <div><div style="font-family:'Playfair Display',serif;font-weight:700;color:var(--accent);font-size:21px;line-height:1.1">Spots are limited: 10 per group.</div>
 <div style="font-size:15px;font-weight:700;margin-top:4px;color:var(--ink)">Book at <span style="color:var(--gold-deep)">sheehanhomestead.com/services</span></div>
 <div style="font-size:11px;color:var(--muted);margin-top:3px">Questions? Call or text 914-263-1311. Free weather reschedule. Ages 5&ndash;12 as of March 15, 2027.</div></div>
</div>
<div class="ft" style="padding:10px 0;font-size:13.5px">Sheehan Homestead <i>&middot;</i> Critters on Call <i>&middot;</i> STEM on Call <i>&middot;</i> Callahan, Florida</div>
</body></html>'''

def square():
    days=''.join(f'<div class="day{" show" if d[0]=="FRI" else ""}"><div class="d" style="font-size:15px;padding:6px 0">{d[0]}</div><div style="padding:10px 10px 12px"><b style="font-size:21px">{d[1]}</b><div style="font-size:12.5px;font-weight:700;color:var(--gold-deep);letter-spacing:.06em;text-transform:uppercase;margin-top:5px">{d[2]}</div><p style="font-size:14.5px;line-height:1.3;color:var(--muted);margin-top:7px">{d[4]}</p></div></div>' for d in DAYS)
    return f'''<!DOCTYPE html><html><head><meta charset="utf-8"><title>Spring Break Farm Camp 2027 | 1080</title><style>{FONTS}
html,body{{width:1080px;height:1080px}}
.brand{{height:70px}}.brand img{{width:50px;height:50px}}.brand .nm{{font-size:24px}}.brand .dot{{font-size:24px}}
</style></head><body>
<div class="brand"><img src="assets/sh.png"><span class="nm">Sheehan Homestead</span><span class="dot">&middot;</span><img class="coc" src="assets/coc.png"><span class="nm">Critters on Call</span></div>
<div class="rule"><div class="g"></div><div class="y"></div></div>
<div style="display:flex;height:330px"><div style="width:420px;position:relative;overflow:hidden"><img src="assets/festival-kids.jpg" style="width:100%;height:100%;object-fit:cover;object-position:center 40%"></div>
<div style="flex:1;padding:30px 36px 0"><span class="badge" style="font-size:14px;padding:7px 18px 6px">March 15&ndash;19, 2027</span>
<h1 style="font-size:70px;margin-top:16px">Spring Break <em>Farm Camp</em></h1>
<p style="font-family:'Playfair Display',serif;font-style:italic;color:var(--accent);font-size:23px;margin-top:12px;line-height:1.3">Animals, STEM and a show day on our small-acre homestead. Teacher-led, groups of 10, ages 5&ndash;12.</p></div></div>
<div style="display:flex;gap:18px;padding:22px 34px 0">
<div class="card dark" style="flex:1;padding:18px 22px 18px"><span class="badge" style="font-size:13px;padding:5px 14px 4px">Option A</span><h3 style="font-size:32px;margin-top:10px">Full-Week Scholar</h3>
<div class="price" style="font-size:62px;margin-top:6px;line-height:1"><em>$475</em></div><p style="font-size:18px;line-height:1.35;margin-top:6px">5 days, same small group, 9&ndash;3. Show Day, microgreens tray &amp; Critter Gold included. <b style="color:var(--gold)">Early-bird $425</b> through Jan 31.</p></div>
<div class="card" style="flex:1;padding:18px 22px 18px"><span class="badge" style="font-size:13px;padding:5px 14px 4px">Option B</span><h3 style="font-size:32px;margin-top:10px">Build Your Week</h3>
<div class="price" style="font-size:62px;margin-top:6px;line-height:1"><em>$100</em><span style="font-size:20px;font-family:'Source Sans 3';font-weight:600"> a day &middot; $95 for 2+</span></div><p style="font-size:18px;line-height:1.35;margin-top:6px;color:var(--muted)">Pick your days. Full day 9&ndash;3, or mornings 9&ndash;12:30 for <b>$55</b>. Mix and match all week.</p></div></div>
<div style="padding:20px 34px 0"><div class="days" style="gap:10px">{days}</div></div>
<div style="display:flex;align-items:center;gap:22px;padding:26px 34px 0">
<img src="assets/qr-services.png" style="width:128px;height:128px;border:1.5px solid #e2dacb;border-radius:10px;background:#fff;padding:4px">
<div><div style="font-family:'Playfair Display',serif;font-weight:700;color:var(--accent);font-size:30px;line-height:1.1">10 spots per group. Book early.</div>
<div style="font-size:24px;font-weight:700;margin-top:8px">sheehanhomestead.com/<span style="color:var(--gold-deep)">services</span></div>
<div style="font-size:15px;color:var(--muted);margin-top:6px">Siblings $50 off &middot; Critter Gold members about 40% off &middot; 914-263-1311</div></div></div>
<div class="ft" style="padding:13px 0;font-size:18px">Mobile petting zoos &amp; farm camps <i>&middot;</i> Callahan, Florida</div>
</body></html>'''

(H/'flyer-letter.html').write_text(letter())
(H/'index.html').write_text(letter())
(H/'flyer-1080.html').write_text(square())

async def render():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        pg=await b.new_page(viewport={'width':816,'height':1056},device_scale_factor=2)
        await pg.goto(f'file://{H}/flyer-letter.html'); await pg.wait_for_timeout(700)
        await pg.screenshot(path=str(H/'flyer-letter.png'))
        await pg.pdf(path=str(H/'flyer-letter.pdf'),width='8.5in',height='11in',print_background=True)
        ov=await pg.evaluate('''()=>{const f=document.querySelector('.ft').getBoundingClientRect();const els=[...document.body.children].filter(e=>!e.classList.contains('ft'));return {ft:f.top,last:Math.max(...els.map(e=>e.getBoundingClientRect().bottom))}}''')
        print('letter overlap check',ov)
        pg2=await b.new_page(viewport={'width':1080,'height':1080},device_scale_factor=1)
        await pg2.goto(f'file://{H}/flyer-1080.html'); await pg2.wait_for_timeout(700)
        await pg2.screenshot(path=str(H/'flyer-1080.png'))
        ov=await pg2.evaluate('''()=>{const f=document.querySelector('.ft').getBoundingClientRect();const els=[...document.body.children].filter(e=>!e.classList.contains('ft'));return {ft:f.top,last:Math.max(...els.map(e=>e.getBoundingClientRect().bottom))}}''')
        print('1080 overlap check',ov)
        await b.close()
asyncio.run(render())
