import json, html, math, datetime as dt
E = html.escape
d = json.load(open("/workspace/exports/ceo-brief-2026-12-01/contact_split.json"))
C, O, V = d["counts"], d["orgs"], d["variants"]
TOT = sum(C.values())
GT = "https://code4crittersoncallapps.github.io/critters-on-call/giving-tuesday-2026/?v=1201gt2"
DUNK = "gt-split-dunk.html?v=1201ceo"
COLL = "../../collateral/nonprofit-2026/?v=1201ceo"

def decision(q, opts, rec, why):
    lis = "".join(f'<li class="{"rec" if i==rec else ""}"><b>{chr(65+i)}.</b> {o}{" <span class=tag>RECOMMENDED</span>" if i==rec else ""}</li>' for i, o in enumerate(opts))
    return f'<div class="dec"><div class="dk">DECISION</div><div class="dq">{q}</div><ul>{lis}</ul><div class="dw">{why}</div></div>'

def email_block(key, label, note=""):
    v = V[key]
    body = v["body"].replace("{hi}", "Hi [First name],").replace("{org}", "[Organization]")
    return f'<details class="mail"><summary><b>{E(label)}</b> · Subject: “{E(v["subject"])}”</summary>{("<p class=sm>"+note+"</p>") if note else ""}<pre>{E(body)}</pre></details>'

# ---------- ecosystem wheel ----------
nodes = [("Giving", "19 reduced-rate visits · 10+ goats", "#c9a227"),
         ("Reviews & followers", "27 → 121 Google reviews", "#4e6558"),
         ("Nominations & referrals", "Nominate a family · gift Gold", "#5b3a7a"),
         ("Co-sponsors & sales", "Sponsors fund visits · CDD rebooks", "#26332b"),
         ("Pitch traction", "Pace, proof, case studies", "#8a5a14"),
         ("Investment", "Capital for trucks, staff, camps", "#1d5f8a")]
cx, cy, R = 300, 300, 205
svg = ['<svg viewBox="0 0 600 600" class="wheel" role="img" aria-label="Ecosystem wheel"><defs><marker id="ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0L10,5L0,10z" fill="#9a8c6a"/></marker></defs>']
pts = []
for i in range(6):
    a = -math.pi/2 + i*2*math.pi/6
    pts.append((cx + R*math.cos(a), cy + R*math.sin(a)))
for i in range(6):
    a1 = -math.pi/2 + i*2*math.pi/6 + 0.33; a2 = -math.pi/2 + (i+1)*2*math.pi/6 - 0.33
    x1, y1 = cx + R*math.cos(a1), cy + R*math.sin(a1); x2, y2 = cx + R*math.cos(a2), cy + R*math.sin(a2)
    svg.append(f'<path d="M{x1:.0f},{y1:.0f} A{R},{R} 0 0,1 {x2:.0f},{y2:.0f}" fill="none" stroke="#9a8c6a" stroke-width="3" marker-end="url(#ar)"/>')
