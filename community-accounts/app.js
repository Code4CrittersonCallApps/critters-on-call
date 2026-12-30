let GUIDANCE = null;
function guidanceBlock(type){
  const g = GUIDANCE && GUIDANCE[type];
  if (!g) return '';
  const li = x => '<li>' + esc(typeof x === 'string' ? x : x.t) + (x && x.src ? ' <a href="' + esc(x.src) + '" target="_blank" rel="noopener">' + esc(x.srcLabel) + '</a>' : '') + '</li>';
  return '<div class="guide"><h4>Guidance for ' + esc(type) + '</h4>' +
    '<p class="gl">Nice to have</p><ul>' + g.nice.map(li).join('') + '</ul>' +
    '<p class="gl">Letter of the law</p><ul>' + g.law.map(li).join('') + '</ul>' +
    '<p class="gl">Gray area</p><ul>' + g.gray.map(li).join('') + '</ul></div>';
}
async function loadGuidance(){ if (!GUIDANCE) { try { GUIDANCE = await (await fetch('guidance.json?v=301a')).json(); } catch (e) { GUIDANCE = {}; } } }
(function(){
const $ = s => document.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fm = n => n == null ? '—' : '$' + Number(n).toLocaleString('en-US', {maximumFractionDigits: 0});
const fm2 = n => n == null ? '—' : '$' + Number(n).toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2});
const num = n => n == null ? '—' : Number(n).toLocaleString('en-US');
const BRANDS = [
  ['Critters on Call', 'Mobile petting zoo, goat yoga, Santa, hay rides and events'],
  ['STEM on Call', 'Mobile STEM visits and enrichment'],
  ['Sheehan Homestead', 'Farm visits, signature events and seasonal programming'],
  ['Critter Gold', 'Family games and rewards'],
  ['Local GOAT', 'Local talent and helpers'],
  ['Giving', 'Sponsored visits and giving'],
  ['Talent management / label', 'Local talent represented for bookings'],
];
let CORE = null, CONDO = null, DETAILS = {}, MANIFEST = null;
const state = {zip:'', famMin:'', famMax:'', budMin:'', budMax:'', mgmt:'', county:'', type:'', tier:'', basis:'', q:'', sort:'deal', dir:-1, shown:100, metro:false};

function rowsOf(d){ return d.rows.map(r => { const o = {}; d.cols.forEach((c,i) => o[c] = r[i]); if (!o.aka) o.aka = []; return o; }); }
async function loadCore(){ if (!CORE) { const d = await (await fetch('index-core.json?v=301a')).json(); CORE = rowsOf(d); } return CORE; }
async function loadCondo(){ if (!CONDO) { const d = await (await fetch('index-condo.json?v=301a')).json(); CONDO = rowsOf(d); } return CONDO; }
async function allRows(){ await loadCore(); await loadCondo(); return CORE.concat(CONDO); }

function crumbs(parts){ return '<div class="crumbs">' + parts.map((p,i) => (i ? ' › ' : '') + (p[1] ? '<a href="' + p[1] + '">' + esc(p[0]) + '</a>' : esc(p[0]))).join('') + '</div>'; }

