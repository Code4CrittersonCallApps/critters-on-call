# Builds santa-dunk.html. Drafts only: every link opens Gmail web compose; nothing sends.
import html, urllib.parse
E = html.escape
SIGN = "Michael & Ann-Marie Sheehan\nSheehan Homestead · Critters on Call\n914-263-1311"

def gm(to, su, body):
    q = urllib.parse.urlencode({"view": "cm", "fs": "1", "to": to, "su": su, "body": body}, quote_via=urllib.parse.quote)
    return "https://mail.google.com/mail/?" + q

def market_body(hi, ev, when, extra):
    return f"""{hi}

I saw {ev} on {when}. Would you like a "Santa & the Critters" photo spot? Families get a holiday photo with Santa (or a grumpy green holiday neighbor) and our friendly goats, bunnies and baby animals from our small-acre homestead in Callahan.{(' ' + extra) if extra else ''}

Two easy ways to do it:
1. Booth: we take a vendor space and sell the photos to families. Nothing for your team to run.
2. Featured attraction: you book it as entertainment (our 2-hour Mini Petting Zoo is $549 list) and the photos are free for your guests.

We bring the animals, pen, hay and staff. COI and W-9 on request. Hundreds of happy events so far, and almost 10,000 Facebook followers we'd tell about your event.

Is there still room? A one-line reply is plenty.

{SIGN}"""

def lot_body(hi):
    return f"""{hi}

Would your Jacksonville-area lots like a "Santa & the Critters" weekend? Families get a holiday photo with Santa and our friendly goats, bunnies and baby animals from our small-acre homestead in Callahan, then pick out a tree while they're there.

Two easy ways:
1. We set up at a lot on a Saturday or Sunday and sell the photos to families. You just give us a corner of the lot.
2. You book it as a draw (our 2-hour Mini Petting Zoo is $549 list) and photos are free for your customers.

We can rotate lots each weekend through December 20. We bring the animals, pen, hay and staff. COI and W-9 on request.

Want to try one weekend? A one-line reply is plenty.

{SIGN}"""

def photo_body(hi, extra=""):
    return f"""{hi}

We're Critters on Call, a mobile petting zoo from our small-acre homestead in Callahan. This month we're running "Santa & the Critters" photo spots at holiday markets (Dec 5 to Dec 20), and we're seeking a photographer.{(' ' + extra) if extra else ''}

What we can offer in trade:
- Your credit and watermark on every photo, and portfolio rights to the images
- Use of the farm and our baby goats as a backdrop for your own mini-session day
- A free farm visit and a Critter Gold membership for your family
- Or a per-session split, if you'd rather. Tell us what works.

Would you be up for one date? A one-line reply is plenty.

{SIGN}"""

def faculty_body(hi, school):
    return f"""{hi}

We're Critters on Call, a mobile petting zoo from our small-acre homestead in Callahan. This month we're running "Santa & the Critters" photo spots at holiday markets (Dec 5 to Dec 20), and we're seeking a photographer. It could be a great portfolio project for a {school} photography student.

What we can offer in trade: photo credit and portfolio rights, use of the farm and our baby goats for their own shoot, a free farm visit, or a per-session split.

Would you be willing to pass this along to a student or two? A one-line reply is plenty.

{SIGN}"""

