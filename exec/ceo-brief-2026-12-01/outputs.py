import json, html
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment
from openpyxl.utils import get_column_letter
d = json.load(open("/workspace/exports/ceo-brief-2026-12-01/contact_split.json"))
rows, exc, counts, orgs = d["rows"], d["excluded"], d["counts"], d["orgs"]
ORDER = ["Nonprofits, schools & churches", "Catholic churches & schools", "Partners", "Customers - organizations", "Customers - households"]
SHEET = {"Nonprofits, schools & churches": "Nonprofits-Schools-Churches", "Catholic churches & schools": "Catholic", "Partners": "Partners",
         "Customers - organizations": "Customers-Orgs", "Customers - households": "Customers-Households"}
VNAME = {"nonprofit": "Nonprofit GT email", "catholic_said": "Catholic A (said insurance changed)", "catholic_soft": "Catholic B (past customer, soft)",
         "customer": "Customer thank-you + nominate", "partner": "Partner thank-you + intro ask"}
H = Font(bold=True, color="FFFFFF"); HF = PatternFill("solid", fgColor="3A4F45")
wb = Workbook(); ws = wb.active; ws.title = "README"
readme = [
 ["Giving Tuesday contact split · built Dec 1, 2026 (America/New_York) · DRAFTS ONLY, nothing sent"],
 [""],
 ["Sources: CUSTOMER_OPPORTUNITY_2027.xlsx 'Customer roster' (210 accounts, 2024-26 spend); giving-tuesday-2026/gt-dunk.html warm + partner + pinned cards (person-level emails); Gmail read-only search Dec 1 (Catholic insurance replies, Beatrix, Brandy Carvalho)."],
 ["Rules: one row per email. Spend = account 2024-26 booked $ (account-level when the email belongs to a known account). Excluded: helpers (matched helper pay list), job-post inboxes, $0-spend non-partners, rows with no email, and (Dec 1 cleanup) public-money buyers that already get a rate: Jacksonville University, Early Learning Coalition of Duval, public/charter schools, Nassau County (they stay paying customers, just not on giving lists; see Excluded tab). Cold local-business sponsor prospects (150 in gt-dunk) are NOT in this split: we have not been in touch with them."],
 ["Catholic: name match (Catholic, Assumption, Our Lady, St. John Paul II, Christ the King, Holy Spirit, Sacred Heart) + Gmail. Variant A only where they told us the diocese insurance blocks animals (Holy Spirit HSA Aug 25; Assumption ECLC Sep 28)."],
 ["Households: HOLD until after Sun Dec 6 (they are inside the BOGO / Holiday GOLD window)."],
 ["Not found: emails for Andrea Prescott and Maria Beyer (nonprofit connectors, Google reviewers only) - not invented."],
 [""], ["Segment", "Contacts (emails)", "Organizations / people"]]
for r in readme: ws.append(r)
for s in ORDER: ws.append([s, counts.get(s, 0), orgs.get(s, 0)])
ws.append(["Total in split", sum(counts.values()), sum(orgs.values())])
ws.append(["Excluded", len(exc), ""])
ws.column_dimensions["A"].width = 60; ws.column_dimensions["B"].width = 18; ws.column_dimensions["C"].width = 24
ws["A1"].font = Font(bold=True, size=14)
for c in ws[9]: c.font = H; c.fill = HF
for r in range(3, 8): ws.cell(r, 1).alignment = Alignment(wrap_text=True)
cols = ["Org", "Contact", "Email", "2024-26 spend $", "Events", "Roster segment", "Email variant", "Subject", "Hold / do first", "Flags", "Source", "Note", "Gmail compose link", "Done"]
for s in ORDER:
    w = wb.create_sheet(SHEET[s]); w.append(cols)
    for c in w[1]: c.font = H; c.fill = HF
    for r in [x for x in rows if x["segment"] == s]:
        w.append([r["org"], r["name"], r["email"], r["spend"], r["events"], r["raw_seg"], VNAME[r["variant"]], r["subject"], r["hold"], r["flags"], r["source"], r["note"], "Open draft", ""])
        cell = w.cell(w.max_row, 13); cell.hyperlink = r["url"]; cell.font = Font(color="1155CC", underline="single")
    for i, wd in enumerate([34, 24, 34, 14, 8, 24, 30, 40, 40, 36, 40, 50, 14, 8], 1): w.column_dimensions[get_column_letter(i)].width = wd
    w.freeze_panes = "A2"; w.auto_filter.ref = w.dimensions
