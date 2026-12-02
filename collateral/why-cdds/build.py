import html
V="1201cdd"
ROWS=[
("Florida LLC, active &amp; in good standing","Sheehan Homestead LLC, active on Sunbiz Nov 30, 2026"),
("Insured, COI naming your district","Certificate of insurance; $1M per occurrence / $2M aggregate general liability"),
("County inspection on file","Nassau County inspected us to get started"),
("Vetted helpers","Ask about vetted employees for your event"),
("Handwashing setup","Handwashing setup sent ahead so your risk manager can review"),
("Procurement-ready paperwork","Proposal, COI and invoice ready for your board packet"),
("121+ Google reviews","121+ public Google reviews as of Nov 30, 2026"),
("Punctual setup","We arrive 30 minutes early; setup takes 10&ndash;15 minutes"),
("Professional, branded materials","Co-branded proposals, menus and one-page checklists"),
("Flexible packages","Mini, Standard or Standard + Full Side; 2, 3 or 4 hours"),
]
QUOTE="CDDs are part of the state, so you have to be careful. People spend a lot of money to live here &mdash; they deserve the most professional option."
CSS="""
@font-face{font-family:"Fraunces";src:url("assets/fraunces-normal-latin.woff2") format("woff2");font-weight:100 900;font-display:swap}
@font-face{font-family:"Source Sans 3";src:url("assets/SourceSans3-Variable.ttf") format("truetype");font-weight:200 900;font-display:swap}
:root{--green:#4e6558;--deep:#26332b;--forest:#3A4F45;--gold:#c9a227;--gold-lt:#E8D48C;--cream:#F3EEE4;--paper:#FFFDF8;--ink:#1b241e;--muted:#5c6961;--rule:#ded5c2}
*{box-sizing:border-box;margin:0;padding:0}
body{background:var(--cream);color:var(--ink);font-family:"Source Sans 3",sans-serif;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.page{position:relative;overflow:hidden;background:var(--cream);display:flex;flex-direction:column}
.page:before{content:"";position:absolute;inset:.14in;border:3px solid var(--gold);border-radius:10px;pointer-events:none;z-index:4}
.page:after{content:"";position:absolute;inset:.22in;border:1.25px solid var(--green);border-radius:6px;pointer-events:none;z-index:4}
.cobrand{background:var(--paper);border:1.5px solid var(--rule);border-radius:10px 10px 0 0;display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:10px}
.bs{display:flex;align-items:center;gap:8px}.bs.r{justify-content:flex-end;text-align:right}
.bs img{border-radius:50%;border:2px solid var(--gold);object-fit:cover}
.bname{font-family:"Fraunces",Georgia,serif;font-weight:700;color:var(--deep);line-height:1.1}
.bsub{color:var(--muted);font-weight:600;line-height:1.2}
.div{width:1px;background:var(--rule)}
.bar{display:grid;grid-template-columns:1fr 1fr;height:3px}.bar .g{background:var(--green)}.bar .y{background:var(--gold)}
.hero{background:linear-gradient(135deg,var(--forest),var(--green));color:#fff;border-radius:0 0 10px 10px;border-bottom:3px solid var(--gold)}
.kicker{font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:var(--gold-lt)}
.hero h1{font-family:"Fraunces",Georgia,serif;font-weight:700;line-height:1.1;color:#fff}
.hero .sub{font-family:"Fraunces",Georgia,serif;font-weight:600;color:var(--gold-lt)}
table{border-collapse:separate;border-spacing:0;width:100%;background:var(--paper);border:1.5px solid var(--rule);border-radius:10px;overflow:hidden}
th{font-family:"Fraunces",Georgia,serif;color:#fff;background:var(--deep);font-weight:700;text-align:center;line-height:1.15}
th.crit{text-align:left}
th.us{background:var(--green);border-bottom:3px solid var(--gold)}
td{border-top:1px solid var(--rule);vertical-align:middle}
td.c{text-align:center;width:15%}
td.us{background:#edf4ef}
.crit b{display:block;font-family:"Fraunces",Georgia,serif;color:var(--deep);line-height:1.15}
.crit span{display:block;color:var(--muted);font-weight:600;line-height:1.25}
.ck{display:inline-block;border-radius:50%;background:var(--green);color:var(--gold-lt);font-weight:800;text-align:center}
.q{display:inline-block;border-radius:50%;border:1.5px dashed #aab3ac;color:#8a948d;font-weight:700;text-align:center}
.legend{color:var(--muted);font-weight:600}
.quote{background:var(--deep);color:#fff;border-radius:10px;border-bottom:3px solid var(--gold)}
.quote .mark{font-family:"Fraunces",Georgia,serif;color:var(--gold);line-height:.6}
.quote p{font-family:"Fraunces",Georgia,serif;font-weight:600;line-height:1.3}
.quote .att{color:var(--gold-lt);font-weight:700;letter-spacing:.04em}
.internal{background:#fff7dd;border:2px solid var(--gold);border-radius:10px}
.internal h3{font-family:"Fraunces",Georgia,serif;color:var(--deep)}
.internal li{font-weight:600;line-height:1.3;margin-left:14px}
.tag{display:inline-block;background:#8b1d1d;color:#fff;font-weight:800;letter-spacing:.1em;border-radius:4px}
.foot{display:flex;align-items:center;justify-content:space-between;background:var(--paper);border:1.5px solid var(--rule);border-radius:9px;gap:10px}
.foot img{border-radius:8px;border:1px solid var(--rule);background:#fff}
.ft{font-family:"Fraunces",Georgia,serif;font-weight:700;color:var(--deep);line-height:1.1}
.fs{color:var(--muted);font-weight:600;margin-top:1px}
.fr{text-align:right;color:var(--muted);font-weight:600;line-height:1.3}
.fr a{color:var(--deep);font-weight:700;text-decoration:none}
.fr b{font-family:"Fraunces",Georgia,serif;color:var(--deep)}
"""
def head(title,extra="",noindex=False):
    r='<meta name="robots" content="noindex,nofollow">' if noindex else ''
    return f'<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">{r}<title>{title}</title><style>{CSS}{extra}</style></head><body>'
