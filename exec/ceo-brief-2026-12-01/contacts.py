# Builds the Giving Tuesday contact split from real records only. Nothing is sent.
import openpyxl, json, re, html, urllib.parse
from collections import OrderedDict, Counter

GT = "https://code4crittersoncallapps.github.io/critters-on-call/giving-tuesday-2026/?v=1201gt2"
SVC = "https://sheehanhomestead.com/services"
SIG = "Michael & Ann-Marie Sheehan\nSheehan Homestead · Critters on Call\n914-263-1311"

ROSTER = "/workspace/exports/customer-opportunity-2027/CUSTOMER_OPPORTUNITY_2027.xlsx"
GTD = "/workspace/critters-on-call/giving-tuesday-2026/gt-dunk.html"
HELPERS = "/workspace/exports/helper-recheck-2026-12-01/helper_union.json"

# ---------- email variants ----------
V = {}
V["nonprofit"] = ("Giving Tuesday: a thank-you, and four ways we can help in 2027",
"""{hi}

Happy Giving Tuesday. Today belongs to nonprofits like yours, so I'll keep this short.

We're a small family business, an LLC and not a charity, running mobile petting zoos and farm visits from our small-acre homestead in Callahan. This year we did 19 reduced-rate visits for schools, churches and nonprofits, and gave a few visits in full. We hope to have a foundation one day. For now, this is how we give.

If any of these would help {org} in 2027, reply and it's yours to claim:

1. Co-sponsor a visit. We'll look for a local business to sponsor a visit for the people you serve, and credit you both (with your OK).
2. Nominate a family. Tell us about a family who could use a good day, and we'll try to give them a free farm visit.
3. A partial-donation visit. Schools, churches and nonprofits get about 60% off our list price, confirmed per date.
4. Five Gold memberships. To start, we'll give {org} 5 Critter Gold memberships to raffle, auction or pass to families. Each one includes a farm visit for two and a farm gift.

Booking and options: """ + SVC + """
What we're doing for Giving Tuesday: """ + GT + """

A one-line reply is plenty. Anything you claim is good for 12 months.

Thank you for what you do.

""" + SIG)

V["catholic_said"] = ("Sorry the animals didn't work out. Here's what we can still do",
"""{hi}

Happy Giving Tuesday. I wanted to circle back, kindly.

It sounds like the diocese switched insurance, and animals and bounce houses aren't an option for your events right now. I'm sorry to hear that. I'm not going to take it up with the upper ranks of the church, and I know it was never your call.

We'd still love to help {org}:

- We'll start by giving you 5 Critter Gold memberships to raffle, auction or pass to families. Each includes a visit for two to our small-acre homestead in Callahan (on our grounds, under our insurance) and a farm gift.
- If the rules ever open up, a partial-donation visit (about 60% off our list price) is yours to claim for the next 12 months.
- If a family comes to mind who could use a good day, nominate them and we'll try to give them a free farm visit.

Just reply "yes" and I'll get the memberships to you. More here: """ + SVC + """

Thank you for being so gracious about all of it.

""" + SIG)

V["catholic_soft"] = ("Giving Tuesday: something that works with diocese rules",
"""{hi}

Happy Giving Tuesday, and thank you for having us out before.

This fall we heard from a few diocese schools and parishes that the insurance changed, and animals and bounce houses aren't allowed on church grounds right now. If that's true for {org} too, I'm sorry, and I won't put you in the middle of it.

Here's what we can still do:

- 5 Critter Gold memberships for {org} to raffle, auction or pass to families. Each includes a visit for two to our small-acre homestead in Callahan (on our grounds, under our insurance) and a farm gift.
- If the rules open up, a partial-donation visit (about 60% off our list price) is yours to claim for 12 months.
- Nominate a family who could use a good day, and we'll try to give them a free farm visit.

A one-line reply is plenty. Options and booking: """ + SVC + """

""" + SIG)

V["customer"] = ("Giving Tuesday: thank you, and a free visit you can pass along",
"""{hi}

Happy Giving Tuesday, and thank you. Because customers like you booked with us this year, we were able to do 19 reduced-rate visits for schools, churches and nonprofits, and give a few visits in full.

One small ask: if you know a family, school or nonprofit that could use a good day, reply with their name. We'll try to give them a free farm visit or match them with a local sponsor.

If you'd ever like to co-sponsor a visit for a cause you care about, here's how it works: """ + GT + """

Booking for 2027: """ + SVC + """

Thank you for a great 2026.

""" + SIG)