w = wb.create_sheet("Excluded"); w.append(["Email", "Name", "Org", "Roster segment", "Spend", "Reason", "Source"])
for c in w[1]: c.font = H; c.fill = HF
for x in exc: w.append([x.get("email"), x.get("name"), x.get("org"), x.get("raw_seg"), x.get("spend"), x.get("reason"), x.get("source")])
for i, wd in enumerate([34, 24, 34, 24, 10, 34, 44], 1): w.column_dimensions[get_column_letter(i)].width = wd
w = wb.create_sheet("Email variants"); w.append(["Variant", "Subject", "Body ({hi} = 'Hi First,' / {org} = organization)"])
for c in w[1]: c.font = H; c.fill = HF
for k, v in d["variants"].items(): w.append([VNAME[k], v["subject"], v["body"]])
w.column_dimensions["A"].width = 32; w.column_dimensions["B"].width = 50; w.column_dimensions["C"].width = 120
for row in w.iter_rows(min_row=2):
    for c in row: c.alignment = Alignment(wrap_text=True, vertical="top")
wb.save("/workspace/exports/ceo-brief-2026-12-01/GT_CONTACT_SPLIT.xlsx")

# ---------- dunk list ----------
E = html.escape
SEGDESC = {
 "Nonprofits, schools & churches": "Nonprofit GT email · send today",
 "Catholic churches & schools": "Catholic variant · A = they told us insurance changed · B = soft",
 "Partners": "Thank-you + intro ask · Lindy = reply in live thread",
 "Customers - organizations": "Thank-you + nominate a family · today or tomorrow AM",
 "Customers - households": "HOLD until after Sun Dec 6 (BOGO window)"}
