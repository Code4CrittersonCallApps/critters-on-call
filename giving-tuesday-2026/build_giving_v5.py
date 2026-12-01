#!/usr/bin/env python3
"""Giving Tuesday v5 graphic (Dec 1 ty: Stead Shouts line + nonprofit thank-you; gb5 co-sponsored line): three separated sections (donations / partial donations / promotional giving)."""
import re, subprocess
from pathlib import Path
H = Path(__file__).parent
FONTS = open(H/"build_giving_v4.py").read().split('FONTS = r"""')[1].split('"""')[0]
EXTRA = """
.sec{background:var(--card);border:1px solid var(--line);border-radius:6px;text-align:left}
.sec .k{font-size:KPX;margin-bottom:KMB}
.sec .row{display:flex}
.sec .cell{flex:1}
.sec .cell+.cell{border-left:1px solid var(--line)}
.sec .num{font-family:"Playfair Display",Georgia,serif;font-weight:600;color:var(--accent);line-height:1;letter-spacing:-.02em}
.sec p.d{color:var(--muted);font-weight:500;line-height:1.3}
.sec .sub{border-top:1px solid var(--line);display:flex;align-items:baseline;gap:12px}
.sec .sub b{font-family:"Playfair Display",Georgia,serif;font-weight:600;color:var(--accent)}
.sec.promo{background:transparent;border:1.5px dashed #cfc5b0}
.sec.promo .k{color:#9a9f94}
.sec.promo .t{font-family:"Playfair Display",Georgia,serif;font-weight:600;color:#6b766e}
.sec.promo p.d{color:#7a8278;font-weight:500}
.sec.promo em{font-style:italic;color:#8a9086}
.sec .sub.s2{border-top:1px dashed var(--line)}
.sec .sub .yr{color:var(--muted);font-weight:500}
.thx{font-family:"Playfair Display",Georgia,serif;font-style:italic;color:var(--accent);text-align:center;line-height:1.3}
"""
def head(w,h,bh,lw,nf):
    return (FONTS+EXTRA).replace("WPX",f"{w}px").replace("HPX",f"{h}px").replace("BH",f"{bh}px").replace("LW",f"{lw}px").replace("NF",f"{nf}px")
BRAND='<div class="brand"><img src="assets/sh.png"><span class="nm">Sheehan Homestead</span><span class="dot">&middot;</span><img class="coc" src="assets/coc.png"><span class="nm">Critters on Call</span></div><div class="rule"><div class="g"></div><div class="y"></div></div>'
FT='<div class="ft">Mobile petting zoos &amp; farm visits <i>&middot;</i> Callahan, Florida</div>'

def sq():
    css=head(1080,1080,78,54,24).replace("KPX","12px").replace("KMB","14px")
    return f"""<!DOCTYPE html><html><head><meta charset="utf-8"><style>{css}
.body{{flex:1;display:flex;flex-direction:column;padding:26px 64px 24px;text-align:center}}
.badge{{font-size:12px;padding:6px 16px 5px}}
h1{{font-size:60px;margin-top:12px}}
.lede{{font-size:25px;margin:14px auto 0}}
.stack{{display:flex;flex-direction:column;gap:12px;margin-top:18px}}
.sec{{padding:18px 32px 16px;flex:none}}
.sec .cell{{padding:0 24px}} .sec .cell:first-child{{padding-left:0}} .sec .cell:last-child{{padding-right:0}}
.sec .num{{font-size:50px}}
.sec .num.sm{{font-size:38px;line-height:1.1}}
.sec p.d{{font-size:19px;margin-top:10px}}
.sec .sub{{margin-top:14px;padding-top:10px}} .sec .sub b{{font-size:26px}} .sec .sub.s2{{margin-top:8px;padding-top:8px}} .sec .sub .yr{{font-size:15px}}
.thx{{font-size:19px;margin:10px auto 8px;max-width:900px}}
.sec.promo{{padding:18px 30px}}
.sec.promo .k{{font-size:10px;margin-bottom:8px}}
.sec.promo .t{{font-size:22px}}
.sec.promo p.d{{font-size:15.5px;margin-top:4px}}
.bottom{{display:flex;align-items:center;justify-content:center;margin-top:auto;gap:20px;text-align:left}}
.bottom img{{width:96px;height:96px;border-radius:4px;border:1px solid var(--line);padding:5px;background:#fff}}
.go{{font-family:"Playfair Display",serif;font-weight:600;font-size:30px;color:var(--accent)}}
.url{{font-size:15px;color:var(--sage);font-weight:600;margin-top:4px}}
.ft{{padding:14px 0;font-size:16px}}
</style></head><body><div class="page">{BRAND}
<div class="body">
  <div><span class="badge">Giving Tuesday  ·  2026</span>
  <h1>Co-sponsor a visit<br>this Giving Tuesday</h1>
  <p class="lede">Giving Tuesday belongs to the nonprofits. Here&rsquo;s our small part.</p></div>
  <div class="stack">
    <div class="sec"><div class="k">Donations</div><div class="row">
      <div class="cell"><div class="num">A few visits</div><p class="d">given in full</p></div>
      <div class="cell"><div class="num">10+ goats</div><p class="d">taken in who needed a home</p></div>
      <div class="cell"><div class="num sm">Stead Talks</div><p class="d">offered along the way</p></div>
    </div><div class="sub"><span class="k" style="margin:0">Co-sponsored &amp; sponsor-matched</span><b>2 visits</b></div><div class="sub s2"><span class="k" style="margin:0">Stead Shouts &middot; free posts for local causes</span><b>at least 4</b><span class="yr">2025&ndash;26</span></div></div>
    <div class="sec"><div class="k">Partial donations</div><div class="row">
      <div class="cell" style="flex:0 0 auto;padding-right:40px"><div class="num">19 visits</div></div>
      <div class="cell" style="display:flex;align-items:center;border-left:1px solid var(--line);padding-left:32px"><p class="d" style="margin:0;font-size:22px">for schools, churches &amp; nonprofits, at a reduced rate</p></div>
    </div></div>
    <div class="sec promo"><div class="k">Separate from the above</div>
      <div class="t">Promotional giving, straight to families</div>
      <p class="d">Prize wheels and Gold memberships &middot; <em>Counted as marketing, not charity.</em></p></div>
  </div>
  <p class="thx">Thank you to the nonprofits we partner with. Partially donated and sponsor-matched visits with you are the heart of our giving.</p>
  <div class="bottom"><img src="assets/qr-cosponsor.png" alt=""><div><div class="go">Co-sponsor a visit</div><div class="url">Scan to open our Giving Tuesday page</div></div></div>
</div>{FT}</div></body></html>"""