V["partner"] = ("Thank you this Giving Tuesday",
"""{hi}

Happy Giving Tuesday. I wanted to say thank you.

A lot of what we gave this year (19 reduced-rate visits for schools, churches and nonprofits, a few visits given in full, and 10+ goats taken in) traces back to people like you who opened doors for us.

If a business comes to mind that might co-sponsor a visit, or a group you'd nominate, I'd be grateful for the intro: """ + GT + """

Thank you,

""" + SIG)

def compose(email, variant, first, org):
    su, body = V[variant]
    hi = f"Hi {first}," if first else "Hello,"
    b = body.format(hi=hi, org=org or "your group")
    q = urllib.parse.urlencode({"view": "cm", "fs": "1", "to": email, "su": su, "body": b}, quote_via=urllib.parse.quote)
    return "https://mail.google.com/mail/?" + q, su, b

# ---------- sources ----------
wb = openpyxl.load_workbook(ROSTER, read_only=True, data_only=True)
roster = list(wb["Customer roster"].iter_rows(values_only=True))[1:]
gtd = open(GTD).read()

helper_names = set(e["p"].lower() for e in json.load(open(HELPERS))["events"] if e.get("p"))
helper_names |= {"royce d'walton", "royce d’walton"}

FREE = {"gmail.com","yahoo.com","hotmail.com","outlook.com","aol.com","bellsouth.net","comcast.net","icloud.com","me.com","live.com","msn.com"}
def dom(e): return e.split("@")[-1].lower()

CATH = re.compile(r"catholic|assumption|our lady|john paul|christ the king|holy spirit|sacred heart|diocese", re.I)
NP_SEG = {"Churches & faith","Private & independent schools","Public schools & PTAs","Colleges & universities","Nonprofits & civic"}
NP_RX = re.compile(r"mission|nonprofit|non-profit|spar council|coalition|\belc\b|early learning coalition|youth crisis|micah|jericho|special education|keep nassau|tails of the trail|lemonade|vfw|legion|foundation|pto\b|pta\b|church|university|academy|montessori|school of|boosters|tribe", re.I)
NOT_NP = re.compile(r"goddard|sunshine preschool|steve & kate|intercoastal|around the clock", re.I)

PARTNERS = {  # email: (name, org, note)
 "bcarvalho@nassaucountyfl.com": ("Brandy Carvalho", "Nassau County", "County contact who taught us the ropes (Gmail 2024 threads). Thank publicly tomorrow; ask OK to tag."),
 "marketsbymariah@gmail.com": ("Mariah", "Markets by Mariah / Tributary", "Email unconfirmed (no Gmail thread). Confirm before sending."),
 "wes.hinton@wildlight.com": ("Wes Hinton", "Wildlight / Rayonier", "Warm partner (gt-dunk)."),
 "keith.heissler@nm.com": ("Keith Heissler", "Northwestern Mutual / Alex's Lemonade Stand event", "Charity-event partner; also a household customer."),
 "hello@tributaryliving.com": ("Lindy Barillas", "Tributary Living", "LIVE DEAL: reply in the existing thread (Nov 24 draft unsent). Do not send the GT note."),
}
NP_PARTNER = {"lrozier@micahsplace.org","phicks@ycc.org","nthomas@northfloridaschool.org","knb@keepnassaubeautiful.org","mbeatrix@thejerichoschool.org","michael.haskins@sparcouncil.org","kelly@tailsofthetrail.org","beatrix@malwashington.com"}

contacts = OrderedDict()
excluded = []
acct_by_dom = {}
for r in roster:
    if not r[1]: continue
    seg, email = r[3], (r[6] or "").strip().lower()
    spend = round(sum(x or 0 for x in r[9:12]), 2)
    org = r[2] or r[1]
    if email and dom(email) not in FREE and seg != "Individual / household":
        acct_by_dom.setdefault(dom(email), (org, seg, spend, r[8] or 0))
    rec = dict(email=email, name=r[1] if seg == "Individual / household" else "", org=org if seg != "Individual / household" else (r[2] or ""),
               raw_seg=seg or "", spend=spend, events=r[8] or 0, source="CUSTOMER_OPPORTUNITY_2027.xlsx · Customer roster", note=(r[36] or ""))
    if not email:
        excluded.append({**rec, "reason": "No email on file"}); continue
    contacts.setdefault(email, rec)

