/* ===========================================================
   THE ENGLISH HEIST — teacher control room
   Operation settings · question editor · saved scores
   The editor's forms are generated from EH.Schema.TYPES.
   =========================================================== */
(function () {
  "use strict";
  var EH = window.EH, h = EH.h, S = EH.Schema, E = EH.Engine;
  EH.screens = EH.screens || {};
  var uid = 0;

  function field(label, control, note) {
    var id = "f" + (++uid), target = control.matches && control.matches("input,select,textarea") ? control : control.querySelector && control.querySelector("input,select,textarea");
    if (target && !target.id) target.id = id;
    return h("div.field", {}, h("label", { for: target ? target.id : null }, label), control, note ? h("small", {}, note) : null);
  }

  /* ---------- files ---------- */
  function readPicture(file, done) {
    var url = URL.createObjectURL(file), img = new Image();
    img.onload = function () {
      var k = Math.min(1, 360 / Math.max(img.naturalWidth || 360, img.naturalHeight || 360)), c = h("canvas", { width: Math.max(1, Math.round((img.naturalWidth || 360) * k)), height: Math.max(1, Math.round((img.naturalHeight || 360) * k)) });
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
      var d = c.toDataURL("image/webp", 0.85); done(d.indexOf("image/webp") > 0 ? d : c.toDataURL("image/png"));
    };
    img.onerror = function () { URL.revokeObjectURL(url); EH.fx.toast(EH.t("f_image"), EH.t("imgOff"), "plain"); };
    img.src = url;
  }
  function picker(accept, label, fn) {
    var inp = h("input", { type: "file", accept: accept, hidden: true, onchange: function () { if (inp.files[0]) fn(inp.files[0]); inp.value = ""; } });
    return h("span", {}, inp, h("button.btn.small", { type: "button", onclick: function () { inp.click(); } }, label));
  }

  function picField(value, set) {
    var view = h("span.pf-view"), link = h("input.en", { type: "text", placeholder: EH.t("picLink"), "aria-label": EH.t("picLink"), oninput: function () { apply(link.value, "link"); } });
    var sel = h("select.en", { "aria-label": EH.t("f_image"), onchange: function () { apply(sel.value, "sel"); } }, h("option", { value: "" }, EH.t("picNone")), EH.icons.pictures.map(function (n) { return h("option", { value: "icon:" + n }, n); }));
    function apply(v, from) {
      value = v; show(from); set(v);
    }
    function show(from) {
      view.textContent = ""; if (value) view.appendChild(EH.picture(value, ""));
      if (from !== "sel") sel.value = /^icon:/.test(value) ? value : "";
      if (from !== "link") link.value = /^(icon:|data:)/.test(value) ? "" : value;
    }
    value = value || ""; show();
    return h("div.pf", {}, view, sel, link, picker("image/*", EH.t("picUpload"), function (f) { readPicture(f, function (d) { apply(d); }); }));
  }

  /* =========================================================== */
  EH.screens.setup = function (params) {
    var app = EH.app, s = app.setup, tab = params.tab || "op", mission = "sound", pick = null, undo = null, saveT = 0, dirty = false;
    EH.scene.baseAlarm = 0;
    EH.scene.set({ color: "cyan", vx: 0.5, vy: 0.3, dim: 0.2, lasers: 0, alarm: 0 });
    var body = h("div.setup-body"), startB, foot = h("footer.setup-foot");
    var tabs = [["op", "tabOp"], ["q", "tabQ"], ["log", "tabLog"]].map(function (t) {
      return h("button.tab", { type: "button", role: "tab", "data-tab": t[0], onclick: function () { flush(); tab = t[0]; draw(); } }, EH.t(t[1]));
    });
    var el = h("section", {}, h("header.bar", {}, h("span.bar-t", {}, EH.t("setup")), h("div.tabs", { role: "tablist" }, tabs), app.tools()), body, foot);

    function save() { dirty = true; clearTimeout(saveT); saveT = setTimeout(flush, 350); }
    function flush() {
      clearTimeout(saveT); if (!dirty) return; dirty = false;
      if (!(app.saveSetup() && app.saveLessons())) EH.fx.toast(EH.t("setup"), EH.t("saveFail"), "plain");
    }
    function draw() {
      tabs.forEach(function (b) { b.setAttribute("aria-selected", String(b.dataset.tab === tab)); });
      body.textContent = ""; body.className = "setup-body t-" + tab;
      body.appendChild(tab === "op" ? operation() : tab === "q" ? questions() : log());
      footer();
    }
    function footer() {
      foot.textContent = "";
      var on = app.active();
      foot.appendChild(h("p.setup-sum", {}, on.length ? [h("b", {}, EH.lessonTitle(app.current())), " · ", on.map(function (id) { return EH.t("m_" + id); }).join(rtlSep())] : EH.t("needMission")));
      foot.appendChild(startB = h("button.btn.main.big", { type: "button", disabled: !on.length, onclick: function () { flush(); app.launch(); } }, EH.t("start"), h("span.flip", { svg: EH.icons.ui("next") })));
    }
    function rtlSep() { return EH.prefs.lang === "ar" ? "، " : ", "; }

    /* ---------- operation ---------- */
    function lessonSelect(onchange) {
      return h("select", { onchange: function (e) { s.lessonId = e.target.value; save(); onchange(); } }, app.lessons().map(function (l) {
        return h("option", { value: l.id, selected: l.id === app.current().id }, EH.lessonTitle(l) + " (" + EH.t(app.isBuiltIn(l.id) ? "builtIn" : "mine") + ")");
      }));
    }
    function operation() {
      function text(key, ph) { return h("input", { type: "text", maxLength: 80, value: s[key], placeholder: ph || "", autocomplete: "off", oninput: function (e) { s[key] = e.target.value; save(); } }); }
      var out = h("output"), note = h("small"), range = h("input", { type: "range", min: 0, max: 120, step: 5, oninput: function () { s.timer = +range.value; timer(); save(); } });
      function timer() {
        var t = app.timer(); range.value = t; out.textContent = t ? EH.t("secs", { n: t }) : EH.t("timerOff");
        range.setAttribute("aria-valuetext", out.textContent);
        note.textContent = EH.t("timerNote", { g: s.grade, n: app.GRADE_TIME[s.grade] });
      }
      var grades = h("div.seg", { role: "radiogroup", "aria-label": EH.t("grade") }, [5, 6, 7, 8, 9].map(function (g) {
        return h("label", {}, h("input", { type: "radio", name: "grade", value: String(g), checked: s.grade === g, onchange: function () { s.grade = g; s.timer = null; timer(); save(); } }), h("span", {}, g));
      }));
      var list = h("div.mlist");
      function missions() {
        list.textContent = "";
        E.MISSIONS.forEach(function (id, i) {
          var n = app.count(app.current(), id);
          list.appendChild(h("label.mrow", { "data-accent": EH.ACCENT[id], class: n ? "" : "empty" },
            h("input", { type: "checkbox", checked: !!s.missions[id] && n > 0, disabled: !n, onchange: function (e) { s.missions[id] = e.target.checked; save(); footer(); } }),
            h("span.mrow-n", {}, i + 1), h("span.mrow-t", {}, h("b", {}, EH.t("m_" + id)), h("small", {}, EH.t("s_" + id) + " · " + EH.t(n === 1 ? "oneQuestion" : "nQuestions", { n: n }))), h("span.switch", { "aria-hidden": "true" })));
        });
      }
      missions(); timer();

      var voice = h("small");
      function voiceNote() { var v = EH.speech.voiceName(); voice.textContent = v ? EH.t("voiceOk", { v: v }) : EH.t("noVoice"); }
      voiceNote(); setTimeout(voiceNote, 1200);
      var motion = h("select", { onchange: function (e) { EH.prefs.motion = e.target.value; EH.savePrefs(); EH.applyMotion(); EH.scene.wake(); } },
        [["auto", "motionAuto"], ["full", "motionFull"], ["reduced", "motionCalm"]].map(function (m) { return h("option", { value: m[0], selected: EH.prefs.motion === m[0] }, EH.t(m[1])); }));
      function vol(key) { return h("input", { type: "range", min: 0, max: 1, step: 0.05, value: String(EH.prefs[key]), oninput: function (e) { EH.prefs[key] = +e.target.value; EH.savePrefs(); EH.audio.levels(); } }); }

      return h("div.op", {},
        h("div.op-a", {},
          field(EH.t("lesson"), lessonSelect(function () { E.MISSIONS.forEach(function (id) { if (app.count(app.current(), id)) s.missions[id] = s.missions[id] !== false; }); missions(); footer(); })),
          field(EH.t("opTitle"), text("title", EH.t("opTitleDefault"))),
          h("div.two", {}, field(EH.t("teacher"), text("teacher", EH.t("optional"))), field(EH.t("school"), text("school", EH.t("optional")))),
          h("div.field", {}, h("span.lab", {}, EH.t("grade")), grades),
          h("div.field", {}, h("label", { for: "timer" }, EH.t("timer")), h("div.slide", {}, Object.assign(range, { id: "timer" }), out), note)),
        h("div.op-b", {}, h("h2", {}, EH.t("missionsOn")), list),
        h("div.op-c", {}, h("h2", {}, EH.t("device")),
          field(EH.t("sound"), vol("soundVol")), field(EH.t("music"), vol("musicVol")), field(EH.t("motion"), motion),
          h("button.btn", { type: "button", onclick: function () { EH.audio.unlock(); EH.audio.play("correct"); setTimeout(function () { EH.speech.speak(EH.t("testLine")).then(voiceNote); }, 700); } }, h("span", { svg: EH.icons.ui("sound") }), EH.t("testSound")), voice));
    }

    /* ---------- questions ---------- */
    function editable() {
      var l = app.current();
      if (!app.isBuiltIn(l.id)) return l;
      var c = EH.clone(l); c.id = "my-" + Date.now().toString(36);
      c.title = l.title + " (2)"; if (c.titleAr) c.titleAr = l.titleAr + " (2)";
      app.custom.push(c); s.lessonId = c.id;
      EH.fx.toast(EH.t("tabQ"), EH.t("copied"), "plain");
      return c;
    }
    /* Every change goes through here, so a built-in lesson is copied once,
       before its first edit, and never altered itself. */
    function edit(fn) { var was = s.lessonId, l = editable(); fn(l.missions[mission], l); save(); if (was !== s.lessonId) { headUI(); listUI(); } else refreshList(); footer(); }

    var qHead, qList, qForm;
    function questions() {
      qHead = h("div.q-head"); qList = h("div.q-list"); qForm = h("div.q-form");
      var ms = h("div.q-missions", { role: "tablist" }, E.MISSIONS.map(function (id) {
        return h("button.qm", { type: "button", role: "tab", "data-accent": EH.ACCENT[id], "aria-selected": String(id === mission), onclick: function () { mission = id; pick = null; undo = null; ms.querySelectorAll(".qm").forEach(function (b) { b.setAttribute("aria-selected", String(b === this)); }, this); first(); listUI(); formUI(); } }, EH.t("m_" + id));
      }));
      first(); headUI(); listUI(); formUI();
      return h("div.q", {}, qHead, ms, qList, qForm);
    }
    function mis() { var l = app.current(); if (!l.missions[mission]) l.missions[mission] = { questions: [] }; return l.missions[mission]; }
    function first() { if (pick == null) pick = mis().questions.length ? 0 : "clue"; }

    function headUI() {
      var l = app.current(), built = app.isBuiltIn(l.id); qHead.textContent = "";
      qHead.appendChild(field(EH.t("lesson"), lessonSelect(function () { pick = null; first(); headUI(); listUI(); formUI(); footer(); })));
      if (!built) qHead.appendChild(field(EH.t("lessonName"), h("input", { type: "text", maxLength: 80, value: EH.lessonTitle(l), oninput: function (e) { var v = e.target.value; if (!v.trim()) return; if (EH.prefs.lang === "ar" && l.titleAr) l.titleAr = v; else l.title = v; save(); footer(); } })));
      qHead.appendChild(h("div.q-acts", {},
        h("button.btn.small", { type: "button", onclick: function () { addLesson(EH.clone(l), EH.lessonTitle(l) + " (2)"); } }, EH.t("dup")),
        h("button.btn.small", { type: "button", onclick: function () {
          var m = {}; E.MISSIONS.forEach(function (id) { m[id] = { clue: { en: "", ar: "" }, questions: [] }; }); m.files.document = { title: "", code: "FILE 01", paragraphs: [] };
          addLesson({ title: "", grades: [s.grade], missions: m }, EH.t("newLesson"));
        } }, EH.t("newLesson")),
        picker(".json,application/json", EH.t("importL"), importFile),
        h("button.btn.small", { type: "button", onclick: exportFile }, EH.t("exportL")),
        built ? null : h("button.btn.small.danger", { type: "button", onclick: function () {
          app.confirm(EH.t("delLessonAsk", { t: EH.lessonTitle(l) }), function () { app.custom = app.custom.filter(function (x) { return x.id !== l.id; }); s.lessonId = EH.LESSONS[0].id; save(); pick = null; draw(); });
        } }, EH.t("delLesson"))));
      if (built) qHead.appendChild(h("p.q-note", {}, EH.t("builtInNote")));
    }
    function addLesson(l, title) {
      l.id = "my-" + Date.now().toString(36); l.title = title; delete l.titleAr;
      app.custom.push(l); s.lessonId = l.id; save(); pick = null; draw();
    }
    function exportFile() {
      var l = app.current(), u = URL.createObjectURL(new Blob([JSON.stringify(l, null, 2)], { type: "application/json" }));
      var a = h("a", { href: u, download: (l.title.replace(/[^\w\u0600-\u06ff]+/g, "-").replace(/^-|-$/g, "") || "lesson") + ".json" });
      document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 4000);
    }
    function importFile(f) {
      var r = new FileReader();
      r.onload = function () {
        var l; try { l = JSON.parse(r.result); } catch (e) { l = null; }
        if (!S.checkLesson(l)) { EH.fx.toast(EH.t("importL"), EH.t("importBad"), "plain"); return; }
        E.MISSIONS.forEach(function (id) { if (!l.missions[id]) l.missions[id] = { questions: [] }; });
        S.tidy(l); l.id = "my-" + Date.now().toString(36); app.custom.push(l); s.lessonId = l.id; save(); pick = null; draw();
        EH.fx.toast(EH.t("importL"), EH.t("imported"), "plain");
      };
      r.readAsText(f);
    }

    function gist(q) { return q.say || (q.type === "scramble" ? q.word : "") || q.sentence || q.prompt || (q.clues || [])[0] || (q.options || [])[q.answer] || "…"; }
    function listUI() {
      var m = mis(); qList.textContent = "";
      function item(key, label, sub, bad) { return h("button.qi", { type: "button", "data-key": String(key), "aria-current": String(pick === key), class: bad ? "bad" : "", onclick: function () { pick = key; listUI(); formUI(); } }, h("b", {}, label), h("span", { dir: "auto" }, sub)); }
      var special = h("div.qi-special", {}, mission === "files" ? item("doc", EH.t("documentT"), (m.document && m.document.title) || "…") : null, item("clue", EH.t("clueT"), EH.tx(m.clue) || "…"));
      qList.appendChild(special);
      qList.appendChild(h("div.qi-all", {}, m.questions.length ? m.questions.map(function (q, i) { return item(i, i + 1 + ". " + EH.t("ty_" + q.type), gist(q), S.validate(q, m.document).length); }) : h("p.q-none", {}, EH.t("noQ"))));
      if (undo) qList.appendChild(h("p.undo", { role: "status" }, EH.t("removed") + " ", h("button.btn.small", { type: "button", onclick: function () { var u = undo; undo = null; edit(function (mm) { mm.questions.splice(u.i, 0, u.q); }); pick = u.i; listUI(); formUI(); } }, EH.t("undo"))));
      var type = h("select", { "aria-label": EH.t("qType") }, S.BY_MISSION[mission].map(function (t) { return h("option", { value: t }, EH.t("ty_" + t)); }));
      qList.appendChild(h("div.q-add", {}, type, h("button.btn.small.main", { type: "button", onclick: function () {
        undo = null; var q = S.blankQuestion(type.value); if (mission === "final") q.skill = "vocabulary";
        edit(function (mm) { mm.questions.push(q); }); pick = mis().questions.length - 1; listUI(); formUI(); var f = qForm.querySelector("input,textarea"); if (f) f.focus();
      } }, h("span", { svg: EH.icons.ui("plus") }), EH.t("addQ"))));
      var cur = qList.querySelector('[aria-current="true"]'); if (cur) cur.scrollIntoView({ block: "nearest" });
    }
    /* light refresh while typing: labels and warnings only */
    function refreshList() {
      var m = mis();
      qList.querySelectorAll(".qi").forEach(function (b) {
        var k = b.dataset.key, span = b.querySelector("span");
        if (k === "doc") span.textContent = (m.document && m.document.title) || "…"; else if (k === "clue") span.textContent = EH.tx(m.clue) || "…";
        else { var q = m.questions[+k]; if (!q) return; span.textContent = gist(q); b.classList.toggle("bad", S.validate(q, m.document).length > 0); }
      });
      var st = qForm.querySelector(".q-status"); if (st && typeof pick === "number") statusUI(st);
    }
    function statusUI(box) {
      var m = mis(), q = m.questions[pick], bad = S.validate(q, m.document);
      box.className = "q-status " + (bad.length ? "bad" : "ok");
      box.textContent = bad.length ? EH.t("notReady") + " " + bad.map(function (c) { return EH.i18nTable["e_" + c] ? EH.t("e_" + c) : EH.t("e_missing", { f: EH.t("f_" + c) }); }).join(rtlSep()) : EH.t("ready");
    }

    function formUI() {
      qForm.textContent = "";
      var m = mis();
      if (pick === "clue") {
        var c = m.clue || {};
        function put(k) { return function (e) { var v = e.target.value; edit(function (mm) { var o = typeof mm.clue === "object" && mm.clue ? mm.clue : { en: mm.clue || "", ar: "" }; o[k] = v; mm.clue = o; }); }; }
        qForm.appendChild(h("h2", {}, EH.t("clueT")));
        qForm.appendChild(field(EH.t("clueEn"), h("textarea", { rows: 3, dir: "ltr", value: typeof c === "string" ? c : c.en || "", oninput: put("en") })));
        qForm.appendChild(field(EH.t("clueAr"), h("textarea", { rows: 3, dir: "rtl", value: c.ar || "", oninput: put("ar") })));
        return;
      }
      if (pick === "doc") {
        var d = m.document || { title: "", code: "", paragraphs: [] };
        function setDoc(k, f) { return function (e) { var v = f ? f(e.target.value) : e.target.value; edit(function (mm) { mm.document = mm.document || { title: "", code: "", paragraphs: [] }; mm.document[k] = v; }); }; }
        qForm.appendChild(h("h2", {}, EH.t("documentT")));
        qForm.appendChild(h("div.two", {}, field(EH.t("docTitle"), h("input", { type: "text", dir: "ltr", value: d.title || "", oninput: setDoc("title") })), field(EH.t("docCode"), h("input", { type: "text", dir: "ltr", value: d.code || "", oninput: setDoc("code") }))));
        qForm.appendChild(field(EH.t("docText"), h("textarea", { rows: 13, dir: "ltr", value: (d.paragraphs || []).join("\n\n"), oninput: setDoc("paragraphs", function (t) { return t.split(/\n\s*\n/).map(function (p) { return p.replace(/\s+/g, " ").trim(); }).filter(Boolean); }) })));
        return;
      }
      var q = m.questions[pick];
      if (!q) { qForm.appendChild(h("p.q-none", {}, EH.t("pickQ"))); return; }
      function set(k, v) { edit(function (mm) { mm.questions[pick][k] = v; }); }
      function move(d) { var i = pick; edit(function (mm) { var x = mm.questions.splice(i, 1)[0]; mm.questions.splice(i + d, 0, x); }); pick = i + d; listUI(); formUI(); }
      var status = h("p", { role: "status" });
      qForm.appendChild(h("div.q-top", {}, h("h2", {}, pick + 1 + ". " + EH.t("ty_" + q.type)), h("div.tools", {},
        h("button.tool", { type: "button", "aria-label": EH.t("up"), title: EH.t("up"), disabled: pick === 0, svg: EH.icons.ui("up"), onclick: function () { move(-1); } }),
        h("button.tool", { type: "button", "aria-label": EH.t("down"), title: EH.t("down"), disabled: pick === m.questions.length - 1, svg: EH.icons.ui("down"), onclick: function () { move(1); } }),
        h("button.btn.small.danger", { type: "button", onclick: function () {
          var i = pick; undo = { i: i, q: EH.clone(q) }; edit(function (mm) { mm.questions.splice(i, 1); });
          pick = mis().questions.length ? Math.min(i, mis().questions.length - 1) : "clue"; listUI(); formUI();
        } }, h("span", { svg: EH.icons.ui("trash") }), EH.t("delQ")))));
      qForm.appendChild(status); status.className = "q-status"; statusUI(status);
      S.TYPES[q.type].fields.forEach(function (f) { qForm.appendChild(control(f, q, set)); });
      var ex = typeof q.explain === "string" ? { en: q.explain, ar: "" } : q.explain || {};
      function setEx(k) { return function (e) { ex = Object.assign({}, ex); ex[k] = e.target.value; set("explain", ex); }; }
      qForm.appendChild(h("div.two", {}, field(EH.t("explainEn"), h("textarea", { rows: 2, dir: "ltr", value: ex.en || "", oninput: setEx("en") })), field(EH.t("explainAr"), h("textarea", { rows: 2, dir: "rtl", value: ex.ar || "", oninput: setEx("ar") }))));
      qForm.appendChild(h("div.two", {},
        field(EH.t("qTime"), h("input", { type: "number", min: 0, max: 600, value: q.time ? String(q.time) : "", oninput: function (e) { var v = Math.max(0, Math.min(600, parseInt(e.target.value, 10) || 0)); set("time", v || undefined); } }), EH.t("qTimeNote")),
        mission === "final" ? field(EH.t("skill"), h("select", { onchange: function (e) { set("skill", e.target.value); } }, S.SKILLS.map(function (k) { return h("option", { value: k, selected: q.skill === k }, EH.t("sk_" + k)); }))) : null));
      qForm.scrollTop = 0;
    }

    function control(f, q, set) {
      var label = EH.t("f_" + (f.label || f.key)), v = q[f.key];
      if (f.kind === "area") return field(label, h("textarea", { rows: 4, dir: "ltr", value: v || "", oninput: function (e) { set(f.key, e.target.value); } }));
      if (f.kind === "list") return field(label, h("textarea", { rows: 3, dir: "ltr", value: (v || []).join("\n"), oninput: function (e) { set(f.key, e.target.value.split("\n").map(function (x) { return x.trim(); }).filter(Boolean)); } }), EH.t("onePerLine"));
      if (f.kind === "image") return field(label, picField(v, function (x) { set(f.key, x); }));
      if (f.kind === "audio") {
        var inp = h("input.en", { type: "text", value: /^data:/.test(v || "") ? "" : v || "", placeholder: /^data:/.test(v || "") ? "✓" : "https://…", oninput: function () { set(f.key, inp.value.trim()); } });
        return field(label, h("div.pf.pf-audio", {}, inp, picker("audio/*", EH.t("picUpload"), function (file) {
          if (file.size > 700000) { EH.fx.toast(label, EH.t("saveFail"), "plain"); return; }
          var r = new FileReader(); r.onload = function () { inp.value = ""; inp.placeholder = "✓ " + file.name; set(f.key, r.result); }; r.readAsDataURL(file);
        })));
      }
      if (f.kind === "options") {
        var name = "ans" + (++uid), opts = (v || []).slice(); while (opts.length < 4) opts.push("");
        return h("fieldset.field", {}, h("legend", {}, label), h("div.opts", {}, opts.map(function (o, i) {
          return h("div.opt", {}, h("input", { type: "radio", name: name, checked: q.answer === i, "aria-label": EH.t("resCorrect") + " " + (i + 1), onchange: function () { set("answer", i); } }),
            h("input", { type: "text", dir: "ltr", value: o, "aria-label": label + " " + (i + 1), oninput: function (e) { opts[i] = e.target.value; set("options", opts.slice()); } }));
        })));
      }
      if (f.kind === "pairs") {
        var pairs = EH.clone(v || []); while (pairs.length < 6) pairs.push({ word: "", image: "" });
        function push() { set("pairs", pairs.filter(function (p) { return p.word.trim() || p.image; })); }
        return h("fieldset.field", {}, h("legend", {}, label), h("div.pairs", {}, pairs.map(function (p, i) {
          return h("div.pair", {}, h("input", { type: "text", dir: "ltr", value: p.word, "aria-label": EH.t("f_word") + " " + (i + 1), oninput: function (e) { p.word = e.target.value; push(); } }), picField(p.image, function (x) { p.image = x; push(); }));
        })));
      }
      return field(label, h("input", { type: "text", dir: "ltr", value: v || "", oninput: function (e) { set(f.key, e.target.value); } }));
    }

    /* ---------- saved scores ---------- */
    function log() {
      var list = EH.store.get("log", []);
      if (!list.length) return h("p.q-none.big", {}, EH.t("noLog"));
      return h("div.log", {}, h("table", {}, h("thead", {}, h("tr", {}, [EH.t("date"), EH.t("opTitle"), EH.t("grade"), EH.t("finalScore"), EH.t("resAccuracy"), EH.t("rankT"), ""].map(function (t) { return h("th", {}, t); }))),
        h("tbody", {}, list.map(function (x) {
          return h("tr", {}, h("td", {}, new Date(x.at).toLocaleDateString(EH.prefs.lang === "ar" ? "ar-u-nu-latn" : "en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })), h("td", {}, x.title), h("td", {}, x.grade), h("td", {}, h("b", {}, x.r.score.toLocaleString("en-US"))), h("td", {}, x.r.accuracy + "%"), h("td", {}, EH.t("rk_" + x.r.rank)),
            h("td", {}, h("button.btn.small", { type: "button", onclick: function () { app.go("results", { entry: x }); } }, EH.t("view"))));
        }))), h("button.btn.small.quiet", { type: "button", onclick: function () { EH.store.set("log", []); draw(); } }, EH.t("clearLog")));
    }

    draw();
    return { el: el, destroy: flush };
  };
})();
