# WondeRioLand

Plain web files. Private things are not here and never will be: they need a word.

The four who live there (Bubu, Dudu, Rio, Paris) are our own drawings in code: `js/bears.js`, `js/living.js`.

## Before every upload

Run `node tools/stamp.mjs`. It writes the list of files and raises the version in `sw.js`. Without it, phones keep the old version. `node tools/stamp.mjs --check` only checks.
