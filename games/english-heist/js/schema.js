/* ===========================================================
   THE ENGLISH HEIST — lesson schema
   Describes every question type once. The editor builds its forms
   from FIELDS and the game refuses to launch a question that fails
   validate(), so a half-written question can never reach the class.
   =========================================================== */
(function (root, factory) {
  var api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else { root.EH = root.EH || {}; root.EH.Schema = api; }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  /* kind: text | area | list | options | pairs | pieces | image | audio */
  var F = {
    prompt:  { key: "prompt", kind: "text", required: true },
    hint:    { key: "prompt", kind: "text", required: true, label: "hint" },
    options: { key: "options", kind: "options", required: true },
    image:   { key: "image", kind: "image" },
    passage: { key: "passage", kind: "area" }
  };

  var TYPES = {
    choice:   { fields: [F.prompt, F.image, F.passage, F.options] },
    listen:   { fields: [{ key: "say", kind: "text", required: true }, { key: "audio", kind: "audio" }, F.prompt, F.options] },
    scramble: { fields: [{ key: "word", kind: "text", required: true }, F.hint, F.image] },
    match:    { fields: [F.prompt, { key: "pairs", kind: "pairs", required: true }] },
    build:    { fields: [F.prompt, { key: "pieces", kind: "list", required: true }, { key: "extra", kind: "list" }, F.image] },
    clue:     { fields: [{ key: "clues", kind: "list", required: true }, F.options] },
    fix:      { fields: [{ key: "sentence", kind: "text", required: true }, { key: "wrong", kind: "text", required: true }, F.options] },
    gap:      { fields: [{ key: "sentence", kind: "text", required: true, label: "gapSentence" }, { key: "blanks", kind: "list", required: true }, { key: "extra", kind: "list" }] },
    pick:     { fields: [F.prompt, F.options] },
    evidence: { fields: [F.prompt, { key: "evidence", kind: "text", required: true }] }
  };

  /* Which question types the editor offers in each mission. */
  var BY_MISSION = {
    sound:   ["listen"],
    words:   ["scramble", "match", "build", "clue", "choice"],
    grammar: ["fix", "gap", "pick", "choice"],
    files:   ["choice", "evidence"],
    final:   ["choice", "listen", "scramble", "match", "build", "clue", "fix", "gap", "pick"]
  };

  var SKILLS = ["vocabulary", "grammar", "listening", "reading"];

  function blankQuestion(type) {
    var q = { type: type };
    TYPES[type].fields.forEach(function (f) {
      if (f.kind === "options") { q.options = ["", "", "", ""]; q.answer = 0; }
      else if (f.kind === "pairs") q.pairs = [{ word: "", image: "" }, { word: "", image: "" }, { word: "", image: "" }];
      else if (f.kind === "list") q[f.key] = [];
      else q[f.key] = "";
    });
    q.explain = { en: "", ar: "" };
    return q;
  }

  /* ---------- text helpers ---------- */
  function norm(s) {
    return String(s == null ? "" : s).toLowerCase()
      .replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d"]/g, "")
      .replace(/[.,!?;:]/g, "").replace(/\s+/g, " ").trim();
  }

  var ABBR = /\b(?:Mr|Mrs|Ms|Dr|St|a\.m|p\.m|e\.g|i\.e)\.$/;

  function sentences(paragraph) {
    var out = [], buf = "";
    String(paragraph).trim().split(/\s+/).forEach(function (word) {
      buf = buf ? buf + " " + word : word;
      if (/[.!?][\u201d\u2019"']?$/.test(word) && !ABBR.test(word)) { out.push(buf); buf = ""; }
    });
    if (buf) out.push(buf);
    /* Keep “...” she says.  together: a piece that starts in lower case
       belongs to the sentence before it. */
    return out.reduce(function (acc, s) {
      if (acc.length && /^[a-z]/.test(s)) acc[acc.length - 1] += " " + s;
      else acc.push(s);
      return acc;
    }, []);
  }

  function docSentences(doc) {
    var list = [];
    ((doc && doc.paragraphs) || []).forEach(function (p, pi) {
      sentences(p).forEach(function (s) { list.push({ text: s, paragraph: pi }); });
    });
    return list;
  }

  function findSentence(doc, text) {
    var want = norm(text), list = docSentences(doc), i;
    if (!want) return -1;
    for (i = 0; i < list.length; i++) if (norm(list[i].text) === want) return i;
    for (i = 0; i < list.length; i++) if (norm(list[i].text).indexOf(want) > -1) return i;
    return -1;
  }

  function tokens(sentence) { return String(sentence).trim().split(/\s+/).filter(Boolean); }

  /* Index range [from, to] of the wrong words inside the sentence. */
  function findWrong(q) {
    var t = tokens(q.sentence).map(norm), w = tokens(q.wrong).map(norm);
    if (!w.length) return null;
    for (var i = 0; i + w.length <= t.length; i++) {
      if (w.every(function (x, k) { return x === t[i + k]; })) return [i, i + w.length - 1];
    }
    return null;
  }

  function gapCount(q) { return (String(q.sentence).match(/_{2,}/g) || []).length; }

  /* ---------- validation: returns an array of problem codes ---------- */
  function arr(list) { return Array.isArray(list) ? list : []; }
  function filled(list) { return arr(list).filter(function (s) { return String(s == null ? "" : s).trim(); }); }

  function validate(q, doc) {
    if (!q || !TYPES[q.type]) return ["unknownType"];
    var bad = [];
    TYPES[q.type].fields.forEach(function (f) {
      if (!f.required) return;
      if (f.kind === "options") {
        var o = filled(q.options);
        if (o.length < 2) bad.push("options");
        else if (!String(q.options[q.answer] || "").trim()) bad.push("answer");
        else if (new Set(o.map(function (s) { return String(s).trim(); })).size !== o.length) bad.push("duplicate");
      } else if (f.kind === "pairs") {
        var p = arr(q.pairs).filter(function (x) { return x && String(x.word || "").trim() && String(x.image || "").trim(); });
        if (p.length < 2) bad.push("pairs");
      } else if (f.kind === "list") {
        if (!filled(q[f.key]).length) bad.push(f.key);
      } else if (!String(q[f.key] || "").trim()) bad.push(f.key);
    });
    if (bad.length) return bad;
    if (q.type === "scramble" && !/^[A-Za-z]{3,12}$/.test(String(q.word).trim())) bad.push("wordLetters");
    if (q.type === "build" && filled(q.pieces).length < 2) bad.push("pieces");
    if (q.type === "fix" && !findWrong(q)) bad.push("wrongNotFound");
    if (q.type === "gap" && gapCount(q) !== filled(q.blanks).length) bad.push("gapMismatch");
    if (q.type === "evidence" && findSentence(doc, q.evidence) < 0) bad.push("evidenceNotFound");
    return bad;
  }

  function playable(mission) {
    if (!mission) return [];
    return (mission.questions || []).filter(function (q) { return !validate(q, mission.document).length; });
  }

  /* Accepts an imported file only if it really is a lesson. */
  function checkLesson(l) {
    if (!l || typeof l !== "object" || Array.isArray(l)) return false;
    if (typeof l.title !== "string" || !l.title.trim() || !l.missions || typeof l.missions !== "object") return false;
    return Object.keys(BY_MISSION).every(function (id) {
      var m = l.missions[id];
      return m == null || (typeof m === "object" && Array.isArray(m.questions) &&
        m.questions.every(function (q) { return q && typeof q === "object" && TYPES[q.type]; }) &&
        (!m.document || Array.isArray(m.document.paragraphs)));
    });
  }

  /* A file from elsewhere may hold the right names with the wrong kind of
     value. Give every field the kind its type declares, so that neither the
     editor nor the game has to guess. Changes the lesson in place. */
  function text(v) { return typeof v === "string" ? v : typeof v === "number" ? String(v) : ""; }
  function tidy(l) {
    ["title", "topic"].forEach(function (k) { if (l[k] != null && typeof l[k] !== "object") l[k] = text(l[k]); });
    Object.keys(BY_MISSION).forEach(function (id) {
      var m = l.missions[id];
      if (!m) return;
      if (m.document) {
        m.document.paragraphs = m.document.paragraphs.map(text);
      }
      m.questions.forEach(function (q) {
        TYPES[q.type].fields.forEach(function (f) {
          var v = q[f.key];
          if (f.kind === "options") {
            q.options = arr(v).map(text);
            if (!(q.answer >= 0 && q.answer < q.options.length)) q.answer = 0;
          } else if (f.kind === "pairs") {
            q.pairs = arr(v).filter(function (p) { return p && typeof p === "object"; })
              .map(function (p) { return { word: text(p.word), image: text(p.image) }; });
          } else if (f.kind === "list") q[f.key] = arr(v).map(text);
          else if (v != null) q[f.key] = text(v);
        });
        if (q.time != null) q.time = Math.max(0, Math.min(600, parseInt(q.time, 10) || 0)) || undefined;
      });
    });
    return l;
  }

  return {
    tidy: tidy, TYPES: TYPES, BY_MISSION: BY_MISSION, SKILLS: SKILLS,
    blankQuestion: blankQuestion, norm: norm, sentences: sentences, docSentences: docSentences,
    findSentence: findSentence, tokens: tokens, findWrong: findWrong, gapCount: gapCount,
    filled: filled, validate: validate, playable: playable, checkLesson: checkLesson
  };
});
