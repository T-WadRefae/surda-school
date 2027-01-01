/* ===========================================================
   THE ENGLISH HEIST — sound
   Every effect and the music are synthesised with Web Audio, so there
   are no audio files to load, license or lose. Nothing is created
   until unlock() is called from a teacher's click. If Web Audio is
   missing, every call quietly does nothing.
   =========================================================== */
(function () {
  "use strict";
  var EH = window.EH, ctx = null, master, fxBus, musicBus, noiseBuf, seq = null, duck = 1;

  function unlock() {
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      try { ctx = new AC(); } catch (e) { return false; }
      master = ctx.createDynamicsCompressor(); master.connect(ctx.destination);
      fxBus = ctx.createGain(); fxBus.connect(master);
      musicBus = ctx.createGain(); musicBus.connect(master);
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      var d = noiseBuf.getChannelData(0);
      for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      levels(true);
    }
    if (ctx.state === "suspended") ctx.resume().catch(function () {});
    return true;
  }

  function levels(now) {
    if (!ctx) return;
    var t = ctx.currentTime, p = EH.prefs, k = now ? 0.001 : 0.08;
    fxBus.gain.setTargetAtTime(p.sound ? p.soundVol : 0, t, k);
    musicBus.gain.setTargetAtTime(p.music ? p.musicVol * 0.55 * duck : 0, t, k);
  }

  function tone(o) {
    var t = ctx.currentTime + (o.at || 0), osc = ctx.createOscillator(), g = ctx.createGain(), last = osc;
    osc.type = o.type || "sine";
    osc.frequency.setValueAtTime(o.f, t);
    if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t + o.d);
    if (o.lp) { var fl = ctx.createBiquadFilter(); fl.type = "lowpass"; fl.frequency.value = o.lp; osc.connect(fl); last = fl; }
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(o.v || 0.2, t + (o.a || 0.008));
    g.gain.exponentialRampToValueAtTime(0.0001, t + o.d);
    last.connect(g); g.connect(o.bus || fxBus);
    osc.start(t); osc.stop(t + o.d + 0.05);
  }

  function noise(o) {
    var t = ctx.currentTime + (o.at || 0), s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noiseBuf; s.loop = true;
    f.type = o.type || "bandpass"; f.Q.value = o.q || 1;
    f.frequency.setValueAtTime(o.f, t);
    if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, t + o.d);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(o.v || 0.2, t + (o.a || 0.01));
    g.gain.exponentialRampToValueAtTime(0.0001, t + o.d);
    s.connect(f); f.connect(g); g.connect(o.bus || fxBus);
    s.start(t, Math.random()); s.stop(t + o.d + 0.05);
  }

  function clunk(at, v) {
    tone({ f: 120, to: 42, d: 0.28, v: v || 0.5, at: at });
    noise({ f: 2400, to: 500, d: 0.09, v: (v || 0.5) * 0.5, at: at });
    tone({ f: 860, to: 620, d: 0.12, v: 0.05, type: "square", lp: 2000, at: at });
  }

  var FX = {
    click: function () { noise({ f: 3200, d: 0.03, v: 0.12 }); tone({ f: 320, to: 180, d: 0.05, v: 0.12 }); },
    place: function () { tone({ f: 620, d: 0.06, v: 0.1, type: "triangle" }); noise({ f: 1800, d: 0.04, v: 0.12 }); },
    lift: function () { tone({ f: 420, to: 560, d: 0.07, v: 0.07, type: "triangle" }); },
    tick: function () { tone({ f: 1400, d: 0.035, v: 0.09, type: "square", lp: 3000 }); },
    type: function () { noise({ f: 2600 + Math.random() * 1200, d: 0.02, v: 0.06, q: 3 }); },
    scan: function () { tone({ f: 260, to: 1500, d: 0.7, v: 0.07, type: "sawtooth", lp: 1800 }); noise({ f: 900, to: 5000, d: 0.7, v: 0.05, q: 4 }); },
    correct: function () {
      [523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) {
        tone({ f: f, d: 0.5, v: 0.14, type: "triangle", at: i * 0.07 }); tone({ f: f * 2, d: 0.3, v: 0.04, at: i * 0.07 });
      });
      clunk(0.02, 0.25);
    },
    wrong: function () {
      tone({ f: 196, to: 98, d: 0.42, v: 0.24, type: "sawtooth", lp: 900 });
      tone({ f: 185, to: 92, d: 0.42, v: 0.2, type: "sawtooth", lp: 900 });
      noise({ f: 300, d: 0.18, v: 0.15, type: "lowpass" });
    },
    alarm: function () {
      for (var i = 0; i < 4; i++) tone({ f: i % 2 ? 587 : 784, d: 0.24, v: 0.13, type: "square", lp: 1800, at: i * 0.25 });
    },
    unlock: function () {
      for (var i = 0; i < 7; i++) noise({ f: 2600, d: 0.03, v: 0.16, q: 5, at: i * 0.075 });
      clunk(0.62, 0.5); clunk(0.78, 0.4);
    },
    door: function () {
      clunk(0, 0.55);
      noise({ f: 90, to: 160, d: 2.2, v: 0.5, type: "lowpass", a: 0.3, at: 0.1 });
      tone({ f: 46, to: 62, d: 2.1, v: 0.3, a: 0.3, at: 0.1, type: "triangle" });
      noise({ f: 5000, to: 1200, d: 1.1, v: 0.06, a: 0.05, at: 0.15, type: "highpass" });
    },
    shut: function () {
      noise({ f: 200, to: 90, d: 0.45, v: 0.35, type: "lowpass", a: 0.1 }); clunk(0.4, 0.65);
    },
    start: function () {
      [110, 164.81, 220, 329.63].forEach(function (f, i) { tone({ f: f, d: 1.3 - i * 0.12, v: 0.15, type: "sawtooth", lp: 1100, at: i * 0.11, a: 0.03 }); });
      noise({ f: 300, to: 6000, d: 0.7, v: 0.08, q: 2 });
    },
    complete: function () {
      [[392, 0], [523.25, 0.14], [659.25, 0.28], [783.99, 0.42], [1046.5, 0.62]].forEach(function (n) {
        tone({ f: n[0], d: 0.9, v: 0.15, type: "triangle", at: n[1] }); tone({ f: n[0] / 2, d: 0.9, v: 0.1, type: "sawtooth", lp: 900, at: n[1] });
      });
      [2093, 2637, 3136].forEach(function (f, i) { tone({ f: f, d: 0.7, v: 0.03, at: 0.75 + i * 0.09 }); });
    },
    key: function () { [1568, 2093, 2637, 3136].forEach(function (f, i) { tone({ f: f, d: 0.6, v: 0.05, at: i * 0.06 }); }); },
    count: function () { tone({ f: 980, d: 0.025, v: 0.04, type: "square", lp: 2600 }); },
    achieve: function () { [880, 1174.66, 1760].forEach(function (f, i) { tone({ f: f, d: 0.4, v: 0.08, type: "triangle", at: i * 0.09 }); }); },
    victory: function () {
      [[261.63, 0], [329.63, 0], [392, 0], [349.23, 0.5], [440, 0.5], [523.25, 0.5], [392, 1], [493.88, 1], [587.33, 1], [523.25, 1.5], [659.25, 1.5], [783.99, 1.5], [1046.5, 1.5]].forEach(function (n) {
        tone({ f: n[0], d: n[1] === 1.5 ? 2.4 : 0.55, v: 0.1, type: "sawtooth", lp: 2000, at: n[1], a: 0.02 });
      });
      clunk(1.5, 0.5);
    }
  };

  function play(name) {
    if (!ctx || !EH.prefs.sound || !FX[name]) return;
    try { FX[name](); } catch (e) { /* sound must never break the lesson */ }
  }

  /* ---------- music: a slow two-bar spy pulse, scheduled ahead ---------- */
  var BASS = [55, 0, 55, 65.41, 0, 55, 49, 0, 55, 0, 55, 73.42, 0, 65.41, 51.91, 0];
  var PAD = [[220, 261.63, 329.63], [207.65, 261.63, 311.13], [196, 246.94, 293.66], [207.65, 246.94, 329.63]];
  function startMusic(tense) {
    if (!ctx) return;
    stopMusic();
    var step = 0, len = tense ? 0.19 : 0.27, nextAt = ctx.currentTime + 0.1;
    seq = setInterval(function () {
      if (ctx.state !== "running") { nextAt = ctx.currentTime + 0.1; return; }
      if (nextAt < ctx.currentTime) nextAt = ctx.currentTime + 0.05;
      while (nextAt < ctx.currentTime + 0.4) {
        var at = nextAt - ctx.currentTime, i = step % 16, f = BASS[i];
        if (f) tone({ f: f, d: len * 1.5, v: 0.34, type: "sawtooth", lp: tense ? 420 : 260, at: at, bus: musicBus });
        if (i % 4 === 2) noise({ f: 7500, d: 0.04, v: 0.05, type: "highpass", at: at, bus: musicBus });
        if (i % 8 === 0) tone({ f: 70, to: 38, d: 0.22, v: 0.4, at: at, bus: musicBus });
        if (step % 32 === 0) PAD[(step / 32) % 4].forEach(function (p) {
          tone({ f: p, d: len * 30, v: 0.045, type: "triangle", a: len * 8, at: at, bus: musicBus });
        });
        step += 1; nextAt += len;
      }
    }, 120);
  }
  function stopMusic() { if (seq) { clearInterval(seq); seq = null; } }

  EH.audio = {
    unlock: unlock, play: play, levels: levels,
    startMusic: startMusic, stopMusic: stopMusic,
    duck: function (on) { duck = on ? 0.18 : 1; levels(); },
    suspend: function () { if (ctx) ctx.suspend().catch(function () {}); },
    resume: function () { if (ctx) ctx.resume().catch(function () {}); },
    get ready() { return !!ctx; }
  };

  /* ===========================================================
     Speech: recorded file → browser voice → teacher reads aloud
     =========================================================== */
  var synth = window.speechSynthesis || null, voice = null, clip = null, token = 0;

  function pickVoice() {
    if (!synth) return null;
    var list = (synth.getVoices() || []).filter(function (v) { return /^en([-_]|$)/i.test(v.lang); });
    function rank(v) {
      return (/en[-_](GB|US)/i.test(v.lang) ? 4 : 0) + (/natural|neural|premium|enhanced|google/i.test(v.name) ? 3 : 0) + (v.localService ? 1 : 0);
    }
    voice = list.sort(function (a, b) { return rank(b) - rank(a); })[0] || null;
    return voice;
  }
  if (synth) { pickVoice(); if (synth.addEventListener) synth.addEventListener("voiceschanged", pickVoice); }

  function stopSpeech() {
    token += 1;
    if (clip) { clip.pause(); clip = null; }
    if (synth) { try { synth.cancel(); } catch (e) {} }
    EH.audio.duck(false);
  }

  /* Resolves true if something was really heard, false if the class
     needs the read-aloud fallback. */
  function speak(text, opts) {
    opts = opts || {};
    stopSpeech();
    var mine = token;
    EH.audio.duck(true);
    return new Promise(function (resolve) {
      var ended = false;
      function done(heard) {
        if (ended) return; ended = true;
        if (mine === token) EH.audio.duck(false);
        resolve(heard);
      }
      function bySynth() {
        if (mine !== token) return done(true);
        if (!synth || !(voice || pickVoice())) return done(false);
        var u = new SpeechSynthesisUtterance(text), started = false;
        u.voice = voice; u.lang = voice.lang; u.rate = opts.slow ? 0.55 : 0.88; u.volume = 1;
        u.onstart = function () { started = true; if (opts.onstart) opts.onstart(); };
        u.onend = function () { done(true); };
        u.onerror = function (e) { done(e.error === "interrupted" || e.error === "canceled"); };
        /* Chrome sometimes drops a speak() that directly follows cancel(). */
        setTimeout(function () { if (mine === token) synth.speak(u); else done(true); }, 60);
        setTimeout(function () { if (!started) { if (mine === token) { try { synth.cancel(); } catch (e) {} } done(mine !== token); } }, 4000);
        setTimeout(function () { done(true); }, 9000 + text.length * 220);
      }
      if (opts.src) {
        clip = new Audio(opts.src);
        clip.playbackRate = opts.slow ? 0.7 : 1;
        clip.onplaying = function () { if (opts.onstart) opts.onstart(); };
        clip.onended = function () { done(true); };
        clip.onerror = function () { if (mine === token) { clip = null; bySynth(); } else done(true); };
        clip.play().catch(function () { if (mine === token && clip) { clip = null; bySynth(); } else if (mine !== token) done(true); });
      } else bySynth();
    });
  }

  EH.speech = {
    speak: speak, stop: stopSpeech,
    voiceName: function () { var v = voice || pickVoice(); return v ? v.name : ""; }
  };
})();