# gt-dunk warm / partner / pinned (person-level emails for known accounts)
idx = [m.start() for m in re.finditer(r"<h2>", gtd)] + [len(gtd)]
secnames = ["pinned", "partners7", "localbiz", "warm"]
for i, sn in enumerate(secnames):
    if sn == "localbiz": continue  # cold sponsor prospects, not people we've been in touch with
    seg_html = gtd[idx[i]:idx[i+1]]
    for c in re.findall(r'<div class="card" data-id="([^"]*)".*?<div class="nm">(.*?)</div>\s*<div class="org">(.*?)</div>.*?<div class="why">(.*?)</div>', seg_html, re.S):
        email = c[0].strip().lower()
        nm = html.unescape(re.sub("<[^>]+>", "", c[1])).split("·")[0].strip()
        org = html.unescape(re.sub("<[^>]+>", "", c[2])).split("·")[0].strip()
        why = html.unescape(re.sub("<[^>]+>", "", c[3]))
        acct = acct_by_dom.get(dom(email))
        if email in contacts:
            if nm and not contacts[email]["name"]: contacts[email]["name"] = nm
            continue
        contacts[email] = dict(email=email, name=nm, org=acct[0] if acct else org, raw_seg=acct[1] if acct else "",
                               spend=acct[2] if acct else None, events=acct[3] if acct else None,
                               source="giving-tuesday-2026/gt-dunk.html · " + sn, note=why[:160])

# Gmail-sourced (read-only search Dec 1, 2026)
GMAIL = [
 dict(email="blo55om82@aol.com", name="Annie Tran", org="Holy Spirit Catholic School HSA", raw_seg="Churches & faith", spend=0, events=0,
      source="Gmail thread 'School Fall Festival Inquiry' (Aug 24-27, 2026)", note="Aug 25: diocese risk management said no animals due to insurance exclusion policy. Offered ~70% donated visit.", said=True),
 dict(email="jkoci@assumptionjax.org", name="Jessica Koci", org="Assumption Early Childhood Learning Center", raw_seg="VPK & childcare", spend=0, events=0,
      source="Gmail thread 'Reminder from Sheehan Homestead (0199)' (Sep 28-30, 2026)", note="Sep 28: 'due to the diocese insurance policy we are unable to do anything ... that involves a petting zoo.' Sep 30: wants us back when allowed.", said=True),
 dict(email="jessica.tillman@sacredheartcatholicchurch.org", name="Jessica Tillman", org="Sacred Heart Catholic Church", raw_seg="Churches & faith", spend=0, events=0,
      source="Gmail reply Sep 28, 2026", note="Replied 'nothing on our calendar' (no insurance statement). $0 spend: optional.", said=False, optional=True),
 dict(email="ccarolino@stjp2elc.net", name="Christina Carolino", org="St. John Paul II Early Learning Center", raw_seg="VPK & childcare", spend=None, events=None,
      source="Gmail May 6, 2026 (director cc'd)", note="Director; same account as crodriguez@stjp2elc.net."),
 dict(email="bcarvalho@nassaucountyfl.com", name="Brandy Carvalho", org="Nassau County", raw_seg="", spend=None, events=None,
      source="Gmail 2024 threads 'STEM Petting Zoo- Jodi Henson'", note=""),
 dict(email="beatrix@malwashington.com", name="Beatrix Beyer-Johnson", org="MaliVai Washington Youth Foundation", raw_seg="Nonprofits & civic", spend=0, events=0,
      source="Gmail Oct 2, 2026 (Violet + Gold pack sent)", note="Got the Oct 2 giving pack (Gold giveaway, Gold buyer brochure, Violet). Tour never rescheduled. Connector: passed us to Jericho."),
]
for g in GMAIL:
    e = g["email"]
    if e in contacts:
        contacts[e].update({k: v for k, v in g.items() if k in ("said", "optional")})
        if not contacts[e]["name"]: contacts[e]["name"] = g["name"]
        continue
    contacts[e] = g

