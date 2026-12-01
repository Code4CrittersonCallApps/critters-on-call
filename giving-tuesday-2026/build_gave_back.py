import subprocess, pathlib
H=pathlib.Path(__file__).parent
CSS='''@font-face{font-family:"Playfair Display";src:url("assets/PlayfairDisplay-Variable.ttf");font-weight:400 900}
@font-face{font-family:"Playfair Display";src:url("assets/PlayfairDisplay-Italic-Variable.ttf");font-weight:400 900;font-style:italic}
@font-face{font-family:"Source Sans 3";src:url("assets/SourceSans3-Variable.ttf");font-weight:200 900}
@font-face{font-family:"Cinzel";src:url("assets/Cinzel-Variable.ttf");font-weight:400 900}
*{box-sizing:border-box;margin:0;padding:0}
:root{--sage:#4F6559;--accent:#2F4F3E;--cream:#F3EEE4;--gold:#D4B45A;--gold-deep:#B8923A;--ink:#1a241c;--muted:#3c4a41}
html,body{width:WPX;height:HPX;overflow:hidden;background:var(--cream);color:var(--ink);font-family:"Source Sans 3",sans-serif}
.brand{display:flex;align-items:center;justify-content:center;gap:16px;height:BRANDH}
.brand img{width:LOGO;height:LOGO;border-radius:50%;object-fit:cover}
.brand img.coc{box-shadow:0 0 0 3px var(--gold)}
.brand .nm{font-family:"Playfair Display",Georgia,serif;font-weight:600;font-size:BRANDFpx;color:var(--sage)}
.brand .dot{color:var(--gold-deep);font-size:BRANDFpx}
.rule{display:flex;height:7px}.rule .g{flex:1;background:var(--accent)}.rule .y{flex:1;background:var(--gold)}
.badge{display:inline-block;background:var(--ink);color:var(--gold);border:2px solid var(--gold);border-radius:999px;padding:6px 16px 5px;font-family:"Cinzel",serif;font-weight:700;font-size:13px;letter-spacing:.16em;text-transform:uppercase}
h1{font-family:"Playfair Display",Georgia,serif;font-weight:700;color:var(--accent);letter-spacing:-.02em;line-height:1.0}
h1 em{color:var(--gold-deep);font-style:italic}
.sub{font-family:"Playfair Display",Georgia,serif;font-style:italic;color:var(--accent);line-height:1.3}
.stats{display:grid;gap:12px}
.st{background:#fff;border:1.5px solid #e2dacb;border-top:6px solid var(--gold);border-radius:14px;text-align:center}
.st b{display:block;font-family:"Playfair Display",Georgia,serif;font-weight:700;color:var(--accent);line-height:1}
.st span{display:block;font-weight:650;color:var(--muted);line-height:1.2}
.ft{background:var(--accent);color:var(--cream);text-align:center;font-weight:650;letter-spacing:.02em}
.ft i{color:var(--gold);font-style:normal}
.note{color:#6a746d;text-align:center}
'''
STATS=[('$41,000+','given back in 2026, valued at our prices'),('10+','goats without a home, adopted onto our homestead'),('102','visits priced below list for schools, churches & nonprofits'),('170','free Critter Gold memberships'),('76','prize-wheel gifts claimed this fall'),('1,000+','gifts given since we started')]
def sq():
  css=CSS.replace('WPX','1080px').replace('HPX','1080px').replace('BRANDH','74px').replace('LOGO','52px').replace('BRANDF','24')
  st=''.join(f'<div class="st" style="padding:16px 8px 16px"><b style="font-size:44px">{a}</b><span style="font-size:16px;margin-top:8px">{b}</span></div>' for a,b in STATS[1:])
  return f'''<!DOCTYPE html><html><head><meta charset="utf-8"><style>{css}
.photo{{height:480px;overflow:hidden;position:relative}}.photo img{{width:100%;height:100%;object-fit:cover;object-position:center 48%}}
.photo .badge{{position:absolute;left:50%;bottom:16px;transform:translateX(-50%)}}
.lock{{text-align:center;padding:22px 40px 0}}</style></head><body>
<div class="brand"><img src="assets/sh.png"><span class="nm">Sheehan Homestead</span><span class="dot">&middot;</span><img class="coc" src="assets/coc.png"><span class="nm">Critters on Call</span></div>
<div class="rule"><div class="g"></div><div class="y"></div></div>
<div class="photo"><img src="assets/goat-herd.jpg"><span class="badge">Our 2026 Giving Story</span></div>
<div class="lock"><h1 style="font-size:64px">In 2026, we gave <em>$41,000+</em> back</h1>
<p class="sub" style="font-size:25px;margin-top:14px">and gave a home to 10+ goats who didn&rsquo;t have one.<br>Thank you for helping a small-acre homestead do big things.</p></div>
<div class="stats" style="grid-template-columns:repeat(5,1fr);padding:22px 26px 0">{st}</div>
<p class="sub" style="font-size:21px;margin-top:22px;text-align:center">Every visit, every goat, every gift: thank you, Northeast Florida.</p><p class="note" style="font-size:13px;margin-top:10px">Giving valued at our 2026 prices: below-list visits, free memberships, prize gifts and free farm visits, plus helper time on giving events.</p>
<div class="ft" style="position:absolute;bottom:0;left:0;right:0;padding:14px 0;font-size:18px">Mobile petting zoos &amp; farm visits <i>&middot;</i> Callahan, Florida <i>&middot;</i> #GivingTuesday</div>
</body></html>'''
def li():
  css=CSS.replace('WPX','1200px').replace('HPX','627px').replace('BRANDH','58px').replace('LOGO','42px').replace('BRANDF','20')
  st=''.join(f'<div class="st" style="padding:12px 10px"><b style="font-size:36px">{a}</b><span style="font-size:14.5px;margin-top:6px">{b}</span></div>' for a,b in STATS[1:5])
  return f'''<!DOCTYPE html><html><head><meta charset="utf-8"><style>{css}
.wrap{{display:flex;height:519px}}.photo{{width:430px;overflow:hidden;position:relative}}.photo img{{width:100%;height:100%;object-fit:cover;object-position:40% 50%}}
.photo .badge{{position:absolute;left:50%;bottom:14px;transform:translateX(-50%);white-space:nowrap;font-size:11.5px}}
.right{{flex:1;padding:24px 30px 0;display:flex;flex-direction:column}}</style></head><body>
<div class="brand"><img src="assets/sh.png"><span class="nm">Sheehan Homestead</span><span class="dot">&middot;</span><img class="coc" src="assets/coc.png"><span class="nm">Critters on Call</span></div>
<div class="rule"><div class="g"></div><div class="y"></div></div>
<div class="wrap"><div class="photo"><img src="assets/goat-herd.jpg"><span class="badge">Our 2026 Giving Story</span></div>
<div class="right"><h1 style="font-size:50px">In 2026, we gave <em>$41,000+</em> back</h1>
<p class="sub" style="font-size:19px;margin-top:10px">and gave a home to 10+ goats who didn&rsquo;t have one. Thank you for helping a small-acre homestead do big things.</p>
<div class="stats" style="grid-template-columns:repeat(2,1fr);margin-top:18px">{st}</div>
<p class="sub" style="font-size:19px;margin-top:16px">Every visit, every goat, every gift: thank you, Northeast Florida.</p><p class="note" style="font-size:12px;margin-top:8px;text-align:left">Valued at our 2026 prices: below-list visits, free memberships, prize gifts and free farm visits, plus helper time on giving events. 1,000+ gifts since we started.</p></div></div>
<div class="ft" style="position:absolute;bottom:0;left:0;right:0;padding:11px 0;font-size:15px">Mobile petting zoos &amp; farm visits <i>&middot;</i> Callahan, Florida <i>&middot;</i> #GivingTuesday</div>
</body></html>'''
for name,fn,w,h in [('gave-back-2026-1080',sq,1080,1080),('gave-back-2026-1200x627',li,1200,627)]:
  html=fn(); assert 'grok' not in html.lower() and 'backyard' not in html.lower() and 'review' not in html.lower()
  p=H/f'{name}.html'; p.write_text(html)
  subprocess.run(['google-chrome','--headless=new','--no-sandbox','--disable-gpu','--hide-scrollbars','--force-device-scale-factor=1',f'--window-size={w},{h}','--virtual-time-budget=6000',f'--screenshot={H/(name+".png")}',f'file://{p}'],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
  print('ok',name)
