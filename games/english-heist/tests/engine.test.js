/* Run from the repository root:  node --test games/english-heist/tests/engine.test.js */
"use strict";
const test = require("node:test");
const assert = require("node:assert");
const E = require("../js/engine.js");
const S = require("../js/schema.js");
const LESSONS = require("../data/lessons.js");

const game = (m) => E.create({ missions: m || { sound: 3, words: 2, grammar: 1, files: 1, final: 2 } });
const solve = (g, left) => { E.submit(g, true, left); return E.next(g, true); };

test("clean fast answer scores 150; three in a row add the streak bonus", () => {
  const g = game();
  E.startMission(g, "sound");
  assert.equal(E.submit(g, true, 0.9).points, 150); E.next(g, true);
  assert.equal(E.submit(g, true, 0.2).points, 100); E.next(g, true);
  assert.equal(E.submit(g, true, 0.2).points, 200);
  const end = E.next(g, true);
  assert.equal(end.type, "mission");
  assert.equal(g.score, 150 + 100 + 200 + 200);
  assert.deepEqual(E.keys(g), ["sound"]);
});

test("no fast bonus when the timer is off", () => {
  const g = game(); E.startMission(g, "sound");
  assert.equal(E.submit(g, true, null).points, 100);
});

test("a wrong answer costs no points and allows a second chance", () => {
  const g = game(); E.startMission(g, "sound");
  assert.equal(E.submit(g, false, 0.9).type, "retry");
  assert.equal(g.score, 0);
  const r = E.submit(g, true, 0.9);
  assert.equal(r.points, 50); assert.equal(g.combo, 0);
});

test("second miss reveals; a settled question ignores more submissions", () => {
  const g = game(); E.startMission(g, "sound");
  E.submit(g, false, 1);
  assert.equal(E.submit(g, false, 1).type, "reveal");
  assert.equal(E.submit(g, true, 1), null);
  assert.equal(E.next(g, false).index, 1);
});

test("timeout removes the clean bonus but not the chance to answer", () => {
  const g = game(); E.startMission(g, "sound");
  assert.equal(E.timeout(g), true); assert.equal(E.timeout(g), false);
  assert.equal(E.submit(g, true, 0).points, 50);
  assert.equal(g.wrong, 0);
});

test("final stays locked until the others are done, and missed locks come back", () => {
  const g = game({ sound: 1, final: 2 });
  assert.equal(E.status(g, "final"), "locked");
  assert.equal(E.startMission(g, "final"), false);
  assert.equal(E.status(g, "words"), "offline");
  E.startMission(g, "sound"); solve(g, 0);
  assert.equal(E.status(g, "final"), "ready");
  E.startMission(g, "final");
  E.submit(g, false); E.submit(g, false);
  assert.equal(E.next(g, false).index, 1);
  assert.equal(solve(g, 0).index, 0);
  assert.equal(E.submit(g, true, 1).points, 50, "a repeated lock never counts as clean");
  const end = E.next(g, true);
  assert.equal(end.finished, true);
});

test("restarting an unfinished mission refunds its points", () => {
  const g = game(); E.startMission(g, "words");
  E.submit(g, true, 1); E.foundClue(g);
  assert.equal(E.foundClue(g), false);
  assert.equal(g.score, 250);
  E.startMission(g, "words");
  assert.deepEqual([g.score, g.correct, g.wrong, g.clues], [0, 0, 0, 0]);
});

test("results: accuracy and rank", () => {
  const g = game({ sound: 1 }); E.startMission(g, "sound"); solve(g, 1);
  const r = E.results(g);
  assert.equal(r.accuracy, 100); assert.equal(r.rank, "legend");
  assert.equal(E.results(game()).rank, "recruit");
});

test("every built-in question is valid and every mission is filled", () => {
  for (const l of LESSONS) {
    assert.ok(S.checkLesson(l), l.id);
    for (const id of E.MISSIONS) {
      const m = l.missions[id];
      assert.ok(m.questions.length >= 5, `${l.id}/${id}`);
      m.questions.forEach((q, i) => {
        assert.deepEqual(S.validate(q, m.document), [], `${l.id}/${id}#${i}`);
        assert.ok(S.BY_MISSION[id].includes(q.type));
        assert.ok(q.explain.en && q.explain.ar);
        if (q.evidence) assert.ok(S.findSentence(m.document, q.evidence) >= 0, q.evidence);
      });
    }
  }
});

test("schema catches broken questions", () => {
  assert.deepEqual(S.validate({ type: "choice", prompt: "x", options: ["a", ""], answer: 0 }), ["options"]);
  assert.deepEqual(S.validate({ type: "choice", prompt: "x", options: ["a", "a"], answer: 0 }), ["duplicate"]);
  assert.deepEqual(S.validate({ type: "gap", sentence: "I ____ it ____.", blanks: ["a"] }), ["gapMismatch"]);
  assert.deepEqual(S.validate({ type: "fix", sentence: "He go.", wrong: "went", options: ["a", "b"], answer: 0 }), ["wrongNotFound"]);
  assert.deepEqual(S.validate({ type: "nope" }), ["unknownType"]);
  for (const t of Object.keys(S.TYPES)) assert.ok(S.validate(S.blankQuestion(t)).length, t);
  assert.equal(S.checkLesson({ title: "x", missions: { sound: { questions: [{ type: "zzz" }] } } }), false);
});

test("sentence splitting keeps abbreviations and quotations whole", () => {
  assert.deepEqual(S.sentences("Dr. Noor wakes at 6 a.m. every day. She runs."), ["Dr. Noor wakes at 6 a.m. every day.", "She runs."]);
  assert.equal(S.sentences("“It points north,” she says. “Go!” He goes.").length, 3);
});

test("a lesson file with the wrong kinds of values is tidied, not trusted", () => {
  const l = { title: "x", missions: {
    words: { questions: [{ type: "choice", prompt: 7, options: "no", answer: 9 }, { type: "match", prompt: "m", pairs: [null, { word: 5 }] }] },
    sound: { questions: [{ type: "listen", say: {}, options: [1, null, "c"], answer: 2, time: "15" }] } } };
  assert.ok(S.checkLesson(l));
  S.tidy(l);
  const [c, m] = l.missions.words.questions, s = l.missions.sound.questions[0];
  assert.deepEqual(c.options, []); assert.equal(c.answer, 0); assert.equal(c.prompt, "7");
  assert.deepEqual(m.pairs, [{ word: "5", image: "" }]);
  assert.deepEqual(s.options, ["1", "", "c"]); assert.equal(s.answer, 2); assert.equal(s.say, ""); assert.equal(s.time, 15);
  assert.equal(S.playable(l.missions.words).length, 0);
});

test("tidying leaves the built-in lessons unchanged", () => {
  for (const l of LESSONS) { const copy = JSON.parse(JSON.stringify(l)); assert.deepEqual(S.tidy(copy), JSON.parse(JSON.stringify(l))); }
});
