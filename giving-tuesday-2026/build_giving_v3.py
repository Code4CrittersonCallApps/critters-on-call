#!/usr/bin/env python3
"""2026 giving graphics: charitable + partial donations, and a separate promotions piece."""
import subprocess
from pathlib import Path
H = Path(__file__).parent
CSS = r'''
@font-face{font-family:"Playfair Display";src:url("assets/PlayfairDisplay-Variable.ttf");font-weight:400 900}
@font-face{font-family:"Playfair Display";src:url("assets/PlayfairDisplay-Italic-Variable.ttf");font-weight:400 900;font-style:italic}
@font-face{font-family:"Source Sans 3";src:url("assets/SourceSans3-Variable.ttf");font-weight:200 900}
@font-face{font-family:"Cinzel";src:url("assets/Cinzel-Variable.ttf");font-weight:400 900}
*{box-sizing:border-box;margin:0;padding:0}
:root{--sage:#4F6559;--accent:#2F4F3E;--cream:#F3EEE4;--gold:#D4B45A;--gold-deep:#B8923A;--ink:#1a241c;--muted:#3c4a41;--line:#e2dacb}
html,body{width:WPX;height:HPX;overflow:hidden;background:var(--cream);color:var(--ink);font-family:"Source Sans 3",sans-serif}
.brand{display:flex;align-items:center;justify-content:center;gap:14px;height:BH}
.brand img{width:LW;height:LW;border-radius:50%;object-fit:cover}
.brand img.coc{box-shadow:0 0 0 2.5px var(--gold)}
.brand .nm{font-family:"Playfair Display",Georgia,serif;font-weight:600;font-size:NF;color:var(--sage)}
.brand .dot{color:var(--gold-deep)}
.rule{display:flex;height:6px}.rule .g{flex:1;background:var(--accent)}.rule .y{flex:1;background:var(--gold)}
.badge{display:inline-block;font-family:"Cinzel",serif;font-weight:700;font-size:11px;letter-spacing:.18em;text-transform:uppercase;color:var(--gold-deep);border:1px solid var(--gold);border-radius:999px;padding:5px 14px 4px}
h1{font-family:"Playfair Display",Georgia,serif;font-weight:600;color:var(--accent);letter-spacing:-.02em;line-height:1.05}
h1 em{font-style:italic;color:var(--gold-deep);font-weight:600}
.lede{font-family:"Playfair Display",Georgia,serif;font-style:italic;color:var(--muted);line-height:1.35}
.amt{font-family:"Playfair Display",Georgia,serif;font-weight:600;color:var(--accent);line-height:1}
.amt span{color:var(--gold-deep)}
.cols{display:grid;grid-template-columns:1fr 1fr;gap:22px}
.col{background:#fff;border:1px solid var(--line);border-radius:4px;padding:22px 24px 20px}
.col .k{font-family:"Cinzel",serif;font-weight:700;font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:var(--gold-deep);margin-bottom:8px}
.col h2{font-family:"Playfair Display",Georgia,serif;font-weight:600;font-size:22px;color:var(--accent);margin-bottom:12px}
.col ul{list-style:none}
.col li{font-size:15.5px;font-weight:500;color:var(--muted);line-height:1.45;padding:0 0 8px 0;position:relative}
.col li:last-child{padding-bottom:0}
.note{color:#6a746d;line-height:1.4}
.ft{background:var(--accent);color:var(--cream);text-align:center;font-weight:600}
.ft i{color:var(--gold);font-style:normal}
'''

