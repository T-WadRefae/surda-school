# The English Heist — Operation: Unlock English

A teacher-led English game for grades 5–9, made for a classroom projector.
Plain HTML, CSS and JavaScript like the rest of this site: no build step, no
packages, no outside services.

## Run it

Open `index.html` in a browser, or serve the repository and go to
`/games/english-heist/`:

    python3 -m http.server 8000

Rules and lesson checks (Node 18+, from the repository root):

    node --test games/english-heist/tests/engine.test.js

## Play

Control room → briefing → map → missions 1–4 (any order) → Final Escape →
results → play again. The final vault stays sealed until every other active
mission is finished, and opens only when each of its locks has been solved.

| Event | Points |
| --- | --- |
| Correct at the first try | 100 |
| …with at least 60% of the time left | +50 |
| Correct at the second try, or after the time is up | 50 |
| Every third correct answer in a row | +100 |
| Mission complete | +200 |
| Hidden clue | +100 |

Mistakes never take points away. When the time runs out the question stays
open. Questions with a reading text get 1.5 times the normal time.

**Keys:** `1`–`6` answer · `Enter` check / next · `R` replay the audio ·
`U` UV scan · `P` or `Esc` pause · `F` full screen · `M` sound.

## Lessons

Built-in lessons are in `data/lessons.js`: one JSON array with a one-line
wrapper, so the game also opens by double-click. Teachers do not need to touch
it: changing a built-in lesson in the control room makes an editable copy.
Copies are kept in that browser only; use **Export file** / **Import file** to
move or back them up.

    { "id": "…", "title": "…", "missions": {
        "sound":   { "clue": {"en": "…", "ar": "…"}, "questions": [ … ] },
        "words":   …, "grammar": …,
        "files":   { "document": {"title": "…", "code": "FILE 07-F", "paragraphs": ["…"]}, "questions": [ … ] },
        "final":   … } }

Question types: `listen`, `scramble`, `match`, `build`, `clue`, `choice`,
`fix`, `gap`, `pick`, `evidence`. Each one's fields are defined once in
`js/schema.js`; the editor builds its forms from there, and an unfinished
question is flagged and left out of the game.

Pictures may be `icon:name` (built in), an emoji, a link, or an uploaded file.
A `listen` question may have its own recording; otherwise the browser's English
voice reads it, and if there is none the teacher gets the line to read aloud.

## Files

| | |
| --- | --- |
| `js/engine.js` | rules and score; no page code |
| `js/schema.js` | question types, checks, file tidying |
| `js/play.js`, `js/challenges.js` | mission runner and the question types |
| `js/editor.js`, `js/screens.js` | control room and the other screens |
| `js/fx.js`, `js/vault.js`, `js/audio.js` | scene, particles, vault, sound |

All pictures and sounds are drawn or synthesised by the code. Fonts are under
the SIL Open Font License (`fonts/OFL.txt`).