function brands(){
  return crumbs([['Brands']]) + '<h2>Brands</h2><div class="tiles">' + BRANDS.map(b =>
    '<a class="tile' + (b[0] === 'Critters on Call' ? ' big' : '') + '" href="' + (b[0] === 'Critters on Call' ? '#/critters' : '#/brand/' + encodeURIComponent(b[0])) + '"><b>' + esc(b[0]) + '</b><span>' + esc(b[1]) + '</span></a>').join('') + '</div><h3>Across every buyer</h3><div class="tiles"><a class="tile big" href="#/pricing"><b>Prices by buyer (ICP)</b><span>Every offering and talent, priced for every ICP, with off-peak weekday/evening prices.</span></a><a class="tile big" href="#/talent"><b>Talent capacity</b><span>Open slots, bookings, fill rate, payout, and bookings needed to reach an income goal.</span></a></div>';
}
function brandOther(name){
  return crumbs([['Brands','#/'], [name]]) + '<div class="sec"><h3>' + esc(name) + '</h3><p>This brand opens from the main CRM. Community accounts are under <a href="#/critters">Critters on Call</a>.</p></div>';
}
function critters(){
  return crumbs([['Brands','#/'], ['Critters on Call']]) + '<h2>Critters on Call</h2><div class="tiles">' +
    '<a class="tile big" href="#/critters/consumer"><b>Consumer use case</b><span>Customers, members, projects and lead pathways: events, signature events, field marketing.</span></a>' +
    '<a class="tile big" href="#/critters/community"><b>Community programmer use case</b><span>Programmers with a professional budget: CDD, HOA and amenity managers, tiered by budget.</span></a></div>';
}
function consumer(){
  const items = [
    ['Customers', 'Families who have booked a visit, party or event.'],
    ['Members', 'Members and repeat families.'],
    ['Projects', 'Parties, visits and seasonal bookings.'],
    ['Lead pathways: events', 'Events where families meet the animals and book.'],
    ['Lead pathways: signature events', 'Fall fest, Easter, holiday and Santa events.'],
    ['Lead pathways: field marketing', 'Community events, markets and partner venues.'],
  ];
  return crumbs([['Brands','#/'], ['Critters on Call','#/critters'], ['Consumer']]) + '<h2>Consumer use case</h2><div class="tiles">' +
    items.map(i => '<div class="tile"><b>' + esc(i[0]) + '</b><span>' + esc(i[1]) + '</span></div>').join('') + '</div>' +
    '<p class="note">Customer and member records stay in the main CRM.</p>';
}
async function community(){
  const rows = await loadCore(); await loadCondo();
  const all = CORE.concat(CONDO);
  const types = ['CDD', 'Stewardship district', 'HOA / amenity community', 'Condo association', 'Country / amenity club'];
  const tierCount = t => all.filter(r => r.tier === t).length;
  return crumbs([['Brands','#/'], ['Critters on Call','#/critters'], ['Community programmer']]) + '<h2>Community programmer use case</h2>' +
    '<p>CDD, HOA and high-end lifestyle amenity managers, tiered by published budget, or by a labeled estimate when no budget is published.</p>' +
    '<h3>By community type</h3><div class="tiles">' + types.map(t => '<a class="tile" href="#/list?type=' + encodeURIComponent(t) + '"><b>' + esc(t) + '</b><span>' + num(all.filter(r => r.t === t).length) + ' accounts</span></a>').join('') + '</div>' +
    '<h3>Manager tiers by budget</h3><div class="tiles">' + [[1,'Tier 1 · $900K and up'],[2,'Tier 2 · $450K to $900K'],[3,'Tier 3 · $150K to $450K'],[4,'Tier 4 · under $150K']].map(t => '<a class="tile" href="#/list?tier=' + t[0] + '"><b>' + t[1] + '</b><span>' + num(tierCount(t[0])) + ' accounts</span></a>').join('') + '</div>' +
    '<h3>Start here</h3><div class="tiles">' +
    '<a class="tile big" href="#/list?metro=1"><b>Northeast Florida</b><span>Duval, St. Johns, Clay and Nassau: ' + num(all.filter(r => r.m).length) + ' accounts</span></a>' +
    '<a class="tile big" href="#/account/coastal-ridge-community-development-district-duval"><b>EverRange · Coastal Ridge CDD</b><span>Marcy Pollicino, community manager</span></a>' +
    '<a class="tile big" href="#/account/cypress-bluff-community-development-district-duval-county-duval"><b>eTown · Cypress Bluff CDD</b><span>Marcy Pollicino, general manager</span></a>' +
    '<a class="tile" href="#/list"><b>All Florida community accounts</b><span>' + num(all.length) + ' accounts</span></a></div>' +
    '<p class="note">Tier cutoffs follow the quartiles of published district budgets (about $152K, $446K and $935K), rounded to $150K, $450K and $900K.</p>';
}

function parseQuery(h){ const i = h.indexOf('?'); const q = {}; if (i >= 0) new URLSearchParams(h.slice(i+1)).forEach((v,k) => q[k] = v); return q; }