# rank, event, date, venue, organizer, contact name, first, email, phone, fee/booking, booking url, source url, note, kind, extra
EV = [
 (1, "Holiday Market in the South (13th annual)", "Sat Dec 5, 11 AM-3 PM", "Thrasher-Horne Center, Orange Park (Clay)", "Jacksonville Business Connections", "Melissa Lampugnano", "Melissa", "jaxbizconnections@gmail.com", "904-201-9590",
  "10x10 outdoor tent space on Eventeny · VENDOR DEADLINE WED DEC 2 · fee shown at checkout (not public)", "https://www.eventeny.com/events/13th-annual-holiday-market-in-the-south-35521/", "https://www.jacksonvillebusinessconnections.com/event-registrations",
  "100+ vendors, Santa meet & greet. Listing already says 'Petting Zoo': ask if that slot is filled; pitch the Santa photo booth either way. Melissa is in the 5&Why network with you.", "market",
  "I see you already have Santa and a petting zoo on the list. If the zoo slot is open we'd love it, and if not, our animals can sit right beside Santa as a photo spot."),
 (2, "3rd Annual Christmas in the Park", "Sat Dec 19, 10 AM-4 PM", "Central Park, 1200 Atlantic Ave, Fernandina Beach (Nassau)", "Markets by Mariah", "Mariah", "Mariah", "marketsbymariah@gmail.com", "",
  "Vendor fee not posted; ask Mariah", "https://www.fbfl.us/1122/Upcoming-Events", "https://fernandinaevents.com/events/3rd-annual-christmas-in-the-park-2026-12-19",
  "50+ vendors, free Santa photos, 360 booth, food trucks. City-permitted. Warm contact (Tributary market). Conflicts with Yulee parade same day.", "market",
  "You already have free pictures with Santa, so our animals could set up right beside him for the families who want a critter in the shot."),
 (3, "5th Annual Jacksonville Holly Jolly Community Event", "Sun Dec 13, 11 AM-3 PM", "Riverside Artist Square (under Fuller Warren Bridge), 725 Riverside Ave (Duval)", "Jacksonville Business Connections", "Melissa Lampugnano", "Melissa", "jaxbizconnections@gmail.com", "904-201-9590",
  "Self-serve registration, spot confirmed on payment (fee at checkout)", "https://www.jacksonvillebusinessconnections.com/event-registrations", "https://www.jacksonvillebusinessconnections.com/events/5th-annual-jacksonville-holly-jolly-community-event",
  "Outdoor covered, pet-friendly, Santa + green-character meet & greet already booked. Same organizer as #1: one email can cover both.", "market",
  "You already have Santa and a green holiday character, and it's pet-friendly, so a critter photo spot fits right in."),
 (4, "Wildlight Market Place Holiday Market + Winterfest", "Sat Dec 5, 9 AM-5 PM (Santa 2 PM)", "123 Tinker St, Wildlight, Yulee (Nassau)", "Wildlight Market Place LLC + Wildlight Association (CCMC)", "Elizabeth Bricknell", "Elizabeth", "ebricknell@ccmcnet.com", "",
  "Market Place: $25 new-vendor fee once accepted; apply on site. Winterfest activities run by the Association.", "https://wildlightmarketplace.com/", "https://stayhappening.com/e/wildlight-market-place-holiday-market-winterfest-E2IT05SM6GY",
  "Existing customer community. Santa arrives by horse-drawn carriage at 2 PM. Also 3rd-Saturday market Dec 19.", "market",
  "Santa arrives at 2 PM, so we could set our animals up next to the carriage for photos."),
 (5, "Severts Tree Farm Christmas tree lots (13 NE FL lots)", "Open daily 9 AM-9 PM through Christmas", "Atlantic Blvd, Hodges/Beach Blvd, Hendricks, Mandarin, Argyle, Old St. Aug Rd, Mainstay, Ponte Vedra, Fleming Island, Middleburg, St. Johns (SR 210), Mill Creek, St. Augustine", "Severt's Tree Farm (Retail/FL Sales)", "Severts team", "", "buyatree@severtstreefarm.com", "904-384-8034",
  "No vendor program posted: pitch a weekend 'Santa & the Critters' at a lot (they pay, or we sell photos)", "https://www.severtstreefarm.com/contact-us/", "https://www.severtstreefarm.com/find-a-tree/",
  "One yes = repeat weekends at 13 lots. No tickets, no booth fee.", "lot", ""),
 (6, "7th Annual Holiday Market at the St. Augustine Beach Pier", "Sat Dec 12, 3-7 PM", "Pier Park, 350 A1A Beach Blvd (St. Johns)", "City of St. Augustine Beach", "City events team", "", "contact@cityofsab.org", "904-471-2122",
  "$45 per 10x10 booth, first-come; apply online", "https://www.staugbch.com/233/VendorEvents-Application", "https://www.staugbch.com/231/City-Events",
  "City already advertises Santa + green-character photos. Public park: confirm animals are allowed.", "market",
  "I see Santa is already part of the evening, so our animals could set up right next to him."),
 (7, "Yulee Christmas Parade & Vendor Market", "Sat Dec 19, 9 AM-2 PM", "Yulee Sports Complex, 86142 Goodbread Rd (Nassau)", "Vendor coordinator: Rebecca Johnson", "Rebecca Johnson", "Rebecca", "bronzeifybyrebecca@gmail.com", "904-219-2045",
  "Fee not posted; ask Rebecca", "https://fernandinaevents.com/events/2026-yulee-christmas-parade-vendor-market-2026-12-19", "https://fernandinaevents.com/events/2026-yulee-christmas-parade-vendor-market-2026-12-19",
  "Contact read from the listing's search snippet (page renders by script). Same day as #2: pick one, or split crew.", "market", ""),
 (8, "Jax Night Market Holiday Market", "Sat Dec 12 and Sat Dec 19, 4-10 PM", "Beach Marine, 2315 Beach Blvd, Jacksonville Beach (Duval)", "Jax Night Market", "Jax Night Market team", "", "info@jaxnightmarket.com", "",
  "$75/day tent spot (Services); online registration closed, email to ask", "https://jaxnightmarket.com/vendor.html", "https://jaxnightmarket.com/events.html",
  "Night market on the marina: big evening crowds. Online form closed, so ask for a late spot.", "market", ""),
 (9, "Palms Holiday Market", "Sat Dec 5, 5-9 PM", "Hotel Palms, 28 N Sherry Dr, Atlantic Beach (Duval)", "Hotel Palms", "Hotel Palms team", "", "info@hotelpalms.com", "904-241-7776",
  "No vendor link posted; ask", "https://www.thehotelpalms.com/", "https://www.visitjacksonville.com/events/palms-holiday-market/",
  "Hotel's biggest vendor market of the year; 20+ vendors, DJs, carolers.", "market", ""),
 (10, "Mom Made Jax market at Engine 15 Brewing", "Sat Dec 12, 12-3 PM", "Engine 15 Brewing, 1500 Beach Blvd #217, Jacksonville Beach (Duval)", "Mom Made Jax", "Mom Made Jax team", "", "hello@mommadejax.com", "",
  "Fee not posted; mom-owned vendors only (Ann-Marie qualifies)", "https://www.mommadejax.com/event-details/engine-15-brewing-market-2026-12-12-12-00", "https://www.mommadejax.com/event-details/engine-15-brewing-market-2026-12-12-12-00",
  "Brewery market, family and pet friendly.", "market", "Ann-Marie is a mom and co-owner, if that helps with your vendor rules."),
 (11, "BrewHound Holiday Mutt Market", "Sundays Dec 6, 13, 20, 2-6 PM", "BrewHound Dog Park + Bar, Neptune Beach (Duval)", "BrewHound Dog Park + Bar", "BrewHound team", "", "yourfriends@brew-hound.com", "",
  "Fee not posted; ask", "https://jacksonville.kidsoutandabout.com/content/brewhound-holiday-mutt-market", "https://jacksonville.kidsoutandabout.com/content/brewhound-holiday-mutt-market",
  "Dog park: keep critters fenced away from off-leash dogs. Pitch Santa photos for families and their pets.", "market", ""),
]
CALL = [
 ("The Christmas Market at Colonial Quarter (Nights of Lights)", "Daily to Thu Dec 24, 5-10 PM; Santa weekends", "33 St. George St, St. Augustine (St. Johns)", "Colonial Quarter + Cooper Island Productions", "904-770-0075", "https://visitstaugustine.com/event/nights-lights-holiday-market", "Biggest foot traffic on the list ($5 admission). Vendor list not set; downtown logistics are hard. Call."),
 ("Lakeside Christmas Market (with Santa)", "Sat Dec 12, 10 AM-3 PM", "661 Blanding Blvd, Orange Park (Clay)", "2nd Saturday Lakeside Market", "not published", "https://www.rallytakesthetrain.com/christmas-events/lakeside-christmas-market-with-santa-in-orange-park-fl", "Contact only via Facebook / Explore Clay. Unverified fee."),
 ("Fleming Island Holiday Saturday Market", "Sat Dec 5, 9:30 AM-2 PM", "Village Square, 2245 Plantation Center Dr, Fleming Island (Clay)", "Organizer behind paywall", "not published", "https://www.fairsandfestivals.net/events/details/2026-fleming-island-holiday-saturday-market", "30+ vendors, bounce house. Contact paywalled."),
 ("Murray Hill Farm & Flea Holiday Market", "Wed Dec 9, 4-8 PM", "Murray Hill (Duval)", "Murray Hill Farmers Market", "apply on Marketspread", "https://marketspread.com/market/25070/murray-hill-farmers-market/", "Weeknight; Fishweir Brewing + Vagabond Flea."),
 ("Whoville: Eagle Harbor Holiday Light Parade & Tree Lighting", "Sun Dec 6, 5:45-8:30 PM", "Eagle Harbor Pkwy, Fleming Island (Clay)", "Eagle Harbor community", "eagleharboronline.com", "https://www.rallytakesthetrain.com/christmas-events/whoville-eagle-harbor-holiday-parade-and-tree-lighting-fleming-island-fl", "HOA event, Santa photos already. Paying-customer lane only."),
 ("4th Annual Jacksonville Holiday Market (UNF)", "Sat Dec 12, 11 AM-3 PM", "UNF Herbert Center (indoor)", "Jacksonville Business Connections", "904-201-9590", "https://www.eventeny.com/events/vendor/?id=57359", "$75 / $100 table, deadline Dec 9. Indoor: animals unlikely. Ask Melissa only if #1/#3 say no."),
 ("Winter Festival, Providence at West Jacksonville Church", "Sat Dec 12, 2-5 PM", "7137 Cisco Gardens Rd (Duval)", "Providence at West Jacksonville Church", "via Eventbrite organizer page", "https://www.eventbrite.com/e/providence-at-west-jacksonville-church-presents-a-winter-festival-tickets-2004564832375", "Ticketed church festival with Mr. & Mrs. Claus; pitch as paid entertainment."),
]
PH = [
 ("Rambling Oaks Photography", "Rambling Oaks Photography", "", "ramblingoaksphotography@gmail.com", "", "https://ramblingoaksphotography.com/", "WARM: past goat-yoga customer (Apr 2025). Folkston GA, shoots NE FL families/newborns.", "photo", "You came out for goat yoga with us last year, so you already know the goats!"),
 ("Joan H Walker PAWtography", "Joan H. Walker", "Joan", "joan@jhwpawtography.com", "904-504-1254", "https://theppnf.org/find-a-photographer", "Pets & their people specialist (PPNF).", "photo", ""),
 ("Tina Bray Photography", "Tina Minshall", "Tina", "tinabrayphoto@gmail.com", "904-554-0140", "https://theppnf.org/find-a-photographer", "Pets / family (PPNF).", "photo", ""),
 ("Liz Pierce Photography", "Liz Pierce", "Liz", "LizPiercePhotography@gmail.com", "904-536-7022", "https://theppnf.org/find-a-photographer", "People and pets, family (PPNF).", "photo", ""),
 ("Joseph Photography", "Karen Joseph", "Karen", "Karen@JosephPhotography.com", "904-509-2134", "https://theppnf.org/find-a-photographer", "Family, animals/pets (PPNF).", "photo", ""),
 ("Kevin Spargur Photography", "Kevin Spargur", "Kevin", "kevoutdoorsphoto@bellsouth.net", "904-629-0025", "https://theppnf.org/find-a-photographer", "Animals/pets, families (PPNF).", "photo", ""),
 ("904Photovids", "Fred Coker", "Fred", "904photovids@gmail.com", "904-859-5838", "https://theppnf.org/find-a-photographer", "Events, portraits (PPNF).", "photo", ""),
 ("Carol Charbonneau Photography", "Carol Charbonneau", "Carol", "C.Charbonneau02@gmail.com", "904-613-8006", "https://theppnf.org/find-a-photographer", "Family, events (PPNF).", "photo", ""),
 ("UNF Photography (faculty)", "Alexander Diaz", "Professor Diaz", "alexander.diaz@unf.edu", "904-620-4037", "https://www.unf.edu/coas/art-art-history-design/contact.html", "UNF BFA Photography. Ask him to pass to students.", "faculty:UNF", ""),
 ("UNF Photography (faculty)", "Christopher Trice", "Professor Trice", "c.trice@unf.edu", "904-620-4037", "https://www.unf.edu/coas/art-art-history-design/contact.html", "UNF BFA Photography.", "faculty:UNF", ""),
 ("JU Photography", "Hillary Jones McCullough", "Professor Jones", "hjones25@ju.edu", "904-256-7372", "https://www.ju.edu/art/faculty-staff/hilary-jones.php", "JU Instructor of Photography. (Student-help ask only; not a giving row.)", "faculty:JU", ""),
 ("FSCJ Visual Arts", "FSCJ Visual Arts", "", "welcome@fscj.edu", "904-646-2300", "https://www.fscj.edu/academics/performing-visual-arts/visual-arts", "General inbox only; no photo-faculty email verified.", "faculty:FSCJ", ""),
]

