/* Game layer: intro screen, 3-2-1 countdown, points HUD, sounds, floating "+points", star results.
   Wraps each game's mount() (bottle: stage.js/arcade.js, Bin it for six: bifs.js) without touching its rules. Loaded after stage.js, before app.js. */
(function () {
  "use strict";
  const G = window.GAMES;
  if (!G) return;
  const reduce = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const store = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
  let muted = store.get("rk_mute") === "1", ac = null;

  /* ---------- sound (tiny synth, no files) ---------- */
  function tone(f, t0, d, type, vol) {
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === "suspended") ac.resume();
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = type || "sine"; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, ac.currentTime + t0);
      g.gain.exponentialRampToValueAtTime(vol || 0.12, ac.currentTime + t0 + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + t0 + d);
      o.connect(g); g.connect(ac.destination); o.start(ac.currentTime + t0); o.stop(ac.currentTime + t0 + d + 0.05);
    } catch (e) {}
  }
  const SFX = {
    tick() { tone(520, 0, .09, "triangle", .08); },
    go() { tone(660, 0, .1, "square", .07); tone(990, .1, .22, "square", .07); },
    good() { tone(660, 0, .12, "triangle"); tone(880, .09, .16, "triangle"); },
    great() { tone(523, 0, .1, "triangle"); tone(659, .08, .1, "triangle"); tone(784, .16, .2, "triangle"); },
    soft() { tone(330, 0, .18, "sine", .08); tone(294, .12, .22, "sine", .07); },
    win() { [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .1, .24, "triangle", .1)); },
    pop() { tone(760, 0, .07, "sine", .07); }
  };
  function sfx(n) { if (!muted && SFX[n]) SFX[n](); }
  function buzz(ms) { try { if (!muted && navigator.vibrate) navigator.vibrate(ms || 18); } catch (e) {} }

  /* ---------- state of the running game ---------- */
  const FX = (window.RK_FX = {
    pts: 0, host: null, usePts: true,
    sfx, buzz,
    add(n, label) {
      if (!n) return; FX.pts += n;
      const h = FX.host; if (!h || !FX.usePts) return;
      const el = h.querySelector("[data-pts]"); if (el) { el.textContent = FX.pts; const c = el.closest(".chip"); if (c) { c.classList.remove("bump"); void c.offsetWidth; c.classList.add("bump"); } }
      const f = document.createElement("i"); f.className = "fpts"; f.textContent = "+" + n + (label ? " " + label : "");
      (h.querySelector(".hud") || h).appendChild(f); setTimeout(() => f.remove(), 1100);
    },
    good(big) { sfx(big ? "great" : "good"); buzz(big ? 30 : 16); },
    oops() { sfx("soft"); },
    shake(el) { if (reduce || !el) return; el.classList.remove("shk"); void el.offsetWidth; el.classList.add("shk"); }
  });

  /* ---------- intro art + copy ---------- */
  const INTRO = {
    sort: {
      kick: "Cricket arcade", time: "12 balls · 1 minute", line: "Waste is bowled at you. Pick the right bin as it reaches the ring.",
      steps: ["Read the waste as it is bowled", "Press ← ↑ → or swipe to its bin", "Perfect timing = six. Wrong bin = a wicket."],
      art: () => `<div class="in-bins">${["dry", "wet", "haz"].map(k => `<span><img src="bifs/assets/items/bin_${k}.webp" alt=""></span>`).join("")}</div>`
    }
  };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const bestOf = k => +(store.get("rk_best_" + k) || 0);
  /* the name box on the intro screen: shown only when the page does not know the player's name yet */
  const nameField = v => `<label class="in-name"><span>Your name</span><input type="text" maxlength="24" autocomplete="nickname" placeholder="Your name" value="${esc(v || "")}"><small>Shown on the leaderboard and on your score card.</small></label>`;
  const nameBlock = () => {
    const LB = window.RK_LB; if (!LB || !LB.enabled) return "";
    const nm = LB.name();
    return nm ? `<p class="in-as">Playing as <b>${esc(nm)}</b> · <button class="linkish" type="button" data-chname>Change</button></p>` : nameField(LB.draft ? LB.draft() : "");
  };

  function starRow(n) { return [1, 2, 3].map(i => `<svg class="star ${i <= n ? "on" : ""}" style="--d:${i * .18}s" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3 6.1 20.6l1.3-6.6L2.5 9.4l6.6-.8z"/></svg>`).join(""); }
  window.RK_STARS = starRow;

  /* ---------- wrap every game ---------- */
  Object.keys(G).forEach(k => {
    const orig = G[k].mount, I = INTRO[k]; if (!I) return;
    G[k].mount = function (el, api) {
      let killed = false, inner = null, timers = [];
      if (k === "sort" && window.RK_BIFS) window.RK_BIFS.preload();
      const later = (fn, ms) => { const t = setTimeout(fn, ms); timers.push(t); };
      el.innerHTML = `<div class="intro">
        <div class="in-art">${I.art()}</div>
        <div class="in-body">
          <p class="g-k">${esc(I.kick)} · ${esc(I.time)}</p>
          <h3>${esc(G[k].name)}</h3><p class="in-line">${esc(I.line)}</p>
          <ol class="in-steps">${I.steps.map((s, i) => `<li><b>${i + 1}</b>${esc(s)}</li>`).join("")}</ol>
          ${bestOf(k) ? `<p class="in-best">Your best: <b>${bestOf(k)}</b> pts</p>` : ""}
          ${nameBlock()}
          <button class="btn btn-primary in-go" type="button">Start <span class="arrow">→</span></button>
        </div></div>`;
      const go = el.querySelector(".in-go");
      const wireName = () => { const inp = el.querySelector(".in-name input"); if (inp) { inp.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); go.click(); } }); inp.addEventListener("input", () => { if (window.RK_NAMEGUARD) window.RK_NAMEGUARD.clear(inp); }); } };
      wireName();
      const chg = el.querySelector("[data-chname]");
      if (chg) chg.onclick = () => { el.querySelector(".in-as").outerHTML = nameField(window.RK_LB.name()); wireName(); const inp = el.querySelector(".in-name input"); inp.focus(); inp.select(); };
      go.onclick = () => {
        const LB = window.RK_LB, inp = el.querySelector(".in-name input");
        if (LB && LB.enabled && inp) {                                     // a name is needed before the first game: it becomes the one name used everywhere
          const prev = LB.name(), nm = LB.setName(inp.value);
          if (!nm) { const NGd = window.RK_NAMEGUARD; if (NGd && inp.value.trim() && NGd.blocked(inp.value)) NGd.flag(inp); else inp.classList.add("bad"); inp.focus(); return; }
          if (prev && nm !== prev) LB.renameIfPosted(nm);
        }
        sfx("pop"); begin();
      };
      function begin() {
        FX.pts = 0; FX.usePts = true;
        el.innerHTML = `<div class="hud k-${k}"><span class="chip pts" ${FX.usePts ? "" : "hidden"}><b data-pts>0</b> pts</span><button class="chip snd" type="button" aria-pressed="${muted}" aria-label="Sound">${muted ? "Sound off" : "Sound on"}</button></div><div class="gm"></div>`;
        FX.host = el; inner = el.querySelector(".gm");
        const snd = el.querySelector(".snd");
        snd.onclick = () => { muted = !muted; store.set("rk_mute", muted ? "1" : "0"); snd.textContent = muted ? "Sound off" : "Sound on"; snd.setAttribute("aria-pressed", muted); if (!muted) sfx("pop"); };
        const done = r => { r.pts = FX.pts; api.done(r); };
        const c = orig(inner, Object.assign({}, api, { done }));
        if (typeof c === "function") timers.push({ c });
      }
      return () => { killed = true; FX.host = null; timers.forEach(t => { if (t && t.c) { try { t.c(); } catch (e) {} } else clearTimeout(t); }); };
    };
  });

  /* ---------- result decoration (called from app.js) ---------- */
  window.RK_RESULT = function (k, r) {
    const stars = r.stars || 1, pts = r.pts || 0, prev = bestOf(k), isBest = pts > prev && pts > 0;
    const L = window.RK_LADDER, before = L ? L.total() : 0;       // combined best before this game, for the level line
    if (isBest) store.set("rk_best_" + k, pts);
    const lvl = L ? L.resultLine(before, L.total()) : "";
    sfx("win");
    
    const learn = (r.learn && r.learn.length) ? `<div class="learn"><p class="learn-h">Good to know</p>${r.learn.slice(0, 3).map(l => `<div class="learn-row"><img alt="" src="${l.img}"><p>${esc(l.t)}</p></div>`).join("")}</div>` : "";
    return { stars, pts, prev, isBest, learn, lvl, html: `<div class="stars" aria-label="${stars} of 3 stars">${starRow(stars)}</div>${pts ?`<p class="res-pts"><b data-count-to="${pts}">0</b><small>points</small>${isBest ? `<em>New best</em>` : prev ? `<span>Best ${prev}</span>` : ""}</p>` : ""}` };
  };
})();