function filtered(all){
  const s = state;
  return all.filter(r => {
    if (s.metro && !r.m) return false;
    if (s.type && r.t !== s.type) return false;
    if (s.county && r.c !== s.county && !(r.c || '').includes(s.county)) return false;
    if (s.tier && String(r.tier) !== String(s.tier)) return false;
    if (s.basis && r.bb !== s.basis) return false;
    if (s.zip && !(r.z || '').startsWith(s.zip.trim())) return false;
    if (s.famMin !== '' && !(r.h != null && r.h >= +s.famMin)) return false;
    if (s.famMax !== '' && !(r.h != null && r.h <= +s.famMax)) return false;
    if (s.budMin !== '' && !(r.b >= +s.budMin)) return false;
    if (s.budMax !== '' && !(r.b <= +s.budMax)) return false;
    if (s.mgmt) {
      const m = ((r.mg || '') + ' | ' + (r.dm || '')).toLowerCase();
      if (s.mgmt === '__none') { if (r.mg || r.dm) return false; }
      else if (!m.includes(s.mgmt.toLowerCase())) return false;
    }
    if (s.q) { const hay = (r.n + ' ' + (r.aka || []).join(' ') + ' ' + (r.mg || '') + ' ' + (r.dm || '')).toLowerCase(); if (!hay.includes(s.q.toLowerCase())) return false; }
    return true;
  });
}
function sortRows(rows){
  const k = state.sort, d = state.dir;
  return rows.slice().sort((a,b) => {
    let x = a[k], y = b[k];
    if (x == null && y == null) return 0; if (x == null) return 1; if (y == null) return -1;
    if (typeof x === 'string') return d * x.localeCompare(y);
    return d * (x - y);
  });
}
function mgmtOptions(all){
  const c = {};
  all.forEach(r => { [r.mg, r.dm].forEach(m => { if (m) c[m] = (c[m] || 0) + 1; }); });
  return Object.entries(c).sort((a,b) => b[1] - a[1]);
}
async function list(q){
  const all = await allRows();
  if (q.type !== undefined) state.type = q.type;
  if (q.tier !== undefined) state.tier = q.tier;
  if (q.metro !== undefined) state.metro = q.metro === '1';
  const counties = [...new Set(all.map(r => r.c))].sort();
  const types = [...new Set(all.map(r => r.t))].sort();
  const opts = (arr, sel, any) => '<option value="">' + any + '</option>' + arr.map(v => '<option value="' + esc(v[0] !== undefined && Array.isArray(v) ? v[0] : v) + '"' + (String(sel) === String(Array.isArray(v) ? v[0] : v) ? ' selected' : '') + '>' + esc(Array.isArray(v) ? v[0] + ' (' + v[1] + ')' : v) + '</option>').join('');
  const html = crumbs([['Brands','#/'], ['Critters on Call','#/critters'], ['Community programmer','#/critters/community'], ['Accounts']]) + '<h2>Community accounts</h2>' +
    '<div class="f">' +
    '<label class="l">Search<input id="q" value="' + esc(state.q) + '" placeholder="Community, district or manager"></label>' +
    '<label class="l">Zip code<input id="zip" inputmode="numeric" value="' + esc(state.zip) + '" placeholder="e.g. 32256"></label>' +
    '<label class="l">Families / units, min<input id="famMin" type="number" value="' + esc(state.famMin) + '"></label>' +
    '<label class="l">Families / units, max<input id="famMax" type="number" value="' + esc(state.famMax) + '"></label>' +
    '<label class="l">Annual budget, min $<input id="budMin" type="number" value="' + esc(state.budMin) + '"></label>' +
    '<label class="l">Annual budget, max $<input id="budMax" type="number" value="' + esc(state.budMax) + '"></label>' +
    '<label class="l">Management company<select id="mgmt">' + opts(mgmtOptions(all), state.mgmt, 'Any') .replace('<option value="">Any</option>', '<option value="">Any</option><option value="__none"' + (state.mgmt === '__none' ? ' selected' : '') + '>Not on file</option>') + '</select></label>' +
    '<label class="l">County<select id="county">' + opts(counties, state.county, 'Any') + '</select></label>' +
    '<label class="l">Community type<select id="type">' + opts(types, state.type, 'Any') + '</select></label>' +
    '<label class="l">Tier<select id="tier">' + opts([['1','Tier 1'],['2','Tier 2'],['3','Tier 3'],['4','Tier 4']], state.tier, 'Any') + '</select></label>' +
    '<label class="l">Budget basis<select id="basis">' + opts(['published','estimate'], state.basis, 'Any') + '</select></label>' +
    '<label class="l">Area<select id="metro"><option value="">All Florida</option><option value="1"' + (state.metro ? ' selected' : '') + '>Duval, St. Johns, Clay, Nassau</option></select></label>' +
    '</div><div><button id="reset">Clear filters</button></div><div id="results"></div>' +
    '<p class="note">Zip codes marked “registered office” or “mailing” come from the district’s registered office or the association’s mailing address, which is often the management office, not the community. Management company shows the amenity or association manager when on file; district manager is the firm that runs district business. Calculated opportunity is separate from recorded dollars.</p>';
  $('#app').innerHTML = html;
  ['q','zip','famMin','famMax','budMin','budMax','mgmt','county','type','tier','basis'].forEach(k => { const el = $('#' + k); el.addEventListener('input', () => { state[k] = el.value; state.shown = 100; drawResults(all); }); });
  $('#metro').addEventListener('change', e => { state.metro = e.target.value === '1'; drawResults(all); });
  $('#reset').onclick = () => { Object.assign(state, {zip:'', famMin:'', famMax:'', budMin:'', budMax:'', mgmt:'', county:'', type:'', tier:'', basis:'', q:'', metro:false, shown:100}); list({}); };
  drawResults(all);
}
function drawResults(all){
  const rows = sortRows(filtered(all));
  const pub = rows.filter(r => r.bb === 'published').length;
  const opp = rows.reduce((s,r) => s + r.deal, 0), rec = rows.reduce((s,r) => s + r.rec, 0);
  const show = rows.slice(0, state.shown);
  const th = (k, label, n) => '<th class="' + (n ? 'n' : '') + '" data-sort="' + k + '">' + label + (state.sort === k ? (state.dir < 0 ? ' ▼' : ' ▲') : '') + '</th>';
  let h = '<div class="cards"><div class="card"><b>' + num(rows.length) + '</b><span>accounts match</span></div><div class="card"><b>' + num(pub) + '</b><span>published budgets</span></div><div class="card"><b>' + num(rows.length - pub) + '</b><span>estimated budgets</span></div><div class="card"><b>' + fm(opp) + '</b><span>calculated opportunity</span></div><div class="card"><b>' + fm(rec) + '</b><span>recorded dollars</span></div></div>';
  h += '<div class="wrap"><table class="resp"><tr>' + th('n','Account') + th('t','Type') + th('c','County') + th('z','Zip') + th('h','Families / units',1) + th('b','Annual budget',1) + th('tier','Tier') + '<th>Management</th>' + th('deal','Target deal (calculated)',1) + th('rec','Recorded',1) + '</tr>' +
    show.map(r => '<tr><td><a href="#/account/' + esc(r.id) + '">' + esc(r.n) + '</a>' + (r.aka && r.aka.length ? '<br><span class="note">' + esc(r.aka.join(', ')) + '</span>' : '') + (r.dnc ? ' <span class="tag rec">Check first</span>' : '') + '</td><td>' + esc(r.t) + '</td><td>' + esc(r.c) + '</td><td>' + esc(r.z || '—') + (r.z && r.zk !== 'community' ? '<br><span class="note">' + esc(r.zk) + '</span>' : '') + '</td><td class="n">' + num(r.h) + '</td><td class="n">' + fm(r.b) + '<br><span class="tag ' + (r.bb === 'published' ? 'pub' : 'est') + '">' + (r.bb === 'published' ? 'published' : 'estimate') + '</span></td><td>' + r.tier + '</td><td>' + esc(r.mg || '') + (r.dm ? (r.mg ? '<br>' : '') + '<span class="note">District manager: ' + esc(r.dm) + '</span>' : '') + (!r.mg && !r.dm ? '<span class="note">not on file</span>' : '') + '</td><td class="n">' + fm2(r.deal) + '</td><td class="n">' + (r.rec ? fm2(r.rec) : '—') + '</td></tr>').join('') + '</table></div>';
  h += '<div class="mlist">' + show.map(r => '<div class="mrow"><b><a href="#/account/' + esc(r.id) + '">' + esc(r.n) + '</a></b>' + (r.aka && r.aka.length ? '<span class="note">' + esc(r.aka.join(', ')) + '</span><br>' : '') + '<span class="note">' + esc(r.t) + ' · ' + esc(r.c) + (r.z ? ' · ' + esc(r.z) + (r.zk !== 'community' ? ' (' + esc(r.zk) + ')' : '') : '') + '</span><br>Budget ' + fm(r.b) + ' <span class="tag ' + (r.bb === 'published' ? 'pub' : 'est') + '">' + (r.bb === 'published' ? 'published' : 'estimate') + '</span> · Tier ' + r.tier + (r.h != null ? ' · ' + num(r.h) + ' units' : '') + '<br>Target deal ' + fm2(r.deal) + ' calculated' + (r.rec ? ' · recorded ' + fm2(r.rec) : '') + (r.mg ? '<br>' + esc(r.mg) : '') + (r.dnc ? ' <span class="tag rec">Check first</span>' : '') + '</div>').join('') + '</div>';
  if (rows.length > state.shown) h += '<button id="more">Show 100 more</button>';
  $('#results').innerHTML = h;
  document.querySelectorAll('th[data-sort]').forEach(t => t.onclick = () => { const k = t.dataset.sort; if (state.sort === k) state.dir = -state.dir; else { state.sort = k; state.dir = (k === 'n' || k === 'c' || k === 't') ? 1 : -1; } drawResults(all); });
  const more = $('#more'); if (more) more.onclick = () => { state.shown += 100; drawResults(all); };
}