def card(key, rank, title, sub_lines, who, email, su, body, note, src, book=None):
    u = E(gm(email, su, body))
    links = f'<a href="{E(src)}" target="_blank" rel="noopener">source</a>' + (f' · <a href="{E(book)}" target="_blank" rel="noopener">booking / apply</a>' if book and book != src else "")
    subs = "".join(f'<div class="sub">{E(s)}</div>' for s in sub_lines if s)
    return f'''<div class="card" data-id="{E(key)}" data-s="{E((title+' '+who+' '+email+' '+' '.join(s for s in sub_lines if s)).lower())}">
<label class="done"><input type="checkbox" class="dn"> Done</label>
<div class="tt">{('<span class="rk">#'+str(rank)+'</span> ') if rank else ''}{E(title)}</div>{subs}
<div class="nm"><a href="{u}" target="_blank" rel="noopener">{E(who)}</a> · <a href="{u}" target="_blank" rel="noopener">{E(email)}</a></div>
<div class="nt">{E(note)}</div><div class="lk">{links}</div>
<details><summary>Preview note · “{E(su)}”</summary><pre>{E(body)}</pre></details></div>'''

cards_ev = []
for (rk, ev, when, venue, org, who, first, email, phone, fee, book, src, note, kind, extra) in EV:
    hi = f"Hi {first}," if first else "Hi there,"
    if kind == "lot":
        su = "Santa & the Critters at your tree lots this December?"; body = lot_body(hi)
    else:
        su = f"Santa & the Critters photo spot for {ev.split(' (')[0]}?"
        body = market_body(hi, ev.split(' (')[0], when.split(',')[0], extra)
    cards_ev.append(card(f"ev{rk}", rk, ev, [f"{when} · {venue}", f"Organizer: {org}" + (f" · {phone}" if phone else ""), f"Fee / booking: {fee}"], who, email, su, body, note, src, book))

