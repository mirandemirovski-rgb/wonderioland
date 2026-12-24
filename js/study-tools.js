// The tools of the new Study. Each one lives in its own file, and it is loaded only when he opens it.
import { room } from './kit.js';
const lazy = file => (b, w, arg) => { b.innerHTML = '<p class="empty">One moment…</p>'; const box = { arg }; w.arg = a => { box.arg = a; }; import(file).then(m => { b.innerHTML = ''; w.end = m.open(b, w, box.arg); }).catch(e => { console.error(e); b.innerHTML = '<p class="empty">This tool needs the internet the first time. Try again when you are online.</p>'; w.fresh = true; }); };
room('draw', 'university', 'Drawing Table', 'A paper without edges, pens, clean shapes', lazy('./study-draw.js'), { find: 'draw paint sketch whiteboard ink pencil ζωγραφική σχέδιο πίνακας' });
room('write', 'university', 'Writing Room', 'Write, speak, listen, make slides or a Word file', lazy('./study-write.js'), { find: 'write text document notes word slides dictate γράψιμο κείμενο' });
room('record', 'harbour', 'Record Player', 'Music that plays here while you work', lazy('./study-music.js'), { find: 'music youtube spotify song vissi madonna rain μουσική Βίσση' });
room('wall', 'harbour', 'The Wall', 'Instagram, TikTok, YouTube and your chat with Dudu', lazy('./study-wall.js'), { find: 'social instagram tiktok youtube messenger facebook story κοινωνικά' });
