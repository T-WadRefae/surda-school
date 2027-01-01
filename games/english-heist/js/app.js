/* ===========================================================
   THE ENGLISH HEIST — application
   Lessons, teacher settings, navigation and global keys.
   =========================================================== */
(function () {
  "use strict";
  var EH = window.EH, h = EH.h, E = EH.Engine;

  var GRADE_TIME = { 5: 60, 6: 50, 7: 45, 8: 40, 9: 35 };

  var app = EH.app = {
    setup: Object.assign(
      { teacher: "", school: "", grade: 7, title: "", lessonId: EH.LESSONS[0].id, missions: { sound: true, words: true, grammar: true, files: true, final: true }, timer: null },
      EH.store.get("setup", {})
    ),
    custom: EH.store.get("lessons", []).filter(EH.Schema.checkLesson).map(EH.Schema.tidy),
    game: null, lesson: null, route: null, GRADE_TIME: GRADE_TIME
  };

  /* ---------- lessons ---------- */
  app.lessons = function () { return EH.LESSONS.concat(app.custom); };
  app.isBuiltIn = function (id) { return EH.LESSONS.some(function (l) { return l.id === id; }); };
  app.current = function () {
    return app.lessons().filter(function (l) { return l.id === app.setup.lessonId; })[0] || EH.LESSONS[0];
  };
  app.saveSetup = function () { return EH.store.set("setup", app.setup); };
  app.saveLessons = function () { return EH.store.set("lessons", app.custom); };
  app.timer = function () { return app.setup.timer == null ? GRADE_TIME[app.setup.grade] : app.setup.timer; };
  app.count = function (lesson, id) { return EH.Schema.playable(lesson.missions[id]).length; };
  app.active = function () {
    var l = app.current();
    return E.MISSIONS.filter(function (id) { return app.setup.missions[id] && app.count(l, id) > 0; });
  };
  app.opTitle = function () { return app.setup.title.trim() || EH.t("opTitleDefault"); };

  /* ---------- a new game: a frozen copy of the lesson + fresh state ---------- */
  app.newGame = function () {
    var l = EH.clone(app.current()), totals = {};
    E.MISSIONS.forEach(function (id) {
      if (l.missions[id]) l.missions[id].questions = EH.Schema.playable(l.missions[id]);
      totals[id] = app.setup.missions[id] && l.missions[id] ? l.missions[id].questions.length : 0;
    });
    app.lesson = l;
    app.game = E.create({ missions: totals });
    app.logged = false; app.unlockedAch = {};
  };

  app.launch = function () {
    if (!app.active().length) return false;
    EH.audio.unlock(); EH.audio.startMusic(false);
    app.newGame();
    EH.fx.doors({ middle: function () { app.go("briefing"); } });
    return true;
  };

  /* Back to the control room; the unfinished game is dropped. */
  app.leave = function () {
    EH.fx.doors({ middle: function () { app.game = null; EH.audio.stopMusic(); EH.scene.baseAlarm = 0; app.go("setup"); } });
  };

  app.log = function () {
    if (app.logged || !app.game) return;
    var r = E.results(app.game);
    if (!r.correct && !r.wrong) return;
    app.logged = true;
    var list = EH.store.get("log", []);
    list.unshift({ at: new Date().toISOString(), title: app.opTitle(), lesson: app.lesson.title, lessonAr: app.lesson.titleAr || "", grade: app.setup.grade, teacher: app.setup.teacher, school: app.setup.school, r: r });
    EH.store.set("log", list.slice(0, 20));
  };

  /* ---------- navigation ---------- */
  app.go = function (name, params) {
    var host = document.getElementById("screen");
    if (app.view && app.view.destroy) app.view.destroy();
    host.textContent = "";
    app.route = name; app.params = params;
    app.view = EH.screens[name](params || {}) || {};
    app.view.el.classList.add("screen", "s-" + name);
    host.appendChild(app.view.el);
    if (app.view.mounted) app.view.mounted();
    var f = app.view.el.querySelector("[data-focus]");
    if (f) f.focus({ preventScroll: true });
  };
  app.refresh = function () { app.go(app.route, app.params); };

  app.setLang = function (lang) { EH.prefs.lang = lang; EH.savePrefs(); EH.applyLang(); app.refresh(); };

  app.fullscreen = function () {
    var d = document, e = d.documentElement;
    if (d.fullscreenElement || d.webkitFullscreenElement) (d.exitFullscreen || d.webkitExitFullscreen).call(d);
    else { var f = e.requestFullscreen || e.webkitRequestFullscreen; if (f) { var p = f.call(e); if (p && p.catch) p.catch(function () {}); } }
  };

  /* Language, sound, music and full screen: the same on every screen. */
  app.tools = function (extra, noLang) {
    function toggle(pref, on, off, label) {
      var b = h("button.tool", { type: "button", "aria-pressed": String(EH.prefs[pref]), "aria-label": EH.t(label), title: EH.t(label), svg: EH.icons.ui(EH.prefs[pref] ? on : off), "data-pref": pref,
        onclick: function () { app.toggle(pref); } });
      b._on = on; b._off = off; return b;
    }
    return h("div.tools", {},
      noLang ? null : h("button.tool", { type: "button", lang: EH.prefs.lang === "ar" ? "en" : "ar", onclick: function () { app.setLang(EH.prefs.lang === "ar" ? "en" : "ar"); } }, EH.t("language")),
      toggle("sound", "sound", "soundOff", "sound"), toggle("music", "music", "musicOff", "music"),
      h("button.tool", { type: "button", "aria-label": EH.t("fullscreen"), title: EH.t("fullscreen"), svg: EH.icons.ui("full"), onclick: app.fullscreen }),
      extra || null);
  };
  app.toggle = function (pref) {
    EH.prefs[pref] = !EH.prefs[pref]; EH.savePrefs(); EH.audio.levels();
    document.querySelectorAll('.tool[data-pref="' + pref + '"]').forEach(function (b) {
      b.setAttribute("aria-pressed", String(EH.prefs[pref])); b.innerHTML = EH.icons.ui(EH.prefs[pref] ? b._on : b._off);
    });
  };

  /* ---------- dialogs ---------- */
  app.modal = function (content, onclose) {
    var d = document.getElementById("modal");
    d.textContent = ""; d.appendChild(content);
    d.onclose = function () { d.textContent = ""; if (onclose) onclose(); };
    if (!d.open) { if (d.showModal) d.showModal(); else d.setAttribute("open", ""); }
    return function close() { if (d.close) d.close(); else { d.removeAttribute("open"); d.onclose(); } };
  };
  app.confirm = function (text, yes, no) {
    var ok = false, close = app.modal(
      h("div.box", {}, h("p.box-text", {}, text), h("div.row", {},
        h("button.btn.danger", { type: "button", onclick: function () { ok = true; close(); } }, EH.t("yes")),
        h("button.btn", { type: "button", autofocus: true, onclick: function () { close(); } }, EH.t("cancel")))),
      function () { if (ok) yes(); else if (no) no(); });
  };

  /* ---------- global keys ---------- */
  document.addEventListener("keydown", function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey || EH.fx.busy) return;
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    if (document.getElementById("modal").open) return;
    if (app.view && app.view.key && app.view.key(e)) { e.preventDefault(); return; }
    if (app.route === "setup") return;
    var k = e.key.toLowerCase();
    if (k === "f") app.fullscreen(); else if (k === "m") app.toggle("sound"); else return;
    e.preventDefault();
  });
  window.addEventListener("beforeunload", function (e) {
    if (app.game && !app.game.finished && app.game.seconds > 0 && app.route !== "results") { e.preventDefault(); e.returnValue = ""; }
  });

  /* ---------- boot ---------- */
  EH.applyLang(); EH.applyMotion();
  EH.fx.init(); EH.scene.init(document.getElementById("scene"));
  app.go("home");
})();
