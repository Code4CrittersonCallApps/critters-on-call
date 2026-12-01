#!/usr/bin/env python3
"""3 PM walkthrough: one-at-a-time checklist. Nothing is sent from here; every link opens a draft or a page."""
import json, urllib.parse as up
B="https://code4crittersoncallapps.github.io/critters-on-call"
GT=f"{B}/giving-tuesday-2026/?v=1201gt2"
IMG=f"{B}/giving-tuesday-2026/giving-2026-gifts-1200x627.png?v=1201ty"
IMG2=f"{B}/giving-tuesday-2026/giving-2026-gifts-1080.png?v=1201ty"
DECK="index.html?v=1201ty"
TEASER=f"{B}/exec/demo-deck/?v=1201ty"
def gm(subject, body, to=""):
    return "https://mail.google.com/mail/?view=cm&fs=1&to="+up.quote(to)+"&su="+up.quote(subject)+"&body="+up.quote(body)

POST="""Giving Tuesday belongs to the nonprofits, so here's just our small part, and a big thank-you.

This year we gave more than $5,000 in promotional gifts straight to families (prize wheels, Gold memberships). We count that as marketing, not charity.

The heart of our giving was partnering with nonprofits, from our small-acre homestead in Callahan:
• Partial donations: 19 visits for schools, churches and nonprofits at a reduced rate, often more than half the visit donated
• Co-sponsored and sponsor-matched: 2 visits
• Donations: a few visits given in full, 10+ goats taken in who needed a home, and Stead Shouts (free posts on our page for local causes)

Thank you to the nonprofits who let us be part of their work, including Micah's Place, and to Brandy Carvalho with Nassau County for helping us learn to work with the county the right way.

If your business wants to co-sponsor a visit for a school, church or nonprofit, or you'd like to nominate a group, the link is in the comments. 🐐 #GivingTuesday"""
GERO_S="A thank-you, and a Signavio lesson I still use"
GERO="""Hi Gero,

No ask here, just a thank-you.

One thing I learned at Signavio still drives how I sell: paint the whole future that only you can deliver, then make step one easy to say yes to. People buy step one even if they never get to step seven.

I'm using it on my own business now. Critters on Call and Sheehan Homestead bring mobile petting zoos and farm visits from our small-acre homestead in Callahan, Florida. We went from about 27 Google reviews in August to 121 this week, without paid ads.

I'm writing up a few case studies from my career, and Signavio is one of them. Happy to send it if you'd like to read it. And congratulations on everything since the acquisition.

Thank you, Gero.
Michael"""
BOSS_S="A thank-you from an old [Company] teammate"
BOSS="""Hi [Name],

No ask, I just wanted to say thank you.

At [Company] you taught me [one specific thing]. I still use it every week.

These days I run Critters on Call and Sheehan Homestead, mobile petting zoos and farm visits from our small-acre homestead in Callahan, Florida. I'm writing a short case study on what [Company] taught me. Here it is in case it's useful, along with a little of what I'm seeing in [their market] from the outside: [one line].

Hope you and the family are well.
Michael"""
VISION="""Here's where this goes: On Call Brands. Critters on Call, STEM on Call and one Gold membership on one system, then a franchise network of family-run farms running the playbook we've built and proven here: 121 Google reviews, #1 in blind searches, self-funded.

The first step is small. Co-sponsor one visit for a school or nonprofit, nominate a family, or, if you want to be in early, we can talk privately about a small first check on separate paperwork."""
TEASE="""No pressure at all. Here's the 3-minute self-guided version of what we're building. Tap Next to go through it: """+TEASER+"""

If one part catches your eye, tell me which, and I'll show you step two."""

S=[]
def step(sec,mins,title,what,links,approve,decision,copy=None):
    S.append(dict(sec=sec,mins=mins,title=title,what=what,links=links,approve=approve,decision=decision,copy=copy))

G="Giving Tuesday · today"
step(G,5,"Post the Giving Tuesday page post",
 "Sheehan Homestead Facebook page: the graphic plus the copy below. Put the giving-page link in the first comment, not in the post. Then the same graphic on LinkedIn.",
 [("Graphic 1200×627 (ty)",IMG),("Graphic 1080 square",IMG2),("Sheehan Homestead page","https://www.facebook.com/profile.php?id=61556795506312"),("Giving page (first comment)",GT)],
 "Post it yourself. Download the graphic, paste the copy, and add the link as the first comment.",
 "Post now on Facebook and LinkedIn. Don't use “invite all followers”.",POST)
