(function (root) {
  const SHARED_LS_KEY = "holiday-dunk-shared-done-v1";
  const PAGE_LABEL = {
    mobile: "mobile",
    farm: "farm",
    mommy: "Mommy & Me",
    interest: "interest",
    shout: "Shouts",
    interview: "Interviews"
  };

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function normEmail(e) {
    let s = String(e || "").trim().toLowerCase();
    const angle = s.match(/<([^>]+)>/);
    if (angle) s = angle[1].trim().toLowerCase();
    s = s.replace(/^"+|"+$/g, "").trim();
    const at = s.lastIndexOf("@");
    if (at < 0) return s;
    let local = s.slice(0, at).trim();
    let domain = s.slice(at + 1).trim();
    if (domain === "gmail.com" || domain === "googlemail.com") {
      local = local.split("+")[0].replace(/\./g, "");
      domain = "gmail.com";
    }
    return local + "@" + domain;
  }
  function keyOf(r) { return normEmail(r.email) + "|" + (r.name || ""); }
  function keysOf(r) {
    const ks = [keyOf(r)];
    if (r.name_orig && r.name_orig !== r.name) ks.push(normEmail(r.email) + "|" + r.name_orig);
    return ks;
  }
  function readKey(k) {
    try { return JSON.parse(localStorage.getItem(k) || "") || {}; }
    catch (e) { return {}; }
  }
  function loadMergedDone(lsKey) {
    const d = {};
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && /dunk-done|shared-done|holiday-dunk/i.test(k)) Object.assign(d, readKey(k));
      }
    } catch (e) {}
    Object.assign(d, readKey(SHARED_LS_KEY));
    if (lsKey) Object.assign(d, readKey(lsKey));
    return d;
  }
  function isStoredDone(done, r) {
    const em = normEmail(r.email);
    const ks = keysOf(r);
    if (em) { ks.push(em); ks.push(em + "|" + (r.name || "")); }
    if (ks.some(k => !!done[k])) return true;
    if (!em) return false;
    return Object.keys(done).some(k => {
      const lk = String(k).toLowerCase();
      return lk === em || lk.startsWith(em + "|");
    });
  }
  function writeDone(lsKey, datasetK, email, name, checked) {
    const local = readKey(lsKey);
    if (checked) local[datasetK] = 1; else delete local[datasetK];
    localStorage.setItem(lsKey, JSON.stringify(local));
    const shared = readKey(SHARED_LS_KEY);
    const em = normEmail(email);
    if (checked) {
      shared[datasetK] = 1;
      if (em) {
        shared[em] = 1;
        shared[em + "|" + (name || "")] = 1;
      }
    } else if (em) {
      Object.keys(shared).forEach(k => {
        const lk = String(k).toLowerCase();
        if (k === datasetK || lk === em || lk.startsWith(em + "|")) delete shared[k];
      });
    } else {
      delete shared[datasetK];
    }
    localStorage.setItem(SHARED_LS_KEY, JSON.stringify(shared));
  }
  function telHref(phone) {
    const d = String(phone || "").replace(/[^\d+]/g, "");
    if (!d) return "";
    if (d.startsWith("+")) return "tel:" + d;
    if (d.length === 10) return "tel:+1" + d;
    if (d.length === 11 && d.startsWith("1")) return "tel:+" + d;
    return "tel:" + d;
  }
  function gmailCompose(r) {
    const sub = r.subject1 || (r.offer === "bogo" ? "Buy one, gift one — through Sunday, Dec 6" : "Holiday GOLD - Your Free Membership");
    const body = r.body1 || "";
    const params = new URLSearchParams();
    params.set("view", "cm");
    params.set("fs", "1");
    if (r.email) params.set("to", r.email);
    params.set("su", sub);
    params.set("body", body);
    return "https://mail.google.com/mail/?" + params.toString();
  }
  function spendOf(r) {
    const n = Number(r.spent);
    return Number.isFinite(n) ? n : 0;
  }
  function touchTs(r) {
    const s = String(r.last_touch || r.date || "").slice(0, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return 0;
    return Date.parse(s + "T00:00:00");
  }
  function heatOf(r) {
    if (r.heat_score != null) return Number(r.heat_score) || 0;
    const rec = String(r.recency || "").toLowerCase();
    if (rec === "hot") return 3;
    if (rec === "warm") return 2;
    if (rec === "cold") return 1;
    const dep = String(r.bought || r.notes || "");
    if (/deposit Yes/i.test(dep)) return 3;
    if (/deposit Maybe/i.test(dep)) return 2;
    return 1;
  }
  function isCompose(r) {
    return !r.sent && !r.scheduled && !r.held && !r.no_compose && !!r.email;
  }
  function sortPriority(a, b) {
    const ds = spendOf(b) - spendOf(a);
    if (ds) return ds;
    const dt = touchTs(b) - touchTs(a);
    if (dt) return dt;
    const dh = heatOf(b) - heatOf(a);
    if (dh) return dh;
    return String(a.name || "").localeCompare(String(b.name || ""));
  }
  function offerOf(r) { return r.offer || "gold"; }

  function indexRows() {
    const idx = root.HOLIDAY_GOLD_INDEX || { rows: [] };
    return (idx.rows || []).filter(r => !r.sent && !r.scheduled && !r.held && !r.no_compose && r.email);
  }
  function remainingFromIndex(done, page) {
    const rows = indexRows();
    let n = 0;
    for (const r of rows) {
      if (page && r.page !== page) continue;
      if (isStoredDone(done, r)) continue;
      n++;
    }
    return n;
  }

  function contextLine(r) {
    if (r.context) return r.context;
    if (r.notes) {
      const one = String(r.notes).split(/\n/)[0].trim();
      if (one) return one.length > 160 ? one.slice(0, 157) + "…" : one;
    }
    const bits = [];
    if (r.bought) bits.push(r.bought);
    if (r.spent_label) bits.push("spent " + r.spent_label);
    else if (spendOf(r)) bits.push("spent $" + spendOf(r).toFixed(2));
    if (r.last_touch) bits.push("last " + r.last_touch);
    return bits.join(" · ") || "On this list.";
  }

  function renderCard(r, opts) {
    const { done, showRank } = opts;
    const locked = !!r.sent;
    const scheduled = !!r.scheduled && !r.sent;
    const noCompose = !!r.no_compose || !!r.held;
    const isDone = locked || scheduled || isStoredDone(done || {}, r);
    const offer = offerOf(r);
    const cls = ["card"];
    if (isDone && !locked && !scheduled) cls.push("done");
    if (locked) cls.push("locked");
    if (scheduled) cls.push("scheduled");
    if (noCompose) cls.push("no-compose");
    const rankHtml = showRank && r.rank
      ? `<div class="rank" aria-label="Priority ${r.rank}">${esc(r.rank)}</div>`
      : `<div class="rank" aria-hidden="true">•</div>`;
    const offerBadge = noCompose ? "" : (
      offer === "bogo" ? `<span class="badge bogo">BOGO</span>` :
      offer === "gold" ? `<span class="badge gold">Gold</span>` :
      `<span class="badge">${esc(offer === "shout" ? "Shout" : offer === "interview" ? "Interview" : offer === "partner" ? "Partner" : offer)}</span>`
    );
    const spin = (!noCompose && offer === "bogo")
      ? `<span class="badge spin">Next: 'Stead Spin</span>` : "";
    const sentBadge = locked ? `<span class="badge sent">${esc(r.sent_label || "Sent")}</span>` : (scheduled ? `<span class="badge scheduled">${esc(r.scheduled_label || "Scheduled")}</span>` : "");
    const warn = (!locked && isDone)
      ? `<span class="badge warn">Done in this browser</span>` : "";
    const dup = r.dup_label ? `<span class="badge warn">${esc(r.dup_label)}</span>` : "";
    const phone = telHref(r.phone);
    const phoneBtn = phone
      ? `<a class="tel-btn" href="${esc(phone)}">${esc(r.phone)}</a>`
      : "";
    const canCompose = !noCompose && !locked && !scheduled && !isDone;
    const href = gmailCompose(r);
    const compose = noCompose
      ? `<span class="muted">${esc(r.dup_label || (r.held ? "Held — don't send" : "Don't send"))}</span>`
      : `<a class="compose" ${canCompose ? `href="${esc(href)}" target="_blank" rel="noopener"` : `aria-disabled="true"`}>${locked ? "Already sent" : (scheduled ? "Scheduled" : "Compose")}</a>`;
    const k = keyOf(r);
    const check = noCompose ? "" : ((locked || scheduled)
      ? `<label class="donebox"><input class="check" type="checkbox" data-k="${esc(k)}" data-email="${esc(normEmail(r.email))}" data-name="${esc(r.name || "")}" checked disabled> Done</label>`
      : `<label class="donebox"><input class="check" type="checkbox" data-k="${esc(k)}" data-email="${esc(normEmail(r.email))}" data-name="${esc(r.name || "")}" ${isDone ? "checked" : ""}> Done</label>`);
    const src = opts.srcLabel ? `<div class="src">${esc(opts.srcLabel)}</div>` : "";
    return `<article class="${cls.join(" ")}" data-email="${esc(normEmail(r.email))}">
      ${rankHtml}
      <div class="main">
        ${src}
        <div class="who"><h3>${esc(r.name || r.email || "—")}</h3>${offerBadge}${spin}${sentBadge}${warn}${dup}</div>
        <p class="why">${esc(contextLine(r))}${r.email ? ` <span class="muted">${esc(r.email)}</span>` : ""}</p>
      </div>
      <div class="actions">${phoneBtn}${compose}${check}</div>
    </article>`;
  }

  function bindChecks(rootEl, lsKey, rerender) {
    rootEl.querySelectorAll("input.check").forEach(ch => {
      if (ch.disabled) return;
      ch.onchange = () => {
        writeDone(lsKey, ch.dataset.k, ch.dataset.email, ch.dataset.name || "", ch.checked);
        rerender();
      };
    });
  }

  function mount(opts) {
    const page = opts.page;
    const lsKey = opts.lsKey;
    const data = opts.data;
    const heldHtml = opts.heldHtml || "";
    const answered = opts.answered;
    const forecast = opts.forecast;
    const app = document.getElementById(opts.mountId || "dunk-app");
    if (!app) return;

    const filters = { gold: false, bogo: false, phone: false, top20: false };
    let q = "";

    function rowsRanked() {
      const rows = (data.rows || []).slice();
      const unsent = rows.filter(isCompose).sort(sortPriority);
      unsent.forEach((r, i) => { r.rank = i + 1; });
      const scheduledRows = rows.filter(r => r.scheduled && !r.sent).sort((a, b) => String(a.scheduled_label || "").localeCompare(String(b.scheduled_label || "")) || String(a.name || "").localeCompare(String(b.name || "")));
      const sent = rows.filter(r => r.sent).sort((a, b) => String(b.sent_label || "").localeCompare(String(a.sent_label || "")));
      const dups = rows.filter(r => r.no_compose && !r.sent && !r.scheduled);
      const held = rows.filter(r => r.held && !r.sent && !r.scheduled && !r.no_compose);
      return { unsent, scheduled: scheduledRows, sent, dups, held, all: rows };
    }

    function applyFilters(unsent) {
      const query = q.trim().toLowerCase();
      return unsent.filter(r => {
        if (filters.gold && offerOf(r) !== "gold") return false;
        if (filters.bogo && offerOf(r) !== "bogo") return false;
        if (filters.phone && !r.phone) return false;
        if (filters.top20 && !(r.rank && r.rank <= 20)) return false;
        if (query) {
          const blob = [r.name, r.email, r.notes, r.bought, r.context, r.phone].join(" ").toLowerCase();
          if (!blob.includes(query)) return false;
        }
        if (isStoredDone(loadMergedDone(lsKey), r)) {
          /* still show, greyed; do not exclude */
        }
        return true;
      });
    }

    function render() {
      const done = loadMergedDone(lsKey);
      const { unsent, scheduled, sent, dups, held } = rowsRanked();
      const leftPage = unsent.filter(r => !isStoredDone(done, r)).length;
      const leftAll = remainingFromIndex(done, null);
      const visible = applyFilters(unsent);

      const countEl = document.getElementById("sticky-counts");
      if (countEl) {
        countEl.innerHTML = `
          <div class="tile"><div class="k">Left on this page</div><div class="v">${leftPage}</div><div class="s">unsent, not marked Done</div></div>
          <div class="tile"><div class="k">Left on all lists</div><div class="v">${leftAll}</div><div class="s">shared Done box applies everywhere</div></div>
          <div class="tile"><div class="k">Scheduled here</div><div class="v">${scheduled.length}</div><div class="s">will send, locked below</div></div>
          <div class="tile"><div class="k">Sent here</div><div class="v">${sent.length}</div><div class="s">locked below</div></div>`;
      }
      const headUnsent = document.querySelector(".unsent-n");
      const headSched = document.querySelector(".scheduled-n");
      const headSent = document.querySelector(".sent-n");
      if (headUnsent) headUnsent.textContent = "Unsent (" + leftPage + ")";
      if (headSched) headSched.textContent = "Scheduled (" + scheduled.length + ")";
      if (headSent) headSent.textContent = "Sent (" + sent.length + ")";

      const prev = document.getElementById("preview");
      if (prev && data.subject1) {
        const pdf = data.pdf_url ? `<a class="pdf" href="${esc(data.pdf_url)}" target="_blank" rel="noopener">${esc(data.pdf || "Flyer")}</a>` : "";
        prev.innerHTML = `<b>Default subject.</b> ${esc(data.subject1)}\n\n<b>Default body (Gold rows).</b>\n${esc(data.body1 || "")}\n\n${data.body_bogo ? `<b>BOGO body (never-bought rows).</b>\n${esc(data.body_bogo)}\n\n` : ""}<b>Attach the flyer by hand.</b> ${pdf}`;
      }

      let html = "";
      html += `<div class="filters">
        <button type="button" class="filter-chip" data-f="gold" aria-pressed="${filters.gold}">Gold</button>
        <button type="button" class="filter-chip" data-f="bogo" aria-pressed="${filters.bogo}">BOGO</button>
        <button type="button" class="filter-chip" data-f="phone" aria-pressed="${filters.phone}">Has phone</button>
        <button type="button" class="filter-chip" data-f="top20" aria-pressed="${filters.top20}">Top 20</button>
        <input id="q" type="search" placeholder="Filter name, email, or note" value="${esc(q)}">
        <span class="stat">${visible.length} shown · ${leftPage} left today on this page</span>
      </div>`;
      html += `<div class="section-h"><h2>To send, highest priority first</h2><span class="stat">Spend, then recency, then heat</span></div>`;
      if (!visible.length) html += `<p class="stat">Nothing matches these filters.</p>`;
      html += visible.map(r => renderCard(r, { done, showRank: true })).join("");

      if (scheduled.length) {
        html += `<div class="section-h"><h2>Scheduled — will send</h2><span class="stat">${scheduled.length}</span></div>`;
        html += scheduled.map(r => renderCard(r, { done, showRank: false })).join("");
      }
      if (sent.length) {
        html += `<div class="section-h"><h2>Sent — locked</h2><span class="stat">${sent.length}</span></div>`;
        html += sent.map(r => renderCard(r, { done, showRank: false })).join("");
      }
      if (dups.length) {
        html += `<details class="more"><summary>On another list — don't send (${dups.length})</summary>`;
        html += dups.map(r => renderCard(r, { done, showRank: false })).join("");
        html += `</details>`;
      }
      if (held.length || heldHtml) {
        const n = held.length + (heldHtml ? 1 : 0);
        html += `<details class="more" id="held-wrap"><summary>Held — not compose rows</summary>`;
        html += held.map(r => renderCard(r, { done, showRank: false })).join("");
        if (heldHtml) html += `<div id="held-inner"></div>`;
        html += `</details>`;
      }
      if (answered && (answered.rows || []).length) {
        const rs = answered.rows;
        html += `<details class="more"><summary>Already talked / answered (${rs.length})</summary><table><thead><tr><th>Name</th><th>Email</th><th>Last message</th><th>Note</th></tr></thead><tbody>`;
        html += rs.map(r => `<tr><td>${esc(r.name)}</td><td>${esc(r.email || "")}</td><td>${esc(r.last || "")}</td><td>${esc(r.gist || "")}</td></tr>`).join("");
        html += `</tbody></table></details>`;
      }
      if (forecast) {
        html += `<details class="more"><summary>Weighted forecast (not cash)</summary><div id="forecast-panel"></div></details>`;
      }
      app.innerHTML = html;
      if (heldHtml) {
        const inner = document.getElementById("held-inner");
        if (inner) inner.innerHTML = heldHtml;
      }
      if (forecast && opts.renderForecast) {
        const fp = document.getElementById("forecast-panel");
        if (fp) opts.renderForecast(fp, forecast);
      } else if (forecast) {
        const fp = document.getElementById("forecast-panel");
        if (fp) {
          fp.innerHTML = `<p>Likely if already emailed: $${Number(forecast.sent_likely || 0).toLocaleString()} · Pipeline likely: $${Number(forecast.pipe_likely || 0).toLocaleString()} · With referrals likely: $${Number(forecast.with_ref_likely || 0).toLocaleString()}</p>`;
        }
      }
      const qEl = document.getElementById("q");
      if (qEl) {
        qEl.addEventListener("input", ev => { q = ev.target.value; render(); });
        try { const s=qEl.selectionStart,e2=qEl.selectionEnd; qEl.value=q; if(document.activeElement===qEl){qEl.setSelectionRange(s,e2);} } catch (e) {}
      }
      app.querySelectorAll(".filter-chip").forEach(btn => {
        btn.onclick = () => {
          const f = btn.dataset.f;
          filters[f] = !filters[f];
          render();
        };
      });
      bindChecks(app, lsKey, render);
    }

    render();
    window.addEventListener("storage", ev => {
      if (ev.key === SHARED_LS_KEY || ev.key === lsKey) render();
    });
  }

  function mountHub(opts) {
    const el = document.getElementById(opts.mountId || "next10");
    if (!el) return;
    const counts = document.getElementById(opts.countsId || "sticky-counts");
    function go() {
      const done = loadMergedDone(opts.lsKey);
      const rows = indexRows().slice().sort(sortPriority);
      const left = rows.filter(r => !isStoredDone(done, r));
      if (counts) {
        counts.innerHTML = `
          <div class="tile"><div class="k">Left on all lists</div><div class="v">${left.length}</div><div class="s">updates when a Done box is checked on any page</div></div>`;
      }
      const top = left.slice(0, 10);
      top.forEach((r, i) => { r.rank = i + 1; });
      const labels = { mobile: "Mobile gift", farm: "Farm visits", mommy: "Mommy & Me", interest: "Interest forms", shout: "'Stead Shouts", interview: "Interviews" };
      el.innerHTML = top.map(r => renderCard(r, { done, showRank: true, srcLabel: ({ mobile: "Mobile gift", farm: "Farm visits", mommy: "Mommy & Me", interest: "Interest forms", shout: "'Stead Shouts", interview: "Interviews", partner: "Partners" }[r.page] || r.page) })).join("")
        || `<p class="stat">No unsent rows left across the lists.</p>`;
      bindChecks(el, opts.lsKey || "holiday-gold-hub-done-v1", go);
    }
    go();
    window.addEventListener("storage", ev => {
      if (ev.key === SHARED_LS_KEY) go();
    });
  }

  root.HolidayGoldUI = { mount, mountHub, gmailCompose, SHARED_LS_KEY, sortPriority, isCompose };
})(window);
