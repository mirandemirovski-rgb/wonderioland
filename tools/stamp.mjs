// Run this before each upload: node tools/stamp.mjs
// It writes the list of all files, with a fingerprint of each, into sw.js and raises the version. An installed app loads a new version only when it is complete.
import { execSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';

process.chdir(new URL('..', import.meta.url).pathname);
const files = execSync('git ls-files -co --exclude-standard', { encoding: 'utf8' }).split('\n').filter(f => f && existsSync(f) && !/^(sw\.js|README\.md|tools\/|\.)/.test(f)).sort();
const list = files.map(f => `  '${f}': '${createHash('sha256').update(readFileSync(f)).digest('hex').slice(0, 16)}',`).join('\n');
const old = readFileSync('sw.js', 'utf8'), now = old.replace(/const FILES = \{[^}]*\};/, `const FILES = {\n${list}\n};`);
if (process.argv.includes('--check')) { console.log(now === old ? 'sw.js is up to date' : 'sw.js is old: run node tools/stamp.mjs'); process.exit(now === old ? 0 : 1); }
if (now === old) console.log('Nothing changed.');
else { const v = +old.match(/metro-(\d+)/)[1] + 1; writeFileSync('sw.js', now.replace(/metro-\d+/, `metro-${v}`)); console.log(`metro-${v}, ${files.length} files`); }
