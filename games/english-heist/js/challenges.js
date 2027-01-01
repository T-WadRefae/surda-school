/* ===========================================================
   THE ENGLISH HEIST — question renderers
   EH.challenges[type](question, ctx) returns a controller:
     el        the board
     key(e)    keyboard; true = handled
     retry()   first miss: show what was wrong, allow one more try
     settle(ok) final state: show the right answer
     destroy()
   ctx = { submit(ok), startTimer(), doc }
   No renderer knows about scores, timers or missions.
   =========================================================== */
(function () {
  "use strict";
  var EH = window.EH, h = EH.h, S = EH.Schema, C = EH.challenges = {};

  function head(instruction, prompt) {
    return h("div.ask", {}, instruction ? h("p.ask-how", {}, instruction) : null, prompt ? h("h2.ask-q.en", { lang: "en" }, prompt) : null);
  }

  /* ---------- answer buttons (shuffled, keys 1–6) ---------- */
  function answers(q, onPick) {
    var order = EH.shuffle(q.options.map(function (o, i) { return i; }).filter(function (i) { return String(q.options[i]).trim(); }));
    var longest = Math.max.apply(null, order.map(function (i) { return q.options[i].length; }));
    var locked = false, last = null;
    var btns = order.map(function (i, n) {
      return h("button.ans", { type: "button", "data-right": i === q.answer ? "1" : null, onclick: function () { pick(n); } },
        h("span.ans-n", { "aria-hidden": "true" }, n + 1), h("span.ans-t.en", { lang: "en" }, q.options[i]), h("span.ans-mark", { "aria-hidden": "true" }));
    });
    btns.forEach(function (b) { b._right = b.getAttribute("data-right") === "1"; b.removeAttribute("data-right"); });
    function pick(n) {
      var b = btns[n];
      if (!b || locked || b.disabled) return false;
      last = b; locked = true; onPick(b._right, b); return true;
    }
    return {
      el: h("div.answers", { class: (longest > 30 ? "long " : "") + "n" + btns.length }, btns),
      key: function (e) { return /^[1-9]$/.test(e.key) ? pick(+e.key - 1) || true : false; },
      retry: function () { last.classList.add("bad"); last.disabled = true; mark(last, "cross"); locked = false; },
      settle: function () {
        locked = true;
        btns.forEach(function (b) { b.disabled = true; b.classList.add(b._right ? "good" : b === last ? "bad" : "dim"); if (b._right) mark(b, "check"); else if (b === last) mark(b, "cross"); });
      },
      right: function () { return btns.filter(function (b) { return b._right; })[0]; }
    };
  }
  function mark(b, icon) { b.querySelector(".ans-mark").innerHTML = EH.icons.ui(icon); }

  function wrap(parts, a, cls) {
    return { el: h("div.board." + cls, {}, parts, a.el), key: a.key, retry: a.retry, settle: a.settle, anchor: a.right, destroy: function () {} };
  }

  function passage(text) { return h("blockquote.slip.en", { lang: "en" }, text); }

  C.choice = function (q, ctx) {
    var a = answers(q, ctx.submit);
    var pic = q.image ? h("div.holo", {}, EH.picture(q.image, "")) : null;
    var c = wrap([pic, q.passage ? passage(q.passage) : null, head("", q.prompt)], a, "b-choice");
    if (pic) c.el.classList.add("with-pic");
    if (q.passage) c.el.classList.add("with-slip");
    return c;
  };
  C.pick = function (q, ctx) { var c = wrap([head("", q.prompt)], answers(q, ctx.submit), "b-pick"); c.el.querySelector(".answers").classList.add("long"); return c; };

  /* ---------- listening: the radio console ---------- */
  var REEL = '<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="57" fill="#0b1430" stroke="#6d84b2" stroke-width="2"/><circle cx="60" cy="60" r="46" fill="#2a1a10" stroke="#5a3d22" stroke-width="1"/><circle cx="60" cy="60" r="38" fill="#1d120a"/><g fill="#8ea3c9"><path d="M60 60 52 12a49 49 0 0 1 16 0z"/><path transform="rotate(120 60 60)" d="M60 60 52 12a49 49 0 0 1 16 0z"/><path transform="rotate(240 60 60)" d="M60 60 52 12a49 49 0 0 1 16 0z"/></g><circle cx="60" cy="60" r="15" fill="#c6d4ef"/><circle cx="60" cy="60" r="5" fill="#0b1430"/></svg>';

  C.listen = function (q, ctx) {
    var playing = false, started = false, dead = false, raf = 0, level = 0;
    var scope = h("canvas.scope-c", { "aria-hidden": "true", width: 900, height: 190 }), line = h("p.scope-line.en", { lang: "en" });
    var state = h("p.scope-state", { role: "status" }, EH.t("incoming"));
    var playB = h("button.btn.main.big", { type: "button", onclick: function () { run(false); } }, h("span", { svg: EH.icons.ui("play") }), h("span.lbl", {}, EH.t("play")));
    var slowB = h("button.btn.big", { type: "button", onclick: function () { run(true); } }, h("span", { svg: EH.icons.ui("slow") }), EH.t("slow"));
    var aloudB = h("button.btn.big", { type: "button", "aria-expanded": "false", onclick: function () { show(line.textContent === "" || !line.classList.contains("on")); } }, EH.t("showLine"));
    var aloud = h("div.aloud", { hidden: true }, h("p", {}, EH.t("readAloud")), aloudB);
    var deck = h("div.deck", {},
      h("div.reel", { svg: REEL, "aria-hidden": "true" }),
      h("div.scope", {}, scope, state, line),
      h("div.reel", { svg: REEL, "aria-hidden": "true" }),
      h("div.deck-btns", {}, playB, slowB), aloud);

    function show(on) { line.textContent = q.say; line.classList.toggle("on", on); state.hidden = on; aloudB.textContent = EH.t(on ? "hideLine" : "showLine"); aloudB.setAttribute("aria-expanded", String(on)); }
    function begin() { if (!started) { started = true; ctx.startTimer(); } }
    function run(slow) {
      if (dead) return;
      playing = true; deck.classList.add("on"); state.textContent = EH.t("listening");
      EH.speech.speak(q.say, { slow: slow, src: q.audio }).then(function (heard) {
        if (dead) return;
        playing = false; deck.classList.remove("on"); state.textContent = EH.t("incoming");
        playB.querySelector(".lbl").textContent = EH.t("replay");
        if (!heard) { aloud.hidden = false; deck.classList.add("silent"); ctx.refit(); }
        begin();
      });
    }
    (function wave() {
      var g = scope.getContext("2d"), t = performance.now() / 1000, x;
      level += ((playing ? 1 : 0.05) - level) * 0.08;
      g.clearRect(0, 0, 900, 190);
      g.strokeStyle = "rgba(47,230,255,.13)"; g.lineWidth = 1; g.beginPath();
      for (x = 0; x <= 900; x += 45) { g.moveTo(x, 0); g.lineTo(x, 190); }
      for (x = 5; x < 190; x += 45) { g.moveTo(0, x); g.lineTo(900, x); }
      g.stroke();
      [[7, "rgba(47,230,255,.22)"], [2.5, "#a9f6ff"]].forEach(function (s) {
        g.lineWidth = s[0]; g.strokeStyle = s[1]; g.beginPath();
        for (x = 0; x <= 900; x += 4) {
          var k = Math.sin(x / 900 * Math.PI), env = 0.45 + 0.55 * Math.abs(Math.sin(t * 5.1 + x / 130) * Math.sin(t * 2.3 - x / 310));
          var y = 95 + (Math.sin(x / 9 + t * 24) * 0.6 + Math.sin(x / 23 - t * 17) * 0.4) * 78 * k * env * level;
          if (x) g.lineTo(x, y); else g.moveTo(x, y);
        }
        g.stroke();
      });
      if (!dead && !EH.reduced()) raf = requestAnimationFrame(wave);
    })();

    var a = answers(q, ctx.submit), c = wrap([deck, head("", q.prompt)], a, "b-listen");
    c.holdTimer = true;
    c.start = function () { run(false); };
    c.key = function (e) { if (e.key.toLowerCase() === "r") { run(e.shiftKey); return true; } return a.key(e); };
    var settle = c.settle;
    c.settle = function (ok) { settle(ok); aloud.hidden = true; show(true); };
    c.destroy = function () { dead = true; cancelAnimationFrame(raf); EH.speech.stop(); };
    c.pause = function () { EH.speech.stop(); };
    return c;
  };

  /* ---------- tiles: shared by scramble, build, gap and match ----------
     Tap a tile, type it, or drag it into a slot. */
  function tileGame(o) {
    var locked = false, armed = null, tray = h("div.tray", { class: o.trayClass || "" });
    var slots = o.slots.map(function (s, i) {
      var cell = h("button.slot", { type: "button", "aria-label": EH.t("emptySlot", { n: i + 1 }), style: s.width ? { "min-width": s.width } : null, onclick: function (e) { if (e.target === cell || o.arm) tapSlot(i); } });
      cell._i = i; return { cell: cell, want: s.want, tile: null, fixed: false };
    });
    var tiles = EH.shuffle(o.items).map(function (text, n) {
      var b = h("button.tile", { type: "button", lang: "en", dir: "ltr" }, o.letters ? null : h("span.tile-n", { "aria-hidden": "true" }, n + 1), h("span", {}, text));
      var T = { text: text, el: b, home: h("span.tile-home"), slot: null };
      T.home.appendChild(b); tray.appendChild(T.home);
      drag(T); return T;
    });
    var check = h("button.btn.main.big.check", { type: "button", disabled: true, onclick: verify }, h("span", { svg: EH.icons.ui("check") }), EH.t("verify"));

    function full() { return slots.every(function (s) { return s.tile; }); }
    function refresh() { check.disabled = locked || !full(); slots.forEach(function (s) { s.cell.classList.toggle("full", !!s.tile); }); }
    function toTray(T) { if (T.slot) { T.slot.tile = null; T.slot = null; } T.el.classList.remove("bad"); T.home.appendChild(T.el); }
    function place(T, s) {
      if (!s || s.fixed || locked) return;
      if (s.tile && s.tile !== T) toTray(s.tile);
      if (T.slot) T.slot.tile = null;
      T.slot = s; s.tile = T; s.cell.appendChild(T.el); EH.audio.play("place"); arm(null); refresh();
    }
    function arm(T) { if (armed) armed.el.classList.remove("armed"); armed = T; if (T) T.el.classList.add("armed"); o.slots.forEach(function (_, i) { slots[i].cell.classList.toggle("calling", !!T && !slots[i].tile); }); }
    function tapTile(T) {
      if (locked || (T.slot && T.slot.fixed)) return;
      if (T.slot) { if (armed && armed !== T) return place(armed, T.slot); toTray(T); EH.audio.play("lift"); refresh(); T.el.focus({ preventScroll: true }); return; }
      if (o.arm) { arm(armed === T ? null : T); EH.audio.play("click"); return; }
      place(T, slots.filter(function (s) { return !s.tile; })[0]);
    }
    function tapSlot(i) { if (armed) place(armed, slots[i]); }

    /* The drag is followed on the document, not the tile: a fast flick can
       leave the tile before the browser reports the first movement. */
    function drag(T) {
      var el = T.el, x0, y0, id = null, moved = false;
      el.addEventListener("pointerdown", function (e) {
        if (locked || e.button || id !== null || (T.slot && T.slot.fixed)) return;
        x0 = e.clientX; y0 = e.clientY; id = e.pointerId; moved = false;
        document.addEventListener("pointermove", move); document.addEventListener("pointerup", up); document.addEventListener("pointercancel", up);
      });
      function move(e) {
        if (e.pointerId !== id) return;
        var dx = e.clientX - x0, dy = e.clientY - y0;
        if (!moved && Math.hypot(dx, dy) < 8) return;
        if (!moved) { moved = true; el.classList.add("drag"); EH.audio.play("lift"); }
        el.style.transform = "translate(" + dx + "px," + dy + "px) scale(1.08)";
        var s = under(e); slots.forEach(function (k) { k.cell.classList.toggle("over", k === s); });
      }
      function up(e) {
        if (e.pointerId !== id) return;
        id = null;
        document.removeEventListener("pointermove", move); document.removeEventListener("pointerup", up); document.removeEventListener("pointercancel", up);
        if (!moved) return;
        el.style.transform = ""; el.classList.remove("drag");
        slots.forEach(function (k) { k.cell.classList.remove("over"); });
        var s = e.type === "pointerup" ? under(e) : null;
        if (s) place(T, s); else if (T.slot && !locked) { toTray(T); refresh(); }
        setTimeout(function () { moved = false; }, 0);   // swallow only the click that ends this drag
      }
      el.addEventListener("dragstart", function (e) { e.preventDefault(); });
      el.addEventListener("click", function (e) { e.stopPropagation(); if (!moved) tapTile(T); });
    }
    function under(e) {
      var best = null, dist = 1e9;
      slots.forEach(function (s) {
        var r = (o.zone ? o.zone(s.cell) : s.cell).getBoundingClientRect(), m = 18;
        if (!s.fixed && e.clientX > r.left - m && e.clientX < r.right + m && e.clientY > r.top - m && e.clientY < r.bottom + m) {
          var d = Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2); if (d < dist) { dist = d; best = s; }
        }
      });
      return best;
    }
    function same(a, b) { return S.norm(a) === S.norm(b); }
    function verify() {
      if (locked || !full()) return;
      locked = true; arm(null); refresh(); EH.audio.play("scan");
      o.root().classList.add("scanning");
      EH.fx.wait(620).then(function () {
        o.root().classList.remove("scanning");
        o.submit(slots.every(function (s) { return same(s.tile.text, s.want); }));
      });
    }
    return {
      slots: slots, tray: tray, check: check,
      key: function (e) {
        var k = e.key.toLowerCase(), T;
        if (e.key === "Enter") { if (e.target === check) return false; if (full() && !locked) { verify(); return true; } return e.target.classList && e.target.classList.contains("tile") ? false : true; }
        if (e.key === "Backspace") { for (var i = slots.length - 1; i >= 0; i--) if (slots[i].tile && !slots[i].fixed && !locked) { toTray(slots[i].tile); EH.audio.play("lift"); refresh(); break; } return true; }
        if (o.letters && /^[a-z]$/.test(k)) {
          T = tiles.filter(function (t) { return !t.slot && t.text.toLowerCase() === k; })[0]; if (T && !locked) tapTile(T); return true;
        }
        if (o.arm && armed && /^[a-h]$/.test(k)) { place(armed, slots[k.charCodeAt(0) - 97]); return true; }
        if (!o.letters && /^[1-9]$/.test(k)) { T = tiles[+k - 1]; if (T) tapTile(T); return true; }
        return false;
      },
      /* Keep the right tiles in place; send the wrong ones back. */
      retry: function () {
        slots.forEach(function (s) { if (same(s.tile.text, s.want)) { s.fixed = true; s.tile.el.classList.add("good"); } else s.tile.el.classList.add("bad"); });
        setTimeout(function () {
          if (!locked) return;
          slots.forEach(function (s) { if (!s.fixed && s.tile) toTray(s.tile); });
          locked = false; refresh();
        }, 750);
      },
      settle: function (ok) {
        locked = true;
        if (!ok) {
          slots.forEach(function (s) { if (s.tile && !same(s.tile.text, s.want)) toTray(s.tile); });
          slots.forEach(function (s) { if (s.tile) return; var T = tiles.filter(function (t) { return !t.slot && same(t.text, s.want); })[0]; if (T) { T.slot = s; s.tile = T; s.cell.appendChild(T.el); } });
        }
        slots.forEach(function (s) { if (s.tile) s.tile.el.classList.add("good"); s.cell.classList.add("full"); });
        tray.classList.add("done"); check.disabled = true; check.classList.add("gone");
      }
    };
  }
  function tileBoard(g, el) { return { el: el, key: g.key, retry: g.retry, settle: g.settle, anchor: function () { return g.slots[Math.floor(g.slots.length / 2)].cell; }, destroy: function () {} }; }

  C.scramble = function (q, ctx) {
    var word = q.word.trim().toUpperCase(), el;
    var g = tileGame({ letters: true, slots: word.split("").map(function (c) { return { want: c }; }), items: word.split(""), submit: ctx.submit, root: function () { return el; } });
    /* never show the letters already in the right order */
    el = h("div.board.b-scramble", {}, q.image ? h("div.holo", {}, EH.picture(q.image, "")) : null, head("", q.prompt),
      h("div.slots", { dir: "ltr" }, g.slots.map(function (s) { return s.cell; })), g.tray, g.check);
    if (q.image) el.classList.add("with-pic");
    return tileBoard(g, el);
  };
  C.build = function (q, ctx) {
    var pieces = S.filled(q.pieces), el;
    var g = tileGame({ slots: pieces.map(function (p) { return { want: p }; }), items: pieces.concat(S.filled(q.extra)), submit: ctx.submit, root: function () { return el; } });
    el = h("div.board.b-build", {}, q.image ? h("div.holo", {}, EH.picture(q.image, "")) : null, head("", q.prompt),
      h("div.slots.joined", { dir: "ltr" }, g.slots.map(function (s) { return s.cell; })), g.tray, g.check);
    if (q.image) el.classList.add("with-pic");
    return tileBoard(g, el);
  };
  C.gap = function (q, ctx) {
    var blanks = S.filled(q.blanks), all = blanks.concat(S.filled(q.extra)), el;
    var w = Math.max.apply(null, all.map(function (s) { return s.length; })) * 0.5 + 1.6 + "em";
    var g = tileGame({ slots: blanks.map(function (b) { return { want: b, width: w }; }), items: all, submit: ctx.submit, root: function () { return el; } });
    var line = h("p.sentence.en", { lang: "en" });
    /* punctuation stays attached to the blank in front of it */
    q.sentence.split(/_{2,}/).forEach(function (part, i) {
      var tail = i ? (/^\s*([.,!?;:]+)/.exec(part) || ["", ""]) : ["", ""];
      if (i) line.appendChild(h("span.keep", { class: tail[1] ? "tail" : null }, g.slots[i - 1].cell, tail[1]));
      line.appendChild(document.createTextNode(part.slice(tail[0].length)));
    });
    el = h("div.board.b-gap", {}, head(EH.t("gapAsk")), line, g.tray, g.check);
    return tileBoard(g, el);
  };
  C.match = function (q, ctx) {
    var pairs = EH.shuffle(q.pairs.filter(function (p) { return String(p.word).trim() && String(p.image).trim(); })).slice(0, 6), el;
    var g = tileGame({ arm: true, slots: pairs.map(function (p) { return { want: p.word }; }), items: pairs.map(function (p) { return p.word; }), submit: ctx.submit, root: function () { return el; }, zone: function (c) { return c.parentNode; } });
    el = h("div.board.b-match", {}, head("", q.prompt),
      h("div.targets", { class: "n" + pairs.length }, pairs.map(function (p, i) {
        var t = h("div.target", { onclick: function (e) { if (e.target.closest(".tile") || e.target === g.slots[i].cell) return; g.slots[i].cell.click(); } },
          h("span.target-n", { "aria-hidden": "true" }, "ABCDEF"[i]), h("div.holo", {}, EH.picture(p.image, "")), g.slots[i].cell);
        return t;
      })), g.tray, g.check);
    return tileBoard(g, el);
  };

  /* ---------- hidden vocabulary clues ---------- */
  C.clue = function (q, ctx) {
    var list = S.filled(q.clues), open = 0, a = answers(q, ctx.submit);
    var cards = list.map(function (c, i) { return h("li.clue", {}, h("span.clue-n", {}, EH.t("clueN", { n: i + 1 })), h("span.clue-t.en", { lang: "en" })); });
    var more = h("button.btn.decrypt", { type: "button", onclick: function () { next(true); } }, h("span", { svg: EH.icons.ui("lock") }), EH.t("decrypt"));
    function next(sound) {
      if (open >= list.length) return;
      var text = list[open], box = cards[open].querySelector(".clue-t");
      cards[open].classList.add("open"); open += 1; more.classList.toggle("gone", open >= list.length);
      if (sound) EH.audio.play("scan");
      if (EH.reduced()) { box.textContent = text; return; }
      var t0 = performance.now(), glyphs = "#%&$@?/\\<>=+*01";
      box.setAttribute("aria-label", text);
      (function spin(now) {
        var k = Math.max(0, (now - t0) / 750), n = Math.floor(k * text.length);
        box.textContent = k >= 1 ? text : text.slice(0, n) + text.slice(n).replace(/\S/g, function () { return glyphs[(Math.random() * glyphs.length) | 0]; });
        if (k < 1) requestAnimationFrame(spin);
      })(t0);
    }
    cards.forEach(function (c, i) { if (i) c.querySelector(".clue-t").textContent = ""; });
    next(false);
    var c = wrap([h("ol.clues", {}, cards), more, head("", "")], a, "b-clue");
    c.el.querySelector(".ask").appendChild(h("h2.ask-q", {}, EH.t("clueAsk")));
    c.key = function (e) { if (e.key.toLowerCase() === "c") { next(true); return true; } return a.key(e); };
    var settle = c.settle; c.settle = function (ok) { while (open < list.length) next(false); settle(ok); };
    return c;
  };

  /* ---------- find the mistake, then repair it ---------- */
  C.fix = function (q, ctx) {
    var words = S.tokens(q.sentence), at = S.findWrong(q), found = false, locked = false, last = null, a = null;
    var how = h("p.ask-how", { role: "status" }, EH.t("fixAsk"));
    var toks = words.map(function (w, i) { return h("button.tok", { type: "button", onclick: function () { tap(i); } }, w); });
    var line = h("div.sentence.toks.en", { lang: "en" }, toks.map(function (t, i) { return [t, i < toks.length - 1 ? " " : ""]; }));
    var bay = h("div.repair");
    var el = h("div.board.b-fix", {}, h("div.ask", {}, how), line, bay);
    function inWrong(i) { return i >= at[0] && i <= at[1]; }
    function tap(i) {
      if (locked || found || toks[i].disabled) return;
      if (!inWrong(i)) { last = toks[i]; locked = true; ctx.submit(false); return; }
      EH.audio.play("unlock"); openBay();
    }
    function openBay() {
      found = true;
      toks.forEach(function (t, i) { t.disabled = true; t.classList.toggle("broken", inWrong(i)); });
      how.textContent = EH.t("fixAsk2");
      a = answers(q, function (ok) { locked = true; ctx.submit(ok); });
      bay.appendChild(a.el); bay.classList.add("open"); ctx.refit();
    }
    return {
      el: el, destroy: function () {},
      key: function (e) { if (a) return a.key(e); if (/^[1-9]$/.test(e.key)) { var i = +e.key - 1; if (toks[i]) tap(i); return true; } return false; },
      retry: function () { locked = false; if (a) a.retry(); else { last.classList.add("bad"); last.disabled = true; } },
      settle: function (ok) {
        if (!a) openBay();
        a.settle(ok);
        var fixed = q.options[q.answer], tail = (words[at[1]].match(/[.,!?;:]+$/) || [""])[0];
        toks.forEach(function (t, i) { if (i === at[0]) { t.textContent = fixed + (/[.,!?;:]$/.test(fixed) ? "" : tail); t.className = "tok mended"; } else if (inWrong(i)) t.remove(); });
        how.textContent = "";
      },
      anchor: function () { return toks[at[0]]; }
    };
  };

  /* ---------- evidence: answer with a sentence from the file ---------- */
  C.evidence = function (q, ctx) {
    var target = S.findSentence(ctx.doc.source, q.evidence), last = null;
    ctx.doc.listen(function (i) { ctx.doc.listen(null); last = i; ctx.submit(i === target); }, true);
    return {
      el: h("div.board.b-evidence", {}, head(EH.t("evidenceAsk"), q.prompt), h("div.loupe", { "aria-hidden": "true", svg: EH.icons.fingerprint })),
      key: function () { return false; },
      retry: function () { ctx.doc.mark(last, "miss"); ctx.doc.resume(); },
      settle: function () { ctx.doc.listen(null); ctx.doc.mark(target, "proof"); },
      anchor: function () { return ctx.doc.sentence(target); },
      destroy: function () { ctx.doc.listen(null); }
    };
  };

  /* ---------- the classified file itself ---------- */
  EH.fileView = function (doc) {
    var list = S.docSentences(doc), handler = null, old = null;
    var spans = list.map(function (s, i) {
      return h("span.sen", { onclick: function () { if (handler && !spans[i].classList.contains("sealed")) handler(i); },
        onkeydown: function (e) { if (handler && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); e.stopPropagation(); handler(i); } } }, s.text);
    });
    var paras = (doc.paragraphs || []).map(function (_, p) {
      var box = h("p.para");
      list.forEach(function (s, i) { if (s.paragraph === p) { box.appendChild(spans[i]); box.appendChild(document.createTextNode(" ")); } });
      return box;
    });
    var body = h("div.file-body", {}, paras);
    var el = h("article.file.en", { lang: "en" },
      h("span.file-tab", {}, doc.code || "FILE"), h("span.file-clip", { "aria-hidden": "true" }),
      h("span.file-stamp", { "aria-hidden": "true" }, "Classified"), h("h2.file-title", {}, doc.title || ""), body, h("i.file-scan", { "aria-hidden": "true" }));
    spans.forEach(function (s) { s.classList.add("sealed"); s.setAttribute("aria-hidden", "true"); });
    function live(on) { spans.forEach(function (s) { if (on && !s.classList.contains("sealed")) { s.setAttribute("role", "button"); s.tabIndex = 0; } else { s.removeAttribute("role"); s.removeAttribute("tabindex"); } }); el.classList.toggle("search", !!on); }
    return {
      el: el, source: doc, total: paras.length,
      paragraphOf: function (text) { var i = S.findSentence(doc, text); return i < 0 ? paras.length - 1 : list[i].paragraph; },
      reveal: function (n) {
        var k = 0;
        list.forEach(function (s, i) {
          if (s.paragraph <= n && spans[i].classList.contains("sealed")) { spans[i].style.setProperty("--wait", k++ * 0.16 + "s"); spans[i].classList.remove("sealed"); spans[i].removeAttribute("aria-hidden"); }
        });
        if (k) { el.classList.remove("sweep"); void el.offsetWidth; el.classList.add("sweep"); EH.audio.play("scan"); }
      },
      listen: function (fn) { if (handler) old = handler; handler = fn; if (fn) old = fn; live(!!fn); },
      resume: function () { handler = old; live(true); },
      mark: function (i, cls) { if (spans[i]) spans[i].classList.add(cls); },
      clear: function () { spans.forEach(function (s) { s.classList.remove("proof", "miss"); }); },
      sentence: function (i) { return spans[i]; },
      fit: function () { fit(el, body, 1.5, 0.8); }
    };
  };

  /* Shrink text until the box no longer overflows: no scrolling in class. */
  function fit(scope, box, max, min) {
    var f = max;
    scope.style.setProperty("--fit", f);
    while (f > min && (box.scrollHeight > box.clientHeight + 2 || box.scrollWidth > box.clientWidth + 2)) { f -= 0.05; scope.style.setProperty("--fit", f.toFixed(2)); }
  }
  EH.fit = fit;
})();
