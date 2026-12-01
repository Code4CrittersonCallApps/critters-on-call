#!/usr/bin/env python3
"""Warmer, counts-only Giving Tuesday public graphics."""
import re, subprocess
from pathlib import Path
H = Path(__file__).parent
FONTS = r"""
@font-face{font-family:"Playfair Display";src:url("assets/PlayfairDisplay-Variable.ttf");font-weight:400 900}
@font-face{font-family:"Playfair Display";src:url("assets/PlayfairDisplay-Italic-Variable.ttf");font-weight:400 900;font-style:italic}
@font-face{font-family:"Source Sans 3";src:url("assets/SourceSans3-Variable.ttf");font-weight:200 900}
@font-face{font-family:"Cinzel";src:url("assets/Cinzel-Variable.ttf");font-weight:400 900}
*{box-sizing:border-box;margin:0;padding:0}
:root{--sage:#4F6559;--accent:#2F4F3E;--cream:#F3EEE4;--gold:#D4B45A;--gold-deep:#B8923A;--ink:#1a241c;--muted:#3c4a41;--line:#e2dacb;--card:#fffdf8}
html,body{width:WPX;height:HPX;overflow:hidden;background:var(--cream);color:var(--ink);font-family:"Source Sans 3",sans-serif}
.page{width:WPX;height:HPX;display:flex;flex-direction:column;background:var(--cream)}
.brand{display:flex;align-items:center;justify-content:center;gap:14px;flex:0 0 BH}
.brand img{width:LW;height:LW;border-radius:50%;object-fit:cover}
.brand img.coc{box-shadow:0 0 0 2.5px var(--gold)}
.brand .nm{font-family:"Playfair Display",Georgia,serif;font-weight:600;font-size:NF;color:var(--sage)}
.brand .dot{color:var(--gold-deep);padding:0 2px}
.rule{display:flex;height:6px;flex:0 0 6px}.rule .g{flex:1;background:var(--accent)}.rule .y{flex:1;background:var(--gold)}
.badge{display:inline-block;font-family:"Cinzel",serif;font-weight:700;letter-spacing:.18em;text-transform:uppercase;color:var(--gold-deep);border:1px solid var(--gold);border-radius:999px}
h1{font-family:"Playfair Display",Georgia,serif;font-weight:600;color:var(--accent);letter-spacing:-.025em;line-height:1.05}
.lede{font-family:"Playfair Display",Georgia,serif;font-style:italic;color:var(--muted);line-height:1.35}
.k{font-family:"Cinzel",serif;font-weight:600;letter-spacing:.14em;text-transform:uppercase;color:var(--gold-deep)}
.card{background:var(--card);border:1px solid var(--line);border-radius:6px;display:flex;flex-direction:column;justify-content:flex-start}
.card .num{font-family:"Playfair Display",Georgia,serif;font-weight:600;color:var(--accent);line-height:.95;letter-spacing:-.03em}
.card p{color:var(--muted);font-weight:500;line-height:1.3}
.cta{display:flex;align-items:center}
.cta img{display:block;background:#fff}
.cta .go{font-family:"Playfair Display",Georgia,serif;font-weight:600;color:var(--accent);line-height:1.15}
.cta .url{color:var(--sage);font-weight:600;letter-spacing:.01em}
.note{color:#7a8278;font-style:italic}
.ft{flex:0 0 auto;background:var(--accent);color:var(--cream);text-align:center;font-weight:600}
.ft i{color:var(--gold);font-style:normal}
"""

def gifts_1080():
    css = (FONTS.replace("WPX","1080px").replace("HPX","1080px")
                .replace("BH","78px").replace("LW","54px").replace("NF","24px"))
    return f"""<!DOCTYPE html><html><head><meta charset="utf-8"><style>{css}
.body{{flex:1;display:flex;flex-direction:column;padding:36px 64px 28px;text-align:center}}
.badge{{font-size:12px;padding:6px 16px 5px}}
h1{{font-size:64px;margin-top:20px}}
.lede{{font-size:24px;margin:16px auto 0;max-width:820px}}
.grid{{display:grid;grid-template-columns:1fr 1fr;gap:18px;margin-top:36px;text-align:left;flex:1}}
.card{{padding:26px 28px 24px}}
.k{{font-size:11px;margin-bottom:10px}}
.card .num{{font-size:52px}}
.card p{{font-size:19px;margin-top:8px}}
.bottom{{display:flex;align-items:center;justify-content:space-between;margin-top:28px;text-align:left;gap:20px}}
.cta img{{width:100px;height:100px;border-radius:4px;border:1px solid var(--line);padding:6px}}
.cta{{gap:16px}}
.cta .go{{font-size:26px}}
.cta .url{{font-size:14px;margin-top:4px}}
.note{{font-size:13px}}
.ft{{padding:14px 0;font-size:16px}}
</style></head><body><div class="page">
<div class="brand"><img src="assets/sh.png"><span class="nm">Sheehan Homestead</span><span class="dot">&middot;</span><img class="coc" src="assets/coc.png"><span class="nm">Critters on Call</span></div>
<div class="rule"><div class="g"></div><div class="y"></div></div>
<div class="body">
  <div><span class="badge">Giving Tuesday  ·  2026</span>
  <h1>Give with us<br>this Giving Tuesday</h1>
  <p class="lede">This year we showed up for schools, churches, nonprofits, and a few animals who needed a home. We hope you&rsquo;ll join us for the next one.</p></div>
  <div class="grid">
    <div class="card"><div class="k">Partial donations</div><div class="num">19 visits</div><p>partly donated for schools, churches &amp; nonprofits</p></div>
    <div class="card"><div class="k">Charitable donations</div><div class="num">A few visits</div><p>given in full</p></div>
    <div class="card"><div class="k">Charitable donations</div><div class="num">10+ goats</div><p>given a home on our small-acre homestead</p></div>
    <div class="card"><div class="k">Charitable donations</div><div class="num" style="font-size:40px;line-height:1.12;padding-top:2px">Stead Talks<br>&amp; Stead Shouts</div><p>offered quietly, along the way</p></div>
  </div>
  <div class="bottom">
    <div class="cta">
      <img src="assets/qr-giving-tuesday.png" alt="">
      <div><div class="go">Sponsor a visit</div><div class="url">Scan to open our Giving Tuesday page</div></div>
    </div>
    <div class="note">Gifts of time and services.</div>
  </div>
</div>
<div class="ft">Mobile petting zoos &amp; farm visits <i>&middot;</i> Callahan, Florida</div>
</div></body></html>"""

