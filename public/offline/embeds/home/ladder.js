/* The score ladder: a leaderboard-style view with NO players, NO counts and NO live data.
   Rows are fixed levels with target scores. A visitor's level comes from the best score they have set in each of the
   the game (already saved on their own device as rk_best_<game>). Nothing is sent or stored online, so it always
   makes sense whether one person or a million play, and it never reveals turnout. */
(function () {
  "use strict";
  const LEVELS = [
    { n: "Rookie", at: 0 },
    { n: "Net bowler", at: 80 },
    { n: "Club player", at: 200 },
    { n: "State player", at: 340 },
    { n: "Pro", at: 480 },
    { n: "Star", at: 620 },
    { n: "Captain", at: 760 },
    { n: "Legend", at: 900 }
  ];
  const KEYS = ["sort"];
  const best = k => { try { return parseInt(localStorage.getItem("rk_best_" + k), 10) || 0; } catch (e) { return 0; } };
  const total = () => KEYS.reduce((a, k) => a + best(k), 0);
  const indexOf = t => { let i = 0; LEVELS.forEach((l, n) => { if (t >= l.at) i = n; }); return i; };
  function info(t) {
    t = t == null ? total() : t;
    const i = indexOf(t), next = LEVELS[i + 1] || null;
    return { total: t, i, cur: LEVELS[i], next, toNext: next ? next.at - t : 0, played: t > 0 };
  }
  const nextLine = f => (f.next ? `${f.toNext} points to ${f.next.n}` : "Top of the ladder");

  /* a slim strip for the game picker */
  function strip() {
    const f = info();
    return `<button class="lvl-strip" type="button" data-ladder>
      <span class="lvl-badge">${f.i + 1}</span>
      <span class="lvl-txt"><b>${f.played ? "Your level: " + f.cur.n : "Climb the ladder"}</b><small>${f.played ? nextLine(f) : "Play a game to set your level"}</small></span>
      <span class="lvl-go">View ladder →</span></button>`;
  }

  /* one line for the result screen; before/after are the combined totals around this game */
  function resultLine(before, after) {
    const a = info(after), up = a.i > indexOf(before);
    return `<button class="lvl-line ${up ? "up" : ""}" type="button" data-ladder>
      <span class="lvl-badge">${a.i + 1}</span>
      <span class="lvl-txt"><b>${up ? "New level: " + a.cur.n + "!" : "Level: " + a.cur.n}</b><small>${nextLine(a)}</small></span>
      <span class="lvl-go">See the ladder →</span></button>`;
  }

  /* the ladder as reusable parts: podium (top three levels), the rest as a list, and a "You" card */
  function parts() {
    const f = info(), top = LEVELS.length;
    const rank = i => top - i;                        // Legend is rank 1
    const chip = i => (i === f.i ? `<span class="lad-chip">You are here</span>` : i < f.i ? `<span class="lad-done">Reached</span>` : "");
    const pod = (i, cls) => `<div class="pod ${cls} ${i === f.i ? "me" : ""} ${i < f.i ? "done" : ""}">
        <span class="pod-n">${rank(i)}</span><b>${LEVELS[i].n}</b><small>${LEVELS[i].at} pts</small>${chip(i)}</div>`;
    const rows = [];
    for (let i = top - 4; i >= 0; i--) {
      rows.push(`<li class="${i === f.i ? "me" : ""} ${i < f.i ? "done" : ""}"><span class="r">${rank(i)}</span><b>${LEVELS[i].n}</b>${chip(i)}<span class="p">${LEVELS[i].at ? LEVELS[i].at + " pts" : "Start"}</span></li>`);
    }
    return { f,
      podium: `<div class="podium">${pod(top - 2, "second")}${pod(top - 1, "first")}${pod(top - 3, "third")}</div>`,
      list: `<ol class="lad-list">${rows.join("")}</ol>`,
      you: `<div class="lad-you">
        <span class="lvl-badge big">${f.i + 1}</span>
        <span class="lvl-txt"><b>You · ${f.cur.n}</b><small>${f.played ? nextLine(f) : "Play to set your rank"}</small></span>
        <button class="btn btn-primary" type="button" data-playnow>${f.played ? "Play again" : "Play a game"}</button>
      </div>` };
  }
  const NOTE = `<p class="lad-note">Saved on this device. It adds up your best score in Bin it for six.</p>`;
  function sheet() {
    const p = parts();
    return `<div class="lad">
      <span class="lad-pill">Climb the ladder</span>
      <h2 class="lad-h">The ladder</h2>
      <p class="lad-sub">Your best score in each game adds up. Every level is a target to reach.</p>
      ${p.podium}${p.list}${p.you}${NOTE}
    </div>`;
  }
  /* the leaderboard section on the page: you and your next target on the left, the ladder on the right */
  function fold() { const p = parts(); return { left: p.you + NOTE, right: p.podium + p.list }; }

  /* the leaderboard section: a podium for the top three, then the rest of the top 25, plus a card for the visitor.
     It shows real players from the live leaderboard service (see lb.js). */
  const GN = { sort: "Bin it for six" };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fmt = n => n.toLocaleString("en-US");
  const ini = n => String(n).replace(/[^A-Za-z ]/g, "").split(" ").filter(Boolean).map(w => w[0]).join("").slice(0, 2).toUpperCase() || "Y";
  /* the live board: real players from the leaderboard service (see lb.js), top 25, best score each */
  function board() {
    const LB = window.RK_LB, S = LB ? LB.state() : { rows: [], me: null, loaded: false, error: false };
    const rows = S.rows, me = S.me, tot = total(), est = !me && tot ? S.est : null;
    const nm = (LB && LB.name()) || "You";
    const mine = p => !!(me && p.rank === me.rank);
    const col = (p, i, cls) => p
      ? `<div class="lb2-col ${cls} ${mine(p) ? "me" : ""}"><span class="lb2-av">${esc(ini(p.name))}</span><b>${esc(p.name)}</b><small>${fmt(p.score)}</small><div class="lb2-bar"><i>${i + 1}</i></div></div>`
      : `<div class="lb2-col ${cls} empty"><span class="lb2-av">?</span><b>&ndash;</b><small>&nbsp;</small><div class="lb2-bar"><i>${i + 1}</i></div></div>`;
    const row = p => `<tr class="${mine(p) ? "cur" : ""}"><td class="n">${p.rank}</td><td><span class="lb2-pl"><span class="lb2-av sm">${esc(ini(p.name))}</span><b>${esc(p.name)}</b>${mine(p) ? '<em class="lb2-you">You</em>' : ""}</span></td><td class="sc">${fmt(p.score)}</td></tr>`;
    const rest = rows.slice(3).map(row).join("");
    const empty = !rows.length
      ? `<p class="lb2-empty">${!S.loaded ? "Loading the leaderboard…" : S.error ? "Couldn’t load the leaderboard just now. It will try again." : "No scores yet. Be the first on the board."}</p>` : "";
    const goal = me && me.rank === 1 ? "You are on top of the board" : rows.length ? `Score ${fmt(rows[0].score + (me && me.score >= rows[0].score ? 1 : 0))} to reach the top` : "Be the first on the board";
    const shownScore = me ? me.score : tot;
    const sub = me ? "Rank #" + me.rank : est ? "Rank #" + est.rank : tot ? "Play once to get ranked" : "Not on the board yet";
    return `<div class="lb2-board">
        <div class="lb2-head"><b>Top scorers</b><span class="lb2-tag">Live</span></div>
        <div class="lb2-pod">${col(rows[1], 1, "second")}${col(rows[0], 0, "first")}${col(rows[2], 2, "third")}</div>
        <table class="lb2-t lb2-hd"><colgroup><col style="width:46px"><col><col style="width:92px"></colgroup><thead><tr><th>#</th><th>Player</th><th class="r">Score</th></tr></thead></table>
        <div class="lb2-scroll">${empty}${rest ? `<table class="lb2-t"><colgroup><col style="width:46px"><col><col style="width:92px"></colgroup><tbody>${rest}</tbody></table>` : ""}</div>
      </div>
      <aside class="lb2-me">
        <div class="lb2-who"><span class="lb2-me-av">${esc(ini(nm))}</span><span><b>${esc(nm)}</b><small>${esc(sub)}</small></span></div>
        <dl class="lb2-stats"><div><span class="lb2-ico" aria-hidden="true">#</span><dd>${me ? "#" + me.rank : est ? "#" + est.rank : "&ndash;"}</dd><dt>Your rank</dt><small>${me ? (me.rank <= 25 ? "on the board" : "keep going") : est ? "add your name to join" : "play to get ranked"}</small></div><div><span class="lb2-ico" aria-hidden="true">&#9733;</span><dd>${shownScore ? fmt(shownScore) : "&ndash;"}</dd><dt>Your score</dt><small>${shownScore ? "points" : "no score yet"}</small></div></dl>
        <p class="lb2-goal">${esc(goal)}</p>
        <button class="btn btn-primary lb2-play" type="button" data-playnow>${tot ? "Play again" : "Play now"}</button>
        <p class="lad-note">Only your name and best score appear on the board.</p>
      </aside>`;
  }

  window.RK_LADDER = { LEVELS, total, info, strip, resultLine, sheet, fold, board };
})();