cards = []
for s in ORDER:
    rs = [x for x in rows if x["segment"] == s]
    cards.append(f'<h2 id="{SHEET[s]}">{E(s)} <span class="n">({len(rs)})</span><span class="sd">{E(SEGDESC[s])}</span></h2>')
    for r in rs:
        u = E(r["url"]); who = r["name"] or r["org"]
        sp = f'${r["spend"]:,.0f} booked 2024-26' if r["spend"] else ("$0 (engaged)" if r["spend"] == 0 else "spend n/a (partner / warm)")
        hold = f'<div class="hold">{E(r["hold"])}</div>' if r["hold"] else ""
        fl = f'<div class="why">{E(r["flags"])}</div>' if r["flags"] else ""
        cards.append(f'''<div class="card" data-id="{E(r['email'])}" data-s="{E((who+' '+r['org']+' '+r['email']+' '+s).lower())}">
<label class="done"><input type="checkbox" class="dn"> Done</label>
<div class="nm"><a href="{u}" target="_blank" rel="noopener">{E(who)}</a></div>
<div class="org">{E(r['org'] if r['name'] else '')}{' · ' if r['name'] and r['org'] else ''}{E(sp)}</div>
<div class="em"><a href="{u}" target="_blank" rel="noopener">{E(r['email'])}</a></div>
<div class="vt">{E(VNAME[r['variant']])} · “{E(r['subject'])}”</div>{hold}{fl}
<details><summary>Preview note</summary><pre>{E(r['body'])}</pre></details></div>''')
tot = len(rows)
nav = " ".join(f'<a href="#{SHEET[s]}">{E(s.split(" - ")[-1] if s.startswith("Customers") else s.split(",")[0].split(" ")[0])} {counts.get(s,0)}</a>' for s in ORDER)
page = f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex"><title>GT contact split dunk list · Dec 1, 2026</title>
<style>
body{{margin:0;font:16px/1.45 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;background:#f3eee4;color:#1b241e}}
header{{position:sticky;top:0;background:#26332b;color:#fff;padding:10px 14px;z-index:5;border-bottom:3px solid #c9a227}}
h1{{font-size:1.1rem;margin:0 0 4px}} .sub{{font-size:.82rem;color:#e8d48c}} .sub a{{color:#fff;margin-right:8px;white-space:nowrap}}
.wrap{{max-width:900px;margin:0 auto;padding:0 12px 60px}}
.ban{{background:#fff7dd;border:1.5px solid #c9a227;padding:10px 12px;border-radius:10px;margin:12px 0;font-size:.9rem}}
input[type=search]{{width:100%;box-sizing:border-box;padding:10px;border-radius:8px;border:1px solid #ded5c2;font-size:1rem;margin:6px 0}}
h2{{font-size:1.05rem;margin:26px 0 8px;color:#3a4f45}} .n{{color:#5c6961;font-weight:400}} .sd{{display:block;font-size:.8rem;color:#5c6961;font-weight:600}}
.card{{position:relative;background:#fffdf8;border:1px solid #ded5c2;border-radius:10px;padding:10px 12px;margin:8px 0}}
.card.isdone{{opacity:.45}} .card.isdone .nm a{{text-decoration:line-through}}
.done{{position:absolute;right:12px;top:10px;font-size:.9rem;cursor:pointer}} .done input{{width:22px;height:22px;vertical-align:middle}}
.nm{{font-weight:700;font-size:1.05rem;padding-right:80px}} a{{color:#1d5f8a}}
.org{{color:#5c6961;font-size:.88rem}} .em{{font-size:.9rem;word-break:break-all}} .vt{{font-size:.8rem;color:#3a4f45;margin-top:4px;font-weight:600}}
.hold{{font-size:.82rem;color:#8b1d1d;font-weight:700;margin-top:4px}} .why{{font-size:.8rem;color:#7a5b00;margin-top:2px}}
details{{margin-top:6px}} summary{{cursor:pointer;font-size:.82rem;color:#5c6961}} pre{{white-space:pre-wrap;font:inherit;font-size:.86rem;background:#f3eee4;padding:8px;border-radius:6px}}
</style></head><body>
<header><h1>Giving Tuesday contact split · dunk list</h1><div class="sub"><span id="left">{tot}</span> left of {tot} · {nav}</div></header>
<div class="wrap">
<div class="ban"><b>Drafts only. Nothing here sends.</b> Tap a name or email: Gmail web compose opens in a new tab with the right note prefilled. Read it, edit, send yourself. Tick Done (saved on this device). Built from real records only (customer roster, prior dunk lists, Gmail). Full sheet: GT_CONTACT_SPLIT.xlsx.</div>
<input type="search" id="q" placeholder="Search name, org, email">
{''.join(cards)}
</div>
<script>
const K='gtsplit1201:';const cs=[...document.querySelectorAll('.card')];
function upd(){{document.getElementById('left').textContent=cs.filter(c=>!c.classList.contains('isdone')).length}}
cs.forEach(c=>{{const b=c.querySelector('.dn');if(localStorage.getItem(K+c.dataset.id)){{b.checked=true;c.classList.add('isdone')}}
b.addEventListener('change',()=>{{c.classList.toggle('isdone',b.checked);b.checked?localStorage.setItem(K+c.dataset.id,1):localStorage.removeItem(K+c.dataset.id);upd()}})}});
document.getElementById('q').addEventListener('input',e=>{{const q=e.target.value.toLowerCase();cs.forEach(c=>c.style.display=c.dataset.s.includes(q)?'':'none')}});upd();
</script></body></html>'''
open("/workspace/critters-on-call/exec/ceo-brief-2026-12-01/gt-split-dunk.html", "w").write(page)
print("ok", tot, page.count("mailto:"))
