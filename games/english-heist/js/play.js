/* ===========================================================
   THE ENGLISH HEIST — mission runner
   Connects the engine (rules) to the renderers (questions) and the
   HUD. Every mission, including the final one, runs through here.
   =========================================================== */
(function () {
  "use strict";
  var EH = window.EH, h = EH.h, E = EH.Engine;
  EH.screens = EH.screens || {};

  EH.ACCENT = { sound: "cyan", words: "violet", grammar: "red", files: "gold", final: "gold" };
  var LOOK = {
    sound: { color: "cyan", lasers: 1, dim: 0.62 }, words: { color: "violet", lasers: 0, dim: 0.66 },
    grammar: { color: "cyan", lasers: 6, dim: 0.6 }, files: { color: "gold", lasers: 0, dim: 0.4 },
    final: { color: "red", lasers: 5, dim: 0.62 }
  };
  /* Where the fingerprint may hide: margins that stay clear of answers. */
  var SPOTS = [[2.2, 22], [95, 30], [2.6, 80], [94.5, 84], [95.5, 58], [1.8, 52]];
  var SCANS = 3;

  EH.keyRow = function (game) {
    return h("span.keyrow", { role: "img", "aria-label": EH.t("keys") + ": " + E.keys(game).length + " / " + game.order.length },
      game.order.map(function (id) { return h("i", { "data-key": id, class: game.missions[id].done ? "got" : "", svg: EH.icons.key }); }));
  };

  EH.screens.play = function (params) {
    var app = EH.app, id = params.id, game = app.game, mission = app.lesson.missions[id], qs = mission.questions;
    var final = id === "final", doc = null, door = null, ctl = null, q = null;
    var phase = "ask";                       // ask | settled | over
    var limit = 0, left = 0, running = false, late = false, shownAt = 0, last = performance.now(), paused = false, lastTick = 0;
    var missed = false, solved = false, spotQ = Math.floor(Math.random() * qs.length), spot = SPOTS[Math.floor(Math.random() * SPOTS.length)], scans = SCANS;
    var asked = 0, alive = true;

    E.startMission(game, id);
    EH.scene.baseAlarm = final ? 0.45 : 0;
    EH.scene.set(Object.assign({ vx: final ? (EH.prefs.lang === "ar" ? 0.2 : 0.8) : 0.5, vy: 0.46, alarm: EH.scene.baseAlarm }, LOOK[id]));
    if (final) EH.audio.startMusic(true);

    /* ---------- HUD ---------- */
    var scoreEl = h("b.hud-score", { "data-value": game.score }, game.score.toLocaleString("en-US"));
    var comboEl = h("span.combo", { hidden: true });
    var timeEl = h("b.hud-time"), bar = h("i"), timeBox = h("div.hud-clock", { role: "timer", "aria-label": EH.t("time") }, timeEl);
    var hud = h("header.hud", {},
      h("div.hud-name", {}, h("span.hud-n", {}, E.MISSIONS.indexOf(id) + 1), h("div", {}, h("b", {}, EH.t("m_" + id)), h("small", {}, EH.t("s_" + id)))),
      timeBox,
      h("div.hud-right", {}, comboEl, h("div.hud-points", {}, h("small", {}, EH.t("score")), scoreEl), EH.keyRow(game),
        app.tools(h("button.tool", { type: "button", "aria-label": EH.t("pause"), title: EH.t("pause"), svg: EH.icons.ui("pause"), onclick: pause }), true)),
      h("div.timebar", { "aria-hidden": "true" }, bar));

    /* ---------- stage ---------- */
    var host = h("div.host"), stage = h("div.stage", {}, host), print;
    if (id === "files" && mission.document) { doc = EH.fileView(mission.document); stage.insertBefore(doc.el, host); stage.classList.add("with-file"); }
    if (final) {
      door = EH.vault(); stage.appendChild(h("div.stage-door", {}, door.el)); stage.classList.add("with-door");
      door.setKeys(EH.keyFlags(game));
    }
    stage.appendChild(print = h("button.print-spot", { type: "button", hidden: true, "aria-label": EH.t("fingerprint"), svg: EH.icons.fingerprint, style: { left: spot[0] + "%", top: spot[1] + "%" }, onclick: clue }));
    stage.appendChild(h("i.uv-bar", { "aria-hidden": "true" }));

    /* ---------- dock ---------- */
    var bolts = h("div.bolts", { "aria-hidden": "true" }, qs.map(function () { return h("i"); })), count = h("span.count");
    var msg = h("div.msg", { role: "status", "aria-live": "polite" });
    var uvB = h("button.btn.quiet.uv", { type: "button", onclick: scan }, h("span", { svg: EH.icons.ui("uv") }), EH.t("uv"), h("small", {}, EH.t("uvLeft", { n: scans })));
    var nextB = h("button.btn.main.big.next", { type: "button", hidden: true, onclick: next }, EH.t("next"), h("span.flip", { svg: EH.icons.ui("next") }));
    var dock = h("footer.dock", {}, h("div.dock-a", {}, count, bolts), msg, h("div.dock-b", {}, uvB, nextB));

    var el = h("section", { "data-accent": EH.ACCENT[id], "data-mission": id }, hud, stage, dock);

    /* ---------- one question ---------- */
    function ask() {
      var i = E.current(game);
      q = qs[i]; phase = "ask"; missed = false; solved = false; late = false; asked += 1;
      if (ctl) ctl.destroy();
      if (doc) { doc.clear(); doc.reveal(q.evidence ? neededParagraph(i) : doc.total - 1); }
      ctl = EH.challenges[q.type](q, { submit: submit, startTimer: startTimer, doc: doc, refit: refit });
      host.textContent = ""; host.appendChild(ctl.el);
      refit();
      msg.textContent = ""; msg.className = "msg"; nextB.hidden = true; uvB.hidden = false; dock.className = "dock";
      print.hidden = !(i === spotQ && !game.missions[id].clue); print.classList.remove("lit");
      count.textContent = final ? EH.t("lock", { a: game.missions[id].solved + 1, b: qs.length }) : EH.t("question", { a: asked, b: qs.length });
      Array.prototype.forEach.call(bolts.children, function (b, n) { if (final ? n === game.missions[id].solved : n === asked - 1) b.classList.add("now"); else b.classList.remove("now"); });
      /* Reading takes longer, so files and passages get half as much time again. */
      limit = q.time > 0 ? +q.time : app.timer() * (doc || q.passage ? 1.5 : 1);
      left = limit; running = false; lastTick = 0; drawTime();
      if (ctl.start) setTimeout(function () { if (alive && phase === "ask" && !paused) ctl.start(); }, EH.reduced() ? 200 : 900);
      if (!ctl.holdTimer) setTimeout(startTimer, 700);
      shownAt = performance.now();
    }
    function neededParagraph(upTo) {
      var n = 0;
      for (var k = 0; k <= upTo; k++) n = Math.max(n, qs[k].evidence ? doc.paragraphOf(qs[k].evidence) : doc.total - 1);
      return n;
    }
    function startTimer() { if (phase === "ask" && limit > 0) running = true; }
    function refit() { var b = host.firstChild; if (b) EH.fit(b, host, 1, 0.55); if (doc) doc.fit(); }

    /* ---------- answers ---------- */
    function submit(ok) {
      if (phase !== "ask") return;
      var r = E.submit(game, ok, limit > 0 && !late ? left / limit : null);
      if (!r) return;
      running = false;
      if (r.type === "correct") right(r);
      else if (r.type === "retry") {
        missed = true; EH.audio.play("wrong"); EH.fx.shake(document.getElementById("shaker")); EH.fx.alarm(700);
        ctl.retry(); say("retry", EH.t("retry")); comboEl.hidden = true;
      } else {
        phase = "settled"; missed = true;
        EH.audio.play("wrong"); EH.audio.play("alarm"); EH.fx.shake(document.getElementById("shaker")); EH.fx.alarm(1100);
        ctl.settle(false); mark("miss"); comboEl.hidden = true;
        say("reveal", EH.t("reveal") + (r.requeued ? " · " + EH.t("requeue") : ""), EH.tx(q.explain)); finishQ();
      }
    }
    function right(r) {
      phase = "settled"; solved = true;
      ctl.settle(true); mark("ok"); EH.audio.play("correct");
      var a = ctl.anchor && ctl.anchor();
      if (a) EH.fx.burstAt(a, { count: r.clean ? 90 : 45 });
      EH.fx.countTo(scoreEl, game.score, 800, true);
      if (r.combo >= 2) { comboEl.hidden = false; comboEl.textContent = EH.t("comboX", { n: r.combo }); comboEl.classList.remove("pop"); void comboEl.offsetWidth; comboEl.classList.add("pop"); }
      say("right", EH.t("right"), EH.tx(q.explain), r.parts);
      EH.scene.dolly(1.6);
      if (id === "grammar") EH.scene.set({ lasers: Math.max(0, Math.round(LOOK.grammar.lasers * (1 - game.missions[id].solved / qs.length))) });
      if (door) { door.notch(game.missions[id].solved / qs.length); setTimeout(function () { EH.audio.play("unlock"); }, 350); }
      achieve(r); finishQ();
    }
    function achieve(r) {
      if (r.clean) give("first");
      if (missed) give("comeback");
      if (r.combo === 3) give("streak3");
      if (r.combo === 6) give("streak6");
      if (r.clean && limit > 0 && left / limit >= 0.85) give("quick");
    }
    function give(name) {
      if (app.unlockedAch[name]) return;
      app.unlockedAch[name] = true;
      setTimeout(function () { EH.fx.toast(EH.t("ach"), EH.t("a_" + name)); EH.audio.play("achieve"); }, 700);
    }
    function finishQ() {
      /* show the class where the answer was written */
      if (doc && q.evidence) doc.mark(EH.Schema.findSentence(mission.document, q.evidence), "proof");
      uvB.hidden = true; nextB.hidden = false; refit(); nextB.focus({ preventScroll: true }); }
    function mark(cls) {
      var b = bolts.children[final ? (cls === "ok" ? game.missions[id].solved - 1 : -1) : asked - 1];
      if (b) { b.classList.remove("now"); b.classList.add(cls); }
    }
    function say(cls, title, text, parts) {
      msg.textContent = ""; msg.className = "msg show " + cls; dock.className = "dock " + cls;
      msg.appendChild(h("div.msg-top", {}, h("strong", {}, title), (parts || []).map(function (p) { return h("span.chip", { class: p.key }, EH.t("p_" + p.key) + " +" + p.points); })));
      if (text) msg.appendChild(h("p", {}, text));
    }

    function next() {
      if (phase !== "settled" || EH.fx.busy) return;
      EH.audio.play("click"); EH.speech.stop();
      var r = E.next(game, solved);
      if (!r) return;
      if (r.type === "question") { ask(); if (!EH.reduced()) EH.scene.dolly(2.4); return; }
      phase = "over"; running = false; alive = false; ctl.destroy();
      if (!game.missions[id].wrong) give("perfect");
      if (final) return app.go("escape");
      finish(r);
    }

    /* ---------- mission complete ---------- */
    function finish(r) {
      var m = game.missions[id], ready = E.status(game, "final") === "ready";
      EH.audio.play("complete"); EH.scene.set({ lasers: 0, color: "gold", alarm: 0 });
      var layers = []; for (var i = -4; i <= 4; i++) layers.push(h("i", { svg: EH.icons.key, style: { transform: "translateZ(" + i * 0.09 + "rem)" } }));
      var big = h("div.bigkey", { "aria-hidden": "true" }, h("div.bigkey-spin", {}, layers)), total = h("b", { "data-value": game.score - r.points }, (game.score - r.points).toLocaleString("en-US"));
      var panel = h("div.finish", {}, h("i.rays", { "aria-hidden": "true" }), big,
        h("div.finish-copy", {}, h("h2", {}, EH.t("complete")), h("p.finish-key", {}, EH.t("keyGot", { n: "\u2066" + E.keys(game).length + " / " + game.order.length + "\u2069" })),
          h("dl.finish-stats", {}, stat("resCorrect", m.correct), stat("resWrong", m.wrong), stat("bonusM", "\u2066+" + r.points + "\u2069"), h("div.sum", {}, h("dt", {}, EH.t("score")), h("dd", {}, total))),
          h("button.btn.gold.big", { type: "button", onclick: function () {
            if (EH.fx.busy) return;
            EH.audio.play("key");
            if (r.finished) { app.log(); EH.fx.doors({ middle: function () { app.go("results", {}); } }); }
            else EH.fx.doors({ middle: function () { app.go("map"); } });
          } }, EH.t(r.finished ? "toResults" : ready ? "toEscape" : "toMap"), h("span.flip", { svg: EH.icons.ui("next") }))));
      el.appendChild(panel); hud.inert = true; stage.inert = true; dock.inert = true;
      panel.querySelector("button").focus({ preventScroll: true });
      var k = hud.querySelector('[data-key="' + id + '"]'); if (k) k.classList.add("got");
      EH.fx.countTo(scoreEl, game.score, 900); EH.fx.countTo(total, game.score, 1400, true);
      EH.fx.wait(350).then(function () { EH.fx.burstAt(big, { count: 180, power: 900, life: 1.6 }); EH.audio.play("key"); });
    }
    function stat(k, v) { return h("div", {}, h("dt", {}, EH.t(k)), h("dd", {}, v)); }

    /* ---------- hidden clue ---------- */
    function scan() {
      if (phase !== "ask" || uvB.disabled) return;
      if (game.missions[id].clue) { EH.fx.toast(EH.t("uv"), EH.t("uvDone"), "plain"); return; }
      scans -= 1; uvB.disabled = true; uvB.querySelector("small").textContent = EH.t("uvLeft", { n: scans });
      EH.audio.play("scan"); stage.classList.remove("uv-on"); void stage.offsetWidth; stage.classList.add("uv-on");
      EH.fx.wait(900).then(function () {
        if (!alive) return;
        if (!print.hidden) { print.classList.add("lit"); EH.fx.toast(EH.t("uv"), EH.t("uvSee"), "clue"); }
        else EH.fx.toast(EH.t("uv"), EH.t("uvEmpty"), "plain");
        return EH.fx.wait(1400);
      }).then(function () { stage.classList.remove("uv-on"); uvB.disabled = scans <= 0; });
    }
    function clue() {
      if (!E.foundClue(game)) return;
      EH.fx.burstAt(print, { count: 80, colors: ["#d9ccff", "#a78bff", "#7a5cf0", "#fff"] });
      print.hidden = true; EH.audio.play("achieve"); EH.fx.countTo(scoreEl, game.score, 800, true);
      app.modal(h("div.box.cluebox", {}, h("span.cluebox-mark", { svg: EH.icons.fingerprint }), h("h2", {}, EH.t("clueFound")), h("p.chip.streak", {}, "+" + E.SCORING.clue),
        h("p.box-text", {}, EH.tx(mission.clue) || EH.t("a_eyes")), h("form", { method: "dialog" }, h("button.btn.main.big", { autofocus: true }, EH.t("resume")))), function () { give("eyes"); });
    }

    /* ---------- clock ---------- */
    function drawTime() {
      if (!(limit > 0)) { timeBox.hidden = true; bar.style.transform = "scaleX(0)"; return; }
      timeBox.hidden = false; timeEl.textContent = EH.clock(Math.ceil(left));
      bar.style.transform = "scaleX(" + Math.max(0, left / limit) + ")";
      el.classList.toggle("hurry", left <= 10 && phase === "ask");
    }
    var timer = setInterval(function () {
      var now = performance.now(), dt = Math.min(1, (now - last) / 1000); last = now;
      if (paused || EH.fx.busy || document.hidden || document.getElementById("modal").open || phase === "over") return;
      E.tick(game, dt);
      if (!running) return;
      left = Math.max(0, left - dt); drawTime();
      if (left <= 5 && left > 0 && Math.ceil(left) !== lastTick) { lastTick = Math.ceil(left); EH.audio.play("tick"); }
      if (left <= 0 && !late) {
        late = true; running = false; E.timeout(game);
        EH.audio.play("alarm"); EH.fx.alarm(1200); say("late", EH.t("timeUp"));
      }
    }, 100);

    /* ---------- pause ---------- */
    function pause() {
      if (paused || EH.fx.busy || phase === "over") return;
      paused = true; if (ctl.pause) ctl.pause(); EH.audio.suspend();
      var then = null;
      function item(key, cls, fn) { return h("button.btn", { class: cls, type: "button", onclick: function () { then = fn; close(); } }, EH.t(key)); }
      var keys = [["1–6", "kAns"], ["Enter", "kNext"], ["R", "kReplay"], ["U", "kUv"], ["P / Esc", "kPause"], ["F", "kFull"], ["M", "kMute"]];
      var close = app.modal(h("div.box.pausebox", {}, h("h2", {}, EH.t("paused")),
        h("div.pause-cols", {},
          h("div.pause-acts", {}, h("button.btn.main.big", { type: "button", autofocus: true, onclick: function () { close(); } }, h("span", { svg: EH.icons.ui("play") }), EH.t("resume")),
            item("restartM", "", function () { EH.fx.doors({ middle: function () { app.go("play", { id: id }); } }); }),
            item("leaveM", "", function () { EH.fx.doors({ middle: function () { app.go("map"); } }); }),
            item("endOp", "", function () { app.log(); EH.fx.doors({ middle: function () { app.go("results", {}); } }); }),
            item("restartG", "quiet", function () { app.confirm(EH.t("restartAsk"), function () { app.launch(); }, resumeNow); }),
            item("setup", "quiet", function () { app.confirm(EH.t("quitAsk"), function () { app.leave(); }, resumeNow); })),
          h("div.pause-info", {}, h("p.pause-score", {}, EH.t("score") + " ", h("b", {}, game.score.toLocaleString("en-US"))), h("h3", {}, EH.t("shortcuts")),
            h("dl.keys", {}, keys.map(function (k) { return h("div", {}, h("dt", {}, k[0]), h("dd", {}, EH.t(k[1]))); }))))),
        function () { EH.audio.resume(); if (then) { var f = then; then = null; f(); if (!document.getElementById("modal").open && !EH.fx.busy) resumeNow(); } else resumeNow(); });
    }
    function resumeNow() { if (!alive) return; paused = false; last = performance.now(); if (phase === "ask" && ctl.holdTimer && !running && !late && left === limit) ctl.start(); }

    function onResize() { refit(); }
    window.addEventListener("resize", onResize);

    return {
      el: el,
      mounted: function () {
        if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (alive) refit(); });
        ask();
      },
      key: function (e) {
        if (phase === "over") return false;
        if (e.key === "Escape") { pause(); return true; }
        if (phase === "settled" && (e.key === "Enter" || e.key === " ")) { if (performance.now() - shownAt > 400) next(); return true; }
        if (phase === "ask" && ctl.key(e)) return true;
        var k = e.key.toLowerCase();
        if (k === "p") { pause(); return true; }
        if (k === "u") { scan(); return true; }
        return false;
      },
      destroy: function () { alive = false; clearInterval(timer); window.removeEventListener("resize", onResize); if (ctl) ctl.destroy(); EH.speech.stop(); if (final) EH.audio.startMusic(false); }
    };
  };

  /* true = key in the door, false = missing, null = mission not in play */
  EH.keyFlags = function (game) {
    return E.MISSIONS.map(function (id) { return game.missions[id] ? game.missions[id].done : null; });
  };
})();