step(G,2,"Like it from your personal account, and ask Ann-Marie to like it",
 "Like it from your personal account. Ann-Marie likes it too. Then reply to every comment within the hour, between 3 and 5 PM.",
 [("Facebook notifications","https://www.facebook.com/notifications")],
 "Nothing to send.","None. Just do it.")
step(G,12,"Nonprofit email batch (50) from the dunk list",
 "Each name opens a pre-filled Gmail draft with the nonprofit Giving Tuesday email. Read it, edit, send, then tick Done. All 50 are schools, churches and nonprofits.",
 [("Open the dunk list","gt-split-dunk.html?v=1201ty"),("Email text in the deck",DECK+"#emails")],
 "Approve each message as you send it. Gmail sends it; nothing goes out from here.",
 "Do the batch now (4–6 PM is fine), or send the top 15 today and the rest at 9 AM tomorrow. Recommended: top 15 now.")
step(G,4,"Catholic notes (9)",
 "Kind note: sorry to hear the insurance change rules out animals and bounce houses, but we still offer partial-donation visits and 5 donated memberships. It's in the dunk list under Catholic.",
 [("Dunk list → Catholic","gt-split-dunk.html?v=1201ty#Catholic")],
 "Send each one from its Gmail draft.","Send all 9 today. No fight with the upper ranks.")
step(G,5,"Partner thank-yous (5)",
 "A thank-you plus one intro ask for each partner. Tomorrow at ~10 AM: the Brandy Carvalho thank-you post (text her first) and a reshare of Micah's Place's post.",
 [("Dunk list → Partners","gt-split-dunk.html?v=1201ty#Partners"),("Brandy + Micah's Place copy",DECK+"#today")],
 "Send the partner emails. Text Brandy before tagging her.","Partners today. The Brandy post goes out tomorrow from your personal account.")
M="Money on the table"
step(M,6,"Tributary / Lindy reply (Spring Break 2027 + Dec 18)",
 "The Nov 24 reply to Lindy Barillas (hello@tributaryliving.com) is still an unsent Gmail draft. Two offers conflict: the Nov 25 STEM-first week at $1,995, and Option A, animals-first for 5 days at $2,189.70 ($3,777.30 with STEM).",
 [("Find the draft in Gmail","https://mail.google.com/mail/u/0/#search/in%3Adraft+Lindy"),("Customer page","../tributary-spring-break-2027/?v=1201ty")],
 "Pick one offer, update the draft and send it yourself.",
 "Lead with the $1,995 STEM-first week they've already seen (consistent), and mention Option A as the upgrade. Check Ann-Marie's farm-camp conflict for Mar 15–19 first.")
P="The pitch: vision first, then the first step"
step(P,2,"1 · The vision (the catnip)",
 "Signavio lesson: sell the whole future only you can deliver, without interruption. Then ask for step one. People buy step one even if they never get to step seven. Read this out loud once.",
 [("Ecosystem page",DECK+"#wheel"),("Case studies + growth play",DECK+"#cases")],
 "Nothing to send. Practise it.","Is this your opening line for every investor conversation? Recommended: yes.",VISION)
step(P,4,"2 · Lock the deal structure (three doors)",
 "Giving door (never tied to equity) · investor door (SAFE, separate paperwork) · franchise silent partner (a slice of the first unit's own LLC only).",
 [("Deal structure + attorney checklist",DECK+"#deal")],
 "Approve or change the three recommendations: separate doors, a $2M post-money cap with no discount and a $10k minimum, and the unit-LLC partner.",
 "Approve the doors now. SAFE terms are final only after the Florida business attorney reviews them.")
step(P,5,"3 · Who you pitch, and where each one is",
 "The sales cycle: intro → teaser → step-two demo → SAFE terms → attorney → close. Under 506(b), offer the SAFE only privately, to people you already know. No public “invest” posts.",
 [("Deal structure + checklist",DECK+"#deal"),("Michael's role + time",DECK+"#role")],
 "Pick 3 people to move one stage this week.",
 "This week: family first (Uncle Kev / family), Andy Donoghue (step-two package built Nov 5, not sent), then the former coworkers once personal Gmail is connected. Angels (Caplin Ventures, JaxAngels / New World Angels, Bridge Angels) only through a warm intro.",
 None)
