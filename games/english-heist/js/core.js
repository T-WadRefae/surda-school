/* ===========================================================
   THE ENGLISH HEIST — small shared helpers
   EH.h     builds DOM nodes (text is always inserted as text,
            so nothing a teacher types can become markup)
   EH.store safe localStorage (private mode, full disk, blocked)
   EH.prefs language, sound, music and motion settings
   =========================================================== */
(function () {
  "use strict";
  var EH = window.EH = window.EH || {};

  EH.h = function h(tag, props) {
    var parts = tag.split("."), el = document.createElement(parts[0] || "div");
    if (parts.length > 1) el.className = parts.slice(1).join(" ");
    Object.keys(props || {}).forEach(function (k) {
      var v = props[k];
      if (v == null || v === false) return;
      if (k === "class") el.className += (el.className ? " " : "") + v;
      else if (k === "style") Object.keys(v).forEach(function (s) { el.style.setProperty(s, v[s]); });
      else if (k === "svg") el.innerHTML = v;              // trusted, built-in art only
      else if (k.slice(0, 2) === "on") el.addEventListener(k.slice(2), v);
      else if (k in el && typeof v !== "string") el[k] = v;
      else if (k === "value") el.value = v;
      else el.setAttribute(k, v === true ? "" : v);
    });
    (function add(list) {
      list.forEach(function (c) {
        if (c == null || c === false) return;
        if (Array.isArray(c)) add(c);
        else el.appendChild(c.nodeType ? c : document.createTextNode(String(c)));
      });
    })(Array.prototype.slice.call(arguments, 2));
    return el;
  };

  EH.store = {
    get: function (key, fallback) {
      try { var r = localStorage.getItem("englishHeist." + key); return r ? JSON.parse(r) : fallback; }
      catch (e) { return fallback; }
    },
    set: function (key, value) {
      try { localStorage.setItem("englishHeist." + key, JSON.stringify(value)); return true; }
      catch (e) { return false; }
    }
  };

  EH.prefs = Object.assign(
    { lang: "en", sound: true, music: true, soundVol: 0.8, musicVol: 0.45, motion: "auto" },
    EH.store.get("prefs", {})
  );
  EH.savePrefs = function () { EH.store.set("prefs", EH.prefs); };

  var mq = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };
  EH.reduced = function () {
    return EH.prefs.motion === "reduced" || (EH.prefs.motion === "auto" && mq.matches);
  };
  EH.applyMotion = function () { document.documentElement.classList.toggle("calm", EH.reduced()); };
  if (mq.addEventListener) mq.addEventListener("change", EH.applyMotion);

  EH.shuffle = function (list) {
    var a = list.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  };
  EH.clock = function (seconds) {
    var s = Math.max(0, Math.round(seconds));
    return Math.floor(s / 60) + ":" + ("0" + s % 60).slice(-2);
  };
  EH.clone = function (o) { return JSON.parse(JSON.stringify(o)); };
})();
