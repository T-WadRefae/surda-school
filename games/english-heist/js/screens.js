/* ===========================================================
   THE ENGLISH HEIST — title, briefing, map, escape, results
   =========================================================== */
(function () {
  "use strict";
  var EH = window.EH, h = EH.h, E = EH.Engine;
  EH.screens = EH.screens || {};
  function rtl() { return EH.prefs.lang === "ar"; }

  /* ---------- title ---------- */
  EH.screens.home = function () {
    var door = EH.vault(), el;
    EH.scene.baseAlarm = 0;
    EH.scene.set({ color: "cyan", vx: rtl() ? 0.3 : 0.7, vy: 0.5, dim: 1, lasers: 3, alarm: 0 });
    function enter() {
      if (EH.fx.busy || el.classList.contains("leaving")) return;
      EH.audio.unlock(); EH.audio.play("unlock");
      el.classList.add("leaving"); door.unlock();
      EH.fx.wait(950).then(function () { EH.audio.play("door"); door.open(); return EH.fx.wait(1500); })
        .then(function () { el.classList.add("through"); EH.scene.dolly(8); return EH.fx.wait(750); })
        .then(function () { EH.app.go("setup"); });
    }
    el = h("section", {},
      h("div.home-door", {}, door.el),
      h("div.home-copy", {},
        h("h1.title", { lang: "en", dir: "ltr", "aria-label": "The English Heist" },
          h("span.title-the", { "aria-hidden": "true" }, "The"), h("span", { "aria-hidden": "true" }, "English"), h("span", { "aria-hidden": "true" }, "Heist")),
        h("p.home-op", {}, EH.t("operation")),
        h("p.home-tag", {}, EH.t("tagline")),
        h("div.home-go", {},
          h("button.btn.main.big", { type: "button", "data-focus": true, onclick: enter }, EH.t("enter")),
          h("button.btn.quiet.big", { type: "button", onclick: function () {
            EH.app.setup.lessonId = EH.LESSONS[0].id;
            EH.app.setup.missions = { sound: true, words: true, grammar: true, files: true, final: true };
            EH.app.launch();
          } }, EH.t("quick")))),
      h("div.home-tools", {}, EH.app.tools()),
      h("footer.home-foot", {}, h("span", {}, EH.t("forWho")), h("span", {}, EH.t("credit"))));
    return { el: el };
  };

  /* ---------- briefing ---------- */
  EH.screens.briefing = function () {
    var app = EH.app, s = app.setup, n = app.game.order.length, SC = E.SCORING, alive = true;
    EH.scene.baseAlarm = 0;
    EH.scene.set({ color: "cyan", vx: 0.5, vy: 0.42, dim: 0.5, lasers: 0, alarm: 0 });
    var lines = [
      EH.t("b1", { g: s.grade }), EH.t("b2", { t: EH.lessonTitle(app.lesson) }), EH.t("b3", { n: n }),
      EH.t(app.game.missions.final ? "b4" : "b4b")
    ];
    var ps = lines.map(function () { return h("p", {}); });
    var go = h("button.btn.main.big", { type: "button", "data-focus": true, onclick: function () {
      if (!EH.fx.busy) EH.fx.doors({ middle: function () { app.go("map"); } });
    } }, EH.t("accept"), h("span.flip", { svg: EH.icons.ui("next") }));
    var who = [s.teacher && [EH.t("handler"), s.teacher], s.school && [EH.t("base"), s.school], [EH.t("grade"), s.grade]].filter(Boolean);
    var el = h("section", {},
      h("header.bar", {}, h("span.bar-t", {}, EH.t("briefing")), app.tools()),
      h("div.brief", {},
        h("div.brief-main", {}, h("h1", {}, app.opTitle()),
          h("dl.who", {}, who.map(function (w) { return h("div", {}, h("dt", {}, w[0]), h("dd", {}, w[1])); })),
          h("div.brief-lines", { "aria-label": lines.join(" ") }, ps), go),
        h("aside.rules", {}, h("h2", {}, EH.t("rulesT")), h("ul", {},
          h("li", {}, EH.t("r1", { n: SC.correct })), app.timer() > 0 ? h("li", {}, EH.t("r2", { n: SC.fast })) : null, h("li", {}, EH.t("r3", { n: SC.streak })),
          h("li", {}, EH.t("r5", { n: SC.clue })), h("li.kind", {}, EH.t("r4", { n: SC.secondChance }))))));
    function type(i) {
      if (!alive || i >= lines.length) return;
      if (EH.reduced()) { ps.forEach(function (p, k) { p.textContent = lines[k]; }); return; }
      var k = 0, t = setInterval(function () {
        if (!alive) return clearInterval(t);
        k += 1; ps[i].textContent = lines[i].slice(0, k); ps[i].classList.add("typing");
        if (k % 2 && !EH.fx.busy) EH.audio.play("type");
        if (k >= lines[i].length) { clearInterval(t); ps[i].classList.remove("typing"); setTimeout(function () { type(i + 1); }, 260); }
      }, 24);
    }
    return { el: el, mounted: function () { setTimeout(function () { type(0); }, EH.reduced() ? 0 : 900); }, destroy: function () { alive = false; } };
  };

  /* ---------- building plan ---------- */
  var ROOMS = { sound: [1.5, 2, 37, 39], words: [41, 2, 37, 39], grammar: [1.5, 59, 37, 39], files: [41, 59, 37, 39] };
  var DOORWAY = { sound: [20, 50], words: [59.5, 50], grammar: [20, 50], files: [59.5, 50], final: [79, 50] };

  EH.screens.map = function () {
    var app = EH.app, game = app.game, moving = false, ready = E.status(game, "final") === "ready";
    EH.scene.baseAlarm = 0;
    EH.scene.set({ color: "cyan", vx: 0.5, vy: 0.5, dim: 0.26, lasers: 0, alarm: 0 });
    var agent = h("i.agent", { "aria-hidden": "true" });
    function room(id) {
      var st = E.status(game, id), i = E.MISSIONS.indexOf(id);
      var b = h("button.room", { type: "button", class: "room-" + id + " " + st, "data-accent": EH.ACCENT[id], disabled: st !== "ready", onclick: function () { enter(id, b); } },
        h("span.room-n", { "aria-hidden": "true" }, i + 1),
        h("span.room-copy", {}, h("b", {}, EH.t("m_" + id)), h("span", {}, EH.t("s_" + id)), h("em", {}, EH.t("st_" + st))),
        h("span.room-key", { class: st === "cleared" ? "got" : "", svg: EH.icons.key, "aria-hidden": "true" }));
      if (ROOMS[id]) { var r = ROOMS[id]; b.style.left = r[0] + "%"; b.style.top = r[1] + "%"; b.style.width = r[2] + "%"; b.style.height = r[3] + "%"; }
      return b;
    }
    var rooms = E.MISSIONS.map(room);
    var plan = h("div.plan", { dir: "ltr" }, h("i.plan-grid"), h("i.plan-sweep"),
      h("div.hall", { "aria-hidden": "true" }, h("i.hall-laser"), h("i.hall-laser.b"), h("i.hall-laser.c"), h("span", {}, EH.t("lobby"))),
      rooms.map(function (r) { r.dir = rtl() ? "rtl" : "ltr"; return r; }), agent);
    function enter(id) {
      if (moving || EH.fx.busy || E.status(game, id) !== "ready") return;
      moving = true; EH.audio.play("click");
      var d = DOORWAY[id], up = id === "sound" || id === "words", room2 = ROOMS[id];
      agent.style.left = d[0] + "%";
      EH.fx.wait(650).then(function () { if (room2) agent.style.top = (up ? 32 : 68) + "%"; else agent.style.left = "88%"; return EH.fx.wait(380); }).then(function () {
        var plate = h("div", { "data-accent": EH.ACCENT[id] }, h("div.plate-n", {}, E.MISSIONS.indexOf(id) + 1), h("div.plate-t", {}, EH.t("m_" + id)), h("p.plate-o", {}, EH.t("o_" + id)));
        EH.fx.doors({ plate: plate, middle: function () { app.go("play", { id: id }); } });
      });
    }
    var el = h("section", {},
      h("header.bar", {}, h("span.bar-t", {}, app.opTitle()),
        h("span.bar-score", {}, h("small", {}, EH.t("score") + " "), h("b", {}, game.score.toLocaleString("en-US"))), EH.keyRow(game), app.tools()),
      h("h1.map-h", { class: ready ? "hot" : "" }, EH.t(ready ? "mapFinal" : "map")),
      plan,
      h("footer.map-foot", {},
        h("button.btn.small.quiet", { type: "button", onclick: function () { app.confirm(EH.t("quitAsk"), app.leave); } }, EH.t("setup")),
        h("button.btn.small.quiet", { type: "button", onclick: function () { app.confirm(EH.t("restartAsk"), app.launch); } }, EH.t("restartG")),
        h("button.btn.small.quiet", { type: "button", onclick: function () { app.log(); EH.fx.doors({ middle: function () { app.go("results", {}); } }); } }, EH.t("endOp"))));
    var first = rooms.filter(function (r) { return !r.disabled; })[0];
    if (first) first.setAttribute("data-focus", "");
    return { el: el, key: function (e) { if (/^[1-5]$/.test(e.key)) { var id = E.MISSIONS[+e.key - 1]; enter(id); return true; } return false; } };
  };

  /* ---------- final escape ---------- */
  EH.screens.escape = function () {
    var app = EH.app, game = app.game, door = EH.vault(), over = false, W = EH.fx.wait;
    var flags = EH.keyFlags(game).map(function (f) { return f === true ? false : f; });
    door.setKeys(flags);
    EH.scene.baseAlarm = 1; EH.scene.set({ color: "red", vx: 0.5, vy: 0.5, dim: 0.9, lasers: 7, alarm: 1 });
    EH.audio.stopMusic();
    var skip = h("button.btn.small.quiet.skip", { type: "button", "data-focus": true, onclick: end }, EH.t("skip"));
    var el = h("section", {}, h("div.esc-door", {}, door.el), h("i.esc-flash", { "aria-hidden": "true" }),
      h("div.esc-copy", { role: "status" }, h("h1", {}, EH.t("escaped")), h("p", {}, EH.t("escapedSub"))), skip);
    function on(fn) { return function () { if (!over) return fn(); return new Promise(function () {}); }; }
    function end() { if (over) return; over = true; EH.scene.baseAlarm = 0; app.log(); app.go("results", { fresh: true }); }
    function run() {
      var chain = W(900).then(on(function () { EH.audio.play("alarm"); return W(500); }));
      flags.forEach(function (f, n) { if (f === null) return; chain = chain.then(on(function () { door.turnKey(n); EH.audio.play("key"); EH.audio.play("place"); return W(560); })); });
      chain.then(on(function () { return W(600); }))
        .then(on(function () { door.unlock(); EH.audio.play("unlock"); EH.fx.shake(el); return W(1300); }))
        .then(on(function () { door.open(); EH.audio.play("door"); EH.scene.baseAlarm = 0; EH.scene.set({ color: "gold", alarm: 0, lasers: 0 }); return W(1100); }))
        .then(on(function () { EH.fx.burstAt(door.el, { count: 260, power: 1100, life: 1.8 }); return W(900); }))
        .then(on(function () { el.classList.add("go"); EH.scene.dolly(14); return W(900); }))
        .then(on(function () {
          el.classList.add("out"); EH.audio.play("victory"); EH.scene.dolly(16);
          [0.2, 0.5, 0.8].forEach(function (x, i) { setTimeout(function () { if (!over) EH.fx.burst(innerWidth * x, innerHeight * 0.9, { count: 130, power: 1300, up: true, life: 1.8 }); }, i * 260); });
          return W(EH.reduced() ? 350 : 3200);
        })).then(on(end));
    }
    return { el: el, mounted: run, destroy: function () { over = true; EH.scene.baseAlarm = 0; EH.audio.startMusic(false); } };
  };

  /* ---------- results ---------- */
  var BADGE = function (level) {
    var chev = "", stars = "", i;
    for (i = 0; i <= level; i++) stars += '<path transform="translate(' + (100 + (i - level / 2) * 27) + ' 152) scale(.95)" d="M0-11 3.2-3.8 11-3.3 5 1.8 7 9.5 0 5.2-7 9.5-5 1.8-11-3.3-3.2-3.8z" fill="#ffe7a6"/>';
    for (i = 0; i < 3; i++) chev += '<path d="M58 ' + (76 + i * 17) + 'l42 20 42-20" fill="none" stroke="' + (i <= level - 1 ? "#f0bd4e" : "#33456c") + '" stroke-width="9" stroke-linejoin="round"/>';
    return '<svg viewBox="0 0 200 220" aria-hidden="true"><defs><linearGradient id="bg1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3c4"/><stop offset=".3" stop-color="#e2a936"/><stop offset=".6" stop-color="#875510"/><stop offset="1" stop-color="#f6d57a"/></linearGradient><linearGradient id="bg2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#22345f"/><stop offset="1" stop-color="#0a1226"/></linearGradient></defs>' +
      '<path d="M100 4l84 26v78c0 52-36 86-84 108-48-22-84-56-84-108V30z" fill="url(#bg1)"/><path d="M100 16l73 22v70c0 45-31 75-73 95-42-20-73-50-73-95V38z" fill="url(#bg2)" stroke="#060b18" stroke-width="2"/>' +
      '<circle cx="100" cy="50" r="13" fill="none" stroke="#f0bd4e" stroke-width="6"/><path d="M100 62v17M100 72h8" stroke="#f0bd4e" stroke-width="6"/>' + chev + stars + "</svg>";
  };

  EH.screens.results = function (params) {
    var app = EH.app, entry = params.entry, s = app.setup;
    var r = entry ? entry.r : E.results(app.game);
    var meta = entry || { at: new Date().toISOString(), title: app.opTitle(), lesson: app.lesson.title, lessonAr: app.lesson.titleAr, grade: s.grade, teacher: s.teacher, school: s.school };
    var lesson = rtl() && meta.lessonAr ? meta.lessonAr : meta.lesson;
    EH.scene.baseAlarm = 0;
    EH.scene.set({ color: "gold", vx: rtl() ? 0.74 : 0.26, vy: 0.45, dim: 0.55, lasers: 0, alarm: 0 });
    var total = h("b.res-score", { "data-value": 0 }, "0");
    var order = r.missions.map(function (m) { return m.id; });
    function row(k, v, cls) { return h("div", { class: cls }, h("dt", {}, EH.t(k)), h("dd", { dir: "ltr" }, v)); }
    var badge = h("div.res-badge", { svg: BADGE(r.rankLevel) });
    var back = entry
      ? [h("button.btn.main.big", { type: "button", "data-focus": true, onclick: function () { app.go("setup", { tab: "log" }); } }, EH.t("back"))]
      : [h("button.btn.main.big", { type: "button", "data-focus": true, onclick: app.launch }, EH.t("again")), h("button.btn.big.quiet", { type: "button", onclick: function () { app.leave(); } }, EH.t("setup"))];
    var el = h("section", {},
      h("header.bar", {}, h("span.bar-t", {}, EH.t("report")), app.tools()),
      h("div.res", {},
        h("div.res-rank", {}, badge, h("p.res-rk", {}, EH.t("rankT")), h("h1", {}, EH.t("rk_" + r.rank)), h("p.res-line", {}, EH.t("rt_" + r.rank))),
        h("div.res-main", {},
          h("div.res-top", {}, h("span", {}, EH.t("finalScore")), total),
          h("dl.res-grid", {},
            row("resMissions", r.missionsDone + " / " + r.missionsTotal), row("resKeys", h("span.keyrow", {}, order.map(function (id) { return h("i", { class: r.keys.indexOf(id) > -1 ? "got" : "", svg: EH.icons.key }); }), h("span.sr", {}, r.keys.length + " / " + r.missionsTotal))),
            row("resCorrect", r.correct, "ok"), row("resWrong", r.wrong, "no"), row("resAccuracy", r.accuracy + "%"), row("resTime", EH.clock(r.seconds)), row("resCombo", "×" + r.bestCombo), row("resClues", r.clues + " / " + r.missionsTotal)),
          h("ul.res-miss", {}, r.missions.map(function (m) {
            var tries = m.correct + m.wrong, pc = tries ? Math.round(m.correct / tries * 100) : 0;
            return h("li", { "data-accent": EH.ACCENT[m.id] }, h("b", {}, EH.t("m_" + m.id)), h("i.meter", { role: "img", "aria-label": EH.t("resAccuracy") + " " + pc + "%", style: { "--v": pc + "%" } }), h("span", {}, pc + "%"), h("em", {}, m.score));
          })),
          h("div.row.res-acts", {}, back,
            h("button.btn.quiet", { type: "button", onclick: function () { sheet(r, meta, lesson); window.print(); } }, EH.t("print")),
            h("button.btn.quiet", { type: "button", onclick: function () { picture(r, meta, lesson); } }, EH.t("download"))))));
    return { el: el, mounted: function () {
      EH.fx.countTo(total, r.score, 2000, true);
      if (!entry && r.correct) EH.fx.wait(500).then(function () { if (badge.isConnected) { EH.fx.burstAt(badge, { count: 200, power: 1000, life: 1.6 }); EH.audio.play("complete"); } });
    } };
  };

  /* ---------- printable sheet (ink-friendly, see @media print) ---------- */
  function facts(r, meta, lesson) {
    return [
      [EH.t("opTitle"), meta.title], [EH.t("topic"), lesson], [EH.t("grade"), meta.grade],
      meta.teacher && [EH.t("teacher"), meta.teacher], meta.school && [EH.t("school"), meta.school],
      [EH.t("date"), new Date(meta.at).toLocaleDateString(rtl() ? "ar-u-nu-latn" : "en-GB", { day: "numeric", month: "long", year: "numeric" })],
      [EH.t("resMissions"), r.missionsDone + " / " + r.missionsTotal], [EH.t("resKeys"), r.keys.length + " / " + r.missionsTotal],
      [EH.t("resCorrect"), r.correct], [EH.t("resWrong"), r.wrong], [EH.t("resAccuracy"), r.accuracy + "%"], [EH.t("resTime"), EH.clock(r.seconds)]
    ].filter(Boolean);
  }
  function sheet(r, meta, lesson) {
    var s = document.getElementById("sheet"); s.textContent = "";
    s.appendChild(h("div.sheet", {}, h("h1", { dir: "ltr" }, "The English Heist"), h("p.sheet-sub", {}, EH.t("report")),
      h("div.sheet-rank", {}, h("span", {}, EH.t("rankT")), h("b", {}, EH.t("rk_" + r.rank)), h("span", {}, EH.t("finalScore")), h("b", {}, r.score.toLocaleString("en-US"))),
      h("dl", {}, facts(r, meta, lesson).map(function (f) { return h("div", {}, h("dt", {}, f[0]), h("dd", { dir: "auto" }, f[1])); })),
      h("table", {}, h("tr", {}, [EH.t("mission"), EH.t("resCorrect"), EH.t("resWrong"), EH.t("score")].map(function (t) { return h("th", {}, t); })),
        r.missions.map(function (m) { return h("tr", {}, [EH.t("m_" + m.id), m.correct, m.wrong, m.score].map(function (t) { return h("td", {}, t); })); })),
      h("p.sheet-foot", {}, EH.t("credit"))));
  }

  /* ---------- downloadable picture, drawn on a canvas ---------- */
  function picture(r, meta, lesson) {
    var c = h("canvas", { width: 1600, height: 1000 }), g = c.getContext("2d"), R = rtl();
    var ui = '"Barlow Condensed","Cairo Heist",Tahoma,sans-serif', dis = '"Heist Stencil","Cairo Heist",Impact,sans-serif';
    function text(t, x, y, font, color, align, max) { g.font = font; g.fillStyle = color; g.textAlign = align; g.direction = R ? "rtl" : "ltr"; g.fillText(/^[\d\s\/%:]+$/.test(t) ? "\u2066" + t + "\u2069" : String(t), x, y, max); }
    var bg = g.createLinearGradient(0, 0, 1600, 1000); bg.addColorStop(0, "#101b38"); bg.addColorStop(1, "#040813");
    g.fillStyle = bg; g.fillRect(0, 0, 1600, 1000);
    g.strokeStyle = "#f0bd4e"; g.lineWidth = 6; g.strokeRect(34, 34, 1532, 932);
    text("THE ENGLISH HEIST", 800, 150, "800 92px " + dis, "#f4f8ff", "center");
    text(meta.title, 800, 212, "600 40px " + ui, "#2fe6ff", "center", 1400);
    var img = new Image();
    img.onerror = function () { EH.fx.toast(EH.t("download"), EH.t("downloadFail"), "plain"); };
    img.onload = function () {
      var bx = R ? 1130 : 130, mid = bx + 170;
      g.drawImage(img, bx, 270, 340, 374);
      text(EH.t("rk_" + r.rank).toUpperCase(), mid, 730, "800 72px " + dis, "#f0bd4e", "center", 420);
      text(EH.t("finalScore"), mid, 800, "600 34px " + ui, "#b9c8e6", "center");
      text(r.score.toLocaleString("en-US"), mid, 884, "700 88px " + ui, "#f4f8ff", "center");
      var list = facts(r, meta, lesson).slice(1), a = R ? 1020 : 580, b = R ? 130 : 1470;
      list.forEach(function (f, i) {
        var y = 318 + i * (600 / list.length);
        text(f[0], a, y, "600 32px " + ui, "#8ea3c9", R ? "right" : "left"); text(f[1], b, y, "700 36px " + ui, "#edf3ff", R ? "left" : "right", 620);
        g.fillStyle = "rgba(142,163,201,.25)"; g.fillRect(Math.min(a, b), y + 16, Math.abs(a - b), 2);
      });
      text(EH.t("credit"), 800, 944, "600 26px " + ui, "#8ea3c9", "center");
      try {
        c.toBlob(function (blob) {
          if (!blob) return img.onerror();
          var u = URL.createObjectURL(blob), l = h("a", { href: u, download: "english-heist-results.png" });
          document.body.appendChild(l); l.click(); l.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 5000);
        }, "image/png");
      } catch (e) { img.onerror(); }
    };
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(BADGE(r.rankLevel).replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="440" '));
  }
})();
