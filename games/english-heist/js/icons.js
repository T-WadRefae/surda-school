/* ===========================================================
   THE ENGLISH HEIST — original line art
   Picture icons (64×64, used as holograms in questions) and the
   small interface glyphs (24×24). Drawn for this project.
   =========================================================== */
(function () {
  "use strict";
  var EH = window.EH;

  var PICS = {
    run: '<circle cx="40" cy="11" r="6"/><path d="M36 20 26 30l10 8-4 16M26 30l-12 2M36 20l8 10 10-3M36 38l-8 6-14 2M6 20h10M3 28h8M8 54h12"/>',
    book: '<path d="M32 16c-6-5-15-6-25-5v38c10-1 19 0 25 5 6-5 15-6 25-5V11c-10-1-19 0-25 5zM32 16v38M14 21c4 0 8 .5 11 2M14 30c4 0 8 .5 11 2M39 23c3-1.5 7-2 11-2M39 32c3-1.5 7-2 11-2"/>',
    headphones: '<path d="M10 40v-8a22 22 0 0 1 44 0v8"/><rect x="7" y="36" width="11" height="18" rx="4"/><rect x="46" y="36" width="11" height="18" rx="4"/><path d="M27 44v4M32 40v12M37 44v4"/>',
    phone: '<rect x="18" y="5" width="28" height="54" rx="5"/><path d="M28 11h8M18 17h28M18 47h28"/><circle cx="32" cy="53" r="2"/><path d="M26 32a8 8 0 0 1 12 0M29 36a4 4 0 0 1 6 0M23 28a13 13 0 0 1 18 0"/>',
    camera: '<path d="M6 20h12l5-8h18l5 8h12v32H6z"/><circle cx="32" cy="35" r="11"/><circle cx="32" cy="35" r="5"/><path d="M49 26h4"/>',
    pen: '<path d="M44 8l12 12-32 32-15 3 3-15zM37 15l12 12M12 40l12 12M34 57h22"/>',
    key: '<circle cx="18" cy="32" r="12"/><circle cx="18" cy="32" r="4"/><path d="M30 32h28M58 32v9M50 32v7M42 32v5"/>',
    map: '<path d="M6 14l16-6 20 6 16-6v42l-16 6-20-6-16 6zM22 8v42M42 14v42"/><path d="M11 40l6-6M17 40l-6-6M28 22c6 2 3 10 9 12M47 24l4 4M51 24l-4 4"/>',
    passport: '<rect x="13" y="5" width="38" height="54" rx="4"/><circle cx="32" cy="27" r="11"/><path d="M21 27h22M32 16c-6 6-6 16 0 22M32 16c6 6 6 16 0 22M22 47h20M26 53h12"/>',
    suitcase: '<rect x="7" y="20" width="50" height="34" rx="4"/><path d="M23 20v-8h18v8M18 20v34M46 20v34"/><circle cx="32" cy="37" r="4"/>',
    ticket: '<path d="M5 20h54v8a5 5 0 0 0 0 10v8H5v-8a5 5 0 0 0 0-10zM42 20v4M42 28v4M42 36v4M42 43v3M13 28h20M13 34h14M13 40h18"/>',
    train: '<path d="M16 8h32c4 0 6 3 6 7v28c0 4-3 7-7 7H17c-4 0-7-3-7-7V15c0-4 2-7 6-7zM10 32h44M32 15v17M16 15h32M18 50l-7 9M46 50l7 9M16 55h32"/><circle cx="20" cy="41" r="3"/><circle cx="44" cy="41" r="3"/>',
    plane: '<path d="M32 4c3 0 4 5 4 10v9l22 13v6l-22-7v13l7 6v5l-11-3-11 3v-5l7-6V35L6 42v-6l22-13v-9c0-5 1-10 4-10z"/>',
    bus: '<path d="M10 10h44c2 0 4 2 4 4v34H6V14c0-2 2-4 4-4zM6 33h52M24 10v23M42 10v23M12 48v7h8v-7M44 48v7h8v-7"/><circle cx="15" cy="41" r="2.5"/><circle cx="49" cy="41" r="2.5"/>',
    bridge: '<path d="M3 40h58M3 46h58M16 12v42M48 12v42M16 14c6 14 26 14 32 0M16 14C13 24 8 32 3 36M48 14c3 10 8 18 13 22M24 24v16M32 26v14M40 24v16M6 58c4-3 8-3 12 0s8 3 12 0 8-3 12 0 8 3 12 0"/>',
    museum: '<path d="M6 24L32 8l26 16zM10 24v4h44v-4M14 28v20M24 28v20M40 28v20M50 28v20M8 48h48v4H8zM4 52h56v5H4z"/><circle cx="32" cy="18" r="2"/>',
    hospital: '<path d="M10 58V16h44v42M4 58h56M26 58V46h12v12M32 22v12M26 28h12M17 40h6M41 40h6M17 48h4M43 48h4M22 16V8h20v8"/>',
    umbrella: '<path d="M6 34a26 26 0 0 1 52 0c-4-4-9-4-13 0-4-4-9-4-13 0-4-4-9-4-13 0-4-4-9-4-13 0zM32 8V4M32 34v18a5 5 0 0 0 10 0M19 34c0-12 5-22 13-26M45 34c0-12-5-22-13-26"/>',
    clock: '<circle cx="32" cy="32" r="25"/><path d="M32 16v16l10 7M32 7v4M32 53v4M7 32h4M53 32h4"/>',
    bicycle: '<circle cx="15" cy="42" r="11"/><circle cx="49" cy="42" r="11"/><path d="M15 42l10-20h16l8 20M25 22l8 20H15M33 42l8-20M41 22l-3-8h8M21 18h9"/>',
    compass: '<circle cx="32" cy="35" r="22"/><path d="M28 7h8v6h-8zM41 26l-6 12-12 6 6-12z"/><circle cx="32" cy="35" r="2"/><path d="M32 17v3M32 50v3M14 35h3M47 35h3"/>',
    torch: '<path d="M30 30l8-8 12 12-8 8zM32 32L8 50l6 6 20-22M50 8v6M56 14l-4 4M40 6l2 6M58 24h-6M27 41l4 4"/>',
    cup: '<path d="M10 22h34v18c0 8-6 13-13 13h-8c-7 0-13-5-13-13zM44 26h5c4 0 7 3 7 7s-3 7-7 7h-5M19 14c-3-3 3-5 0-9M28 14c-3-3 3-5 0-9M37 14c-3-3 3-5 0-9M8 59h40"/>',
    safe: '<rect x="6" y="8" width="52" height="44" rx="3"/><rect x="12" y="14" width="40" height="32" rx="2"/><circle cx="34" cy="30" r="9"/><path d="M34 21v18M25 30h18M17 20v5M17 35v5M14 52v6M50 52v6"/>'
  };

  var UI = {
    sound: '<path d="M4 9v6h4l5 4V5L8 9zM16 9c1.5 1.7 1.5 4.300 0 6M18.5 6.5c3 3.200 3 7.800 0 11"/>',
    soundOff: '<path d="M4 9v6h4l5 4V5L8 9zM16 9.5l5 5M21 9.5l-5 5"/>',
    music: '<path d="M9 18V6l10-2v11"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="15" r="2.5"/>',
    musicOff: '<path d="M9 18V6l10-2v11M3 3l18 18"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="15" r="2.5"/>',
    full: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
    pause: '<path d="M8 5v14M16 5v14"/>',
    play: '<path d="M7 4l13 8-13 8z" fill="currentColor"/>',
    slow: '<path d="M3 17h15c2 0 3-1 3-3 0-1.5-1-2.5-2.5-2.5M5 17a6.5 6.5 0 0 1 13 0M7 17v2M15 17v2"/>',
    next: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    check: '<path d="M4 12.5l5.5 5.5L20 6.5"/>',
    cross: '<path d="M5 5l14 14M19 5L5 19"/>',
    lock: '<rect x="5" y="11" width="14" height="9"/><path d="M8 11V8a4 4 0 0 1 8 0v3M12 14.5v2"/>',
    uv: '<path d="M3 12h3M12 3v3M5.6 5.6l2.1 2.1M18.4 5.6l-2.1 2.1"/><path d="M8 13h8l2 8H6zM8 13a4 4 0 0 1 8 0"/>',
    up: '<path d="M12 19V5M6 11l6-6 6 6"/>', down: '<path d="M12 5v14M6 13l6 6 6-6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/>',
    backspace: '<path d="M9 5h11v14H9l-6-7zM12 9l5 6M17 9l-5 6"/>'
  };

  var PRINT = '<path d="M20 92c-8-14-12-30-10-46 3-22 20-36 40-36s37 14 40 36c2 14-1 30-7 44"/><path d="M30 98C20 82 16 64 19 48c3-17 15-28 31-28s28 11 31 28c2 15-1 32-9 48"/><path d="M42 101C30 84 26 66 28 50c2-12 10-20 22-20s20 8 22 20c2 17-3 35-12 51"/><path d="M52 101c-10-14-17-32-15-48 1-8 6-13 13-13s12 5 13 13c1 14-3 28-9 40"/><path d="M50 50c-3 0-4 2-4 5 0 12 3 24 8 34"/>';

  var KEY = '<defs><linearGradient id="kg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3c4"/><stop offset=".35" stop-color="#f2c14e"/><stop offset=".7" stop-color="#a86f14"/><stop offset="1" stop-color="#f6d57a"/></linearGradient></defs>' +
    '<g fill="url(#kg)" stroke="#5c3b06" stroke-width="1.2" stroke-linejoin="round"><path fill-rule="evenodd" d="M50 4l20 9 9 20-9 20-13 6v8h6v8h-6v42h16v8H63v6h10v9H63v6H44V59l-14-6-9-20 9-20zM50 17l-11 5-5 11 5 11 11 5 11-5 5-11-5-11z"/><circle cx="50" cy="33" r="5"/></g>';

  function svg(body, size, extra) {
    return '<svg viewBox="0 0 ' + size + ' ' + size + '" fill="none" stroke="currentColor" stroke-width="' + (extra || 2) +
      '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + body + "</svg>";
  }

  EH.icons = {
    pictures: Object.keys(PICS),
    ui: function (name) { return svg(UI[name], 24); },
    pic: function (name) { return svg(PICS[name], 64); },
    fingerprint: '<svg viewBox="0 0 100 108" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" aria-hidden="true">' + PRINT + "</svg>",
    key: '<svg viewBox="18 0 64 140" aria-hidden="true">' + KEY + "</svg>"
  };

  /* A question picture: "icon:name", an emoji, an uploaded file or a link.
     A picture that fails to load turns into a labelled frame. */
  EH.picture = function (ref, alt) {
    var h = EH.h, box = h("span.pic", { role: "img", "aria-label": alt || "" });
    ref = String(ref || "").trim();
    var m = /^icon:(\w+)$/.exec(ref);
    if (m && PICS[m[1]]) { box.innerHTML = EH.icons.pic(m[1]); return box; }
    if (/^(https?:|data:image\/|\.{0,2}\/|[\w-]+\/)/i.test(ref) || /\.(png|jpe?g|gif|webp|svg)$/i.test(ref)) {
      var img = h("img", { alt: "", src: ref, draggable: "false" });
      img.addEventListener("error", function () {
        box.classList.add("pic-off"); box.textContent = EH.t("imgOff");
      });
      box.appendChild(img); return box;
    }
    if (m || !ref) { box.classList.add("pic-off"); box.textContent = EH.t("imgOff"); return box; }
    box.classList.add("pic-emoji"); box.textContent = ref; return box;
  };
})();