def gifts_li():
    css = (FONTS.replace("WPX","1200px").replace("HPX","627px")
                .replace("BH","56px").replace("LW","42px").replace("NF","20px"))
    return f"""<!DOCTYPE html><html><head><meta charset="utf-8"><style>{css}
.body{{flex:1;display:flex;flex-direction:column;padding:16px 40px 6px}}
.badge{{font-size:10.5px;padding:5px 14px 4px}}
h1{{font-size:40px;margin-top:8px}}
.lede{{font-size:18px;margin-top:8px;max-width:980px}}
.grid{{display:grid;grid-template-columns:1fr 1fr;gap:12px 16px;margin-top:14px;flex:1}}
.card{{padding:18px 20px;justify-content:center}}
.k{{font-size:9.5px;margin-bottom:4px}}
.card .num{{font-size:28px}}
.card p{{font-size:15px;margin-top:3px}}
.bottom{{display:flex;align-items:center;justify-content:space-between;margin-top:12px;padding-bottom:4px}}
.cta img{{width:92px;height:92px;border-radius:4px;border:1px solid var(--line);padding:5px}}
.cta{{gap:12px}}
.cta .go{{font-size:22px}}
.cta .url{{font-size:12.5px;margin-top:2px}}
.note{{font-size:12px}}
.ft{{padding:10px 0;font-size:14px}}
</style></head><body><div class="page">
<div class="brand"><img src="assets/sh.png"><span class="nm">Sheehan Homestead</span><span class="dot">&middot;</span><img class="coc" src="assets/coc.png"><span class="nm">Critters on Call</span></div>
<div class="rule"><div class="g"></div><div class="y"></div></div>
<div class="body">
  <div>
    <span class="badge">Giving Tuesday  ·  2026</span>
    <h1>Give with us this Giving Tuesday</h1>
    <p class="lede">This year we showed up for schools, churches, nonprofits, and a few animals who needed a home.<br>We hope you&rsquo;ll join us for the next one.</p>
  </div>
  <div class="grid">
    <div class="card"><div class="k">Partial donations</div><div class="num">19 visits</div><p>partly donated for schools, churches &amp; nonprofits</p></div>
    <div class="card"><div class="k">Charitable donations</div><div class="num">A few visits</div><p>given in full</p></div>
    <div class="card"><div class="k">Charitable donations</div><div class="num">10+ goats</div><p>given a home on our small-acre homestead</p></div>
    <div class="card"><div class="k">Charitable donations</div><div class="num" style="font-size:28px">Stead Talks &amp; Stead Shouts</div><p>offered quietly, along the way</p></div>
  </div>
  <div class="bottom">
    <div class="cta">
      <img src="assets/qr-giving-tuesday.png" alt="">
      <div><div class="go">Sponsor a visit</div><div class="url">Scan to open our Giving Tuesday page</div></div>
    </div>
    <div class="note">Gifts of time and services.</div>
  </div>
</div>
<div class="ft">Mobile petting zoos &amp; farm visits <i>&middot;</i> Callahan, Florida</div>
</div></body></html>"""

def render(name, html, w, h):
    low = html.lower()
    assert "grok" not in low and "backyard" not in low
    assert not re.search(r"\$\d", html)
    p = H / f"{name}.html"
    p.write_text(html)
    png = H / f"{name}.png"
    subprocess.run([
        "google-chrome", "--headless=new", "--no-sandbox", "--disable-gpu",
        "--hide-scrollbars", "--force-device-scale-factor=1",
        f"--window-size={w},{h}", "--virtual-time-budget=6000",
        f"--screenshot={png}", f"file://{p}"
    ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    print("ok", name)

if __name__ == "__main__":
    render("giving-2026-gifts-1080", gifts_1080(), 1080, 1080)
    render("giving-2026-gifts-1200x627", gifts_li(), 1200, 627)
