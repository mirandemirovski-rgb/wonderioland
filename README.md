# WondeRioLand

Plain web files. Private things are not here and never will be: they need a word.

The four who live there (Bubu, Dudu, Rio, Paris) are our own drawings in code: `js/bears.js`, `js/living.js`.

## Before every upload

Run `node tools/stamp.mjs`. It writes the list of files and raises the version in `sw.js`. Without it, phones keep the old version. `node tools/stamp.mjs --check` only checks.

- `js/quiz-show.js`: the big quiz of the ladies' evening (100 questions for two, the ending is a part for `stage.js`). `js/wishes.js`: midnight. `js/postcard.js`: postcards, kept on the device. A part in `js/nanny.js` may have `small`, `spot`, `card`, `board`.
