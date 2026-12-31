// Keeps the app usable with no signal, and lets a new version in only as a whole. Private data from the sheet is never stored here.
// Do not edit the version or the list by hand: node tools/stamp.mjs writes both.
const V = 'metro-35';
const FILES = {
  'config.js': '97a6cace00c87ce6',
  'css/app.css': '41df441ee18047a0',
  'css/evening.css': '7db4ba4429af3166',
  'css/fonts.css': 'e1c2a2cf55455591',
  'css/inside.css': '77f9181f06d8ba4c',
  'css/study-first.css': 'f965be85d59c92ee',
  'css/study.css': '60cdb9f4b19520e4',
  'css/surprises.css': '4a297fa355ed6652',
  'fonts/commissioner-greek.woff2': '75d4734b1d207892',
  'fonts/commissioner-latin-ext.woff2': 'bd6c9bcd8fddfa16',
  'fonts/commissioner-latin.woff2': 'e3d539b926881fbb',
  'fonts/didot-greek-ext.woff2': '847f8505aa2ccc19',
  'fonts/didot-greek.woff2': 'edd09b417c95a4d7',
  'fonts/didot-latin.woff2': 'f1748a5240008ec0',
  'fonts/display-greek-ext-italic.woff2': 'a0df036aef8651bd',
  'fonts/display-greek-ext.woff2': '8e2bc4039418a4d3',
  'fonts/display-greek-italic.woff2': 'fe815de21dc3e5ed',
  'fonts/display-greek.woff2': '0c19f35e29629370',
  'fonts/display-latin-italic.woff2': '77309ca264d577cd',
  'fonts/display-latin.woff2': '5343443b8fd91607',
  'icon-192.png': 'f5b5f14081a8db9a',
  'icon-512.png': 'ef1d961efedde03a',
  'icon-mask.png': 'df1e4156b773f021',
  'icon.svg': 'ccbb725efbf03326',
  'index.html': '849e1303360e2932',
  'js/app.js': '53eb3a1dc96127c5',
  'js/art.js': 'cfb9072db6896e31',
  'js/backstage-more.js': 'f00acc19575de091',
  'js/backstage.js': 'd6e9d2c3c6c1ab48',
  'js/bears.js': 'b19472656700f38b',
  'js/book.js': 'f96a956aff4dd9ec',
  'js/build.js': '04441b1136de708a',
  'js/cat.js': 'd7036ebfc557f7cc',
  'js/city.js': '9611ca79f381be84',
  'js/content-finds.js': '102c137214468f0c',
  'js/content-games.js': 'b15982e083292c13',
  'js/content-life.js': '5c2a1f36567cef1d',
  'js/content-mail.js': '69f61fc8dd71be5b',
  'js/content.js': '842b475a65ec565a',
  'js/core.js': 'e3c398ea3a383a0b',
  'js/crowd.js': 'ff27ec97b4f34300',
  'js/dictate.js': 'a2a0551c57ccd049',
  'js/enter.js': '6a3630b73f632edb',
  'js/evening.js': 'fc2d2dde13dfca5d',
  'js/figures-visit.js': 'd407538f0cf84bab',
  'js/figures.js': 'a14e47ce3feddb44',
  'js/flora.js': '25e327452ad4d3da',
  'js/folk.js': '266802e455fd0b66',
  'js/fresh.js': '5af5b23dcda00efc',
  'js/fx.js': '501f2c8a0e7f26d6',
  'js/games.js': '4e5a095a20d7b905',
  'js/guests.js': '166cfe337f9cdca7',
  'js/guide.js': '003324b540bfdf86',
  'js/houses.js': 'af4a64afcde874cf',
  'js/hug.js': '7e998e7a839f35c4',
  'js/ink.js': 'cc77093d21798852',
  'js/inside.js': '8e7d2276f2c3e5ce',
  'js/kit.js': '3110e6be88f42004',
  'js/land.js': '80a08862e6fbf70c',
  'js/light.js': 'dfd073935bd55990',
  'js/living.js': '469a47a12ca5029e',
  'js/nanny.js': 'dc12cc039bbb3ebb',
  'js/places-long.js': 'ea80441134576808',
  'js/places-round.js': '4c13bc0ded8a3fc4',
  'js/places-sweet.js': '4aef2570dd781a21',
  'js/places.js': '3c32e00b18d1fcfd',
  'js/postcard.js': '4d34698509cf05f9',
  'js/props.js': '6d8144f3b7e78261',
  'js/puzzles.js': 'f3b0112be1c1273e',
  'js/quiz-show.js': '1d4cf3585a16a7a7',
  'js/rooms-comic.js': '6ab8273669b39e21',
  'js/rooms-gardens.js': '6566ff08e5b97cd6',
  'js/rooms-map.js': 'b1ff98de588a73ce',
  'js/rooms-park.js': '109d3a32bbe67537',
  'js/rooms-places.js': '1404b76222f7f93f',
  'js/rooms-station.js': '78da7115ac4ef8bc',
  'js/rooms-time.js': '612ba4b99981e905',
  'js/rooms-towers.js': '8acd2e85f73f312b',
  'js/rooms-town.js': '0e0732d34e3011d2',
  'js/rooms-university.js': '0ded0e2b961d22c7',
  'js/rooms.js': '1b486b0a6237f524',
  'js/sculpt.js': 'd4ad0193afb863ce',
  'js/shelf.js': 'ccdc7a56c57a232d',
  'js/stage.js': '4df921598a037c37',
  'js/study-apps.js': '9a871b82e03405d7',
  'js/study-cat.js': 'eb3b6fbcd845ca04',
  'js/study-draw.js': 'e86e8bbce46ff91c',
  'js/study-free.js': 'fa122e9fc5741231',
  'js/study-info.js': '835b907a179c59e2',
  'js/study-likes.js': '49e02a0977084c2e',
  'js/study-lock.js': '4748aeeb58201f4e',
  'js/study-music.js': 'b0f63a4179465c64',
  'js/study-quiz.js': 'c1ea09c463c77e1a',
  'js/study-rio.js': '29f019e6261eec32',
  'js/study-room.js': 'dd67d178bd232d38',
  'js/study-tools.js': '41e496e98aaafb10',
  'js/study-wall.js': '3dc38003016a84e5',
  'js/study-write.js': 'ea55c516c99d6da7',
  'js/study.js': '749ed87cf3618a24',
  'js/surprise-list.js': '5250731672f3618b',
  'js/surprises.js': '6abb89ef30ecffdc',
  'js/tiles.js': '610c4f8c03da964c',
  'js/vendor/pdf.min.mjs': '44ec6f011027ee77',
  'js/vendor/pdf.worker.min.mjs': 'bd88805178a26c72',
  'js/vendor/pdfjs-LICENSE.txt': '0d542e0c8804e39a',
  'js/vendor/qrcode.js': '18ae399f81182bc9',
  'js/vendor/three.module.min.js': '08fd7545d13d2c7f',
  'js/visitor.js': '4a83c6ab4fb851de',
  'js/walkers.js': 'a711c67e821ee405',
  'js/wishes.js': 'bebe79154ac1fdb7',
  'js/world.js': '1eb731c8dfe3d044',
  'js/worlds.js': '4f206fb7beaf806d',
  'loves/families.json': '18a89905be7ed509',
  'loves/loves.json': 'efbff2284454e14c',
  'loves/quiz.json': 'dc746fb512fa1fa7',
  'manifest.webmanifest': '0a3e4a7d7937a80a',
};
const META = 'who-has-what', at = f => new URL(f || 'index.html', registration.scope).href, name = u => decodeURIComponent(u.pathname.slice(new URL(registration.scope).pathname.length)) || 'index.html';
const print = async r => [...new Uint8Array(await crypto.subtle.digest('SHA-256', await r.arrayBuffer()))].slice(0, 8).map(b => b.toString(16).padStart(2, '0')).join('');
let born = 0;

