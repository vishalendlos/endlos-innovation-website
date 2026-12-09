/* Share layer: a score card image (made in card.js, 1080x1350, WhatsApp/Instagram friendly) and a challenge link that carries a game + points.
   No accounts, nothing stored online: the link only holds {game, points}. A name typed for the card appears on the image only, never in the link. */
(function () {
  "use strict";
  const C = window.CONTENT || {}, G = window.GAMES || {};
  const b64 = s => btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const unb64 = s => atob(s.replace(/-/g, "+").replace(/_/g, "/"));

  // where friends land: an explicit C.shareUrl wins; otherwise this page (any http/https host); on file:// fall back to the site
  function base() {
    if (C.shareUrl) return C.shareUrl;
    return /^https?:$/.test(location.protocol) ? location.origin + location.pathname : (C.siteUrl || "https://www.recykal.com") + "/";
  }
  function challengeUrl(k, pts) { return base() + "?c=" + b64(JSON.stringify({ g: k, s: Math.max(0, pts | 0) })); }
  function readChallenge() {
    try {
      const c = new URLSearchParams(location.search).get("c"); if (!c) return null;
      const o = JSON.parse(unb64(c)), s = Math.floor(+o.s);
      if (!G[o.g] || !(s > 0) || s > 99999) return null;      // unknown game or nonsense score: ignore
      return { g: o.g, s };
    } catch (e) { return null; }
  }

  /* opts: { game, pts, name, chips[] } -> { blob, url }  (drawn by card.js, same frame as the pledge card) */
  async function makeCard(o) { return window.RK_CARD && window.RK_CARD.score ? window.RK_CARD.score(o) : null; }

  window.RK_SHARE = { challengeUrl, readChallenge, makeCard };
})();