step(P,2,"4 · Send the self-guided teaser link",
 "The 3-minute teaser with Back and Next buttons. The giving receipt now shows 2 co-sponsored and sponsor-matched visits, and step 3 now reads “investment, separate from giving.”",
 [("Open the teaser",TEASER)],
 "Text it to the 3 people you picked. Copy below.","Send to family and Andy today. Everyone else after their intro.",TEASE)
step(P,4,"5 · Old bosses: thank-you notes, no ask",
 "Send each boss the case study about their company as a thank-you and a bit of market intel. Gero (Signavio) goes first. Wenso is excluded. The records hold no other boss names, so fill in [Name].",
 [("Gero draft (Gmail)",gm(GERO_S,GERO)),("Template for the others (Gmail)",gm(BOSS_S,BOSS))],
 "Add Gero's address and send it yourself.","Send Gero's today. The others go out as each case study post is written.",GERO)
W="Quick wins"
step(W,8,"Relist Facebook Marketplace (10 items)",
 "Gold $49.99, farm visit $25 / $50, mini petting zoo, upcycled items. Every inquiry is a conversation that can turn into a booking.",
 [("Marketplace: your listings","https://www.facebook.com/marketplace/you/selling"),("Wins section",DECK+"#wins")],
 "Relist or renew them yourself.","Relist all 10 tonight.")
step(W,7,"Review the CEO deck decisions",
 "Go down the decision board, biggest money first, and accept or change each recommendation.",
 [("Decision board",DECK+"#board")],
 "Nothing to send.","Accept the recommendations you agree with. Flag only the ones you'd change.")
C="Before 5 PM · corporate"
step(C,10,"Mortgage + truck: call before 5",
 "Behind on both, and the Dec 1 payment is today. A truck repossession moves faster than a foreclosure. Ask each lender for a repayment plan or a one-time deferral. No plan touches Ann-Marie's retirement accounts.",
 [("What's broken",DECK+"#broken")],
 "Make the calls yourself (numbers are on the statements). Write down what each lender offers.","Call the truck lender first, then Rocket.")
step(C,4,"2025 taxes with Evan",
 "Confirm whether the 2025 return has been filed. If it was on extension, that deadline was Oct 15, 2026. Still missing: personal statements for Dec 11–31, 2025. The Freedom Debt Relief papers come later.",
 [("Evan packet (exports/tax-2025-evan)","https://mail.google.com/mail/u/0/#search/Evan")],
 "Send Evan the missing statements, or ask him for the status.","Get the filing status in writing today.")
step(C,2,"Freedom Debt Relief",
 "About $120k enrolled since Oct 2025. Nothing has settled and there's no 1099-C yet. Make sure the next draft is covered.",
 [("Search Gmail","https://mail.google.com/mail/u/0/#search/Freedom+Debt")],
 "Nothing to send unless a draft will bounce.","Keep paying, or call to reschedule one draft. Recommended: call if the account can't cover the next draft.")
step(C,4,"Collect what's owed",
 "New Beginning Day Care $389 (Nov 9) and Wild Oak $100. Concierge Care $344.50 moved to spring and needs confirming.",
 [("Open items",DECK+"#broken")],
 "Send a short, friendly reminder for each.","Send both reminders today.")
step(C,2,"LLC: already fixed, just file it",
 "Sheehan Homestead LLC is active. The annual report and fees were paid Nov 30, 2026 (certificate of status, L23000363396). Save the certificate for vendor packets and investor diligence.",
 [("Sunbiz search","https://search.sunbiz.org/Inquiry/CorporationSearch/ByName")],
 "Nothing to send.","None.")
step(C,2,"Calendar the next deadlines",
 "1099-NEC for helpers paid $2,000+ in 2026: due Feb 1, 2027, so collect W-9s now. Skip $10,000 Growth Grant: due Dec 17, 11:59 PM ET. BOGO last call: Fri Dec 4.",
 [("Google Calendar","https://calendar.google.com")],
 "Add three calendar holds.","Add them now.")

tot=sum(s["mins"] for s in S)
html=open("walkthrough_template.html").read().replace("%%DATA%%",json.dumps(S)).replace("%%TOT%%",str(tot))
open("walkthrough.html","w").write(html); print("steps",len(S),"min",tot)
