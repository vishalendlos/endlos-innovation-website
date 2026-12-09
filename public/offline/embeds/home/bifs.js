/* Bin it for six: Alok's photo-real cricket game (it lives in /bifs) played full screen in a frame.
   The frame plays the innings and posts the finished innings back; this turns it into our normal result screen
   (stars, points, "Good to know", share card). The intro and 3-2-1 countdown come from play.js as for every game.
   Nothing here talks to a server: the game's own leaderboard / Supabase code is not part of the site. */
(function () {
  "use strict";
  const G = (window.GAMES = window.GAMES || {});
  const BASE = "bifs/";

  /* start downloading the stadium while the intro is on screen, so the innings begins at once */
  let warmed = false;
  function preload() {
    if (warmed) return; warmed = true;
    const A = window.BIFS_ASSETS; if (!A) return;
    const small = Math.min(innerWidth, innerHeight) * (devicePixelRatio || 1) < 900;
    const urls = [BASE + "assets/game/" + (small ? "plate-sm.webp" : "plate.webp")];
    Object.keys(A.bat.sets).forEach(s => A.bat.sets[s].forEach(f => urls.push(BASE + "assets/game/" + f)));
    ["run", "deliver"].forEach(s => A.bowl[s].frames.forEach(f => urls.push(BASE + "assets/game/" + f)));
    Object.keys(A.bins.sets).forEach(k => A.bins.sets[k].frames.forEach(f => urls.push(BASE + "assets/game/" + f)));
    urls.forEach(u => { const i = new Image(); i.decoding = "async"; i.src = u; });
  }
  window.RK_BIFS = { preload };

  function mount(el, api) {
    const fr = document.createElement("iframe");
    fr.className = "bifs-frame"; fr.src = BASE + "play.html?v=2"; fr.title = "Bin it for six";
    fr.setAttribute("allow", "autoplay; fullscreen");
    document.body.appendChild(fr); document.body.classList.add("bifs-on");
    let finished = false;

    function teardown() { window.removeEventListener("message", onMsg); fr.remove(); document.body.classList.remove("bifs-on"); }

    function finish(s) {
      if (finished) return; finished = true; teardown();
      const runs = Math.max(0, Math.min(s.runs | 0, 108)), pts = runs * 10;                     // 1 run = 10 points on the ladder
      let best = 0, cur = 0; (s.results || []).forEach(r => { if (r === 6) { cur++; best = Math.max(best, cur); } else cur = 0; });
      const learn = (s.wrong || []).slice(0, 3).map(w => ({ img: BASE + "assets/items/" + w.id + ".webp", t: w.name + " → " + w.binName + " bin" }));
      if (window.RK_FX) window.RK_FX.pts = pts;                      // play.js reads this when it builds the result
      api.done({
        stars: runs >= 48 ? 3 : runs >= 28 ? 2 : 1,
        title: runs >= 48 ? "What a super over!" : runs >= 28 ? "Nice over." : "Good start. Have another go?",
        big: runs + " runs", sub: "off " + (s.balls || 12) + " balls", score: runs + " runs",
        chips: best >= 2 ? ["Best streak " + best] : [], learn
      });
    }

    function onMsg(e) {
      if (e.source !== fr.contentWindow) return;
      const d = e.data; if (!d || d.bifs !== true) return;
      if (d.type === "end" && d.summary) finish(d.summary);
      else if (d.type === "close") { const c = document.querySelector(".sheet-close"); if (c) c.click(); else teardown(); }
      else if (d.type === "ready") { try { fr.contentWindow.focus(); } catch (err) {} }
    }
    window.addEventListener("message", onMsg);
    fr.addEventListener("load", () => { try { fr.contentWindow.focus(); } catch (err) {} });

    return teardown;                                                // the sheet's close button / "another game" calls this
  }

  G.sort = { name: "Bin it for six", desc: "Swipe or use the arrow keys. Time it for a six.", icon: "🏏", mount };
})();
