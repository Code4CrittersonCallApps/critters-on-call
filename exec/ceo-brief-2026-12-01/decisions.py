DEC = {
"eco": ("How do we run December?", [
  "Pick one lane (e.g., only giving) and park the rest",
  "Run it as one wheel: every action has to feed the next node (giving → reviews → nominations → sponsors → pitch → investment)"], 1,
  "No trade-offs: each item below lists which node it feeds. If something feeds nothing, it waits."),
"journey": ("Do we change any QR targets now?", [
  "Re-point the goat / card / game QR codes today",
  "No changes now. Keep every QR where it points; revisit targets in January with scan data"], 1,
  "Tested today: QR source files decode to the right URLs and the pages return 200. Changing printed targets mid-campaign breaks things."),
"cases": ("Which four case studies lead the pitch?", [
  "Reviews 27→121 · Carter's enterprise win · CDD repeat engine · Giving year ($5,035 documented)",
  "Swap the giving year for social reach (FB ~4.8k / LinkedIn ~13k)"], 0,
  "Reach numbers are Michael-stated and conflict across files (4.8k / 7.5k / ~10k). Use them as a supporting stat only after one is verified."),
"broken": ("Cash: what happens first?", [
  "Wait for the bridge loan / private money",
  "Tomorrow AM: call Rocket (repayment plan, next due date, when a late payment is reported) and the auto lender (one-time deferral). Then push the conversations engine for cash this week. Ann-Marie's retirement accounts stay off the table",
  "List more personal items to cover the gap"], 1,
  "The Nov 30 bridge-loan brief found a private loan can't clear arrears plus runway, and consumer loans on a homestead don't close in days."),
"outreach": ("Who gets which email, and when?", [
  "Everyone, one generic email, today",
  f"Segmented: nonprofits + Catholic today 4–6 PM ET; partners + customer orgs tomorrow AM; households held until after Dec 6 (BOGO window)",
  "Hold everything until after the holidays"], 1,
  "Giving Tuesday is the nonprofits' day. Households already got BOGO / Holiday GOLD today; a third email this week is spam."),
"catholic": ("Catholic note: send or skip?", [
  "Skip Catholic orgs entirely",
  "Send Variant A to the 2 who told us about the insurance, Variant B to past Catholic customers; skip Sacred Heart ($0, no insurance statement)",
  "Call the archdiocese first"], 1,
  "Kind, short, no fight. The Gold memberships work because the visit happens on our grounds."),
"today": ("Facebook “invite all followers”: use it today?", [
  "Yes, on the Giving Tuesday post",
  "Not today. Save the first invite-all for a dated event people can act on (Spring Break Farm Camp 2027 or a holiday farm day)"], 1,
  "Use it once, for a dated event with a reason to follow. Today is the nonprofits' day, and we're holding back on purpose."),
"reshare": ("Who posts the Brandy thank-you tomorrow?", [
  "Michael, from personal (he has the relationship), Ann-Marie reshares",
  "Ann-Marie posts, Michael reshares",
  "Skip it"], 0,
  "Ask Brandy by text before tagging her. Reshare Micah's Place's own post; don't describe the people they serve."),
"collateral": ("Which nonprofit collateral goes out with the email?", [
  "Re-send the Oct 2 Beatrix pack (Gold giveaway + Gold buyer + Violet)",
  "The new one-pager: four ways to help, counts only, booking at /services",
  "Both"], 1,
  "The Beatrix pack is good but split across 3 PDFs, and Violet points to /bookinghelp. The new one-pager folds Violet + Gold + nominate + co-sponsor into one page."),
"claims": ("Adopt the counting rule?", [
  "Count everything offered",
  "4 stages: Offered → Claimed → Scheduled → Redeemed. Public totals only use Redeemed; Claimed is reported as “claimed”",
  "Don't count promotional giving at all"], 1,
  "If they text back, it's claimed. If it's used within 12 months, it's given. Offered is never given."),
"engine": ("Start the conversations engine?", [
  "Yes. 10 offers a day at ~$300 for 3 weeks (Dec 3–23), Michael runs it, then hands the script to a helper",
  "Hand it to a helper on day 1",
  "Wait until January"], 0,
  "His close rate (75–80% on qualified deals) isn't the constraint; qualified volume is. He runs it 3 weeks so the script and tracker get written, then helpers feed him qualified conversations and he only closes."),
"linkedin": ("Run the LinkedIn case-study series?", [
  "Yes: 2 weeks, 5 posts a week, start Mon Dec 7, every post ends with one CTA",
  "One long post instead",
  "Hold until the pitch deck is final"], 0,
  "Name Carter's (already cited publicly). Name J&J or TJX only after you confirm clearance; otherwise “a global healthcare company” / “a Fortune 100 retailer”."),
"wins": ("Which simple wins this week?", [
  "All five: Marketplace relist (10 items), BOGO last call Fri Dec 4, helper app QA, partner app scope, review-pace slide in the pitch",
  "Only Marketplace + BOGO"], 0,
  "Each one is under an hour and each feeds the wheel. The marketing-list purchase waits (see above)."),
"list": ("Marketing list: buy one?", [
  "Buy a cold email list and send from Gmail",
  "No cold email list. Build our own (wheel / QR / Marketplace capture + the 203-contact split + the 574-contact consumer master). If we buy, buy postal: USPS EDDM postcards to the CDD neighborhoods we already serve"], 1,
  "Cold lists sent from a personal Gmail risk the account that runs the business. Postal reaches the same homes without that risk."),
}
DEC.update({
"waysin": ("Lock “three equal ways in”?", [
  "Yes: app/game = QR goat statue = Gold card. Each one is the same membership: $9.99/mo or $49.99 upfront, all perks. Comp it when they won't pay or already have a date booked. “You need one of these three to play.”",
  "Keep separate prices per item"], 0,
  "One price and one promise means helpers can't get it wrong and the pitch says it in one line. Metal Amex-style card = the stocking-stuffer version of the same thing, quote before ordering."),
"time": ("Where does Michael's time go (CPO / VP Product with sales responsibility / chief evangelist)?", [
  "Everywhere: run every conversation end-to-end",
  "70% top + bottom of funnel: product and pricing, evangelism (posts, LinkedIn, pitch), and closing the biggest deals like a free safety. Helpers + system run the middle (follow-ups, scheduling, reminders, invoices)",
  "Mostly investor work"], 1,
  "Closer + manager/people-builder with status and a voice. The 3-week conversations engine is the one exception: he works the middle on purpose to write the script, then hands it off."),
"coworkers": ("Former coworkers as a warm sales / investor list?", [
  "Skip",
  "Connect the personal Gmail read-only (drafts only, nothing sends) so we can build the list from real threads; Michael picks who's in",
  "Build it from memory"], 1,
  "The personal Gmail connector shows “needs sign-in”. Michael has to connect it himself. Without it we'd be guessing at addresses, which we won't do."),
})
DEC.update({
"doors": ("Lock the deal structure?", [
  "One “give and get a stake” offer",
  "Three separate doors: Giving (never tied to equity) · Investor (SAFE, separate documents) · Franchise silent partner (a slice of the first unit's own LLC only). Nothing signed until a Florida business attorney reviews it",
  "Investors only, drop the giving door"], 1,
  "A payment that buys equity is an investment, not a donation. Keep the money, the paperwork and the links apart from day one."),
"safe": ("SAFE terms: cap, discount, minimum check", [
  "$2M post-money cap · no discount · $10k minimum ($10k–$50k checks)",
  "$3M post-money cap · 20% discount · $10k minimum",
  "Uncapped with MFN (most-favored-nation) · $25k minimum"], 0,
  "The Oct 21 valuation memo put the base at $2.15M pre-money and the floor at $1.05M. It assumed a $250k pace; 2026 is $60–80k, so a $2M post-money cap is the honest number. The attorney confirms the entity first: the YC SAFE is written for a Delaware C-corp, not a Florida LLC."),
"franchise": ("First franchise: silent partner structure", [
  "The partner buys into Sheehan Homestead LLC",
  "The first unit is its own LLC. The silent partner owns a non-voting slice of that unit only. The unit has its own insurance, bank account and contracts. The brand and IP are licensed to it, not transferred, and Michael signs as manager, never personally",
  "Wait until a full FDD is ready"], 1,
  "This ring-fences the home, the animals and Sheehan Homestead LLC from the unit's liability. The partner's slice is also a security, so the same exemption work applies."),
})