cards_ph = []
for i, (studio, who, first, email, phone, src, note, kind, extra) in enumerate(PH, 1):
    hi = f"Hi {first}," if first else "Hi there,"
    if kind.startswith("faculty"):
        su = "Seeking a photography student: Santa + baby goats, December"; body = faculty_body(hi, kind.split(":")[1])
    else:
        su = "Seeking a photographer: Santa + baby goats, December"; body = photo_body(hi, extra)
    cards_ph.append(card(f"ph{i}", None, studio, [phone and f"Phone: {phone}"], who, email, su, body, note, src))

call_rows = "".join(f'<tr data-id="call{i}"><td><input type="checkbox" class="dn"></td><td><b>{E(a)}</b><div class="sub">{E(b)} · {E(c)}</div></td><td>{E(d)}<div class="sub">{E(p)}</div></td><td>{E(n)} <a href="{E(s)}" target="_blank" rel="noopener">source</a></td></tr>' for i, (a, b, c, d, p, s, n) in enumerate(CALL, 1))
n_links = len(EV) + len(PH)

page = f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow"><title>Santa &amp; the Critters · December dunk list</title>
<style>
body{{margin:0;font:16px/1.45 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;background:#f3eee4;color:#1b241e}}
header{{position:sticky;top:0;background:#7a1f1f;color:#fff;padding:10px 14px;z-index:5;border-bottom:3px solid #c9a227}}
h1{{font-size:1.1rem;margin:0 0 4px}} header .s{{font-size:.82rem;color:#f5dfa0}} header a{{color:#fff;margin-right:10px}}
.wrap{{max-width:920px;margin:0 auto;padding:0 12px 60px}}
.ban{{background:#fff7dd;border:1.5px solid #c9a227;padding:10px 12px;border-radius:10px;margin:12px 0;font-size:.9rem}}
.offer{{background:#fffdf8;border:1.5px solid #2f5a3f;border-radius:10px;padding:10px 14px;margin:12px 0;font-size:.9rem}} .offer h3{{margin:2px 0 6px;font-size:1rem;color:#2f5a3f}} .offer ul{{margin:4px 0;padding-left:20px}}
input[type=search]{{width:100%;box-sizing:border-box;padding:10px;border-radius:8px;border:1px solid #ded5c2;font-size:1rem;margin:6px 0}}
h2{{font-size:1.05rem;margin:26px 0 8px;color:#7a1f1f}} h2 small{{color:#5c6961;font-weight:600;display:block;font-size:.8rem}}
.card{{position:relative;background:#fffdf8;border:1px solid #ded5c2;border-radius:10px;padding:10px 12px;margin:8px 0}}
.card.isdone,tr.isdone{{opacity:.45}} .card.isdone .tt{{text-decoration:line-through}}
.done{{position:absolute;right:12px;top:10px;font-size:.9rem;cursor:pointer}} .done input,.dn{{width:22px;height:22px;vertical-align:middle}}
.tt{{font-weight:700;font-size:1.03rem;padding-right:80px}} .rk{{background:#7a1f1f;color:#fff;border-radius:6px;padding:0 6px;font-size:.85rem}}
.sub{{color:#5c6961;font-size:.85rem}} .nm{{margin-top:4px;word-break:break-all}} a{{color:#1d5f8a;font-weight:600}}
.nt{{font-size:.82rem;color:#7a5b00;margin-top:3px}} .lk{{font-size:.8rem;margin-top:2px}}
details{{margin-top:6px}} summary{{cursor:pointer;font-size:.82rem;color:#5c6961}} pre{{white-space:pre-wrap;font:inherit;font-size:.86rem;background:#f3eee4;padding:8px;border-radius:6px}}
table{{width:100%;border-collapse:collapse;background:#fffdf8;font-size:.86rem}} td{{border-bottom:1px solid #ded5c2;padding:6px;vertical-align:top}}
</style></head><body>
<header><h1>🎅 Santa &amp; the Critters · December 2026 dunk list</h1><div class="s"><span id="left"></span> · <a href="#events">Markets {len(EV)}</a><a href="#photo">Photographers {len(PH)}</a><a href="#call">Call / apply {len(CALL)}</a></div></header>
<div class="wrap">
<div class="ban"><b>Drafts only. Nothing here sends.</b> Tap a name or email: Gmail web compose opens in a new tab with the note prefilled. Read it, edit, send it yourself, then tick Done (saved on this device). {n_links} compose links. Ranked biggest money / reach first. <b>Do #1 today: the Holiday Market in the South vendor deadline is Wed Dec 2.</b></div>
<div class="offer"><h3>The offer (short)</h3><ul>
<li><b>Market booth:</b> we take a vendor space and sell Santa + critter photos per family (photo price: Michael sets). Or the market books us as its featured attraction at list: Mini Petting Zoo 2 hrs $549, Standard 2 hrs $749, Standard + Full Side 2 hrs $998 / 3 hrs $1,298, plus travel from $100. Photos free to guests.</li>
<li><b>Private-party add-on:</b> any petting-zoo package + Santa photo station (Michael sets the add-on price) · seasonal Full Side of Critters $249 list · Bunny Haven from $235 list.</li>
<li><b>Santa:</b> a real Santa, Michael in a Santa hat, or a generic “grumpy green holiday neighbor.” Never use the trademarked character's name or look in marketing.</li>
<li><b>Basics:</b> USDA / Florida exhibitor status already held (assumed). COI per venue. Food or booth permits per venue (we sell no food). Handwashing / sanitizer at the pen.</li></ul></div>
<input type="search" id="q" placeholder="Search event, name, email, county">
<h2 id="events">Markets, festivals, tree lots, venues · ranked <small>One email per organizer. #1 and #3 are the same person (Melissa): you can cover both in one note.</small></h2>
{''.join(cards_ev)}
<h2 id="photo">Seeking a photographer · barter first <small>Trade: credit + portfolio rights, farm as a mini-session backdrop, a free farm visit + Gold membership, or a split.</small></h2>
{''.join(cards_ph)}
<h2 id="call">Call or apply (no public email) <small>Lower rank or contact unverified.</small></h2>
<table>{call_rows}</table>
<p class="sub">Built Dec 1, 2026 (ET) from public listings opened that day; each card links its source. Fees marked “not posted” were not on the public page. Copy uses counts only, no client names.</p>
</div>
<script>
const K='santa1201:';const cs=[...document.querySelectorAll('.card,tr[data-id]')];
function upd(){{document.getElementById('left').textContent=cs.filter(c=>!c.classList.contains('isdone')).length+' left of '+cs.length}}
cs.forEach(c=>{{const b=c.querySelector('.dn');if(localStorage.getItem(K+c.dataset.id)){{b.checked=true;c.classList.add('isdone')}}
b.addEventListener('change',()=>{{c.classList.toggle('isdone',b.checked);b.checked?localStorage.setItem(K+c.dataset.id,1):localStorage.removeItem(K+c.dataset.id);upd()}})}});
document.getElementById('q').addEventListener('input',e=>{{const q=e.target.value.toLowerCase();cs.forEach(c=>c.style.display=(c.dataset.s||c.textContent.toLowerCase()).includes(q)?'':'none')}});upd();
</script></body></html>'''
open("/workspace/critters-on-call/exec/christmas-2026/santa-dunk.html", "w").write(page)
print("ok", len(EV), len(PH), len(CALL), "mailto:", page.count("mailto:"), "gmail links:", page.count("mail.google.com/mail/?view=cm"))