def cobrand():
    return '''<header class="cobrand"><div class="bs"><img src="assets/sh.png" alt="Sheehan Homestead"><div><div class="bname">Sheehan Homestead</div><div class="bsub">Farm &amp; Education</div></div></div><div class="div"></div><div class="bs r"><div><div class="bname">Critters on Call</div><div class="bsub">Mobile Petting Zoos &middot; STEM on Call</div></div><img src="assets/sophie-logo.png" alt="Critters on Call"></div></header><div class="bar"><span class="g"></span><span class="y"></span></div>'''
def table(rows=ROWS,desc=True):
    t='<table><thead><tr><th class="crit">What CDDs look for</th><th class="us">Critters on Call</th><th>Typical petting zoo</th><th>Hobby farm</th></tr></thead><tbody>'
    for a,b in rows:
        t+=f'<tr><td class="crit"><b>{a}</b>'+(f'<span>{b}</span>' if desc else '')+'</td><td class="c us"><span class="ck">&#10003;</span></td><td class="c"><span class="q">?</span></td><td class="c"><span class="q">?</span></td></tr>'
    return t+'</tbody></table>'
LEG='<div class="legend"><span class="ck" style="width:12px;height:12px;line-height:12px;font-size:8px">&#10003;</span> we can show it &nbsp;&middot;&nbsp; <span class="q" style="width:12px;height:12px;line-height:10px;font-size:8px">?</span> worth asking any vendor to show it in writing</div>'
def foot(sz=1.0):
    return '''<footer class="foot"><div style="display:flex;align-items:center;gap:8px"><img src="assets/sophie-logo.png" alt="Sophie"><div><div class="ft">Sheehan Homestead &middot; Critters on Call &middot; STEM on Call</div><div class="fs">Small-acre homestead in Callahan, FL &middot; Serving NE Florida CDDs, schools &amp; senior centers</div></div></div><div class="fr"><b>Book: <a href="https://sheehanhomestead.com/booking-help">sheehanhomestead.com/booking-help</a></b><br><a href="tel:+19142631311" style="color:inherit;text-decoration:none">Call or text 914-263-1311</a> &middot; sheehanhomestead@gmail.com</div></footer>'''

