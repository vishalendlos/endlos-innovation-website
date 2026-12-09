/* Name guard: names that pass as Sachin Tendulkar's family or Shubman Gill are refused, on the oath card and on the leaderboard.
   - Blocked anywhere inside a name (so "Sachinfan" and "Arjun123" are caught): sachin, tendulkar, shubman, arjun, anjali (and common misspellings).
   - Blocked only as a whole word (so Saravanan, Sarah and Gillian are fine): sara, gill.
   Capital letters, spaces, dots, digits used as separators and simple number-for-letter swaps ("sach1n") are all ignored.
   The same rules run in the database (supabase/nameguard.sql), which is the real lock; this file gives people a friendly message first. */
(function () {
  "use strict";
  const ANYWHERE = ["sachin", "tendulkar", "tendulker", "tendulkr", "tendulkaar", "shubman", "shubhman", "shubmann", "subhman", "arjun", "anjali",
    "सचिन", "तेंदुलकर", "शुभमन", "अर्जुन", "अंजलि"];
  const WHOLE_WORD = ["sara", "gill", "सारा", "गिल"];
  const LEET = { "0": "o", "1": "i", "3": "e", "4": "a", "5": "s", "7": "t", "@": "a", "$": "s", "!": "i" };
  const MESSAGE = "That name isn’t available. Please use a different one.";

  const fold = s => String(s == null ? "" : s).normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const variants = name => { const v = fold(name); return [v, v.replace(/[013457@$!]/g, c => LEET[c])]; };
  const splitWords = v => v.split(/[^a-zऀ-ॿ]+/).filter(Boolean);

  function blocked(name) {
    for (const v of variants(name)) {
      const words = splitWords(v), joined = words.join("");
      if (ANYWHERE.some(b => joined.indexOf(b) !== -1)) return true;
      if (words.some(w => WHOLE_WORD.indexOf(w) !== -1) || WHOLE_WORD.indexOf(joined) !== -1) return true;
    }
    return false;
  }

  /* a small red line under an input: flag(input) shows it, clear(input) removes it */
  function note(input) {
    let n = input.parentNode.querySelector(".ng-err");
    if (!n) { n = document.createElement("em"); n.className = "ng-err"; n.setAttribute("role", "alert"); input.insertAdjacentElement("afterend", n); }
    return n;
  }
  function flag(input) { if (!input) return; note(input).textContent = MESSAGE; input.classList.add("bad"); }
  function clear(input) { if (!input) return; const n = input.parentNode.querySelector(".ng-err"); if (n) n.remove(); input.classList.remove("bad"); }

  window.RK_NAMEGUARD = { blocked, message: MESSAGE, flag, clear };
})();
