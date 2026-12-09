/* Collectible cards (canvas, 1080x1350, ready to post). Two cards share one frame: Sachin (approved cut-out, assets/sachin.webp),
   the #ImWithSachin badge (assets/badge.png) and the green footer strip.
   - make(rec, C): the pledge card, drawn when someone takes the oath. Returns a PNG data URL.
   - score(o):     the score card for a game ({ game, pts, name, chips[] }). Returns { blob, url }. */
(function () {
  "use strict";
  const INK = "#000000", GREEN = "#1DC797", BLUE = "#005DFF", MUTE = "#3a4452";
  const W = 1080, H = 1350, X = 70, Y = 60, CW = 940, CH = 1190, R = 64, TOP = 780;
  const img = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });
  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  const spaced = (c, px, fn) => { try { c.letterSpacing = px + "px"; } catch (e) {} fn(); try { c.letterSpacing = "0px"; } catch (e) {} };

  async function start() {
    try { await Promise.all(["800 150px Poppins", "800 84px Poppins", "800 52px Poppins", "600 44px Poppins", "700 34px Poppins", "800 34px Poppins", "800 32px Poppins", "600 30px Poppins", "800 30px Poppins", "800 26px Poppins", "600 24px Poppins"].map(f => document.fonts.load(f))); } catch (e) {}
    const cv = document.createElement("canvas"); cv.width = W; cv.height = H;
    const c = cv.getContext("2d"), F = f => (c.font = f + ", Arial, sans-serif");
    return { cv, c, F };
  }

  /* The badge artwork (assets/badge-src.webp) with its centre re-drawn: a smaller circle and a bigger recykal mark. Built once, then reused. */
  let badgeCache = null;
  async function recykalBadge() {
    if (badgeCache) return badgeCache;
    const src = await img("assets/badge-src.webp"); if (!src) return null;
    const S = src.naturalWidth, k = S / 1254, cv = document.createElement("canvas"); cv.width = cv.height = S;
    const c = cv.getContext("2d"), cx = 625 * k, cy = 532 * k;
    c.drawImage(src, 0, 0);
    c.fillStyle = "rgb(203,242,226)"; c.beginPath(); c.arc(cx, cy, 362 * k, 0, 7); c.fill();                       // clear the old centre
    c.fillStyle = "#fff"; c.beginPath(); c.arc(cx, cy, 300 * k, 0, 7); c.fill();
    c.strokeStyle = "rgb(15,169,93)"; c.lineWidth = 6 * k; c.stroke();
    c.fillStyle = "rgb(0,75,251)";
    for (let i = 0; i < 4; i++) { const sx = cx + (i - 1.5) * 92 * k, sy = cy - 212 * k, R = 30 * k; c.beginPath(); for (let j = 0; j < 10; j++) { const a = -Math.PI / 2 + j * Math.PI / 5, r = j % 2 ? R * .45 : R; c.lineTo(sx + Math.cos(a) * r, sy + Math.sin(a) * r); } c.closePath(); c.fill(); }
    const logo = await img("assets/recykal-logo.png");
    if (logo) { const w = 620 * k, h = w * logo.naturalHeight / logo.naturalWidth; c.drawImage(logo, cx - w / 2, cy + 28 * k - h / 2, w, h); }
    return (badgeCache = cv);
  }

  /* the shared top half: page colour, black offset shadow, white card, photo panel, photo, logo, badge */
  async function frame(c, F) {
    c.fillStyle = "#F2F6FF"; c.fillRect(0, 0, W, H);
    c.fillStyle = INK; rr(c, X + 18, Y + 18, CW, CH, R); c.fill();                 // offset block shadow
    c.save(); rr(c, X, Y, CW, CH, R); c.clip();
    c.fillStyle = "#fff"; c.fillRect(X, Y, CW, CH);
    const g = c.createLinearGradient(0, Y, 0, TOP); g.addColorStop(0, "#F2F6FF"); g.addColorStop(1, "#E8F0FF");
    c.fillStyle = g; c.fillRect(X, Y, CW, TOP - Y);
    const p = await img("assets/sachin.webp");                                     // head to waist
    if (p) { const w = 700, h = w * p.naturalHeight / p.naturalWidth; c.save(); c.beginPath(); c.rect(X, Y, CW, TOP - Y); c.clip(); c.drawImage(p, X + CW / 2 - w / 2, 120, w, h); c.restore(); }
    c.restore();
    c.strokeStyle = INK; c.lineWidth = 6; rr(c, X, Y, CW, CH, R); c.stroke();
    c.fillStyle = INK; c.fillRect(X, TOP - 3, CW, 6);
    const logo = await img("assets/recykal-logo.png");                              // wordmark only: the top 238px of the file, without the tagline
    const LY = Y + 52, LH = 238 * 190 / 1024;
    if (logo) { const h = 190 * logo.naturalHeight / logo.naturalWidth; c.drawImage(logo, X + 44, LY + LH / 2 - h / 2, 190, h); }
    // the cross is drawn (not typed) so it sits exactly on the wordmark's middle line; "Sachin" shares the wordmark's baseline
    const mid = LY + LH / 2, base = LY + 172 * 190 / 1024;
    c.strokeStyle = INK; c.lineWidth = 5; c.lineCap = "round"; c.beginPath(); c.moveTo(X + 264, mid - 8); c.lineTo(X + 280, mid + 8); c.moveTo(X + 280, mid - 8); c.lineTo(X + 264, mid + 8); c.stroke();
    F("700 34px Poppins"); c.fillStyle = INK; c.fillText("Sachin", X + 296, base);
    const badge = await recykalBadge();                                           // the recykal badge: standard on every card
    if (badge) { const bw = 297, bh = bw * badge.height / badge.width; c.drawImage(badge, X + CW - bw - 36, Y + 30, bw, bh); }
  }
  function strip(c, F, left, right) {
    c.save(); rr(c, X, Y, CW, CH, R); c.clip(); c.fillStyle = GREEN; c.fillRect(X, Y + CH - 110, CW, 110); c.restore();
    F("800 32px Poppins"); c.fillStyle = INK; c.textAlign = "left"; c.fillText(left, X + 50, Y + CH - 42);
    F("600 24px Poppins"); c.textAlign = "right"; c.fillText(right, X + CW - 44, Y + CH - 44); c.textAlign = "left";
  }
  const label = (c, F, t) => { F("800 26px Poppins"); c.fillStyle = BLUE; spaced(c, 5, () => c.fillText(t, X + 50, TOP + 66)); };

  /* the pledge card */
  async function make(rec, C) {
    const { cv, c, F } = await start();
    const lines = (C.oath && C.oath.lines) || [1, 2, 3, 4];
    await frame(c, F);
    label(c, F, "BEHAVIOURAL CHANGE MISSION");
    const name = `${rec.first} ${rec.last}`; let s = 92; do { F(`800 ${s}px Poppins`); s -= 4; } while (c.measureText(name).width > CW - 100 && s > 40);
    c.fillStyle = INK; c.fillText(name, X + 50, TOP + 165);
    const no = String(rec.id).replace("RYK-2026-", "SRT-");
    F("600 30px Poppins"); c.fillStyle = MUTE; c.fillText("Member no. ", X + 50, TOP + 220);
    const mw = c.measureText("Member no. ").width; F("800 30px Poppins"); c.fillStyle = INK; c.fillText(no, X + 50 + mw, TOP + 220);
    const iw = c.measureText(no).width; F("600 30px Poppins"); c.fillStyle = MUTE; c.fillText(` · ${lines.length} of ${lines.length} pledges`, X + 50 + mw + iw, TOP + 220);
    lines.forEach((_, i) => { const bx = X + 50 + i * 76, by = TOP + 250; c.fillStyle = GREEN; rr(c, bx, by, 60, 60, 14); c.fill(); c.strokeStyle = INK; c.lineWidth = 8; c.lineCap = "round"; c.lineJoin = "round"; c.beginPath(); c.moveTo(bx + 15, by + 31); c.lineTo(bx + 26, by + 42); c.lineTo(bx + 46, by + 19); c.stroke(); });
    strip(c, F, "#SachinWithRecykal", "One billion responsible choices");
    try { return cv.toDataURL("image/png"); } catch (e) { return ""; }
  }

  /* the score card: who scored, how many points, in which game */
  async function score(o) {
    const { cv, c, F } = await start();
    await frame(c, F);
    const who = (o.name || "").trim() || "You";
    // game name, as a tilted sticker on the photo
    const gt = String(o.game); F("800 34px Poppins"); const gw = c.measureText(gt).width + 56;
    c.save(); c.translate(X + 36, TOP - 92); c.rotate(-0.07); c.fillStyle = GREEN; rr(c, 0, 0, gw, 62, 31); c.fill(); c.lineWidth = 5; c.strokeStyle = INK; c.stroke();
    c.fillStyle = INK; F("800 34px Poppins"); c.fillText(gt, 28, 43); c.restore();
    label(c, F, "BEHAVIOURAL CHANGE MISSION");
    const empty = !(+o.pts > 0);
    const line = empty ? (who === "You" ? "Your score" : `${who}’s score`) : `${who} scored`; let s = 52; do { F(`800 ${s}px Poppins`); s -= 2; } while (c.measureText(line).width > CW - 100 && s > 30);
    c.fillStyle = INK; c.fillText(line, X + 50, TOP + 126);
    const pts = empty ? "—" : String(o.pts); F("800 150px Poppins"); c.fillStyle = empty ? INK : BLUE; c.fillText(pts, X + 50, TOP + 262);
    const pw = c.measureText(pts).width; F("600 44px Poppins"); c.fillStyle = MUTE; c.fillText(empty ? "play to get your score" : "points", X + 50 + pw + 22, TOP + 262);
    // "Take the challenge!" pill, then any extras (e.g. best streak) in black
    const pills = [{ t: "Take the challenge!", bg: GREEN, fg: INK }].concat((o.chips || []).map(t => ({ t, bg: INK, fg: "#fff" })));
    F("800 30px Poppins"); let px = X + 50; const py = TOP + 290;
    pills.forEach(p => { const w = c.measureText(p.t).width + 50; c.fillStyle = p.bg; rr(c, px, py, w, 56, 28); c.fill(); c.fillStyle = p.fg; c.fillText(p.t, px + 25, py + 38); px += w + 16; });
    strip(c, F, "Think you can beat me?", "#SachinWithRecykal");
    const blob = await new Promise(r => { try { cv.toBlob(r, "image/png"); } catch (e) { r(null); } });
    return blob ? { blob, url: URL.createObjectURL(blob) } : null;
  }

  window.RK_CARD = { make, score };
})();