async function detail(id){
  const all = await allRows();
  const r = all.find(x => x.id === id);
  if (!r) return '<p>Account not found.</p>';
  let file;
  if (r.s === 'districts') file = 'detail-districts.json';
  else if (r.s === 'hoa') file = 'detail-hoa.json';
  else if (r.s === 'condo-metro') file = 'detail-condo-metro.json';
  else { if (!MANIFEST) MANIFEST = await (await fetch('condo/manifest.json?v=301a')).json(); file = MANIFEST[r.c]; }
  if (!DETAILS[file]) DETAILS[file] = await (await fetch(file)).json();
  return DETAILS[file][id];
}
function srcLink(s){ return s.url ? '<a href="' + esc(s.url) + '" target="_blank" rel="noopener">' + esc(s.label) + '</a>' : esc(s.label); }
function specialCard(d){
  const txt = [d.amen && d.amen.detail, d.budget && d.budget.detail].filter(Boolean).join(' ');
  const m = txt.match(/Special Events line \$([0-9,]+)/i);
  if (!m) return '';
  return '<div class="card"><b>$' + m[1] + '</b><span>special events budget' + (d.amen && d.amen.fiscal_year ? ' · ' + esc(d.amen.fiscal_year) : '') + '</span></div>';
}
function budgetBlock(b, label){
  if (!b) return '<p class="note">' + label + ': not on file.</p>';
  return '<p><b>' + label + ':</b> ' + fm(b.amount) + ' <span class="tag ' + (b.basis === 'published' ? 'pub' : 'est') + '">' + (b.basis === 'published' ? 'published' : 'estimate') + '</span>' + (b.fiscal_year ? ' · ' + esc(b.fiscal_year) : '') + '<br><span class="note">' + esc(b.method) + (b.detail ? ' ' + esc(b.detail) : '') + '</span>' + (b.source_url ? '<br><a href="' + esc(b.source_url) + '" target="_blank" rel="noopener">Source</a>' : '') + '</p>';
}
async function account(id){
  await loadGuidance();
  $('#app').innerHTML = '<p>Loading account…</p>';
  const d = await detail(id);
  if (typeof d === 'string') { $('#app').innerHTML = d; return; }
  const td = d.deal;
  let h = crumbs([['Brands','#/'], ['Critters on Call','#/critters'], ['Community programmer','#/critters/community'], ['Tier ' + d.tier.level, '#/list?tier=' + d.tier.level], [d.name]]);
  h += '<h2>' + esc(d.name) + (d.aka.length ? ' <span class="note">(' + esc(d.aka.join(', ')) + ')</span>' : '') + '</h2>';
  if (d.dnc) h += '<p><span class="tag rec">Check first</span></p>';
  h += '<div class="cards"><div class="card"><b>' + esc(d.type) + '</b><span>' + esc(d.county) + ' County</span></div><div class="card"><b>' + fm(d.budget.amount) + '</b><span>annual budget · ' + (d.budget.basis === 'published' ? 'published' : 'estimate') + '</span></div><div class="card"><b>' + (d.homes ? num(d.homes.value) : '—') + '</b><span>' + (d.homes ? esc(d.homes.unit || 'homes / units') : 'homes / units not on file') + '</span></div><div class="card"><b>Tier ' + d.tier.level + '</b><span>' + esc(d.tier.label) + ' · ' + esc(d.tier.basis) + '</span></div>' + specialCard(d) + '<div class="card"><b>' + fm2(td.calculated_opportunity) + '</b><span>target deal, calculated</span></div><div class="card"><b>' + (d.recorded.amount ? fm2(d.recorded.amount) : '$0') + '</b><span>recorded dollars' + (d.recorded.bookings ? ' · ' + d.recorded.bookings + ' bookings' : '') + '</span></div></div>';
  h += '<div class="sec"><h3>01 · Identity</h3><p>' + esc(d.type) + ' · ' + esc(d.county) + ' County, Florida<br>Zip: ' + esc(d.zip.value || 'not on file') + (d.zip.value ? ' <span class="note">(' + esc(d.zip.kind) + (d.zip.source ? '; ' + esc(d.zip.source) : '') + ')</span>' : '') + '</p></div>';
  h += '<div class="sec"><h3>02 · Management and who is boss</h3><p>Management company: <b>' + esc(d.pmc.name || 'not on file') + '</b> · ' + esc(d.pmc.role) + (d.pmc.source ? '<br><span class="note">' + esc(d.pmc.source) + '</span>' : '') + (d.pmc.district_manager ? '<br>District manager: ' + esc(d.pmc.district_manager) : '') + '</p><ul class="boss">' + d.boss_map.map(b => '<li><b>' + esc(b.role) + ':</b> ' + esc(b.who) + (b.reports_to ? ' <span class="note">→ reports to ' + esc(b.reports_to) + '</span>' : '') + '</li>').join('') + '</ul></div>';
  h += '<div class="sec"><h3>03 · Budget and tier</h3>' + budgetBlock(d.budget, 'Annual budget') + budgetBlock(d.amen, 'Amenity / recreation budget') + (d.homes ? '<p><b>Homes / units:</b> ' + num(d.homes.value) + ' ' + esc(d.homes.unit || '') + ' <span class="tag ' + (d.homes.basis === 'published' ? 'pub' : 'est') + '">' + esc(d.homes.basis) + '</span><br><span class="note">' + esc(d.homes.method) + '</span></p>' : '<p class="note">Homes / units: not on file.</p>') + '</div>';
  h += '<div class="sec"><h3>04 · Contacts</h3>' + (d.contacts.length ? '<div class="wrap"><table><tr><th>Name</th><th>Title</th><th>Email</th><th>Phone</th><th>Source</th></tr>' + d.contacts.map(c => '<tr><td>' + esc(c.name || '—') + '</td><td>' + esc(c.title || '') + '</td><td>' + (c.email ? esc(c.email) + ' <span class="tag">' + esc(c.email_kind) + '</span>' : '—') + '</td><td>' + esc(c.phone || '') + '</td><td class="note">' + esc(c.source) + '</td></tr>').join('') + '</table></div>' : '<p class="note">No contact on file yet.</p>') + '</div>';
  h += '<div class="sec"><h3>05 · Signature events and key happenings</h3>' + (d.signature_events.length ? '<p><b>Signature events</b></p><ul>' + d.signature_events.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul>' : '<p class="note">No signature events on file yet.</p>') + (d.key_happenings.length ? '<p><b>Key happenings</b></p><ul>' + d.key_happenings.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul>' : '') + '</div>';
  h += '<div class="sec"><h3>06 · Best practices</h3><ul>' + d.best_practices.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul>' + guidanceBlock(d.type) + '</div>';
  const p = d.account_plan;
  h += '<div class="sec"><h3>07 · Account plan and target deal size</h3><p><b>Goal:</b> ' + esc(p.goal) + '<br><b>Next step:</b> ' + esc(p.next_step) + (p.timing ? '<br><b>Timing:</b> ' + esc(p.timing) : '') + '<br><b>Resident upside:</b> ' + esc(p.resident_upside) + '</p>' +
    '<div class="wrap"><table><tr><th>Offering</th><th class="n">Amount</th><th>Price</th></tr>' + td.components.map(c => '<tr><td>' + esc(c.offering) + '</td><td class="n">' + fm2(c.amount) + '</td><td><span class="tag ' + (c.price_basis === 'list price' ? 'pub' : 'est') + '">' + (c.price_basis === 'list price' ? 'list price' : 'suggested price') + '</span> <span class="note">' + esc(c.note || '') + '</span></td></tr>').join('') +
    '<tr><td><b>Calculated opportunity</b></td><td class="n"><b>' + fm2(td.calculated_opportunity) + '</b></td><td></td></tr><tr><td>Under (your price)</td><td class="n">' + fm2(td.under) + '</td><td></td></tr><tr><td>Best case</td><td class="n">' + fm2(td.best) + '</td><td></td></tr></table></div><p class="note">' + esc(td.method) + '</p><p><b>Recorded dollars:</b> ' + fm2(d.recorded.amount) + (d.recorded.source ? ' <span class="note">' + esc(d.recorded.source) + '</span>' : ' <span class="note">none on record</span>') + '</p></div>';
  h += '<div class="sec"><h3>08 · Sources</h3><ul>' + d.sources.map(s => '<li>' + srcLink(s) + (s.fiscal_year ? ' · ' + esc(s.fiscal_year) : '') + '</li>').join('') + '</ul><p><b>Account folder</b></p><ul class="tree">' + d.folder_tree.map(f => '<li>' + esc(f) + '</li>').join('') + '</ul></div>';
  $('#app').innerHTML = h;
}