def li():
    css=head(1200,627,52,38,19).replace("KPX","10.5px").replace("KMB","8px")
    return f"""<!DOCTYPE html><html><head><meta charset="utf-8"><style>{css}
.body{{flex:1;display:flex;flex-direction:column;padding:18px 44px 16px}}
.hd{{display:flex;align-items:center;justify-content:space-between;gap:24px}}
.hd .l{{text-align:left}}
.badge{{font-size:10px;padding:4px 12px 3px}}
h1{{font-size:46px;margin-top:10px;line-height:1.05}}
.lede{{font-size:20px;margin-top:8px}}
.qr{{display:flex;align-items:center;gap:12px;text-align:left}}
.qr img{{width:104px;height:104px;border-radius:4px;border:1px solid var(--line);padding:4px;background:#fff}}
.go{{font-family:"Playfair Display",serif;font-weight:600;font-size:24px;color:var(--accent)}}
.url{{font-size:13.5px;color:var(--sage);font-weight:600;margin-top:2px}}
.two{{display:grid;grid-template-columns:2.25fr 1fr;gap:18px;margin-top:26px}}
.sec{{padding:22px 26px}}
.sec .sub{{margin-top:10px;padding-top:7px}} .sec .sub b{{font-size:20px}} .sec .sub.s2{{margin-top:6px;padding-top:6px}} .sec .sub .yr{{font-size:13px}}
.thx{{font-size:17px;margin:10px auto 0}}
.sec .cell{{padding:0 16px}} .sec .cell:first-child{{padding-left:0}} .sec .cell:last-child{{padding-right:0}}
.sec .num{{font-size:36px}} .sec .num.sm{{font-size:28px;line-height:1.1}}
.sec p.d{{font-size:17px;margin-top:10px}}
.sec.promo{{margin-top:18px;padding:20px 28px;display:flex;align-items:baseline;gap:14px;flex-wrap:wrap}}
.sec.promo .k{{font-size:9px;margin:0}}
.sec.promo .t{{font-size:21px}}
.sec.promo p.d{{font-size:15.5px;margin:0}}
.ft{{padding:8px 0;font-size:13px}}
</style></head><body><div class="page">{BRAND}
<div class="body">
  <div class="hd"><div class="l"><span class="badge">Giving Tuesday  ·  2026</span>
  <h1>Co-sponsor a visit this Giving Tuesday</h1>
  <p class="lede">Giving Tuesday belongs to the nonprofits. Here&rsquo;s our small part.</p></div>
  <div class="qr"><img src="assets/qr-cosponsor.png" alt=""><div><div class="go">Co-sponsor a visit</div><div class="url">Scan to open our<br>Giving Tuesday page</div></div></div></div>
  <div class="two">
    <div class="sec"><div class="k">Donations</div><div class="row">
      <div class="cell"><div class="num">A few visits</div><p class="d">given in full</p></div>
      <div class="cell"><div class="num">10+ goats</div><p class="d">taken in who needed a home</p></div>
      <div class="cell"><div class="num sm">Stead Talks</div><p class="d">offered along the way</p></div>
    </div><div class="sub"><span class="k" style="margin:0">Co-sponsored &amp; sponsor-matched</span><b>2 visits</b></div><div class="sub s2"><span class="k" style="margin:0">Stead Shouts &middot; free posts for local causes</span><b>at least 4</b><span class="yr">2025&ndash;26</span></div></div>
    <div class="sec"><div class="k">Partial donations</div><div class="num">19 visits</div><p class="d">for schools, churches &amp; nonprofits, at a reduced rate</p></div>
  </div>
  <div class="sec promo"><div class="k">Separate</div><div class="t">Promotional giving, straight to families</div>
    <p class="d">Prize wheels and Gold memberships &middot; <em>Counted as marketing, not charity.</em></p></div>
  <p class="thx">Thank you to the nonprofits we partner with. Partially donated and sponsor-matched visits with you are the heart of our giving.</p>
</div>{FT}</div></body></html>"""

def render(name, html, w, h):
    low=html.lower()
    assert "grok" not in low and "backyard" not in low and not re.search(r"\$\d",html)
    p=H/f"{name}.html"; p.write_text(html)
    subprocess.run(["google-chrome","--headless=new","--no-sandbox","--disable-gpu","--hide-scrollbars","--force-device-scale-factor=1",
      f"--window-size={w},{h}","--virtual-time-budget=6000",f"--screenshot={H/(name+'.png')}",f"file://{p}"],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
    print("ok",name)
if __name__=="__main__":
    render("giving-2026-gifts-1080",sq(),1080,1080)
    render("giving-2026-gifts-1200x627",li(),1200,627)
