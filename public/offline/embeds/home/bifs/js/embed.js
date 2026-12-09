/* Bin It For Six — embedded player controller.
 * Runs the innings with Alok's engine (game.js) and, when it ends, tells the page that opened us
 * (window.parent) what happened. Nothing is stored or sent anywhere else.
 *   child -> parent messages: { bifs: true, type: "ready" | "end" | "close", summary? } */
(function (B) {
  'use strict';
  const $ = s => document.querySelector(s);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const imgTag = (id, alt) => `<img src="assets/items/${id}.webp" alt="${esc(alt || '')}" decoding="async">`;
  const post = (type, extra) => { try { parent.postMessage(Object.assign({ bifs: true, type }, extra || {}), '*'); } catch (e) { } };
  const BIN_NAME = { dry: 'Dry', wet: 'Wet', haz: 'Hazardous' };

  let game = null;

  const ui = {
    onHud(h) {
      $('#hudRuns').textContent = h.runs; $('#hudWkts').textContent = h.wkts; $('#hudOver').textContent = h.over;
      let html = '';
      for (let i = 0; i < 6; i++) { const r = h.balls[i]; html += `<span class="${r != null ? 'b' + r : ''}${i === h.current ? ' now' : ''}">${r != null ? (r === '0' ? '•' : r) : ''}</span>`; }
      $('#hudBalls').innerHTML = html;
      $('#hudMult').hidden = !h.mult;
    },
    onIncoming(item) {
      const el = $('#incoming');
      if (!item) { el.hidden = true; return; }
      $('#incomingArt').innerHTML = imgTag(item.id, item.name); $('#incomingName').textContent = item.name;
      el.hidden = false; el.style.animation = 'none'; void el.offsetWidth; el.style.animation = '';
    },
    onCallout(c) {
      const el = $('#callout');
      if (!c) { el.hidden = true; return; }
      el.className = 'callout tone-' + c.tone; $('#calloutTitle').textContent = c.title; $('#calloutSub').textContent = c.sub || '';
      el.hidden = false; const t = $('#calloutTitle'); t.style.animation = 'none'; void t.offsetWidth; t.style.animation = '';
    },
    onOverBanner(b) {
      const el = $('#overBanner');
      if (!b) { el.hidden = true; return; }
      $('#overBannerTitle').textContent = b.title; $('#overBannerSub').textContent = b.sub; el.hidden = false;
      el.style.animation = 'none'; void el.offsetWidth; el.style.animation = '';
    },
    onCoach(text) {
      const el = $('#coach'); $('#coachText').textContent = text; el.hidden = false;
      el.style.animation = 'none'; void el.offsetWidth; el.style.animation = '';
      clearTimeout(ui._ct); ui._ct = setTimeout(() => { el.hidden = true; }, 1900);
    },
    onHint(t) { const el = $('#playHint'); if (!t) { el.hidden = true; return; } el.textContent = t; el.hidden = false; },
    onEnd(sum) {
      post('end', {
        summary: {
          runs: sum.runs, wkts: sum.wkts, sixes: sum.sixes, fours: sum.fours, correct: sum.correct, balls: sum.balls, results: sum.results,
          wrong: (sum.wrong || []).filter(w => w.item).map(w => ({ id: w.item.id, name: w.item.name, bin: w.item.bin, binName: BIN_NAME[w.item.bin], tip: w.item.tip }))
        }
      });
    }
  };

  function show(id) { ['#scrLoad', '#scrPlay'].forEach(s => { $(s).hidden = s !== id; }); }

  function startInnings() {
    show('#scrPlay');
    ['#callout', '#coach', '#incoming', '#overBanner', '#playHint'].forEach(s => { $(s).hidden = true; });
    requestAnimationFrame(() => {
      if (!game) { game = new B.Game($('#gameCanvas'), ui); B._game = game; } else game.resize();
      $('#btnMute').textContent = game.sfx.muted ? '🔇' : '🔊';
      game.start({ name: 'You' });
      window.focus();
    });
  }

  /* close / mute / escape */
  document.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', () => { if (game) game.stop(); post('close'); }));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { if (game) game.stop(); post('close'); } });
  $('#btnMute').addEventListener('click', () => { if (!game) return; game.sfx.setMuted(!game.sfx.muted); $('#btnMute').textContent = game.sfx.muted ? '🔇' : '🔊'; });

  /* download the stadium, then go straight into the innings */
  show('#scrLoad');
  B.loadGameAssets(p => {
    const pc = Math.round(p * 100);
    $('#loadBar').style.width = pc + '%'; $('#loadTxt').textContent = `Getting the stadium ready… ${pc}%`;
  }).then(() => { post('ready'); startInnings(); });
})(window.BIFS);