svg.append(f'<circle cx="{cx}" cy="{cy}" r="88" fill="#fffdf8" stroke="#c9a227" stroke-width="3"/><text x="{cx}" y="{cy-14}" class="wc">Every piece</text><text x="{cx}" y="{cy+10}" class="wc">waters the next</text><text x="{cx}" y="{cy+34}" class="ws">one wheel, no trade-offs</text>')
for (x, y), (t, s, col) in zip(pts, nodes):
    svg.append(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="62" fill="{col}"/><foreignObject x="{x-60:.0f}" y="{y-42:.0f}" width="120" height="84"><div xmlns="http://www.w3.org/1999/xhtml" class="wn"><b>{E(t)}</b><span>{E(s)}</span></div></foreignObject>')
svg.append("</svg>")
WHEEL = "".join(svg) + '<ol class="wlist">' + "".join(f"<li><b>{E(t)}</b> · {E(s2)}</li>" for t, s2, _ in nodes) + "<li>…and back to <b>Giving</b></li></ol>"

# ---------- review pace chart ----------
pts_r = [(dt.date(2026,8,27), 27, "Aug ~27 (Michael)"), (dt.date(2026,11,14), 112, "Nov 14 · 112"), (dt.date(2026,11,18), 115, "115"), (dt.date(2026,11,22), 116, "116"), (dt.date(2026,11,30), 121, "Nov 30 · 121")]
x0, x1 = dt.date(2026,8,15), dt.date(2026,12,10)
W, Hh, L, B, T = 640, 300, 50, 40, 20
def X(dd): return L + (dd - x0).days / (x1 - x0).days * (W - L - 20)
def Y(v): return Hh - B - v / 140 * (Hh - B - T)
ch = [f'<svg viewBox="0 0 {W} {Hh}" class="chart" role="img" aria-label="Google review pace">']
for v in (0, 25, 50, 75, 100, 125):
    ch.append(f'<line x1="{L}" x2="{W-20}" y1="{Y(v):.0f}" y2="{Y(v):.0f}" stroke="#e5dccb"/><text x="{L-8}" y="{Y(v)+4:.0f}" class="ax" text-anchor="end">{v}</text>')
for m, lab in [(dt.date(2026,9,1),"Sep"),(dt.date(2026,10,1),"Oct"),(dt.date(2026,11,1),"Nov"),(dt.date(2026,12,1),"Dec")]:
    ch.append(f'<text x="{X(m):.0f}" y="{Hh-14}" class="ax" text-anchor="middle">{lab}</text>')
ch.append('<polyline fill="none" stroke="#4e6558" stroke-width="4" points="' + " ".join(f"{X(a):.0f},{Y(b):.0f}" for a, b, _ in pts_r) + '"/>')
OFF = {27: (10, 4, "start"), 112: (-10, 4, "end"), 115: (0, 26, "middle"), 116: (0, -14, "middle"), 121: (-10, -14, "end")}
for a, b, lab in pts_r:
    dx, dy, an = OFF[b]
    ch.append(f'<circle cx="{X(a):.0f}" cy="{Y(b):.0f}" r="6" fill="#c9a227" stroke="#26332b" stroke-width="2"/><text x="{X(a)+dx:.0f}" y="{Y(b)+dy:.0f}" class="pl" text-anchor="{an}">{lab}</text>')
ch.append("</svg>")
CHART = "".join(ch)

# ---------- journey ----------
journey = [("🐐📱💳", "One front door", "3D goat statue · Gold game (Play Store) · Gold card: same brand, same QR"),
           ("🔳", "Scan the QR", "Goats, cards, flyers, invoices"),
           ("🎡", "Spin / play", "Stead Spin wheel or the Gold game: a small win, a captured contact"),
           ("⭐", "Gold member", "$9.99/mo or $49.99 (or comped): farm visit for two, farm gift, ~40% off"),
           ("🚚", "Visit", "Mobile zoo or farm visit"),
           ("✍️", "Review", "Separate no-strings ask; never tied to a gift"),
           ("💌", "Nominate", "“Who could use a good day?” → a family gets a farm visit"),
           ("🤝", "Co-sponsor", "A business funds the next visit → back to Giving")]
JOURNEY = "".join(f'<div class="jn"><div class="je">{e}</div><b>{E(t)}</b><span>{E(s)}</span></div>' + ('<div class="ja">→</div>' if i < len(journey)-1 else '') for i, (e, t, s) in enumerate(journey))

ROWS_DEC = [
 ("1", "Cash triage: mortgage + truck", "Home (~$2.5k/mo payment) + truck (repo moves faster than foreclosure)", "Call Rocket and the auto lender tomorrow AM; ask for repayment plan / one-time deferral", "#broken"),
 ("2", "Deal structure: giving door · SAFE investor door · franchise silent partner", "$10k–$50k SAFE checks; first franchise unit partner", "Three separate doors; $2M post-money cap, no discount, $10k min; attorney review before signing", "#deal"),
 ("3", "Conversations engine: 10 small deals a day", "Michael closes 75–80% of what he qualifies: 10 qualified × ~$300 ≈ $2.2k–$2.4k/day; half qualified ≈ $1.1k–$1.2k (estimate)", "Start Thu Dec 3; Michael runs it 3 weeks, then hands it to a helper", "#engine"),
 ("4", "Where Michael's time goes", "Multiplies every $ line: top + bottom of funnel only", "70% product / evangelism / big closes; helpers run the middle", "#role"),
 ("5", f"Giving Tuesday emails to {C.get('Nonprofits, schools & churches',0)+C.get('Catholic churches & schools',0)+C.get('Partners',0)} nonprofit / Catholic / partner contacts", "2027 partial-donation visits (~$400–$600 paid each) + co-sponsored full-price visits", "Send nonprofits + Catholic today 4–6 PM; partners tomorrow", "#outreach"),
 ("6", "BOGO / Holiday GOLD last call", "Gold at $50; offer ends Sun Dec 6", "One last-call batch Fri Dec 4, then stop", "#wins"),
 ("7", "LinkedIn case-study series + former-coworker list", "Largest ceiling, slowest money", "Start Mon Dec 7; connect personal Gmail read-only for the coworker list", "#linkedin"),
 ("8", "Today's post + who sees it", "Indirect: reviews, followers, nominations", "Page post ~3 PM; personal likes; no invite-all today", "#today"),
 ("9", "Relist Facebook Marketplace", "A few hundred $ so far; also feeds #2", "Relist 10 items this week", "#wins"),
 ("10", "Nonprofit one-pager refresh", "Supports #5 and every 2027 school/church pitch", "Use the new one-pager (built)", "#collateral"),
 ("11", "Claims counting rule", "Protects credibility in the pitch", "Adopt the 4-stage rule", "#claims"),
 ("12", "Helper app QA · partner app", "Capacity to deliver #3 and #5", "QA this week; partner app scope only", "#wins"),
]
DECTABLE = "".join(f'<tr><td class="rk">{a}</td><td><b>{E(b)}</b><div class="sm">{E(c)}</div></td><td>{E(dd)}</td><td><a href="{h}">open</a></td></tr>' for a, b, c, dd, h in ROWS_DEC)

segcards = "".join(f'<div class="kpi"><b>{C.get(s,0)}</b><span>{E(s)}</span><i>{O.get(s,0)} orgs/people</i></div>' for s in ["Nonprofits, schools & churches","Catholic churches & schools","Partners","Customers - organizations","Customers - households"])

T = open("deck_template.html").read()
out = (T.replace("%%WHEEL%%", WHEEL).replace("%%CHART%%", CHART).replace("%%JOURNEY%%", JOURNEY).replace("%%DECTABLE%%", DECTABLE)
        .replace("%%SEGCARDS%%", segcards).replace("%%TOT%%", str(TOT)).replace("%%DUNK%%", DUNK).replace("%%COLL%%", COLL).replace("%%GT%%", GT)
        .replace("%%NEXCL%%", str(len(d["excluded"]))).replace("%%NPC%%", str(C.get("Nonprofits, schools & churches",0))))
out = out.replace("%%MAIL_NP%%", email_block("nonprofit", "Nonprofit Giving Tuesday email", f"Goes to {C.get('Nonprofits, schools & churches',0)} contacts. Counts only, no client names."))
out = out.replace("%%MAIL_CA%%", email_block("catholic_said", "Catholic A: they told us the insurance changed", "Holy Spirit Catholic School HSA (Aug 25) and Assumption ECLC (Sep 28) told us the diocese insurance blocks animals."))
out = out.replace("%%MAIL_CB%%", email_block("catholic_soft", "Catholic B: past Catholic customers (soft)", "We don't assume they switched; we name what we heard."))
out = out.replace("%%MAIL_CU%%", email_block("customer", "Customers: thank-you + nominate a family"))
out = out.replace("%%MAIL_PA%%", email_block("partner", "Partners: thank-you + intro ask"))
import re
for k in re.findall(r"%%DEC:(\w+)%%", out): pass
exec(open("decisions.py").read())
for k, v in DEC.items(): out = out.replace(f"%%DEC:{k}%%", decision(*v))
assert "%%" not in out, re.findall(r"%%[^%]+%%", out)
open("index.html", "w").write(out)
print("deck ok", len(out))
