/* ===========================================================
   THE ENGLISH HEIST — game engine
   Pure rules and state. No DOM, no audio, no timers.
   Runs in the browser (window.EH.Engine) and in Node (tests).
   =========================================================== */
(function (root, factory) {
  var api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else { root.EH = root.EH || {}; root.EH.Engine = api; }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  /* Every scoring number lives here. */
  var SCORING = {
    correct: 100,        // solved cleanly, first try and in time
    secondChance: 50,    // solved after a slip or after the timer ran out
    fast: 50,            // clean answer with at least `fastWindow` of the time left
    fastWindow: 0.6,
    mission: 200,
    clue: 100,
    streak: 100,         // every `streakEvery` clean answers in a row
    streakEvery: 3,
    attempts: 2          // tries before the answer is revealed
  };

  var MISSIONS = ["sound", "words", "grammar", "files", "final"];

  var RANKS = ["recruit", "field", "special", "master", "legend"];

  function create(opts) {
    var missions = {};
    var order = MISSIONS.filter(function (id) {
      return opts.missions && opts.missions[id] > 0;
    });
    order.forEach(function (id) {
      missions[id] = {
        id: id, total: opts.missions[id], done: false,
        solved: 0, correct: 0, wrong: 0, score: 0, clue: false, seconds: 0
      };
    });
    return {
      order: order, missions: missions,
      score: 0, combo: 0, bestCombo: 0,
      correct: 0, wrong: 0, clues: 0, seconds: 0,
      run: null, finished: false
    };
  }

  function status(state, id) {
    var m = state.missions[id];
    if (!m) return "offline";
    if (m.done) return "cleared";
    if (id === "final") {
      var waiting = state.order.some(function (o) {
        return o !== "final" && !state.missions[o].done;
      });
      if (waiting) return "locked";
    }
    return "ready";
  }

  /* Starting (or restarting) a mission removes whatever an unfinished
     earlier run of it had earned, so points can never be farmed. */
  function startMission(state, id) {
    if (status(state, id) !== "ready") return false;
    var m = state.missions[id];
    if (m.solved || m.wrong || m.score || m.clue) {
      state.score -= m.score;
      state.correct -= m.correct;
      state.wrong -= m.wrong;
      if (m.clue) state.clues -= 1;
      state.combo = 0;
      m.solved = m.correct = m.wrong = m.score = 0;
      m.clue = false;
    }
    var queue = [];
    for (var i = 0; i < m.total; i++) queue.push(i);
    state.run = { id: id, queue: queue, attempt: 0, late: false, settled: false, repeat: {} };
    return true;
  }

  function current(state) {
    return state.run && state.run.queue.length ? state.run.queue[0] : -1;
  }

  function award(state, points) {
    state.score += points;
    state.missions[state.run.id].score += points;
  }

  /* The countdown reached zero: the question stays open, but the clean
     bonus is gone. Returns false if the question was already settled. */
  function timeout(state) {
    if (!state.run || state.run.settled || state.run.late) return false;
    state.run.late = true;
    return true;
  }

  /* ok: was the answer right?  remaining: share of time left (0..1) or null */
  function submit(state, ok, remaining) {
    var run = state.run;
    if (!run || run.settled || !run.queue.length) return null;
    var m = state.missions[run.id];
    var q = run.queue[0];

    if (ok) {
      var clean = run.attempt === 0 && !run.late && !run.repeat[q];
      var parts = [{ key: clean ? "correct" : "secondChance", points: clean ? SCORING.correct : SCORING.secondChance }];
      if (clean && remaining != null && remaining >= SCORING.fastWindow) {
        parts.push({ key: "fast", points: SCORING.fast });
      }
      if (clean) {
        state.combo += 1;
        if (state.combo > state.bestCombo) state.bestCombo = state.combo;
        if (state.combo % SCORING.streakEvery === 0) parts.push({ key: "streak", points: SCORING.streak });
      }
      var total = parts.reduce(function (s, p) { return s + p.points; }, 0);
      award(state, total);
      state.correct += 1; m.correct += 1; m.solved += 1;
      run.settled = true;
      return { type: "correct", clean: clean, parts: parts, points: total, combo: state.combo };
    }

    state.wrong += 1; m.wrong += 1; state.combo = 0;
    run.attempt += 1;
    if (run.attempt < SCORING.attempts) return { type: "retry", points: 0, parts: [], combo: 0 };
    run.settled = true;
    return { type: "reveal", points: 0, parts: [], combo: 0, requeued: run.id === "final" };
  }

  /* Move past a settled question. The final door only opens when every
     lock is solved, so a missed question goes to the back of the queue. */
  function next(state, wasSolved) {
    var run = state.run;
    if (!run || !run.settled) return null;
    var q = run.queue.shift();
    if (!wasSolved && run.id === "final") { run.repeat[q] = true; run.queue.push(q); }
    run.attempt = 0; run.late = false; run.settled = false;
    if (run.queue.length) return { type: "question", index: run.queue[0] };
    return completeMission(state);
  }

  function completeMission(state) {
    var id = state.run.id, m = state.missions[id];
    award(state, SCORING.mission);
    m.done = true;
    state.run = null;
    state.finished = state.order.every(function (o) { return state.missions[o].done; });
    return { type: "mission", id: id, points: SCORING.mission, finished: state.finished };
  }

  function foundClue(state) {
    if (!state.run) return false;
    var m = state.missions[state.run.id];
    if (m.clue) return false;
    m.clue = true; state.clues += 1;
    award(state, SCORING.clue);
    return true;
  }

  function tick(state, seconds) {
    state.seconds += seconds;
    if (state.run) state.missions[state.run.id].seconds += seconds;
  }

  function keys(state) {
    return state.order.filter(function (id) { return state.missions[id].done; });
  }

  function results(state) {
    var tries = state.correct + state.wrong;
    var accuracy = tries ? Math.round(state.correct / tries * 100) : 0;
    var done = keys(state).length, all = state.order.length;
    var share = all ? done / all : 0;
    /* Rank blends accuracy with how much of the operation was finished. */
    var mark = accuracy * share;
    var rank = mark >= 92 ? 4 : mark >= 78 ? 3 : mark >= 60 ? 2 : mark >= 30 ? 1 : 0;
    return {
      score: state.score, correct: state.correct, wrong: state.wrong,
      accuracy: accuracy, seconds: Math.round(state.seconds),
      missionsDone: done, missionsTotal: all, keys: keys(state),
      bestCombo: state.bestCombo, clues: state.clues,
      rank: RANKS[rank], rankLevel: rank, finished: state.finished,
      missions: state.order.map(function (id) {
        var m = state.missions[id];
        return { id: id, done: m.done, correct: m.correct, wrong: m.wrong, score: m.score, clue: m.clue };
      })
    };
  }

  return {
    SCORING: SCORING, MISSIONS: MISSIONS, RANKS: RANKS,
    create: create, status: status, startMission: startMission, current: current,
    timeout: timeout, submit: submit, next: next, foundClue: foundClue,
    tick: tick, keys: keys, results: results
  };
});