def first_of(name):
    if not name: return ""
    n = name.strip()
    if re.search(r"school|center|university|church|pto|care|group|zoo|visit|team|market|community|manager|leaf|network|info|senior|rcsa|elc|goddard|ponte|yoga|ivybrook|jacksonville|harborchase|gardens|mr\.", n, re.I): return ""
    parts = [x for x in n.split() if x.strip(",.()").lower() not in ("dr","mr","mrs","ms")]
    if not parts: return ""
    f = parts[0].strip(",.()")
    if len(f) <= 2: return ""
    return f.capitalize() if f.isupper() or f.islower() else f

rows = []
for e, c in contacts.items():
    org = c.get("org") or ""
    name = c.get("name") or ""
    seg_raw = c.get("raw_seg") or ""
    text = f"{org} {name} {e}"
    flags = []
    # exclusions
    if name and name.lower().strip() in helper_names:
        excluded.append({**c, "reason": "Helper (matched helper pay list)"}); continue
    if re.search(r"^(careers|careerservices|hire)@", e):
        excluded.append({**c, "reason": "Job-post channel / applicant inbox"}); continue
    if e in PARTNERS:
        seg = "Partners"; pn = PARTNERS[e]; name = name or pn[0]; org = org or pn[1]; flags.append(pn[2])
    elif CATH.search(text) and not re.search(r"lutheran|baptist|episcopal", text, re.I):
        seg = "Catholic churches & schools"
        if "christ the king" in text.lower(): flags.append("Likely Catholic (Christ the King) - confirm")
    elif e in NP_PARTNER or ((seg_raw in NP_SEG or NP_RX.search(org)) and not NOT_NP.search(org)):
        seg = "Nonprofits, schools & churches"
        if e in NP_PARTNER: flags.append("Nonprofit partner")
    elif seg_raw == "Individual / household":
        seg = "Customers - households"
    else:
        seg = "Customers - organizations"
    spend = c.get("spend")
    partnerish = seg == "Partners" or e in NP_PARTNER or c.get("said") or c.get("optional") or e == "beatrix@malwashington.com"
    if spend is not None and spend <= 0 and not partnerish:
        excluded.append({**c, "reason": "$0 spend, not a partner"}); continue
    if seg == "Catholic churches & schools":
        variant = "catholic_said" if c.get("said") else "catholic_soft"
    elif seg == "Partners": variant = "partner"
    elif seg == "Nonprofits, schools & churches": variant = "nonprofit"
    else: variant = "customer"
    hold = ""
    if seg == "Customers - households": hold = "HOLD until after Sun Dec 6 (households are in the BOGO / Holiday GOLD window)"
    if e == "hello@tributaryliving.com": hold = "HOLD: live deal, reply in the existing thread instead"
    if e == "marketsbymariah@gmail.com": hold = "Confirm email first (no Gmail thread)"
    if c.get("optional"): flags.append("Optional: $0, replied without insurance statement")
    first = first_of(name)
    url, su, body = compose(e, variant, first, org if seg != "Customers - households" else "")
    rows.append(dict(segment=seg, org=org, name=name, first=first, email=e, spend=spend, events=c.get("events"), raw_seg=seg_raw,
                     variant=variant, subject=su, hold=hold, flags="; ".join(flags), source=c.get("source",""), note=c.get("note",""), url=url, body=body))

ORDER = ["Nonprofits, schools & churches", "Catholic churches & schools", "Partners", "Customers - organizations", "Customers - households"]
rows.sort(key=lambda r: (ORDER.index(r["segment"]), -(r["spend"] or 0), r["org"]))
counts = Counter(r["segment"] for r in rows)
orgs = {s: len(set((r["org"] or r["email"]).lower() for r in rows if r["segment"] == s)) for s in ORDER}
json.dump(dict(rows=rows, excluded=[{k: v for k, v in x.items() if k in ("email","name","org","raw_seg","spend","reason","source")} for x in excluded],
               counts=counts, orgs=orgs, variants={k: {"subject": v[0], "body": v[1]} for k, v in V.items()}),
          open("/workspace/exports/ceo-brief-2026-12-01/contact_split.json", "w"), indent=1, default=str)
print(counts, orgs, "excluded", Counter(x["reason"] for x in excluded))