/* every file is compared with its fingerprint: first the copy we already have, then the network. One wrong file, and the old version stays */
async function load() {
  const c = await caches.open(V), before = await Promise.all((await caches.keys()).filter(k => /^metro-/.test(k)).map(k => caches.open(k))), todo = Object.entries(FILES);
  const one = async ([f, h]) => {
    for (const o of before) { const r = await o.match(at(f), { ignoreSearch: true }); if (r && await print(r.clone()) === h) return o === c || c.put(at(f), r); }
    for (const [q, cache] of [['', 'no-cache'], ['?' + h, 'reload']]) { const r = await fetch(at(f) + q, { cache }); if (r.ok && await print(r.clone()) === h) return c.put(at(f), r); }
    throw Error('not ready yet: ' + f);
  };
  await Promise.all(Array.from({ length: 6 }, async () => { while (todo.length) await one(todo.shift()); }));
}
const others = async () => (await caches.keys()).filter(k => /^metro-\d+$/.test(k) && k !== V).map(k => +k.slice(6)), legacy = async () => { const L = await others(); return L.length > 0 && L.every(n => n < 23); };
self.addEventListener('install', e => { born = Date.now(); e.waitUntil(load().then(async () => { if (await legacy()) return self.skipWaiting(); })); });
/* the page says when it is a good moment (js/fresh.js) */
self.addEventListener('message', e => { if (e.data === 'go') self.skipWaiting(); });

/* pages that are open during the change keep their own version until they load again */
self.addEventListener('activate', e => e.waitUntil((async () => {
  const was = await legacy(), have = await others(), last = have.length ? 'metro-' + Math.max(...have) : '', all = await clients.matchAll({ type: 'window', includeUncontrolled: true }), m = await caches.open(META), then = await m.match(at('who')), map = then ? await then.json() : {}, now = {};
  if (last) for (const c of all) now[c.id] = map[c.id] || last;
  await m.put(at('who'), new Response(JSON.stringify(now))); for (const n of have) if (!Object.values(now).includes('metro-' + n)) await caches.delete('metro-' + n);
  await clients.claim();
  /* versions before 23 cannot ask: they load again when they have only just opened, or when nobody is looking */
  if (was) for (const c of all) if (c.visibilityState === 'hidden' || (born && Date.now() - born < 20000)) { const u = new URL(c.url); u.searchParams.set('v', V.slice(6)); c.navigate(u.href).catch(() => {}); }
})()));
let who = null; const ask = () => who ||= caches.open(META).then(m => m.match(at('who'))).then(r => r ? r.json() : {}).catch(() => ({}));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url), here = u.origin === location.origin && u.href.startsWith(registration.scope); if (e.request.method !== 'GET' || !(here || /fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))) return;
  e.respondWith((async () => {
    if (here) {
      const f = name(u); if (!FILES[f]) return fetch(e.request);
      const k = (e.request.mode !== 'navigate' && (await ask())[e.clientId]) || V;
      return await (await caches.open(k)).match(at(f), { ignoreSearch: true }) || fetch(e.request);
    }
    const c = await caches.open('letters'), hit = await c.match(e.request); if (hit) return hit; const r = await fetch(e.request); if (r.ok) c.put(e.request, r.clone()); return r;
  })());
});