let PRICING = null, TALENT = null;
const money0 = n => n == null ? '—' : '$' + Number(n).toLocaleString('en-US', {maximumFractionDigits: 2});
async function pricing(){
  if (!PRICING) PRICING = await (await fetch('icp-pricing.json?v=301a')).json();
  const P = PRICING;
  let h = crumbs([['Brands','#/'], ['Prices by buyer']]) + '<h2>Prices by buyer (ICP)</h2>';
  h += P.notes.map(n => '<p class="note">' + esc(n) + '</p>').join('');
  const groups = [...new Set(P.icps.map(i => i.group))];
  groups.forEach(g => {
    h += '<div class="sec"><h3>' + esc(g) + '</h3><div class="wrap"><table class="ptable"><tr><th>Buyer (ICP)</th>' + P.offerings.map(o => '<th class="n">' + esc(o.name) + '</th>').join('') + '</tr>';
    P.icps.filter(i => i.group === g).forEach(i => {
      h += '<tr><td><b>' + esc(i.name) + '</b></td>' + P.offerings.map(o => {
        const c = P.prices[i.id][o.id];
        if (!c) return '<td>—</td>';
        if (c.price == null && (i.group === 'Parents and families' || i.group === 'Families with nowhere to bring an animal') && c.basis !== 'not sold') return '<td class="n">See family menu</td>';
        if (c.price == null) return '<td class="n"><span class="tag ' + (c.basis === 'suggested price' ? 'est' : '') + '">' + esc(c.basis) + '</span><br><span class="note">' + esc(c.note) + '</span></td>';
        return '<td class="n">' + money0(c.price) + '<br><span class="tag ' + (c.basis === 'list price' ? 'pub' : 'est') + '">' + esc(c.basis) + '</span>' +
          (c.offpeak != null ? '<br><span class="note">Off-peak ' + money0(c.offpeak) + ' · suggested price</span>' : '') + '<br><span class="note">' + esc(c.note) + '</span></td>';
      }).join('') + '</tr>';
    });
    h += '</table></div></div>';
  });
  $('#app').innerHTML = h;
}
const tstate = {weekday_slots: '', evening_slots: '', weekend_slots: '', bookings: '', payout_per_booking: '', job_income: ''};
async function talent(){
  if (!TALENT) TALENT = await (await fetch('talent.json?v=301a')).json();
  const t = TALENT.talent[0];
  let h = crumbs([['Brands','#/'], ['Talent capacity']]) + '<h2>Talent capacity · ' + esc(t.name) + '</h2><p class="note">' + esc(t.note) + '</p><p class="note">' + esc(TALENT.note) + '</p>';
  const f = (k, label) => '<label class="l">' + label + '<input id="t_' + k + '" type="number" min="0" step="any" value="' + esc(tstate[k]) + '" placeholder="enter"></label>';
  h += '<div class="f">' + f('weekday_slots', 'Available weekday slots') + f('evening_slots', 'Available evening slots') + f('weekend_slots', 'Available weekend slots') + f('bookings', 'Bookings') + f('payout_per_booking', 'Payout per booking $') + f('job_income', 'Income goal $') + '</div><div id="tout"></div>';
  h += '<div class="sec"><h3>Photo booth price by buyer</h3><div id="tprice">Loading…</div></div>';
  $('#app').innerHTML = h;
  Object.keys(tstate).forEach(k => $('#t_' + k).addEventListener('input', e => { tstate[k] = e.target.value; drawTalent(); }));
  drawTalent();
  if (!PRICING) PRICING = await (await fetch('icp-pricing.json?v=301a')).json();
  $('#tprice').innerHTML = '<div class="wrap"><table><tr><th>Buyer (ICP)</th><th class="n">Photo booth price</th><th>Price</th><th class="n">Off-peak weekday/evening</th></tr>' + PRICING.icps.map(i => {
    const c = PRICING.prices[i.id].photo;
    return '<tr><td>' + esc(i.name) + '</td><td class="n">' + (c.price == null ? '—' : money0(c.price)) + '</td><td><span class="tag ' + (c.basis === 'list price' ? 'pub' : 'est') + '">' + esc(c.basis) + '</span></td><td class="n">' + (c.offpeak != null ? money0(c.offpeak) + ' <span class="tag est">suggested price</span>' : '—') + '</td></tr>';
  }).join('') + '</table></div>';
}
function drawTalent(){
  const v = k => tstate[k] === '' ? null : Number(tstate[k]);
  const wd = v('weekday_slots'), ev = v('evening_slots'), we = v('weekend_slots'), bk = v('bookings'), pay = v('payout_per_booking'), inc = v('job_income');
  const slots = (wd == null && ev == null && we == null) ? null : (wd || 0) + (ev || 0) + (we || 0);
  const open = (slots != null && bk != null) ? slots - bk : null;
  const fill = (slots && bk != null) ? (bk / slots * 100) : null;
  const earned = (bk != null && pay != null) ? bk * pay : null;
  const need = (inc != null && pay) ? Math.ceil(inc / pay) : null;
  const gap = (need != null && bk != null) ? Math.max(0, need - bk) : null;
  const card = (val, label) => '<div class="card"><b>' + val + '</b><span>' + label + '</span></div>';
  $('#tout').innerHTML = '<div class="cards">' +
    card(slots == null ? '—' : slots, 'available slots (weekday + evening + weekend)') +
    card(wd == null ? '—' : wd, 'weekday slots') + card(ev == null ? '—' : ev, 'evening slots') + card(we == null ? '—' : we, 'weekend slots') +
    card(bk == null ? '—' : bk, 'bookings') +
    card(open == null ? '—' : open, 'open slots') +
    card(fill == null ? '—' : fill.toFixed(1) + '%', 'fill rate') +
    card(pay == null ? '—' : money0(pay), 'payout per booking') +
    card(earned == null ? '—' : money0(earned), 'payout from bookings') +
    card(need == null ? '—' : need, 'bookings needed to reach an income goal') +
    card(gap == null ? '—' : gap, 'more bookings needed') + '</div>' +
    '<p class="note">Fill rate = bookings ÷ available slots. Bookings needed = income goal ÷ payout per booking, rounded up. Enter the income goal; none is assumed.</p>';
}

async function route(){
  const h = location.hash || '#/';
  const path = h.split('?')[0];
  const q = parseQuery(h);
  window.scrollTo(0, 0);
  try {
    if (path === '#/' || path === '#' || path === '') $('#app').innerHTML = brands();
    else if (path === '#/critters') $('#app').innerHTML = critters();
    else if (path === '#/critters/consumer') $('#app').innerHTML = consumer();
    else if (path === '#/critters/community') $('#app').innerHTML = await community();
    else if (path === '#/list') await list(q);
    else if (path === '#/pricing') await pricing();
    else if (path === '#/talent') await talent();
    else if (path.startsWith('#/account/')) await account(decodeURIComponent(path.slice(10)));
    else if (path.startsWith('#/brand/')) $('#app').innerHTML = brandOther(decodeURIComponent(path.slice(8)));
    else $('#app').innerHTML = brands();
  } catch (e) { $('#app').innerHTML = '<p>Could not load this view. ' + esc(e.message) + '</p>'; }
}
window.addEventListener('hashchange', route);
route();
})();