def gifts_1080():
    css = (CSS.replace('WPX','1080px').replace('HPX','1080px')
              .replace('BH','72px').replace('LW','50px').replace('NF','23px'))
    return f'''<!DOCTYPE html><html><head><meta charset="utf-8"><style>{css}
 .body{{padding:24px 56px 0;text-align:center}}
.cols{{margin-top:26px;text-align:left}}
.ft{{position:absolute;bottom:0;left:0;right:0;padding:13px 0;font-size:15px}}
</style></head><body>
<div class="brand"><img src="assets/sh.png"><span class="nm">Sheehan Homestead</span><span class="dot">&middot;</span><img class="coc" src="assets/coc.png"><span class="nm">Critters on Call</span></div>
<div class="rule"><div class="g"></div><div class="y"></div></div>
<div class="body">
  <span class="badge">Giving Tuesday  ·  2026</span>
  <h1 style="font-size:48px;margin-top:18px">What we were able to give this year</h1>
  <p class="lede" style="font-size:22px;margin:14px auto 0;max-width:820px">A small-acre homestead in Callahan. Mobile petting zoos and farm visits, offered carefully to schools, churches, nonprofits, and a few families who needed them.</p>
  <p class="amt" style="font-size:64px;margin-top:22px"><span>$5,035</span></p>
  <p class="lede" style="font-size:20px;margin-top:6px">in documented gifts, valued at our 2026 prices</p>
  <div class="cols">
    <div class="col">
      <div class="k">Charitable donations</div>
      <h2>Gifts given in full</h2>
      <ul>
        <li>A visit given almost entirely as a gift</li>
        <li>A gift to a school charity auction</li>
        <li>Pumpkins from the garden, given away</li>
        <li>Stead Talks, Stead Shouts, and other quiet gifts</li>
        <li>10+ goats who needed a home, taken in this year</li>
      </ul>
    </div>
    <div class="col">
      <div class="k">Partial donations</div>
      <h2>Priced below our list</h2>
      <ul>
        <li>19 visits for schools, churches, nonprofits, and charity events, billed below our 2026 list price</li>
        <li>Includes our Violet (partial-donation) rate and a Children’s Miracle Network visit</li>
      </ul>
    </div>
  </div>
  <p class="note" style="font-size:13.5px;margin:28px auto 0;max-width:900px">Figures are our 2026 list price minus what was paid. Goat adoptions, Stead Talks, and Stead Shouts are named here but not given a dollar figure — we do not have a complete 2026 count. Valued at our 2026 prices. These are gifts of services and time, not cash gifts to a charity.</p>
</div>
<div class="ft">Sheehan Homestead <i>&middot;</i> Critters on Call <i>&middot;</i> Callahan, Florida</div>
</body></html>'''

def gifts_li():
    css = (CSS.replace('WPX','1200px').replace('HPX','627px')
              .replace('BH','56px').replace('LW','40px').replace('NF','19px'))
    return f'''<!DOCTYPE html><html><head><meta charset="utf-8"><style>{css}
.body{{padding:16px 40px 0}}
.top{{display:flex;align-items:flex-end;justify-content:space-between;gap:24px}}
.cols{{margin-top:14px}}
.col{{padding:14px 18px 14px}}
.col h2{{font-size:18px;margin-bottom:8px}}
.col li{{font-size:14px;padding-bottom:5px}}
.ft{{position:absolute;bottom:0;left:0;right:0;padding:9px 0;font-size:13.5px}}
</style></head><body>
<div class="brand"><img src="assets/sh.png"><span class="nm">Sheehan Homestead</span><span class="dot">&middot;</span><img class="coc" src="assets/coc.png"><span class="nm">Critters on Call</span></div>
<div class="rule"><div class="g"></div><div class="y"></div></div>
<div class="body">
  <div class="top">
    <div>
      <span class="badge">Giving Tuesday  ·  2026</span>
      <h1 style="font-size:36px;margin-top:10px">What we were able to give this year</h1>
      <p class="lede" style="font-size:17px;margin-top:8px;max-width:640px">A small-acre homestead in Callahan. Mobile petting zoos and farm visits, offered carefully to schools, churches, and nonprofits.</p>
    </div>
    <div style="text-align:right;flex:0 0 280px">
      <p class="amt" style="font-size:52px"><span>$5,035</span></p>
      <p class="lede" style="font-size:15px;margin-top:2px">documented gifts,<br>valued at our 2026 prices</p>
    </div>
  </div>
  <div class="cols">
    <div class="col">
      <div class="k">Charitable donations</div>
      <h2>Gifts given in full</h2>
      <ul>
        <li>A visit given almost entirely as a gift, a school-auction gift, and pumpkins from the garden</li>
        <li>Stead Talks, Stead Shouts, and other quiet gifts</li>
        <li>10+ goats who needed a home, taken in this year</li>
      </ul>
    </div>
    <div class="col">
      <div class="k">Partial donations</div>
      <h2>Priced below our list</h2>
      <ul>
        <li>19 visits for schools, churches, nonprofits, and charity events, billed below our 2026 list price</li>
        <li>Includes our Violet (partial-donation) rate and a Children’s Miracle Network visit</li>
      </ul>
    </div>
  </div>
  <p class="note" style="font-size:11px;margin-top:10px">Figures are our 2026 list price minus what was paid. Goat adoptions, Stead Talks, and Stead Shouts are named, not valued. Valued at our 2026 prices. These are gifts of services and time, not cash gifts to a charity.</p>
</div>
<div class="ft">Sheehan Homestead <i>&middot;</i> Critters on Call <i>&middot;</i> Callahan, Florida</div>
</body></html>'''