# ---- letter
LETTER_CSS="""
@page{size:letter portrait;margin:0}
html,body{width:8.5in;height:11in}
.page{width:8.5in;height:11in;padding:.30in .42in .26in}
.cobrand{padding:8px 16px;margin-top:.10in}.bs img{width:38px;height:38px}.bname{font-size:14px}.bsub{font-size:9.6px}.div{height:30px}
.hero{padding:14px 20px 13px}.kicker{font-size:9px;margin-bottom:4px}.hero h1{font-size:30px;margin-bottom:4px}.hero .sub{font-size:14px}
.main{flex:1;display:grid;grid-template-columns:1fr 2.15in;gap:12px;padding-top:12px;min-height:0}
.side{display:flex;flex-direction:column;gap:10px}
th{font-size:12px;padding:11px 6px}th.crit{padding-left:12px}
td{padding:15px 8px}td.crit{padding-left:12px}.crit b{font-size:13.6px}.crit span{font-size:10.4px;margin-top:2px}
.ck{width:24px;height:24px;line-height:24px;font-size:15px}.q{width:22px;height:22px;line-height:19px;font-size:12px}
.legend{font-size:10px;margin-top:8px}
.quote{padding:24px 18px 20px}.quote .mark{font-size:70px;margin-bottom:8px}.quote p{font-size:17.5px}.quote .att{font-size:9.6px;margin-top:12px;text-transform:uppercase}
.why{background:var(--paper);border:1.5px solid var(--rule);border-radius:10px;padding:11px 12px}
.why h3{font-family:"Fraunces",Georgia,serif;font-size:12.5px;color:var(--deep);margin-bottom:5px}
.why p{font-size:11.2px;line-height:1.38;font-weight:600}
.internal{padding:11px 12px}.internal h3{font-size:12.5px;margin-bottom:5px}.internal li{font-size:10.6px;margin-bottom:5px}.internal p{font-size:10.4px;font-weight:600;margin-top:5px;line-height:1.3}
.tag{font-size:8.6px;padding:2px 7px;margin-bottom:6px}
.foot{padding:8px 12px;margin-top:9px}.foot img{width:34px;height:34px}.ft{font-size:11.5px}.fs{font-size:8.6px}.fr{font-size:9.2px}.fr b{font-size:12.4px}
"""
def letter(internal=False):
    title="INTERNAL · Why CDDs usually buy from us · Critters on Call" if internal else "Why CDDs usually buy from us · Critters on Call"
    kick="INTERNAL selling aid &middot; not for client packets" if internal else "For CDD boards &amp; community managers &middot; December 2026"
    why='<div class="why"><h3>Built for a board packet</h3><p>Everything on this page is something we can put in writing: entity status, COI, reviews count and setup times. Ask us for any of it before you book.</p></div>'
    quote=f'<div class="quote"><div class="mark">&ldquo;</div><p>{QUOTE}</p><div class="att">&mdash; What we hear from community managers</div></div>'
    side=quote
    if internal:
        side+='''<div class="internal"><span class="tag">INTERNAL</span><h3>How the buying chain works</h3><ul>
<li><b>Management companies</b> (Vesta, Castle Group) manage HOAs and CDDs on contract.</li>
<li><b>The board / HOA</b> funds the events.</li>
<li><b>The lifestyle or amenity manager</b>, employed by the management company, picks vendors.</li>
<li><b>Critters on Call</b> is the vendor.</li>
<li><b>One trusted firm</b> opens many communities.</li></ul>
<p>Sell to the manager, the board pays. A firm that trusts us is a multiplier, not a competitor.</p></div>'''
    else:
        side+=why
    return head(title,LETTER_CSS,internal)+f'''<div class="page">{cobrand()}<section class="hero"><div class="kicker">{kick}</div><h1>Why CDDs usually buy from us</h1><div class="sub">Ten things a district looks for, and what we can show for each</div></section>
<div class="main"><div>{table()}{LEG}</div><aside class="side">{side}</aside></div>{foot()}</div></body></html>'''

# ---- 1080 square (public)
SQ_CSS="""
html,body{width:1080px;height:1080px}
.page{width:1080px;height:1080px;padding:34px 44px 30px}
.page:before{inset:14px;border-width:4px}.page:after{inset:23px}
.cobrand{padding:10px 20px;margin-top:6px}.bs img{width:46px;height:46px}.bname{font-size:18px}.bsub{font-size:12px}.div{height:36px}
.hero{padding:14px 24px 14px}.kicker{font-size:12px;margin-bottom:4px}.hero h1{font-size:44px}.hero .sub{display:none}
.main{display:grid;grid-template-columns:1fr 300px;gap:16px;padding-top:14px;flex:1;min-height:0}
th{font-size:15px;padding:13px 6px}th.crit{padding-left:14px}
td{padding:15px 8px}td.crit{padding-left:14px}.crit b{font-size:19px}.crit span{display:none}
.ck{width:28px;height:28px;line-height:28px;font-size:18px}.q{width:26px;height:26px;line-height:23px;font-size:14px}
.legend{font-size:13px;margin-top:10px}
.quote{padding:26px 22px;align-self:stretch;display:flex;flex-direction:column;justify-content:center}.quote .mark{font-size:84px;margin-bottom:8px}.quote p{font-size:22px}.quote .att{font-size:12px;margin-top:16px;text-transform:uppercase}
.foot{padding:10px 16px;margin-top:10px}.foot img{width:42px;height:42px}.ft{font-size:15px}.fs{font-size:11px}.fr{font-size:12px}.fr b{font-size:16px}
"""
def square():
    return head("Why CDDs usually buy from us · Critters on Call (1080)",SQ_CSS)+f'''<div class="page">{cobrand()}<section class="hero"><div class="kicker">For CDD boards &amp; community managers</div><h1>Why CDDs usually buy from us</h1></section>
<div class="main"><div>{table(desc=False)}{LEG}</div><div class="quote"><div class="mark">&ldquo;</div><p>{QUOTE}</p><div class="att">&mdash; What we hear from community managers</div></div></div>{foot()}</div></body></html>'''
open("why-cdds.html","w").write(letter(False))
open("why-cdds-INTERNAL.html","w").write(letter(True))
open("why-cdds-1080.html","w").write(square())
