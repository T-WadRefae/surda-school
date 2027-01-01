/* ===========================================================
   THE ENGLISH HEIST — the main vault
   One 3D object used on the title screen and in the final escape.
   The five keyholes on its face are the game's whole objective.
   =========================================================== */
(function () {
  "use strict";
  var EH = window.EH, h = EH.h;

  function ring(n, r, fn) {
    var s = "";
    for (var i = 0; i < n; i++) { var a = i / n * 360; s += fn(a, i, r); }
    return s;
  }

  var FACE =
    '<svg viewBox="0 0 600 600" aria-hidden="true"><defs>' +
    '<radialGradient id="vg1" cx=".38" cy=".3" r=".85"><stop offset="0" stop-color="#9db3d8"/><stop offset=".45" stop-color="#4d6189"/><stop offset="1" stop-color="#131d36"/></radialGradient>' +
    '<radialGradient id="vg2" cx=".36" cy=".28" r=".9"><stop offset="0" stop-color="#6c82ad"/><stop offset=".6" stop-color="#26355a"/><stop offset="1" stop-color="#0b1329"/></radialGradient>' +
    '<linearGradient id="vg3" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#dbe6fb"/><stop offset=".4" stop-color="#7f95be"/><stop offset=".6" stop-color="#3b4d76"/><stop offset="1" stop-color="#a9bcdf"/></linearGradient></defs>' +
    '<circle cx="300" cy="300" r="291" fill="none" stroke="#0a1126" stroke-width="10"/><circle cx="300" cy="300" r="284" fill="none" stroke="#a9bcdf" stroke-opacity=".5" stroke-width="2"/>' +
    '<circle cx="300" cy="300" r="246" fill="none" stroke="#070d1e" stroke-width="5"/><circle cx="300" cy="300" r="242" fill="none" stroke="#b9caea" stroke-opacity=".35" stroke-width="1.5"/>' +
    ring(30, 265, function (a) { return '<g transform="rotate(' + a + ' 300 300)"><circle cx="300" cy="35" r="8" fill="#0a1229"/><circle cx="299" cy="34" r="6" fill="url(#vg1)"/></g>'; }) +
    ring(60, 0, function (a, i) { return '<path transform="rotate(' + a + ' 300 300)" d="M300 66v' + (i % 5 ? 8 : 16) + '" stroke="#c7d6f2" stroke-opacity="' + (i % 5 ? 0.28 : 0.6) + '" stroke-width="2"/>'; }) +
    ring(5, 0, function (a) { return '<path transform="rotate(' + (a + 36) + ' 300 300)" d="M286 96h28l6 88h-40z" fill="url(#vg2)" stroke="#060c1c" stroke-width="3"/><path transform="rotate(' + (a + 36) + ' 300 300)" d="M292 104h16" stroke="#d5e2fa" stroke-opacity=".5" stroke-width="2"/>'; }) +
    '<circle cx="300" cy="300" r="118" fill="#060c1c"/><circle cx="300" cy="300" r="112" fill="url(#vg2)"/></svg>';

  var WHEEL =
    '<svg viewBox="0 0 240 240" aria-hidden="true">' +
    ring(5, 0, function (a) { return '<g transform="rotate(' + a + ' 120 120)"><path d="M112 118V22h16v96z" fill="url(#vg3)" stroke="#070d1e" stroke-width="2"/><circle cx="120" cy="17" r="14" fill="url(#vg1)" stroke="#070d1e" stroke-width="2"/></g>'; }) +
    '<circle cx="120" cy="120" r="74" fill="none" stroke="#070d1e" stroke-width="17"/><circle cx="120" cy="120" r="74" fill="none" stroke="url(#vg3)" stroke-width="12"/>' +
    '<circle cx="120" cy="120" r="36" fill="url(#vg1)" stroke="#070d1e" stroke-width="3"/><circle cx="120" cy="120" r="21" fill="#0a1229"/><circle class="vault-eye" cx="120" cy="120" r="12"/></svg>';

  EH.vault = function () {
    var slots = [], door, wheel, light;
    var edges = [];
    for (var i = 1; i <= 12; i++) edges.push(h("i.vault-edge", { style: { transform: "translateZ(" + (-i * 0.35) + "em)" } }));
    for (i = 0; i < 5; i++) slots.push(h("span.vault-slot", { style: { "--a": i * 72 + "deg" } }, h("i", { svg: EH.icons.key })));
    var bolts = [];
    for (i = 0; i < 10; i++) bolts.push(h("i.vault-bolt", { style: { "--a": i * 36 + 18 + "deg" } }));
    var el = h("div.vault", { "aria-hidden": "true" },
      h("div.vault-frame"),
      h("div.vault-room", {}, light = h("i.vault-light"), h("i.vault-boxes")),
      h("div.vault-bolts", {}, bolts),
      h("div.vault-hinge"),
      door = h("div.vault-door", {}, edges, h("i.vault-back"), h("div.vault-face", { svg: FACE }, slots, wheel = h("div.vault-wheel", { svg: WHEEL }))));
    return {
      el: el, door: door, light: light,
      setKeys: function (flags) { slots.forEach(function (s, n) { s.className = "vault-slot" + (flags[n] === true ? " in" : flags[n] === null ? " off" : ""); }); },
      turnKey: function (n) { slots[n].classList.add("in", "turn"); },
      notch: function (share) { wheel.style.transform = "rotate(" + share * 270 + "deg)"; },
      unlock: function () { el.classList.add("unlocked"); wheel.style.transform = "rotate(540deg)"; },
      open: function () { el.classList.add("open"); },
      close: function () { el.classList.remove("open", "unlocked"); wheel.style.transform = ""; }
    };
  };
})();
