/* ===========================================================
   THE ENGLISH HEIST — cinematic effects
   EH.scene  the security corridor behind everything (canvas 2D,
             true one-point perspective, lasers live in its depth)
   EH.fx     particles, screen shake, blast doors, counters, toasts
   =========================================================== */
(function () {
  "use strict";
  var EH = window.EH, h = EH.h;

  /* ---------------- corridor ---------------- */
  var cv, cx, W = 0, H = 0, raf = 0, last = 0, clock = 0;
  var look = { vx: 0.5, vy: 0.5, dim: 1, travel: 0, color: [47, 230, 255], lasers: 0, alarm: 0 };
  var goal = { vx: 0.5, vy: 0.5, dim: 1, color: [47, 230, 255], lasers: 0, alarm: 0 };
  var boost = 0, dust = [], beams = [];
  var HW = 1.75, HH = 1, C = 0.34, GAP = 1.7, DEPTH = 11;
  var SHAPE = [[-HW, -HH + C], [-HW + C, -HH], [HW - C, -HH], [HW, -HH + C], [HW, HH], [-HW, HH]];
  /* wall faces: ceiling light strip left, ceiling, strip right, right wall, floor, left wall */
  var FACES = [{ l: 0.5, strip: 1 }, { l: 0.28 }, { l: 0.5, strip: 1 }, { l: 0.62 }, { l: 0.36, floor: 1 }, { l: 0.62 }];
  var COLORS = { cyan: [47, 230, 255], violet: [150, 116, 255], gold: [240, 189, 78], red: [255, 59, 78] };

  for (var i = 0; i < 46; i++) dust.push({ x: (Math.random() * 2 - 1) * HW, y: (Math.random() * 2 - 1) * HH, z: 1 + Math.random() * 9, s: Math.random() });
  for (i = 0; i < 7; i++) beams.push({ z: 2.3 + i * 1.15, p: Math.random() * 6.3, v: 0.35 + (i * 0.37) % 0.5, tilt: i % 3 === 1 ? 0.5 : i % 3 === 2 ? -0.35 : 0.05, a: 0, up: i % 3 === 2 });

  function mix(a, b, k) { return a + (b - a) * k; }
  function rgb(r, g, b, a) { return "rgba(" + (r | 0) + "," + (g | 0) + "," + (b | 0) + "," + (a == null ? 1 : a) + ")"; }

  function size() {
    var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    W = window.innerWidth; H = window.innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (EH.reduced()) draw(0);
  }

  function project(x, y, z) {
    var s = H * 0.98 / z;
    return [look.vx * W + x * s, look.vy * H + y * s];
  }

  function quad(a, b, z1, z2, fill) {
    var p = project(a[0], a[1], z1), q = project(b[0], b[1], z1), r = project(b[0], b[1], z2), s = project(a[0], a[1], z2);
    cx.beginPath(); cx.moveTo(p[0], p[1]); cx.lineTo(q[0], q[1]); cx.lineTo(r[0], r[1]); cx.lineTo(s[0], s[1]); cx.closePath();
    cx.fillStyle = fill; cx.fill();
  }

  function draw(dt) {
    var ease = dt ? 1 - Math.pow(0.02, dt) : 1, k;
    ["vx", "vy", "dim", "lasers", "alarm"].forEach(function (n) { look[n] = mix(look[n], goal[n], ease); });
    for (k = 0; k < 3; k++) look.color[k] = mix(look.color[k], goal.color[k], ease);
    clock += dt; boost *= Math.pow(0.25, dt);
    look.travel = (look.travel + dt * (0.05 + boost)) % (GAP * 2);

    var c = look.color, pulse = look.alarm * (0.55 + 0.45 * Math.sin(clock * 5));
    var lr = mix(c[0], 255, pulse), lg = mix(c[1], 50, pulse), lb = mix(c[2], 66, pulse);
    cx.globalCompositeOperation = "source-over";
    cx.fillStyle = "#040813"; cx.fillRect(0, 0, W, H);

    for (var i = DEPTH; i >= 0; i--) {
      var z1 = Math.max(0.55, i * GAP - look.travel + 0.6), z2 = (i + 1) * GAP - look.travel + 0.6;
      if (z2 <= 0.56) continue;
      var fog = Math.exp(-z1 * 0.17) * Math.min(1, 0.3 + z1 * 0.2), odd = i % 2;   // dark close to the camera, dark far away
      for (var f = 0; f < SHAPE.length; f++) {
        var a = SHAPE[f], b = SHAPE[(f + 1) % SHAPE.length], F = FACES[f], lit = F.l * fog * look.dim;
        quad(a, b, z1, z2, rgb(6 + 34 * lit + lr * lit * 0.05, 11 + 52 * lit + lg * lit * 0.06, 25 + 92 * lit + lb * lit * 0.05));
        if (F.strip) {
          var m1 = [mix(a[0], b[0], 0.36), mix(a[1], b[1], 0.36)], m2 = [mix(a[0], b[0], 0.64), mix(a[1], b[1], 0.64)];
          quad(m1, m2, z1 + 0.12, Math.max(z1 + 0.13, z2 - 0.5), rgb(mix(lr, 255, 0.35), mix(lg, 255, 0.35), mix(lb, 255, 0.35), Math.min(1, fog * 1.25) * look.dim));
        } else if (F.floor) {
          quad([0.5, HH], [-0.5, HH], z1, z2, rgb(lr, lg, lb, 0.05 * fog * look.dim));
          quad([HW - 0.34, HH], [HW - 0.44, HH], z1, z2, rgb(lr, lg, lb, 0.3 * fog * look.dim));
          quad([-HW + 0.44, HH], [-HW + 0.34, HH], z1, z2, rgb(lr, lg, lb, 0.3 * fog * look.dim));
        } else if (f === 3 || f === 5) {
          var x = a[0];
          quad([x, -0.28], [x, -0.24], z1, z2, rgb(2, 5, 12, 0.75 * fog));
          quad([x, 0.42], [x, 0.46], z1, z2, rgb(2, 5, 12, 0.75 * fog));
          if (odd) quad([x, -0.18], [x, 0.36], z1 + 0.35, Math.max(z1 + 0.36, z2 - 0.35), rgb(lr * 0.16, lg * 0.2, lb * 0.28, 0.5 * fog * look.dim));
        }
      }
      /* structural rib */
      cx.beginPath();
      SHAPE.forEach(function (s, n) { var p = project(s[0], s[1], z1); if (n) cx.lineTo(p[0], p[1]); else cx.moveTo(p[0], p[1]); });
      cx.closePath();
      cx.lineWidth = Math.max(1, H * 0.055 / z1); cx.strokeStyle = rgb(10 + 42 * fog * look.dim, 17 + 62 * fog * look.dim, 36 + 98 * fog * look.dim);
      cx.stroke();
      cx.lineWidth = Math.max(0.5, H * 0.006 / z1); cx.strokeStyle = rgb(lr, lg, lb, 0.34 * fog * look.dim); cx.stroke();
    }

    cx.globalCompositeOperation = "lighter";
    var vx = look.vx * W, vy = look.vy * H, g = cx.createRadialGradient(vx, vy, 0, vx, vy, H * 0.62);
    g.addColorStop(0, rgb(lr, lg, lb, 0.26 * look.dim)); g.addColorStop(0.3, rgb(lr, lg, lb, 0.08 * look.dim)); g.addColorStop(1, rgb(lr, lg, lb, 0));
    cx.fillStyle = g; cx.fillRect(0, 0, W, H);

    beams.forEach(function (bm, n) {
      var want = n < Math.round(goal.lasers) ? 1 : 0;
      bm.a = dt ? mix(bm.a, want, 1 - Math.pow(0.05, dt)) : want;
      if (bm.a < 0.02) return;
      var sweep = Math.sin(clock * bm.v + bm.p), p, q;
      if (bm.up) { p = project(sweep * HW * 0.85, -HH, bm.z); q = project(sweep * HW * 0.85 + bm.tilt, HH, bm.z); }
      else { p = project(-HW, sweep * 0.8 - bm.tilt * 0.5, bm.z); q = project(HW, sweep * 0.8 + bm.tilt * 0.5, bm.z); }
      [[13, 0.1], [5, 0.26], [1.6, 0.95]].forEach(function (s, layer) {
        cx.lineWidth = Math.max(0.7, s[0] * 2.4 / bm.z * H / 900);
        cx.strokeStyle = layer === 2 ? rgb(255, 196, 200, s[1] * bm.a) : rgb(255, 42, 64, s[1] * bm.a);
        cx.beginPath(); cx.moveTo(p[0], p[1]); cx.lineTo(q[0], q[1]); cx.stroke();
      });
      [p, q].forEach(function (e) { cx.fillStyle = rgb(255, 120, 130, 0.5 * bm.a); cx.beginPath(); cx.arc(e[0], e[1], 7 / bm.z * H / 420, 0, 6.3); cx.fill(); });
    });

    dust.forEach(function (d) {
      d.z -= dt * (0.05 + boost); d.y += dt * 0.008 * Math.sin(clock + d.s * 9);
      if (d.z < 0.7) d.z = 10;
      var p = project(d.x, d.y, d.z), r = (0.5 + d.s) * H / 620 / d.z * 2;
      if (boost > 1.2) {
        var t = project(d.x, d.y, d.z + boost * 0.07);
        cx.strokeStyle = rgb(mix(lr, 255, 0.5), mix(lg, 255, 0.5), mix(lb, 255, 0.5), 0.5); cx.lineWidth = r;
        cx.beginPath(); cx.moveTo(p[0], p[1]); cx.lineTo(t[0], t[1]); cx.stroke();
      } else { cx.fillStyle = rgb(lr, lg, lb, 0.4 * (0.4 + d.s)); cx.beginPath(); cx.arc(p[0], p[1], r, 0, 6.3); cx.fill(); }
    });
    cx.globalCompositeOperation = "source-over";
  }

  function loop(now) {
    raf = requestAnimationFrame(loop);
    var gap = now - last;
    if (gap < (boost > 0.4 ? 14 : 30)) return;      // ~30 fps is plenty at rest
    last = now; draw(Math.min(0.1, gap / 1000));
  }

  EH.scene = {
    init: function (canvas) {
      cv = canvas; cx = cv.getContext("2d");
      window.addEventListener("resize", size); size(); EH.scene.wake();
    },
    wake: function () {
      cancelAnimationFrame(raf); raf = 0;
      if (!cx) return;
      if (EH.reduced()) { Object.assign(look, { travel: 0 }); draw(0); } else { last = performance.now(); raf = requestAnimationFrame(loop); }
    },
    set: function (o) {
      if (o.color) goal.color = (COLORS[o.color] || COLORS.cyan).slice();
      ["vx", "vy", "dim", "lasers", "alarm"].forEach(function (k) { if (o[k] != null) goal[k] = o[k]; });
      if (EH.reduced() && cx) draw(0);
    },
    dolly: function (power) { if (!EH.reduced()) boost = power || 7; }
  };
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } else EH.scene.wake();
  });

  /* ---------------- particles ---------------- */
  var pc, px, parts = [], praf = 0, plast = 0;
  var GOLD = ["#fff3c4", "#f6cf63", "#e0a22c", "#ffdf8a", "#b87a18"];

  function pDraw(now) {
    var dt = Math.min(0.05, (now - plast) / 1000); plast = now;
    px.clearRect(0, 0, W, H);
    parts = parts.filter(function (p) { return (p.life -= dt) > 0; });
    parts.forEach(function (p) {
      p.vy += p.g * dt; p.vx *= Math.pow(0.35, dt); p.vy *= Math.pow(0.55, dt);
      p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.w * dt;
      var k = Math.min(1, p.life / p.fade);
      px.save(); px.globalAlpha = k; px.translate(p.x, p.y); px.rotate(p.r);
      px.fillStyle = p.c; px.shadowColor = p.c; px.shadowBlur = p.glow;
      px.scale(1, Math.abs(Math.cos(p.r * 1.7)) * 0.85 + 0.15);   // flakes tumble and catch light
      px.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * p.k); px.restore();
    });
    if (parts.length) praf = requestAnimationFrame(pDraw); else { praf = 0; px.clearRect(0, 0, W, H); }
  }

  function burst(x, y, o) {
    o = o || {};
    if (EH.reduced() || !px) return;
    if (pc.width !== window.innerWidth || pc.height !== window.innerHeight) { pc.width = window.innerWidth; pc.height = window.innerHeight; }
    var n = o.count || 70, u = window.innerHeight / 900, colors = o.colors || GOLD;
    for (var i = 0; i < n; i++) {
      var a = o.up ? -Math.PI / 2 + (Math.random() - 0.5) * 1.5 : Math.random() * 6.283, v = (160 + Math.random() * (o.power || 620)) * u, life = 0.8 + Math.random() * (o.life || 1);
      parts.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120 * u, g: 620 * u, r: Math.random() * 6, w: (Math.random() - 0.5) * 14, s: (4 + Math.random() * 9) * u, k: 0.35 + Math.random() * 0.8, c: colors[(Math.random() * colors.length) | 0], life: life, fade: 0.5, glow: i % 4 ? 0 : 10 });
    }
    if (parts.length > 900) parts = parts.slice(-900);
    if (!praf) { plast = performance.now(); praf = requestAnimationFrame(pDraw); }
  }

  function burstAt(el, o) { var r = el.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2, o); }

  /* ---------------- shake, alarm wash, counters ---------------- */
  function shake(el) {
    if (EH.reduced() || !el || !el.animate) return;
    var k = [0, -14, 12, -9, 7, -4, 2, 0].map(function (v, i) { return { transform: "translate(" + v + "px," + (i % 2 ? v / -3 : v / 3) + "px) rotate(" + v / 40 + "deg)" }; });
    el.animate(k, { duration: 460, easing: "ease-out" });
  }

  var washTimer;
  function alarm(ms) {
    var w = document.getElementById("wash");
    w.classList.remove("on"); void w.offsetWidth; w.classList.add("on");
    EH.scene.set({ alarm: 1 });
    clearTimeout(washTimer);
    washTimer = setTimeout(function () { w.classList.remove("on"); EH.scene.set({ alarm: EH.scene.baseAlarm || 0 }); }, ms || 900);
  }

  function countTo(el, to, ms, sound) {
    var from = +el.dataset.value || 0;
    el.dataset.value = to;
    cancelAnimationFrame(el._raf || 0);
    if (EH.reduced() || from === to) { el.textContent = to.toLocaleString("en-US"); return; }
    var t0 = performance.now(), beat = 0;
    ms = ms || 700;
    (function step(now) {
      var k = Math.min(1, Math.max(0, (now - t0) / ms)), e = 1 - Math.pow(1 - k, 3);
      el.textContent = Math.round(from + (to - from) * e).toLocaleString("en-US");
      if (sound && now - beat > 55 && k < 1) { beat = now; EH.audio.play("count"); }
      if (k < 1) el._raf = requestAnimationFrame(step);
    })(t0);
  }

  function wait(ms) { return new Promise(function (r) { setTimeout(r, EH.reduced() ? Math.min(ms, 350) : ms); }); }

  /* ---------------- blast doors: the cut between rooms ---------------- */
  var busy = false;
  function doors(opts) {
    if (busy) return Promise.resolve(false);
    busy = true;
    var box = document.getElementById("doors"), plate = box.querySelector(".doors-plate");
    plate.textContent = "";
    if (opts.plate) plate.appendChild(opts.plate);
    box.className = "shown" + (opts.plate ? " has-plate" : "");
    void box.offsetWidth;
    box.classList.add("closed"); EH.audio.play("shut");
    return wait(620).then(function () {
      if (opts.middle) opts.middle();
      if (opts.plate) { box.classList.add("titled"); EH.audio.play("start"); }
      return opts.plate ? hold(box, opts.hold || 2600) : wait(160);
    }).then(function () {
      box.classList.add("unlocking"); EH.audio.play("unlock");
      return wait(620);
    }).then(function () {
      box.classList.remove("closed"); EH.scene.dolly(6); EH.audio.play("door");
      return wait(820);
    }).then(function () { box.className = ""; busy = false; return true; });
  }
  /* The title plate waits, but a click or a key moves on at once. */
  function hold(box, ms) {
    return new Promise(function (resolve) {
      var t = setTimeout(go, ms);
      function go() { clearTimeout(t); box.removeEventListener("click", go); document.removeEventListener("keydown", key, true); resolve(); }
      function key(e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); go(); } }
      box.addEventListener("click", go); document.addEventListener("keydown", key, true);
    });
  }

  /* One notice at a time, so the question is never buried. */
  var waiting = [], showing = false;
  function toast(title, text, kind) {
    if (kind === "plain") waiting = waiting.filter(function (t) { return t[2] !== "plain"; });
    waiting.push([title, text, kind || ""]); if (!showing) nextToast();
  }
  function nextToast() {
    var t = waiting.shift(); showing = !!t;
    if (!t) return;
    var host = document.getElementById("toasts");
    var el = h("div.toast", { class: t[2] }, h("span.toast-mark", { svg: t[2] === "clue" ? EH.icons.fingerprint : EH.icons.key }), h("span.toast-body", {}, h("small", {}, t[0]), h("b", {}, t[1])));
    host.className = EH.app && EH.app.route === "play" ? "in-hud" : "";
    host.appendChild(el);
    setTimeout(function () { el.classList.add("out"); setTimeout(function () { el.remove(); nextToast(); }, 350); }, t[2] === "plain" ? 3600 : waiting.length ? 1700 : 2800);
  }

  EH.fx = {
    init: function () { pc = document.getElementById("sparks"); px = pc.getContext("2d"); },
    burst: burst, burstAt: burstAt, shake: shake, alarm: alarm, countTo: countTo, wait: wait, doors: doors, toast: toast,
    get busy() { return busy; }
  };
})();