def promo_1080():
    css = (CSS.replace('WPX','1080px').replace('HPX','1080px')
              .replace('BH','72px').replace('LW','50px').replace('NF','23px'))
    return f'''<!DOCTYPE html><html><head><meta charset="utf-8"><style>{css}
.body{{padding:40px 64px 0;text-align:center}}
.rows{{display:grid;gap:16px;margin-top:36px;text-align:left}}
.row{{background:#fff;border:1px solid var(--line);border-radius:4px;padding:22px 28px;display:flex;align-items:center;gap:28px}}
.row b{{font-family:"Playfair Display",Georgia,serif;font-weight:600;font-size:42px;color:var(--accent);flex:0 0 140px;line-height:1}}
.row span{{font-size:22px;font-weight:500;color:var(--muted);line-height:1.3}}
.ft{{position:absolute;bottom:0;left:0;right:0;padding:13px 0;font-size:15px}}
</style></head><body>
<div class="brand"><img src="assets/sh.png"><span class="nm">Sheehan Homestead</span><span class="dot">&middot;</span><img class="coc" src="assets/coc.png"><span class="nm">Critters on Call</span></div>
<div class="rule"><div class="g"></div><div class="y"></div></div>
<div class="body">
  <span class="badge">Community promotions  ·  2026</span>
  <h1 style="font-size:48px;margin-top:18px">Memberships and prizes we offered</h1>
  <p class="lede" style="font-size:22px;margin:14px auto 0;max-width:800px">These are community promotions, not donations. Valued at our 2026 prices.</p>
  <div class="rows">
    <div class="row"><b>170</b><span>Critter Gold memberships offered to families and friends of the farm</span></div>
    <div class="row"><b>76</b><span>Prize-wheel gifts claimed this fall</span></div>
    <div class="row"><b>12</b><span>Free farm visits for prize winners</span></div>
  </div>
  <p class="note" style="font-size:13.5px;margin:28px auto 0;max-width:820px">Gold memberships are counted at the $100 suggested retail (70 sends are in our November records; about 100 giveaway cards were noted in October). Prize-wheel value is the $5,000+ we already announced this fall. Prize visits are valued at the $25 farm-visit ticket.</p>
</div>
<div class="ft">Sheehan Homestead <i>&middot;</i> Critters on Call <i>&middot;</i> Callahan, Florida</div>
</body></html>'''

def render(name, html, w, h):
    assert 'grok' not in html.lower() and 'backyard' not in html.lower()
    assert 'valued at our 2026 prices' in html.lower()
    p = H / f'{name}.html'
    p.write_text(html)
    png = H / f'{name}.png'
    subprocess.run([
        'google-chrome', '--headless=new', '--no-sandbox', '--disable-gpu',
        '--hide-scrollbars', '--force-device-scale-factor=1',
        f'--window-size={w},{h}', '--virtual-time-budget=6000',
        f'--screenshot={png}', f'file://{p}'
    ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    print('ok', name)

if __name__ == '__main__':
    render('giving-2026-gifts-1080', gifts_1080(), 1080, 1080)
    render('giving-2026-gifts-1200x627', gifts_li(), 1200, 627)
    render('giving-2026-promotions-1080', promo_1080(), 1080, 1080)
