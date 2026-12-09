(function () {
  'use strict';
  const C = window.CONTENT;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const store = {
    get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
    del(k) { try { localStorage.removeItem(k); } catch (e) {} }
  };
  const rnd = s => { const x = Math.sin(s) * 10000; return x - Math.floor(x); };
  const quad = (p0, c, p2, t) => { const u = 1 - t; return [u * u * p0[0] + 2 * u * t * c[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * c[1] + t * t * p2[1]]; };
  const f1 = n => Math.round(n * 10) / 10;

  const qs = new URLSearchParams(location.search);
  const review = { oath: 0, game: 0, after: "keep" };   // button wording: the first option of each list (the review picker was removed)

  if (qs.has("reset")) { store.del("rk_oath"); try { history.replaceState(null, "", location.pathname + location.hash); } catch (e) {} }   // ?reset=1 clears a saved oath
  let oathRec = store.get("rk_oath");
  const taken = () => !!oathRec;

  /* ---------- copy ---------- */
  $$("[data-c]").forEach(el => {
    const v = el.dataset.c.split(".").reduce((o, k) => (o ? o[k] : ""), C);
    if (typeof v === "string") el.textContent = v;
  });
  const paras = v => (Array.isArray(v) ? v : [v]).map(p => `<p>${esc(p)}</p>`).join("");
  if ($("#f2body")) $("#f2body").innerHTML = paras(C.fold2.body);
  if ($("#f2fix")) $("#f2fix").innerHTML = paras(C.fold2.fix);
  const binColor = { dry: "var(--dry)", wet: "var(--wet)", haz: "var(--haz)" };
  const binIco = `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 14h24l-2 26a3 3 0 0 1-3 3H17a3 3 0 0 1-3-3z"/><path d="M9 14h30M19 14v-4h10v4M20 21v15M28 21v15"/></svg>`;
  const shade = { dry: "#0047C4", wet: "#16A980", haz: "#D9404A" };
  const binSVG = (b) => `<svg class="bin-art" viewBox="0 0 140 210" aria-hidden="true">
      <ellipse cx="70" cy="203" rx="54" ry="5" fill="rgba(0,0,0,.12)"/>
      <path d="M18 54h104l-10 126a10 10 0 0 1-10 9H38a10 10 0 0 1-10-9z" fill="${binColor[b.k]}"/>
      <path d="M18 54h104l-1.4 18H19.4z" fill="${shade[b.k]}"/>
      <path d="M50 84v86M70 84v86M90 84v86" stroke="#fff" stroke-opacity=".28" stroke-width="4" stroke-linecap="round"/>
      <circle cx="42" cy="194" r="9" fill="#000000"/><circle cx="98" cy="194" r="9" fill="#000000"/><circle cx="42" cy="194" r="3" fill="#777"/><circle cx="98" cy="194" r="3" fill="#777"/>
      <g class="lid"><rect x="8" y="38" width="124" height="17" rx="7" fill="${shade[b.k]}"/><rect x="54" y="28" width="32" height="12" rx="5" fill="${shade[b.k]}"/></g>
    </svg>`;
  if ($("#bins")) { $("#bins").innerHTML = C.fold3.bins.map((b, i) => `<button class="bin rv" type="button" style="--c:${binColor[b.k]};transition-delay:${i * 90}ms" aria-label="${esc(b.t)}: ${esc(b.e)}">
      <span class="pops" aria-hidden="true">${b.e.split(/,\s*/).map((w, n) => `<i style="--n:${n};--r:${(n % 2 ? 1 : -1) * (4 + n * 3)}deg">${esc(w)}</i>`).join("")}</span>
      ${binSVG(b)}
      <span class="bin-name">${esc(b.t)}</span><span class="bin-ex">${esc(b.e)}</span></button>`).join("");
  // lids take turns opening until someone hovers or taps a bin
  (function cycle() {
    const bins = $$("#bins .bin"); let k = 0, auto = true, tmr;
    const show = n => bins.forEach((x, i) => x.classList.toggle("open", i === n));
    const run = () => { if (!auto) return; show(k); k = (k + 1) % bins.length; tmr = setTimeout(run, 2200); };
    new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); run(); } }, { threshold: .4 }).observe($("#bins"));
    bins.forEach((x, i) => {
      x.addEventListener("mouseenter", () => { auto = false; clearTimeout(tmr); show(i); });
      x.addEventListener("click", () => { auto = false; clearTimeout(tmr); x.classList.contains("open") ? show(-1) : show(i); });
    });
  })(); }
  const twoTone = t => { const w = String(t).trim().split(" "); const last = w.pop(); return `${esc(w.join(" "))} <em>${esc(last)}</em>`; };
  if ($(".fix h2 span")) $(".fix h2 span").innerHTML = twoTone(C.fold3.heading);
  window.RK = { C, esc, paras, twoTone, binColor, shade };

  function paintHeroCtas() {
    const after = taken() && review.after === "change";
    $("#ctaOathText").textContent = after ? C.oathAfterLabel : (C.oathCtaOptions[review.oath] || C.oathCtaOptions[0]);
    $("#ctaGameText").textContent = C.gameCtaOptions[review.game] || C.gameCtaOptions[0];
  }
  paintHeroCtas();
  $("#vLabel").textContent = C.video.label;
  $("#vSub").textContent = C.video.sub;
  if (C.video.thumb) { $("#vthumb").style.backgroundImage = `url("${C.video.thumb}")`; $("#vthumb").classList.add("has-img"); }
  const vlink = $("#ctaVideo");
  if (C.video.url) vlink.href = C.video.url;
  /* "Hear it from Sachin" plays in a pop-up on this page, so the visitor never leaves. A YouTube link plays in YouTube's own embedded player
     (its views and watch time count in YouTube Studio as "Embedded player"); a Google Drive link plays in Drive's preview player. Any other
     link, or a video that can't be embedded, falls back to opening in a new tab. */
  const videoEmbed = u => {
    try {
      const x = new URL(u, location.href), h = x.hostname.replace(/^www\./, "");
      let id = "";
      if (h === "youtu.be") id = x.pathname.slice(1).split("/")[0];
      else if (h.endsWith("youtube.com")) id = x.searchParams.get("v") || (x.pathname.match(/^\/(?:embed|live|shorts)\/([\w-]{6,})/) || [])[1] || "";
      if (/^[\w-]{6,}$/.test(id)) return "https://www.youtube.com/embed/" + id + "?autoplay=1&rel=0&modestbranding=1&playsinline=1";
      if (h.endsWith("instagram.com")) { const m = x.pathname.match(/^\/(?:[\w.]+\/)?(?:reel|reels|p|tv)\/([\w-]+)/); if (m) return "https://www.instagram.com/reel/" + m[1] + "/embed/"; }
      if (h === "drive.google.com") { const m = x.pathname.match(/\/file\/d\/([\w-]+)/); if (m) return "https://drive.google.com/file/d/" + m[1] + "/preview"; }
    } catch (e) {}
    return "";
  };
  let vmodal = null, vLast = null;
  const closeVideo = () => { if (!vmodal || vmodal.hidden) return; vmodal.hidden = true; $(".vframe", vmodal).innerHTML = ""; document.body.classList.remove("locked"); if (vLast) { try { vLast.focus(); } catch (e) {} } };
  function openVideo(src) {
    if (!vmodal) {
      vmodal = document.createElement("div"); vmodal.className = "vmodal"; vmodal.hidden = true;
      vmodal.setAttribute("role", "dialog"); vmodal.setAttribute("aria-modal", "true"); vmodal.setAttribute("aria-label", "Hear it from Sachin");
      vmodal.innerHTML = '<div class="vbox"><button class="vclose" type="button" aria-label="Close video">&times;</button><div class="vframe"></div></div>';
      document.body.appendChild(vmodal);
      vmodal.addEventListener("click", e => { if (e.target === vmodal || e.target.closest(".vclose")) closeVideo(); });
      document.addEventListener("keydown", e => { if (e.key === "Escape") closeVideo(); });
    }
    vLast = document.activeElement;
    $(".vbox", vmodal).classList.toggle("tall", /instagram\.com/.test(src));          // a reel is vertical: tall, narrow frame
    $(".vframe", vmodal).innerHTML = `<iframe src="${src}" title="Hear it from Sachin" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
    vmodal.hidden = false; document.body.classList.add("locked");
    try { $(".vclose", vmodal).focus(); } catch (e) {}
  }
  vlink.addEventListener("click", e => {
    if (!C.video.url) { e.preventDefault(); toast("The film link goes here once it’s on YouTube."); return; }
    const src = videoEmbed(C.video.url);
    if (src) { e.preventDefault(); openVideo(src); }
  });

  /* ---------- Media Kit: download on most devices, open in a tab on Apple ----------
     When this page sits inside another site (recykal.com), Safari on iPhone and Mac asks the visitor for permission before a download starts.
     On those devices the PDF opens in a new tab instead, where it can be read and saved. Everywhere else the button still downloads. */
  /*MK-START*/
  (function () {
    const ua = navigator.userAgent || "";
    const iOS = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    const macSafari = /Macintosh/.test(ua) && /Safari/.test(ua) && !/Chrome|Chromium|Edg|OPR|Firefox/.test(ua);
    if (!(iOS || macSafari)) return;
    $$("a[href$='media-kit.pdf']").forEach(a => { a.removeAttribute("download"); a.target = "_blank"; a.rel = "noopener"; });
  })();
  /*MK-END*/

  /* ---------- fold 2: live waste meter (65 million t a year = about 2,061 kg a second) ---------- */
  if ($("#mKg")) (function meter() {
    const PER_SEC = 65e9 / (365 * 24 * 3600), TREATED = 12 / 65, t0 = performance.now();
    const kg = $("#mKg"), tr = $("#mTr"), fmt = n => Math.round(n).toLocaleString("en-IN");
    const tick = () => { const t = (performance.now() - t0) / 1000 * PER_SEC / 1000; kg.textContent = fmt(t); tr.textContent = fmt(t * TREATED) + (Math.round(t * TREATED) === 1 ? " tonne" : " tonnes"); setTimeout(() => requestAnimationFrame(tick), 250); };
    requestAnimationFrame(tick);
  })();

  /* ---------- helpers ---------- */
  let toastT;
  function toast(msg) { const t = $("#toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), 2800); }
  /* the approved message for a share: kind = "game" | "oath", p = platform ("x" gets the short one, only "wa" keeps the bold asterisks) */
  function msgFor(kind, p, link) { let t = (p === "x" ? C.share[kind].short : C.share[kind].long).replace("{link}", link); if (p !== "wa") t = t.replace(/\*/g, ""); return t; }
  function waLink(kind, vars = {}) {
    const url = kind === "game" && vars.link ? vars.link : C.siteUrl + (kind === "game" ? "/#games" : "/#oath");
    return "https://wa.me/?text=" + encodeURIComponent(msgFor(kind, "wa", url));
  }

  /* ---------- certificate ---------- */
  let certCache = null, certBlob = null;
  async function certificate(rec) {
    if (certCache && certCache.id === rec.id) return certCache.url;
    if (window.RK_CARD) { const u = await RK_CARD.make(rec, C); certCache = { id: rec.id, url: u }; return u; }
    try { await Promise.all(["700 88px Poppins", "400 26px Poppins", "500 24px Poppins", "italic 700 26px Poppins", "600 40px Poppins"].map(f => document.fonts.load(f))); } catch (e) {}
    const W = 1600, H = 1131, cv = document.createElement("canvas"); cv.width = W; cv.height = H;
    const x = cv.getContext("2d");
    const bg = x.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, "#ffffff"); bg.addColorStop(.5, "#F5F8FF"); bg.addColorStop(1, "#DDE7FF");
    x.fillStyle = bg; x.fillRect(0, 0, W, H);
    // same top band as the pledge card
    const py = H + 20;
    const band = x.createLinearGradient(0, 0, W, 0); band.addColorStop(0, "#005DFF"); band.addColorStop(1, "#1DC797");
    x.fillStyle = band; x.fillRect(0, 0, W, 14);
    const img = new Image();
    await new Promise(r => { img.onload = r; img.onerror = r; img.src = "assets/sachin.webp"; });
    if (img.naturalWidth) { const h = H - 150, w = img.naturalWidth * h / img.naturalHeight; x.drawImage(img, W - w - 70, py - h + 30, w, h); }
    const L = 110, maxW = 820;
    const font = f => (x.font = f + " Poppins, Arial, sans-serif");
    const wrap = (text, y, lh, mw = maxW, xx = L) => { const words = text.split(" "); let line = "", n = 0; words.forEach(w => { const t = line ? line + " " + w : w; if (x.measureText(t).width > mw && line) { x.fillText(line, xx, y + n * lh); n++; line = w; } else line = t; }); if (line) { x.fillText(line, xx, y + n * lh); n++; } return n; };
    const logo = new Image();
    await new Promise(r => { logo.onload = r; logo.onerror = r; logo.src = "assets/recykal-logo.png"; });
    if (logo.naturalWidth) { const lw = 270, lh = logo.naturalHeight * lw / logo.naturalWidth; x.drawImage(logo, L, 52, lw, lh); }
    font("700 88px"); x.fillStyle = "#000000"; x.fillText(C.certificate.title, L, 290);
    x.fillStyle = "#005DFF"; x.fillRect(L, 316, 300, 3);
    font("400 26px"); x.fillStyle = "#4a5560"; x.fillText(C.certificate.intro, L, 384);
    let size = 76; const name = `${rec.first} ${rec.last}`;
    do { font(`700 ${size}px`); size -= 4; } while (x.measureText(name).width > maxW && size > 36);
    x.fillStyle = "#000000"; x.fillText(name, L, 468);
    const nw = Math.min(x.measureText(name).width, maxW); x.fillStyle = "#1DC797"; x.fillRect(L, 480, nw, 9);
    font("400 25px"); x.fillStyle = "#333";
    let y = 548; y += wrap(C.certificate.body, y, 36) * 36 + 12;
    C.oath.lines.forEach((t, i) => {
      x.fillStyle = "#000000"; x.beginPath(); x.arc(L + 14, y - 8, 15, 0, Math.PI * 2); x.fill();
      font("600 16px"); x.fillStyle = "#1DC797"; x.textAlign = "center"; x.fillText(String(i + 1), L + 14, y - 2); x.textAlign = "left";
      font("500 22px"); x.fillStyle = "#000000"; y += wrap(t, y, 31, maxW - 85, L + 46) * 31 + 12;
    });
    font("italic 700 24px"); x.fillStyle = "#005DFF"; const ly = Math.max(y + 20, H - 232); x.fillText(C.certificate.line, L, ly);
    font("italic 700 24px"); x.fillStyle = "#000000"; x.fillText("#SachinWithRecykal", L, ly + 38);
    // footer: just the pledge date
    const d = new Date(rec.date).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
    x.strokeStyle = "rgba(0,93,255,.25)"; x.lineWidth = 1.5; x.beginPath(); x.moveTo(L, H - 112); x.lineTo(L + 760, H - 112); x.stroke();
    font("600 14px"); x.fillStyle = "#005DFF"; x.fillText("PLEDGED ON", L, H - 80);
    font("600 21px"); x.fillStyle = "#000000"; x.fillText(d, L, H - 52);
    // signed by: the signature sits on the footer line, bottom right of the text column ("multiply" drops the paper background)
    const sig = new Image();
    await new Promise(r => { sig.onload = r; sig.onerror = r; sig.src = "assets/signature.webp"; });
    if (sig.naturalWidth) {
      const R = L + 760, sw = 280, sh = sig.naturalHeight * sw / sig.naturalWidth, sx = R - sw;
      // keep only the ink: paper-coloured pixels become transparent, so no grey box shows on the certificate
      const oc = document.createElement("canvas"); oc.width = Math.round(sw * 2); oc.height = Math.round(sh * 2);
      const ox = oc.getContext("2d"); ox.drawImage(sig, 0, 0, oc.width, oc.height);
      try {
        const id = ox.getImageData(0, 0, oc.width, oc.height), d = id.data;
        for (let i = 0; i < d.length; i += 4) { const lum = (d[i] + d[i + 1] + d[i + 2]) / 3; d[i + 3] = Math.max(0, Math.min(255, (225 - lum) / 100 * 255)); }
        ox.putImageData(id, 0, 0);
      } catch (e) {}
      x.drawImage(oc, sx, H - 112 - sh + 12, sw, sh);
      font("600 14px"); x.fillStyle = "#005DFF"; x.textAlign = "right"; x.fillText("SIGNED BY", R, H - 80); x.textAlign = "left";
    }
    let url; try { url = cv.toDataURL("image/png"); } catch (e) { url = ""; }
    certCache = { id: rec.id, url }; return url;
  }
  async function downloadCert() {
    if (!oathRec) return;
    const url = await certificate(oathRec);
    if (!url) { toast("Open the page from the local server to download the certificate."); return; }
    const a = document.createElement("a"); a.href = url; a.download = `SachinWithRecykal-${oathRec.first}.png`; document.body.appendChild(a); a.click(); a.remove();
  }

  const pageLink = () => C.shareUrl || (/^https?:$/.test(location.protocol) ? location.origin + location.pathname : C.siteUrl + "/");
  async function shareCert() {
    if (!oathRec) return;
    const url = await certificate(oathRec); if (!url) { toast("Open the page from the server to share the card."); return; }
    try {
      const blob = await (await fetch(url)).blob(), file = new File([blob], `SachinWithRecykal-${oathRec.first}.png`, { type: "image/png" });
      const text = msgFor("oath", "share", pageLink());
      if (navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file], text }); return; } catch (e) { if (e && e.name === "AbortError") return; } }
    } catch (e) {}
    downloadCert(); toast("Card saved. Attach it to your post.");
  }
  function copyLink() { const u = pageLink(); (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(() => toast("Link copied."), () => toast(u)); }

  /* ---------- sharing a card: one block and one action, used after the oath and in the challenge fold ---------- */
  const SHARE_ICO = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 10.5 15.4 6.5M8.6 13.5l6.8 4"/></svg>`;
const SP_IC = {"wa": "<path d=\"M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm4.5 13.9c-.2.6-1.2 1.1-1.7 1.2-.5.1-1.1.1-3.2-.7a11 11 0 0 1-4.5-4c-.8-1.1-1.2-2.200-1.2-3.200 0-1 .5-1.500.7-1.700.2-.2.4-.3.6-.3h.4c.1 0 .3 0 .5.4l.7 1.700c.1.200.1.300 0 .500l-.4.600c-.1.100-.2.300-.1.500a7 7 0 0 0 2 2.200c.8.600 1.400.800 1.600.900.200.100.300.100.500-.1l.7-.9c.2-.2.300-.2.500-.1l1.700.8c.2.100.3.2.4.300 0 .200 0 .8-.2 1.400z\"/>", "ig": "<path d=\"M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5zm0 2a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3zm5 3.500A4.500 4.500 0 1 1 7.500 12 4.500 4.500 0 0 1 12 7.500zm0 2A2.500 2.500 0 1 0 14.500 12 2.500 2.500 0 0 0 12 9.500zM17.300 5.800a1.100 1.100 0 1 1-1.100 1.100 1.100 1.100 0 0 1 1.100-1.100z\"/>", "li": "<path d=\"M4.500 3A2 2 0 1 1 4.500 7 2 2 0 0 1 4.500 3zM3 9h3v12H3zm6 0h2.900v1.700c.5-.9 1.700-2 3.600-2 3.300 0 3.900 2.200 3.900 5V21h-3v-6c0-1.500 0-3.200-2-3.200s-2.400 1.500-2.400 3.100V21H9z\"/>", "x": "<path d=\"M17.800 3h3.100l-6.800 7.800L22 21h-6.200l-4.800-6.300L5.400 21H2.300l7.300-8.300L2 3h6.400l4.400 5.800zm-1.100 16.200h1.700L7.400 4.700H5.600z\"/>", "fb": "<path d=\"M14 8V6.200c0-.8.200-1.200 1.400-1.200H17V2h-2.600C11.300 2 10 3.800 10 6v2H7.500v3H10v11h4V11h2.700l.4-3z\"/>"}, SP_NAME = {"wa": "WhatsApp", "ig": "Instagram", "li": "LinkedIn", "x": "X", "fb": "Facebook"};
  const canSheet = () => { try { return !!(navigator.canShare && matchMedia("(pointer:coarse)").matches && navigator.canShare({ files: [new File([""], "a.png", { type: "image/png" })] })); } catch (e) { return false; } };
  const moreBtn = who => canSheet() ? `<button class="sp-ic" type="button" data-sp="share" data-for="${who}" aria-label="More apps" title="More apps">${SHARE_ICO.replace('width="16" height="16"', 'width="22" height="22"')}</button>` : "";
  function shareBlock(who, title) {
    return `${title ? `<p class="sp-h">${esc(title)}</p>` : ""}<div class="sp-icons">${Object.keys(SP_IC).map(k => `<button class="sp-ic" type="button" data-sp="${k}" data-for="${who}" aria-label="Share on ${SP_NAME[k]}" title="${SP_NAME[k]}"><svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true">${SP_IC[k]}</svg></button>`).join("")}${moreBtn(who)}<button class="sp-save" type="button" data-sp="save" data-for="${who}">Save image</button></div>`;
  }
  /* o = { blob, filename, text, link }. Phones: the system share sheet gets the card AND the text. Computers can't attach an image to a web link,
     so the card goes onto the clipboard (paste it into the post) while the platform opens with the text already written. */
  async function sendCard(act, o) {
    const url = URL.createObjectURL(o.blob), enc = encodeURIComponent, full = o.msg("share");
    const save = () => { const d = document.createElement("a"); d.href = url; d.download = o.filename; document.body.appendChild(d); d.click(); d.remove(); };
    if (act === "save") { save(); toast("Card saved."); return; }
    if (act === "copy") { (navigator.clipboard ? navigator.clipboard.writeText(o.link) : Promise.reject()).then(() => toast("Link copied."), () => toast(o.link)); return; }
    const file = new File([o.blob], o.filename, { type: "image/png" });
    const canFile = navigator.canShare && navigator.canShare({ files: [file] }), touch = matchMedia("(pointer:coarse)").matches;
    if (canFile && act === "share") { try { await navigator.share({ files: [file], text: full }); return; } catch (e) { if (e && e.name === "AbortError") return; } }
    if (act === "share") { save(); toast("Card saved. Attach it to your post."); return; }
    if (act === "fb") {                                                          // Facebook ignores pre-filled text: caption goes to the clipboard, the share dialog opens
      let ok = true; try { await navigator.clipboard.writeText(o.msg("fb")); } catch (e) { ok = false; }
      window.open("https://www.facebook.com/sharer/sharer.php?u=" + encodeURIComponent(o.link), "_blank", "noopener");
      toast(ok ? "Caption copied. Paste it into your Facebook post, then add your card." : "Facebook opened. Add your card and caption."); return;
    }
    if (act === "ig") {                                                          // Instagram has no web share: save the card, copy the caption, open Instagram
      save(); try { await navigator.clipboard.writeText(o.msg("ig")); toast("Card saved and caption copied. Post it on Instagram."); } catch (e) { toast("Card saved. Add it to your Instagram post."); }
      window.open("https://www.instagram.com/", "_blank", "noopener"); return;
    }
    /* phones: LinkedIn's web link cannot pre-fill a post, so open the LinkedIn app's own post screen with the caption already written */
    const ua = navigator.userAgent || "", android = /Android/i.test(ua), ios = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    if (act === "li" && touch) {
      const liWeb = "https://www.linkedin.com/feed/?shareActive=true&text=" + enc(o.msg("li"));
      if (window.self !== window.top) {                                        // this page sits inside another site (recykal.com): an app-launch link would replace the whole frame with an error page, so use a normal new tab
        save(); let ok = true; try { await navigator.clipboard.writeText(o.msg("li")); } catch (e) { ok = false; }
        window.open(liWeb, "_blank", "noopener");
        toast(ok ? "Card saved and caption copied. Paste it into your LinkedIn post." : "Card saved. Add it to your LinkedIn post."); return;
      }
      if (android) {
        save();                                                                // the card goes to the phone's Downloads so it can be picked in the post
        const intent = "intent:#Intent;action=android.intent.action.SEND;type=text/plain;package=com.linkedin.android;S.android.intent.extra.TEXT=" + enc(o.msg("li")) + ";S.browser_fallback_url=" + enc(liWeb) + ";end";
        toast("Card saved. Add it to your LinkedIn post.");
        setTimeout(() => { const l = document.createElement("a"); l.href = intent; l.rel = "noopener"; document.body.appendChild(l); l.click(); l.remove(); }, 450);
        return;
      }
      if (ios && navigator.share) { try { await navigator.share(canFile ? { files: [file], text: o.msg("li") } : { text: o.msg("li") }); return; } catch (e) { if (e && e.name === "AbortError") return; } }
    }
    const urls = {
      wa: "https://wa.me/?text=" + enc(o.msg("wa")),
      ig: "https://www.instagram.com/",
      li: "https://www.linkedin.com/feed/?shareActive=true&text=" + enc(o.msg("li")),
      x: "https://twitter.com/intent/tweet?text=" + enc(o.msg("x")),
      fb: "https://www.facebook.com/sharer/sharer.php?u=" + enc(o.link)
    };
    let copied = null;
    try { copied = navigator.clipboard.write([new ClipboardItem({ "image/png": o.blob })]); } catch (e) {}      // started before the new tab opens
    window.open(urls[act], "_blank", "noopener");
    try { if (!copied) throw 0; await copied; toast(act === "wa" ? "Card copied. Pick a chat, then paste it into the message." : "Card copied. Paste it into your post."); } catch (e) { save(); toast("Card saved. Attach it to your post."); }
  }
  document.addEventListener("click", async e => {
    const b = e.target.closest("[data-sp][data-for='oath']"); if (!b || !oathRec) return;
    let blob = certBlob && certBlob.id === oathRec.id ? certBlob.blob : null;
    if (!blob) { const u = await certificate(oathRec); if (!u) { toast("Open the page from the server to share the card."); return; } blob = await (await fetch(u)).blob(); }
    sendCard(b.dataset.sp, { blob, filename: `SachinWithRecykal-${oathRec.first}.png`, link: pageLink(), msg: p => msgFor("oath", p, pageLink()) });
  });

  /* ---------- oath ---------- */
  function formHTML(opts) {
    const o = C.oath;
    return `${opts.context ? `<p class="ctx"><b>Sachin Tendulkar</b> has joined Recykal’s mission to bring behavioural change for 1 billion people. It starts with four everyday promises.</p>` : ""}
      <div class="oath-head"><p class="eyebrow">${esc(o.eyebrowJoin || o.eyebrow)}</p><h2>${twoTone(o.heading)}</h2></div>
      <div class="splitcard fillcard">
        <div class="sc-left">
          <div class="sc-h"><b>My pledge</b><button type="button" class="sc-all" data-tickall>Tick all four</button></div>
          <ul class="fc-list">${o.lines.map(l => `<li><label class="pk"><input type="checkbox" data-pk><span class="box"></span><span>${esc(l)}</span></label></li>`).join("")}</ul>
          <form class="form" novalidate>
          
          <label class="f">First name*<input type="text" name="first" autocomplete="given-name" maxlength="40"><span class="err"></span></label>
          <label class="f">Last name*<input type="text" name="last" autocomplete="family-name" maxlength="40"><span class="err"></span></label>
          <label class="f wide">Email*<input type="email" name="email" inputmode="email" autocomplete="email" maxlength="120"><span class="err"></span></label>
          <p class="pk-err" hidden>Tick all four promises to take the oath.</p><div class="submitrow"><button class="btn" type="submit">${esc(o.submit)} <span aria-hidden="true">↗</span></button></div>
        </form>
        </div>
        <div class="sc-right">
          <div class="fc-photo"><img class="gray" src="assets/sachin.webp" alt=""><img class="color" src="assets/sachin.webp" alt="Sachin Tendulkar"></div>
        </div>
      </div>`;
  }
  function doneHTML() {
    const r = oathRec;
    return `<div class="done">
        <div><div class="cert card3d"><img alt="Your #SachinWithRecykal pledge card" data-cert></div></div>
        <div class="done-info"><p class="eyebrow">${esc(C.oath.eyebrow)}</p><h2>${esc(C.oath.doneTitle)}, <em>${esc(r.first)}.</em></h2><p class="oath-sub">${esc(C.oath.doneSub)}</p>
          <div class="sharepad">${shareBlock("oath", "Flaunt your badge")}</div></div>
      </div>`;
  }
  function renderOath(host, opts) {
    host.innerHTML = taken() ? doneHTML() : formHTML(opts);
    if (taken()) {
      const img = $("[data-cert]", host);
      certificate(oathRec).then(u => { if (u) { img.src = u; fetch(u).then(r => r.blob()).then(b => { certBlob = { id: oathRec.id, blob: b }; }).catch(() => {}); } });
      return;
    }
    const form = $("form", host);
    {   // an earlier name (typed before a game, or in the challenge box) fills the first and last name; the player completes them for the certificate
      const dn = window.RK_LB ? RK_LB.name() : "";
      if (dn && form.elements.first && !form.elements.first.value) {
        const parts = dn.split(/\s+/), rest = parts.slice(1).join(" ");
        form.elements.first.value = parts[0];
        if (rest && !/^[A-Za-z]\.?$/.test(rest)) form.elements.last.value = rest;     // a lone initial like "V." is not a last name
      }
    }
    const live = $("[data-live]", host), sig = null;
    const paint = () => {};
    const pks = $$("[data-pk]", host), fc = $(".fillcard", host);
    pks.forEach(pk => pk.addEventListener("change", () => { const n = pks.filter(x => x.checked).length; fc.style.setProperty("--p", n); fc.classList.toggle("full", n === pks.length); $(".pk-err", host).hidden = true; }));
    $("[data-tickall]", host).addEventListener("click", () => pks.forEach(x => { x.checked = true; x.dispatchEvent(new Event("change", { bubbles: true })); }));
    $$("input", form).forEach(i => i.addEventListener("input", () => { if (window.RK_LB && form.elements.first && form.elements.last && (i === form.elements.first || i === form.elements.last)) RK_LB.setDraft(form.elements.first.value, form.elements.last.value); paint(); const f = i.closest(".f"); if (f) { f.classList.remove("bad"); $(".err", f).textContent = ""; } }));
    form.addEventListener("submit", e => {
      e.preventDefault();
      const v = n => form.elements[n].value.trim(), errs = {};
      if (!v("first")) errs.first = "Enter your first name";
      if (!v("last")) errs.last = "Enter your last name";
      const NGd = window.RK_NAMEGUARD;                                    // names that pass as Sachin Tendulkar's family or Shubman Gill are refused
      if (NGd) { if (v("first") && NGd.blocked(v("first"))) errs.first = NGd.message; if (v("last") && NGd.blocked(v("last"))) errs.last = NGd.message; if (!errs.first && !errs.last && v("first") && v("last") && NGd.blocked(v("first") + " " + v("last"))) errs.last = NGd.message; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v("email"))) errs.email = "Enter a valid email";
      Object.keys(errs).forEach(n => { const f = form.elements[n].closest(".f"); f.classList.add("bad"); $(".err", f).textContent = errs[n]; });
      const allTicked = pks.every(x => x.checked); if (!allTicked) $(".pk-err", host).hidden = false;
      if (Object.keys(errs).length) { form.elements[Object.keys(errs)[0]].focus(); return; }
      if (!allTicked) { pks.find(x => !x.checked).focus(); return; }
      const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
      const finish = () => {
        oathRec = { first: cap(v("first")), last: cap(v("last")), email: v("email"), date: new Date().toISOString(), id: "RYK-2026-" + (Math.floor(Math.random() * 900000) + 100000) };
        store.set("rk_oath", oathRec);
        if (window.RK_LB) RK_LB.seedName(oathName());                         // first name + last initial becomes the display name if none is set yet
        renderOath($("#oathInline"), {});
        if (opts.sheet) { renderOath($("#sheetBody .oathwrap"), { sheet: true }); $("#sheetBody").scrollTop = 0; }
        paintHeroCtas(); if (typeof paintLb === "function") paintLb();
        toast(`Welcome to the billion, ${oathRec.first}.`);
      };
      const card = $(".card-p", host);
      if (card && !matchMedia("(prefers-reduced-motion:reduce)").matches) { form.querySelector("button[type=submit]").disabled = true; card.classList.add("stamped"); setTimeout(finish, 1150); } else finish();
    });
  }
  renderOath($("#oathInline"), {});

  /* ---------- sheet ---------- */
  const sheet = $("#sheet"), body = $("#sheetBody");
  let lastFocus = null, cleanup = null;
  const stopGame = () => { if (cleanup) { try { cleanup(); } catch (e) {} cleanup = null; } };
  function openSheet(title, back) {
    stopGame();
    if (sheet.hidden) { lastFocus = document.activeElement; sheet.hidden = false; document.body.classList.add("locked"); setTimeout(() => $(".sheet-close").focus(), 50); }
    $("#sheetTitle").textContent = title; $("#sheetBack").hidden = !back; body.scrollTop = 0;
  }
  function closeSheet() { stopGame(); paintLb && paintLb(); paintChallenge(); sheet.hidden = true; document.body.classList.remove("locked"); body.innerHTML = ""; if (lastFocus) lastFocus.focus(); }
  $$("[data-close]", sheet).forEach(b => b.addEventListener("click", closeSheet));
  document.addEventListener("keydown", e => { if (e.key === "Escape" && !sheet.hidden) closeSheet(); });
  $("#sheetBack").addEventListener("click", () => openPicker({ context: false }));
  function oathInSheet(context) {
    openSheet(taken() ? "You’re in" : "The oath", false);
    body.innerHTML = context ? `<p class="ctx"><b>Sachin Tendulkar</b> has joined Recykal’s mission to bring behavioural change for 1 billion people. It starts with four everyday promises.</p><div class="oathwrap"></div>` : `<div class="oathwrap"></div>`;
    renderOath($(".oathwrap", body), { sheet: true, context: false });
  }

  /* ---------- games ---------- */
  const G = window.GAMES;
  const SH = window.RK_SHARE, LAD = window.RK_LADDER;
  let challenge = SH ? SH.readChallenge() : null;       // a friend's score from a ?c= link: { g, s }
  /* poster art for each game (drawn, not icons) */
  const COVERS = {
    sort: `<svg viewBox="0 0 400 260" width="100%" height="100%" preserveAspectRatio="xMidYMid slice"><image href="bifs/assets/game/plate-sm.webp" x="-69" y="0" width="538" height="260"/>
      ${["dry", "wet", "haz"].map((k, i) => `<image href="bifs/assets/game/bins/${k}_0.webp" x="${[104, 172, 240][i]}" y="${[66, 56, 66][i]}" width="56" height="103"/>`).join("")}
      <path d="M200 196 C 176 168, 140 150, 118 128" stroke="#fff" stroke-width="3.5" stroke-linecap="round" fill="none" stroke-dasharray="1 9" opacity=".95"/>
      <circle cx="204" cy="200" r="8" fill="#fff"/><text x="84" y="62" font-family="Poppins" font-weight="800" font-size="40" fill="#fff" font-style="italic" stroke="rgba(0,0,0,.45)" stroke-width="1.2">SIX!</text></svg>`
  };
  /* mini pop-up: Sachin peeking over the top of a card. Used twice only (games welcome, game result). Decorative. */
  const PEEK = `<div class="peek" aria-hidden="true"><img src="assets/sachin.webp" alt="" width="1416" height="2000" loading="lazy"></div>`;
  function openPicker(opts) {
    openSheet("Games", false);
    const chal = challenge && G[challenge.g] ? `<div class="chal"><p><b>A friend scored ${challenge.s} points</b> in ${esc(G[challenge.g].name)}.</p><p>Can you beat it?</p><button class="btn btn-primary" type="button" data-chal>Take the challenge <span class="arrow">→</span></button></div>` : "";
    // Sachin peeks over the welcome card (skipped when a friend's challenge card is showing, to keep it to one focal element)
    const multi = Object.keys(G).length > 1;                                 // the heading only implies a choice once there is one to make
    body.innerHTML = `${chal || PEEK}<div class="pk-card${chal ? " quiet" : ""}">${opts.context ?`<p class="ctx"><b>Sachin Tendulkar</b> has joined Recykal’s mission to bring behavioural change for 1 billion people. Good habits start with knowing a little more.</p>` : ""}
      <p class="g-h">${multi ? "Pick a game" : "Ready to play?"}</p><p class="g-sub">${multi ? "Each one takes a minute or two." : "Takes a minute or two."}</p></div>
      ${LAD ? LAD.strip() : ""}
      <div class="picker">${Object.keys(G).map(k => `<button class="pick p-${k}" type="button" data-g="${k}"><span class="cover" aria-hidden="true">${COVERS[k] || ""}</span><span class="go" aria-hidden="true">Start game →</span><b>${esc(G[k].name)}</b><small>${esc(G[k].desc)}</small></button>`).join("")}</div>`;
    $$("[data-g]", body).forEach(b => b.addEventListener("click", () => startGame(b.dataset.g)));
    const cb = $("[data-chal]", body); if (cb) cb.addEventListener("click", () => startGame(challenge.g));
    $$("[data-ladder]", body).forEach(b => b.addEventListener("click", openLadder));
  }
  /* the score ladder: levels with targets, no players, no counts, nothing stored online */
  function openLadder() {
    if (!LAD) return;
    openSheet("The ladder", true); body.innerHTML = LAD.sheet();
    const p = $("[data-playnow]", body); if (p) p.addEventListener("click", () => startGame("sort"));
  }
  /* the games fold and the leaderboard fold on the page (the same games and ladder as the popups) */
  function paintFolds() {
    const gg = $("#gamesGrid");
    if (gg) {
      gg.innerHTML = Object.keys(G).map(k => `<button class="pick p-${k}" type="button" data-g="${k}"><span class="cover" aria-hidden="true">${COVERS[k] || ""}</span><span class="go" aria-hidden="true">Start game →</span><b>${esc(G[k].name)}</b><small>${esc(G[k].desc)}</small></button>`).join("");
      $$("[data-g]", gg).forEach(b => b.addEventListener("click", () => startGame(b.dataset.g)));
    }
    paintLb();
  }
  function paintLb() {
    const host = $("#lbBody"); if (!LAD || !host) return;
    host.innerHTML = LAD.board();
    const pn = $("[data-playnow]", host); if (pn) pn.addEventListener("click", () => { const g = $("#games"); if (g) g.scrollIntoView({ behavior: "smooth" }); });
  }
  /* challenge result line: warm either way, never a "you lost" */
  function beatLine(k, pts) {
    if (!challenge || challenge.g !== k || !pts) return "";
    const s = challenge.s;
    const msg = pts > s ? `You beat your friend’s ${s}. Nicely played.` : pts === s ? `A tie with your friend’s ${s}.` : (s - pts <= 50 ? `Your friend scored ${s}. Just ${s - pts + 1} more points to beat it.` : `Your friend scored ${s}. Want another go?`);
    return `<p class="chal-res ${pts > s ? "won" : ""}">${esc(msg)}</p>`;
  }
  /* scorecard: share as an image on phones that can, otherwise save the PNG */
  async function shareCard(k, X, btn) {
    if (!SH) return; const label = btn.textContent; btn.disabled = true; btn.textContent = "Making your card…";
    try {
      const card = await SH.makeCard({ game: G[k].name, pts: X.pts, name: cardName(), chips: X.chips || [] });
      if (!card) { toast("Couldn’t make the card here. Try the WhatsApp link."); return; }
      const text = msgFor("game", "share", SH.challengeUrl(k, X.pts));
      const file = new File([card.blob], "SachinWithRecykal-score.png", { type: "image/png" });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        try { await navigator.share({ files: [file], text }); return; } catch (e) { if (e && e.name === "AbortError") return; }
      }
      const a = document.createElement("a"); a.href = card.url; a.download = "SachinWithRecykal-score.png"; document.body.appendChild(a); a.click(); a.remove();
      toast("Scorecard saved. Attach it to your message.");
    } finally { btn.disabled = false; btn.textContent = label; }
  }
  function startGame(k) { openSheet(G[k].name, true); body.innerHTML = ""; cleanup = G[k].mount(body, { done: r => showResult(k, r), toast }) || null; }
  function showResult(k, r) {
    stopGame(); body.scrollTop = 0;
    const X = window.RK_RESULT ? window.RK_RESULT(k, r) : { html: "" }; paintLb(); paintChallenge();
    const useCard = !!(X.pts && SH && window.RK_CARD);   // the real, shareable score card replaces the stars panel (the old panel shows only if the card can't be drawn)
    body.innerHTML = `<div class="result pop">${useCard ? "" : PEEK}<div class="pk-card res-top${useCard ? " has-card" : ""}">${useCard ? `<img class="res-card" alt="" hidden>` : ""}<div class="res-old"${useCard ? " hidden" : ""}><p class="g-k">${esc(G[k].name)}</p>${X.html}<p class="g-h">${esc(r.title)}</p>
      ${r.big ? `<p class="big">${esc(r.big)}</p>` : ""}${r.sub ? `<p class="g-sub">${esc(r.sub)}</p>` : ""}${r.note ? `<p class="g-note">${esc(r.note)}</p>` : ""}</div></div>${X.lvl || ""}${beatLine(k, X.pts)}
      <div class="g-actions">${taken() ? `<button class="btn btn-primary" type="button" data-again>Play again <span aria-hidden="true">↻</span></button>` : `<button class="btn btn-primary" type="button" data-takeoath>Take the oath <span aria-hidden="true">↗</span></button><button class="btn btn-sec" type="button" data-again>Play again <span aria-hidden="true">↻</span></button>`}</div>
      <div class="share-row">${X.pts ? `<button class="linkish" type="button" data-sharecard>Share scorecard</button><a class="share" href="${waLink("game", { score: X.pts + " points", game: G[k].name, link: SH ? SH.challengeUrl(k, X.pts) : "" })}" target="_blank" rel="noopener">Challenge on WhatsApp</a>` : ""}</div>${X.learn || ""}</div>`;
    const sc = $("[data-sharecard]", body);
    if (sc) sc.addEventListener("click", () => shareCard(k, X, sc));
    if (useCard) {
      const im = $(".res-card", body), old = $(".res-old", body);
      const showOld = () => { if (old) old.hidden = false; if (im) im.remove(); $(".res-top", body).classList.remove("has-card"); };
      const nm = cardName();
      SH.makeCard({ game: G[k].name, pts: X.pts, name: nm, chips: X.chips || [] }).then(c => {
        if (!c || !im.isConnected) { if (!c) showOld(); return; }
        im.src = c.url; im.alt = `${nm || "Your"} scored ${X.pts} points in ${G[k].name}`; im.hidden = false;
        if (window.rkConfetti) setTimeout(() => window.rkConfetti($(".res-top", body), 140), 80);
      }).catch(showOld);
    }
    $$("[data-ladder]", body).forEach(b => b.addEventListener("click", openLadder));
    if (window.RK_LB) RK_LB.attach(body, { pts: X.pts });
    const cn = $("[data-count-to]", body);
    if (cn) { const to = +cn.dataset.countTo, t0 = performance.now(); const tk = () => { const q = Math.min(1, (performance.now() - t0) / 900); cn.textContent = Math.round(to * (1 - Math.pow(1 - q, 3))); if (q < 1) setTimeout(tk, 30); }; tk(); }
    if (window.rkConfetti) setTimeout(() => window.rkConfetti(body.querySelector(".res-top"), 140), 120);
    $("[data-again]", body).addEventListener("click", () => startGame(k));
    const t = $("[data-takeoath]", body); if (t) t.addEventListener("click", () => oathInSheet(false));
  }

  /* ---------- the challenge fold: your score card for a game, and every way to send it ---------- */
  const chState = { k: null, seq: 0, card: null, timer: 0 };
  const bestPts = k => { try { return parseInt(localStorage.getItem("rk_best_" + k), 10) || 0; } catch (e) { return 0; } };
  const oathName = () => (oathRec ? oathRec.first + (oathRec.last ? " " + oathRec.last.charAt(0).toUpperCase() + "." : "") : "");
  /* ONE display name for the whole page: typed once (after a game, in the challenge box, or built from the oath form) and reused on the
     score card, the share card and the leaderboard. It lives in RK_LB (rk_name). */
  const displayName = () => { const n = (window.RK_LB && RK_LB.name()) || oathName(); return n && window.RK_NAMEGUARD && RK_NAMEGUARD.blocked(n) ? "" : n; };
  function cardName() { const i = $("#chName"), iv = i ? i.value.trim() : ""; return displayName() || (iv && !(window.RK_NAMEGUARD && RK_NAMEGUARD.blocked(iv)) ? iv : ""); }
  function paintChallenge() {
    const host = $("#challenge"); if (!host || !SH || !window.RK_CARD) return;
    const keys = Object.keys(G);
    if (!chState.k) chState.k = keys.includes("sort") ? "sort" : keys[0];      // always opens on Bin it for six; the switch changes it
    const inp = $("#chName"); if (inp && document.activeElement !== inp) { const dn = displayName(); if (dn) inp.value = dn; }
    refreshCard();
  }
  async function refreshCard() {
    const k = chState.k, pts = bestPts(k), seq = ++chState.seq;
    const card = await SH.makeCard({ game: G[k].name, pts: pts, name: cardName(), chips: [] });
    if (seq !== chState.seq || !card) return;
    if (chState.card && chState.card.url) URL.revokeObjectURL(chState.card.url);
    chState.card = card; $("#chImg").src = card.url;
    $("#chActions").innerHTML = (pts ? "" : `<button class="btn btn-primary ch-big" type="button" data-ch="play">Play ${esc(G[k].name)} to get your score <span aria-hidden="true">→</span></button>`) + shareBlock("ch", "Flaunt your badge");
  }
  document.addEventListener("click", e => {
    const p = e.target.closest("#challenge [data-ch='play']"); if (p) { startGame(chState.k); return; }
    const b = e.target.closest("[data-sp][data-for='ch']"); if (!b) return;
    const k = chState.k, pts = bestPts(k), card = chState.card;
    if (!pts || !card) { toast("Play the game first, then send your card."); return; }
    sendCard(b.dataset.sp, { blob: card.blob, filename: "SachinWithRecykal-score.png", link: SH.challengeUrl(k, pts), msg: p => msgFor("game", p, SH.challengeUrl(k, pts)) });
  });
  document.addEventListener("input", e => {
    if (e.target.id !== "chName") return;
    e.target.dataset.touched = "1";
    if (window.RK_NAMEGUARD) { if (RK_NAMEGUARD.blocked(e.target.value)) RK_NAMEGUARD.flag(e.target); else RK_NAMEGUARD.clear(e.target); }
    if (window.RK_LB) { const nm = RK_LB.setName(e.target.value); if (nm) RK_LB.renameIfPosted(nm); }      // the same name everywhere
    clearTimeout(chState.timer); chState.timer = setTimeout(refreshCard, 300);
  });

  if (window.RK_LB && oathRec) RK_LB.seedName(oathName());                  // an oath taken earlier fills the display name too
  paintFolds();
  paintChallenge();
  if (window.RK_LB) { RK_LB.onChange(paintLb); RK_LB.start(); }

  /* ---------- fold 1 buttons ---------- */
  $("#ctaOath").addEventListener("click", () => {   // takes people down to the oath section (below the behaviour fold)
    const o = $("#oath"); if (o) o.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" }); else oathInSheet(true);
  });
  $("#ctaGame").addEventListener("click", () => { const g = $("#games"); if (g) g.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" }); else openPicker({ context: true }); });   // takes people down to the games section below the oath
  if (challenge && !qs.has("reset")) setTimeout(() => openPicker({ context: false }), 500);   // arrived from a friend's challenge link

  /* ---------- nav dropdowns: hover on computers, tap on touch screens and phones ---------- */
  (function () {
    const items = $$("#navLinks .nv-item");
    const closeAll = except => items.forEach(it => { if (it !== except) { it.classList.remove("open"); const b = $(".nv-top", it); if (b) b.setAttribute("aria-expanded", "false"); } });
    items.forEach(it => {
      const top = $(".nv-top", it);
      top.addEventListener("click", e => { e.stopPropagation(); const o = !it.classList.contains("open"); closeAll(it); it.classList.toggle("open", o); top.setAttribute("aria-expanded", o); });
    });
    document.addEventListener("click", e => { if (!e.target.closest("#navLinks .nv-item")) closeAll(); });
    document.addEventListener("keydown", e => { if (e.key === "Escape") closeAll(); });
    $$("#navLinks [data-soon]").forEach(a => a.addEventListener("click", e => { e.preventDefault(); toast("This page is coming soon."); }));
  })();

  /* ---------- nav ---------- */
  const nav = $("#nav"), links = $("#navLinks"), burger = $("#burger");
  const onScroll = () => nav.classList.toggle("solid", scrollY > 24);
  addEventListener("scroll", onScroll, { passive: true }); onScroll();
  burger.onclick = () => { const o = links.classList.toggle("open"); burger.setAttribute("aria-expanded", o); };
  $$("a", links).forEach(a => a.addEventListener("click", () => { links.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); }));
  new IntersectionObserver(([e]) => document.body.classList.toggle("past-hero", e.intersectionRatio < .3), { threshold: [0, .3, 1] }).observe($("#hero"));

  /* ---------- reveals + count-up ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: .15 });
  $$(".rv").filter(n => !n.closest(".hero")).forEach(n => io.observe(n));
  const reduce = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const countIO = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; countIO.unobserve(e.target);
    const to = +e.target.dataset.to; if (reduce) { e.target.textContent = to; return; }
    const t0 = performance.now(), dur = 1400;
    const tick = t => { const k = Math.min(1, (t - t0) / dur); e.target.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  }), { threshold: .6 });
  $$(".count").forEach(c => { if (!reduce) c.textContent = "0"; countIO.observe(c); });
})();
