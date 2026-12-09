/* Live leaderboard (Supabase). The page only ever calls three functions in the database:
   submit_score (keeps each player's BEST score), top_scores (rank, name, points) and my_rank (this device's own rank).
   A player is an anonymous id this browser remembers (rk_pid); the shown name is the one the player types after a game.
   No emails, no accounts. If the service can't be reached the page still works, it just can't show the board. */
(function () {
  "use strict";
  const C = window.CONTENT || {}, L = C.lb || {};
  const ENABLED = !!(L.url && L.key);
  const store = {
    get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} },
    del: k => { try { localStorage.removeItem(k); } catch (e) {} }
  };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const uuid = () => (window.crypto && crypto.randomUUID ? crypto.randomUUID()
    : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, c => { const r = Math.random() * 16 | 0; return (c === "x" ? r : (r & 3 | 8)).toString(16); }));

  let pid = store.get("rk_pid"); if (!pid) { pid = uuid(); store.set("rk_pid", pid); }

  const rpc = (fn, body) => fetch(L.url + "/rest/v1/rpc/" + fn, {
    method: "POST",
    headers: { apikey: L.key, Authorization: "Bearer " + L.key, "Content-Type": "application/json" },
    body: JSON.stringify(body)
  }).then(r => { if (!r.ok) throw new Error("HTTP " + r.status); return r.text(); }).then(t => (t ? JSON.parse(t) : null));

  /* ---- state shared with the page ---- */
  let cache = { rows: [], me: null, est: null, loaded: false, error: false }, listeners = [], timer = 0, seq = 0;
  const state = () => cache;
  const onChange = fn => listeners.push(fn);
  const notify = () => listeners.forEach(fn => { try { fn(cache); } catch (e) {} });

  const cleanName = n => String(n || "").replace(/[\u0000-\u001f<>]/g, "").replace(/\s+/g, " ").trim().slice(0, 24);
  /* names that pass as Sachin Tendulkar's family or Shubman Gill are refused (see nameguard.js); a saved name that breaks the rule is treated as no name */
  const isBlocked = n => !!(window.RK_NAMEGUARD && window.RK_NAMEGUARD.blocked(n));
  const getName = () => { const n = cleanName(store.get("rk_name")); return isBlocked(n) ? "" : n; };
  const setName = n => { n = cleanName(n); if (isBlocked(n)) return ""; if (n) store.set("rk_name", n); return n; };
  const seedName = n => { n = cleanName(n); if (n && !isBlocked(n) && !getName()) store.set("rk_name", n); return getName(); };   // fills the name only if the player has none yet
  /* the player changed their name somewhere on the page: if they are already on the board, send the new name with their best score */
  let renameT = 0;
  const renameIfPosted = name => {
    clearTimeout(renameT);
    renameT = setTimeout(() => { name = cleanName(name); if (!ENABLED || !name || !cache.me) return; submit(cache.me.score, name).catch(() => {}); }, 900);
  };

  /* Reads the board and this player's rank. The two reads are independent (one failing never hides the other), and a slow answer that
     started before a newer one can never overwrite it (seq). If this player has no row yet but holds a score on this device, the rank that
     score WOULD have is shown as an estimate (rank_for_score), so the card is never blank. */
  let running = null, again = false;
  async function refresh() {
    if (!ENABLED) return cache;
    if (running) { again = true; await running; return cache; }       // a read is already in flight: wait for it and for one fresh read after it
    running = (async () => { do { again = false; await readOnce(); } while (again); })().finally(() => { running = null; });
    await running;
    return cache;
  }
  async function readOnce() {
    const my = ++seq;
    try {
      await flushPending().catch(() => {});
      const [a, b] = await Promise.allSettled([rpc("top_scores", { p_limit: 25 }), rpc("my_rank", { p_player: pid })]);
      if (my !== seq) return cache;
      const rows = a.status === "fulfilled" ? (a.value || []).map(r => ({ rank: +r.rank, name: String(r.name), score: +r.score })) : cache.rows;
      let me = b.status === "fulfilled" ? (b.value && b.value[0] ? { rank: +b.value[0].rank, score: +b.value[0].score } : null) : cache.me;
      let est = null;
      if (!me && b.status === "fulfilled" && localBest() > 0) {
        try { const e = await rpc("rank_for_score", { p_score: localBest() }); if (e != null && !isNaN(+e)) est = { rank: +e, score: localBest() }; } catch (x) {}
      }
      const bad = a.status !== "fulfilled" && b.status !== "fulfilled";
      const next = { rows, me, est, loaded: true, error: bad ? !rows.length : false };
      if (JSON.stringify(next) !== JSON.stringify(cache)) { cache = next; notify(); }
    } catch (e) {
      if (!cache.loaded || !cache.error) { cache = Object.assign({}, cache, { loaded: true, error: !cache.rows.length }); notify(); }
    }
  }

  /* a score that could not be sent (offline, service busy) waits here and goes out on the next refresh */
  async function flushPending() {
    let p = null; try { p = JSON.parse(store.get("rk_pend") || "null"); } catch (e) {}
    if (!p || !p.name || !(p.score > 0)) return;
    await rpc("submit_score", { p_player: pid, p_name: p.name, p_score: p.score });
    store.del("rk_pend");
  }

  async function submit(score, name) {
    name = cleanName(name); score = Math.round(+score);
    if (!ENABLED) throw new Error("off");
    if (!name) throw new Error("name");
    if (isBlocked(name)) throw new Error("blocked");
    if (!(score > 0)) throw new Error("score");
    if (score > 1080 || score % 10) throw new Error("score");          // the best possible innings is 108 runs = 1080 points, always in steps of 10
    store.set("rk_name", name);
    try { await rpc("submit_score", { p_player: pid, p_name: name, p_score: score }); store.del("rk_pend"); }
    catch (e) { store.set("rk_pend", JSON.stringify({ name, score })); throw e; }
    await refresh();
    return cache.me;
  }

  /* the best score this device already holds (played earlier, e.g. before the live board) is sent once the player has a name, so rank and score always agree */
  const localBest = () => parseInt(store.get("rk_best_sort"), 10) || 0;
  async function syncLocalBest() {
    const b = localBest(), n = getName();
    if (!ENABLED || !b || !n || cache.me || !cache.loaded || cache.error) return;
    try { await submit(b, n); } catch (e) {}
  }
  onChange(() => { syncLocalBest(); });

  function start() {
    if (!ENABLED) return;
    refresh();
    clearInterval(timer);
    timer = setInterval(() => { if (!document.hidden) refresh(); }, 15000);
    document.addEventListener("visibilitychange", () => { if (!document.hidden) refresh(); });
  }

  /* ---- the name box on a game's result screen ---- */
  function attach(root, o) {
    const top = root && root.querySelector(".res-top");
    if (!ENABLED || !top || !(o && o.pts > 0)) return;
    const box = document.createElement("div"); box.className = "lb-post"; top.insertAdjacentElement("afterend", box);
    const bestLine = () => { const m = cache.me; return m ? `You’re <b>#${m.rank}</b> with a best of <b>${m.score.toLocaleString("en-US")}</b> points.` : ""; };

    function form(prefill, err) {
      box.innerHTML = `<p class="lb-k">Put your score on the leaderboard</p>
        <form class="lb-form" novalidate><input type="text" maxlength="24" autocomplete="nickname" placeholder="Your name" aria-label="Your name for the leaderboard" value="${esc(prefill || "")}"><button class="btn btn-primary" type="submit">Post my score</button></form>
        <p class="lb-err" ${err ? "" : "hidden"}>${esc(err || "")}</p><p class="lb-n">Only your name and your best score are shown.</p>`;
      const f = box.querySelector("form"), inp = box.querySelector("input");
      f.addEventListener("submit", e => { e.preventDefault(); const n = cleanName(inp.value); if (!n) { form("", "Enter a name to appear on the board."); box.querySelector("input").focus(); return; } if (isBlocked(n)) { form("", window.RK_NAMEGUARD.message); box.querySelector("input").focus(); return; } post(n); });
      if (!prefill) setTimeout(() => { try { inp.focus({ preventScroll: true }); } catch (e) {} }, 60);
    }
    function done(name) {
      const m = cache.me, inTop = !!(m && m.rank <= 25), t = cache.rows.length >= 25 ? cache.rows[24].score : 0;
      const line = !m ? "Your score is posted."
        : inTop ? bestLine()
        : `You’re <b>#${m.rank}</b> with a best of <b>${m.score.toLocaleString("en-US")}</b> points. Beat <b>${t.toLocaleString("en-US")}</b> to get on the board.`;
      box.innerHTML = `<p class="lb-k">${inTop ? "On the leaderboard as" : "Playing as"} <b>${esc(name)}</b></p><p class="lb-s">${line}</p><button class="linkish" type="button" data-chg>Change name</button>`;
      box.querySelector("[data-chg]").addEventListener("click", () => form(name));
    }
    async function post(name) {
      box.innerHTML = `<p class="lb-k">Posting your score…</p>`;
      try { await submit(Math.max(o.pts, localBest()), name); done(name); }
      catch (e) { box.innerHTML = `<p class="lb-k">Couldn’t reach the leaderboard just now.</p><p class="lb-s">Your score is saved on this device and will be posted automatically.</p><button class="linkish" type="button" data-retry>Try again</button>`; box.querySelector("[data-retry]").addEventListener("click", () => post(name)); }
    }
    const saved = getName();
    if (saved) post(saved); else form("");
  }

  /* a name typed in the oath form but not yet submitted: kept as "First L." so the game's name box can open filled (never the email, never the full last name) */
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const setDraft = (first, last) => { first = cleanName(first).split(" ")[0]; last = cleanName(last); if (isBlocked(first) || isBlocked(last) || isBlocked(first + " " + last)) { store.del("rk_draft"); return; } const d = first ? cap(first) + (last ? " " + last.charAt(0).toUpperCase() + "." : "") : ""; if (d) store.set("rk_draft", d); else store.del("rk_draft"); };
  const getDraft = () => cleanName(store.get("rk_draft"));

  window.RK_LB = { enabled: ENABLED, setDraft, draft: getDraft, state, onChange, refresh, start, submit, attach, name: getName, setName, seedName, renameIfPosted, playerId: () => pid };
})();
