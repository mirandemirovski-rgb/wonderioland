// The guide in Backstage: how to do things, what can be changed, and what every room does.
import { $, $$, el, esc, plainName, DATA } from './core.js';
import { ROOMS } from './rooms.js';
import { TABS } from './study.js';
import { DISTRICTS } from './land.js';
import { GAMES } from './games.js';
import { LIST } from './surprise-list.js';

export const PARTS = [['start', 'Start here'], ['photos', 'Photos and Drive'], ['send', 'Send and write'], ['options', 'What you can change'], ['tips', 'Tips'], ['rooms', 'Rooms and tools'], ['fix', 'When something is wrong']];

/* part, question, steps, a note, where the button goes: "tab" or "tab:list" */
const HELP = [
  ['start', 'Your way into Backstage', ['Hold your finger on the name WondeRioLand, at the top left, for two seconds.', 'Write your private word, and tick “This is my own device”.', 'From then on a small key waits next to the clock. Only your device has it.'], 'He never sees the key. Without your word the room stays closed.'],
  ['start', 'Your first evening here', ['Open Checks. Every line should say “Good”.', 'On your own phone, turn on “This is my device” in Checks. Then your taps do not count as his.', 'Open Pictures. Hide what he should not see.', 'Open Write, then “Hug lines”. Write six or more, in your words.', 'Open Today. Turn on your light and write a line.', 'Open Surprise. Prepare the first parcel.'], '', 'checks'],
  ['start', 'Give it to him', ['Open the address of WondeRioLand on his phone, in Chrome.', 'Write his secret word. Never your private word.', 'In the Chrome menu, choose “Add to Home screen” or “Install app”.', 'Now it opens like any other app.'], 'This works when WondeRioLand has its own online address.'],
  ['start', 'Come back to Backstage', ['Tap the search at the top of the city and write “backstage”.', 'Or add #backstage at the end of the address.', 'Write your private word.'], 'His word does not open this room.'],
  ['start', 'What you see of him', ['His hugs, his lamp, his small messages and his good nights.', 'The things he keeps with a heart, and his answers to the question of the day.', 'When he opened a surprise, and what he wrote back.'], 'You find them in Today, under “What he sent”. His notes, lessons, essays and games stay on his device. It is kind to tell him what reaches you.', 'today'],

  ['photos', 'Add pictures from your phone', ['Open the Google Drive app.', 'Open your app folder, then the right folder inside it.', 'Tap +, then Upload, and choose the pictures.', 'Wait about one hour. Or open Checks and press “Look for new pictures”.'], 'From Google Photos: choose the pictures, press Share, then Drive.', 'checks'],
  ['photos', 'Add pictures from your laptop', ['Open drive.google.com and your app folder.', 'Open the right folder. Drag the pictures into it.', 'Wait about one hour. Or open Checks and press “Look for new pictures”.'], '', 'checks'],
  ['photos', 'Which folder for what', ['<b>Us</b>: you two. Museum of Us, The Long Story, The Big Picture, the hugs, the jigsaw.', '<b>Rio</b> and <b>Paris</b>: the two cats. They share one place: The Rio Estate and the museum.', '<b>Bubu Dudu</b>: the two characters. They appear in small corners everywhere.', '<b>Pop Culture</b>: artists, films, series. They go on the cards and on The Poster Wall.', '<b>Comic</b>: your comic, one folder for each part.'], 'Keep these folder names. Other folders are not read.'],
  ['photos', 'Which files work', ['JPG, PNG and WebP: yes, up to 40 MB each.', 'iPhone photos (HEIC): yes, up to 40 MB each.', 'GIF: yes, up to 8 MB. They move.', 'Videos: not yet. They are skipped.'], 'Your originals stay in Drive, as they are.'],
  ['photos', 'Names for Pop Culture pictures', ['Give the picture the name of the film, the song or the artist. For example: Anna Vissi.jpg', 'For more pictures of the same: Anna Vissi 1, Anna Vissi 2.', 'Or make a folder with that name inside “Pop Culture”, and put them all in it.', 'Small spelling differences are fine. Greek or English letters are fine.'], 'If the name is not on your list yet, add it in Loves. Then the picture finds its card.', 'loves'],
  ['photos', 'Names for Bubu Dudu pictures', ['Put a mood in the name. Then each one appears at the right moment.', 'The moods: sleep, hug, happy, work, eat, sad, hello, angry.', 'For example: sleep 1.gif, hug kitchen.png'], 'Without a mood it still works. It appears anywhere.'],
  ['photos', 'Give a picture its day', ['Most Android photos have the day in their name. Then it is done for you.', 'You can also start the name with the day. For example: 2024-08-15 beach.jpg', 'Or open Pictures here, tap it and write the day.'], 'Photos from WhatsApp usually come without a day. The day puts them in The Long Story.', 'pictures'],
  ['photos', 'Give a picture its story', ['Open Pictures and tap a picture.', 'Write a caption and a story. Press Save.', 'He reads them under the picture in Museum of Us.'], 'Without your words, the museum writes a funny label by itself.', 'pictures'],
  ['photos', 'Put pictures on the map', ['Open Pictures and press “Choose several”.', 'Tap all the pictures from the same place. Press “Change them”.', 'Write the place, or point at it on the map. Press Save.', 'He finds them in “Where We Were”.'], 'The star “One of the best” chooses the picture that you see on the pin.', 'pictures'],
  ['photos', 'Hide a picture, or remove it', ['To hide it from him: open Pictures, tap it, press “Hide it”. You can bring it back.', 'To see the hidden ones: “Show the hidden ones”.', 'To remove it for good: delete it in Google Drive. It leaves the app after the next look.'], '', 'pictures'],
  ['photos', 'Move or rename a picture', ['Do it in Google Drive, as you like.', 'The app follows it. The caption, the story and the place stay.']],
  ['photos', 'Who can see the pictures', ['The folders stay private in your Drive. You do not need to share them.', 'The app shows a picture only after the secret word.']],
  ['photos', 'Put out a new comic part', ['In Drive, make a folder inside “Comic”. For example: Part 1.', 'Put the pages in it. Name them 1, 2, 3.', 'Press “Look for new pictures” in Checks.', 'Open Write, then “Comic”, and choose the day it opens.'], 'Without a day, the part stays hidden.', 'write:Comic'],

  ['send', 'Send him a surprise', ['Open Surprise and choose one.', 'Change the line. Press “See it first” to look at it.', 'Choose now, or a day and an hour. Press “Send it”.', 'He sees a small parcel in WondeRioLand. “Sent and waiting” tells you when he opened it.'], 'It does not ring or wake his phone. An unopened parcel waits 14 days.', 'surprise'],
  ['send', 'Which surprise for which moment', ['A hard day: the shelf for hard days, or one with Rio.', 'A long bus ride: a small game, or something to hear.', 'A big success: the ones in the sky.', 'No reason at all: a letter on paper, or one picture.'], 'No idea? Press “Choose for me”.', 'surprise'],
  ['send', 'Add a film, a series, a book, a song…', ['Open Loves and choose the kind.', 'Write one or many, each on its own line. For example: Name - who made it - year.', 'Press Add. They go to the right room by themselves.'], 'For a picture on the card, put one with the same name in “Pop Culture” in Drive.', 'loves'],
  ['send', 'Change the line he sees today', ['Open Write, then “Lines of the day”.', 'Write the line and choose today. Press Add.', 'Without a day, a line waits and takes its turn.'], '', 'write:Daily'],
  ['send', 'Turn on your light', ['Open Today and turn on your light. Choose a colour.', 'Add a line, and the song you are hearing.', 'He sees them in “Two Windows”. Your tower lights up in the city.'], '', 'today'],
  ['send', 'Write a letter', ['Open Write, then “Letters”.', 'The title tells him when to open it. For example: Open when the bus is late.', 'With a day, the letter stays hidden until that day.'], 'The Letters room appears in the app with the first letter.', 'write:Letters'],
  ['send', 'Write lines for “Hug me”', ['Open Write, then “Hug lines”. Add your sentences, one at a time.', 'When he presses “Hug me”, one of them can open.'], 'With six or more they do not repeat so soon.', 'write:Hugs'],
  ['send', 'Answer the question of the day', ['Open Today. Write your answer and press “Send it”.', 'He reads yours only after he has written his.'], '', 'today'],
  ['send', 'Mark a special day', ['Open Write, then “Special days”. Add the day and a title.', 'On that day the title welcomes him. It comes back every year.', 'With the comet, a light crosses the sky.'], '', 'write:Big days'],

  ['options', 'What you change here', ['<b>Today</b>: your light, your line, your song, your answer.', '<b>Surprise</b>: parcels for now or for later.', '<b>Loves</b>: films, series, songs, books, food, places and more.', '<b>Write</b>: hug lines, lines of the day, letters, special days, comic days, ideas.', '<b>Pictures</b>: caption, story, day, place, star, hidden or not.', '<b>Checks</b>: look for pictures now, test them, open his door again.']],
  ['options', 'What you change in Google Drive', ['Add, move, rename or delete pictures.', 'Make folders for artists, films and comic parts.']],
  ['options', 'What you change in the Google Sheet', ['Tab <b>Settings</b>: the two words and the link of the picture folder.', 'Tab <b>His day</b>: his bus lines, and the minutes of his usual ride.', 'In <b>His day</b> you can add one more line: write “college portal” under name, and its full link under value. Then it becomes a button in his Morning Desk.'], 'All the other tabs fill by themselves when you work here. Do not rename the tabs or their first line. “Our words”, “Voice” and “Extra” are for later. The app does not show them yet.'],
  ['options', 'Change his secret word', ['Open the Google Sheet, tab Settings.', 'Change the word next to “secret word”. At least 6 letters.', 'Tell him the new word. The app asks him for it.']],
  ['options', 'Change your private word', ['Open the Google Sheet, tab Settings.', 'Change the word next to “my private word”. At least 6 letters, and different from his.', 'Do not use it on his phone.']],
  ['options', 'What needs Claude', ['New rooms, new games, new looks, other names or colours.', 'Open Write, then “Ideas for changes”. Write each idea in your own words.', 'Press “Copy the open ideas” and send them to Claude in our project.'], '', 'write:Wishes'],

  ['tips', 'Look around without leaving traces', ['Open Checks on your own phone. Turn on “This is my device”.', 'Now you can open parcels, press “Hug me” and try everything. Nothing counts as his.'], 'Without it, a parcel that you open with his word counts as opened, and he does not see it.', 'checks'],
  ['tips', 'Prepare a week in ten minutes', ['Write five lines of the day, each with its day.', 'Prepare two surprises: one for his longest day, one for the weekend.', 'Add three new things in Loves.', 'Upload some new pictures to Us and Rio.'], '', 'surprise'],
  ['tips', 'Small things feel bigger', ['One surprise at the right moment is better than five on the same day.', 'Your own words are better than my example lines. Always change them a little.', 'A story under an old photo is a surprise too.']],
  ['tips', 'When he sees new things', ['While the app is open, it looks for new things every two minutes.', 'When it is closed, he sees them the next time he opens it.', 'New pictures in Drive need up to about one hour more.']],
  ['tips', 'The cats have their own life', ['Rio starts a new adventure every minute or two. Tap him to see it.', 'You both see the same adventure at the same moment. Tell each other.', 'Paris walks alone. That is normal.']],
    ['tips', 'Bubu and Dudu live there too', ['Both walk round the land, each one his own way. They read, paint, play the guitar, drink coffee.', 'Every four minutes they meet. Sometimes Rio and Paris come too.', 'Tap one: he stops and answers. You can hug him, dance, or call the other one.', 'The two of you see the same thing at the same moment.']],
  ['tips', 'Things he may not find alone', ['24 small details hide in the city. The Map Room gives hints.', 'The search at the top finds every room, film, song and place.', 'The sun button at the top changes the hour and the weather of the city.', 'The sound button plays the radio of the place where you are.']],

  ['fix', 'He cannot get in', ['Check the word together. Big and small letters count.', 'After 20 wrong words the door closes for 10 minutes. Press “Open his door again” in Checks.'], '', 'checks'],
  ['fix', 'New pictures do not appear', ['Check the folder. It must be inside your app folder, with the right name.', 'Open Checks and press “Look for new pictures”. Read the answer: it tells you what was found and what was skipped.', 'With very many pictures, press it again after some minutes. It goes on from where it stopped.'], '', 'checks'],
  ['options', 'The five characters and their names', ['They work in the Bakery, the Chocolate Works, the Circus, the Glass House and the Winter Workshop.', 'Open the sheet, tab “His day”.', 'Add a line with one of these words: mouse, witch, dancer, sea witch, singer. Next to it, write the name you want.', 'The app shows your name instead of ours.'], 'Every ten minutes another one is out for a walk. Tap the one who walks to meet them.'],
  ['tips', 'Doors he can open', ['Seven doors have two lanterns and a round sign: five places and the two towers.', 'A tap on the door goes in. Inside: tap the floor to walk, drag to look, tap a name to use it.', '“Outside” or the back button leaves.'], 'The towers are the homes of Bubu and Dudu.'],
  ['fix', 'A picture does not open', ['Press “Test big and iPhone pictures” in Checks.', 'If some do not open, save a JPG copy in the same folder and hide the first one.'], '', 'checks'],
  ['fix', 'A Pop Culture picture has no card', ['Look at its name. It must be the name of the film, the song or the artist.', 'If the name is not on your list, add it in Loves.', 'It is on The Poster Wall in any case.'], '', 'loves'],
  ['fix', 'He opened nothing yet', ['Open Surprise, then “Sent and waiting”.', 'His phone does not ring. Tell him that something is waiting.'], '', 'surprise'],
  ['fix', 'I made a mistake', ['In Write, press Change or Remove. After Remove you can press Undo for some seconds.', 'In Surprise, remove a parcel from “Sent and waiting” before he opens it.', 'In Pictures, a hidden picture can always come back.']],
];

/* what he can do in each room; a room that is missing here shows its own short line */
const DOES = {
  draw: 'A paper without edges. Pens with pressure, clean shapes, a mirror, a laser for the class. He saves a picture, or sends you a drawing: you see it draw itself in “Today”.', write: 'A quiet page. He types or speaks. It reads aloud, makes a Word file, prints to PDF, and turns headings into slides.', record: 'Songs from YouTube and Spotify play inside the app and go on while he works. He can paste his own links and playlists.', wall: 'Links from Instagram, TikTok, YouTube and Spotify stay here, and most play here. Two buttons open your chat. Put your names in the sheet, tab “His day”: a line “messenger” and a line “instagram”.',
  today: 'One line from you, one photo and eight things you both love. New every day. Also the newest things from you.', windows: 'Your light and his lamp, side by side. He can choose a colour, see your song and send you a small message.', question: 'One question a day. He writes, then he reads your answer. He can open the older ones.', letters: 'Your letters, sealed. It appears when you write the first one.', night: 'A new “Sleep like a…” every night, to copy and send you. Then all the lights of the city go out.', dudu: 'All your surprises that he opened, to see again.',
  desk: 'His morning on one board: classes, weather, reminders, your line, and quick buttons to Outlook, Teams and more.', week: 'His timetable. He adds classes and drags them to another day.', bus: 'For the ride: a song, a one-minute story, a joke and a small game. His lines, his stops and the official bus page.', mail: 'Twelve ready replies in Greek and English. He fills the dots, copies, and opens Outlook.', map: 'The eight worlds and the 24 hidden details, with hints.', places: 'Your photos on a map, place by place. It appears when the first photo has a place.',
  marking: 'For the essay pile. He moves sliders and taps comments, in Greek or English. It writes the feedback, plans the pile in small parts, and prepares a request for Claude.', lecture: 'He plans a lecture by minutes. On the big screen: a timer, a QR code and a short text for the class.', refs: 'He fills in a source. It writes the APA 7 reference and keeps it on a shelf.', lab: 'It helps to choose the statistical test and the number of people for a study. It also shows how to write the result.', openers: 'Openings, activities and last questions for a class, ready in Greek.', reading: 'Great minds, books, style and beautiful words that you both love.',
  words: 'Word cards in Greek, English and Italian, and a door to the translators.', english: 'Ready activities for the English lessons, by level and time, and story dice.', lessons: 'His private lessons: what they did, what is next, what is paid. Nicknames only. It copies all to Excel.', travel: 'Corners of Athens, islands and dream places.',
  stage: 'Music, singers and shows that you both love.', screen: 'What to watch tonight, by mood, and where to look for it.', club: `${GAMES.length} games: ${GAMES.map(g => g.name).join(', ')}.`, posters: 'All your Pop Culture pictures on one wall. The order changes every night.', comic: 'Your comic, part by part. The next part shows its day.',
  kitchen: 'Six recipes, step by step.', taste: 'Food and drinks that you both love, sweet and strong.', calm: 'He breathes with a slow circle and chooses a soft sound. No goals.', pocket: 'His quick notes and reminders. He can speak them too. They stay on his device. He can save a copy.',
  wheel: 'Ten cabins with Rio photos. He turns it with his finger.', hide: 'Where Rio is now, and every adventure he has seen.', arcade: 'A quick game: catch the treats, avoid the vacuum.', hall: 'A new funny law every day, signed by Rio.',
  museum: 'Your photos on a long wall, with your captions and stories.', dark: 'A photo appears slowly under his hand, like in an old darkroom.', collection: 'Three cards a day. The things he likes stay in his album.', globe: 'He shakes the snow globe and finds a photo inside. Christmas things are on the shelf.', joys: 'Feasts, animals and small pleasures.', years: 'Your photos in order, from the first day to today. Also “this day, before”.', mosaic: 'One big photo of you two, made of all the small ones. He can go close and tap each one.',
};
const TOP = [
  ['The city', 'Drag to travel over the land. Two fingers, or the right mouse button, turn it. Pinch or use the wheel to come closer. Tap a district to visit it. The hour and the lights follow Athens.'], ['Hug me', 'One button for a hard moment. A hug, a photo of you or a cat, your line, or a slow breath. You see that he pressed it.'], ['The Studio', 'The calm side, for work. A room in 3D. He drags to look around and taps an object to open its tool. “All tools” is a simple list. The window shows the living city.'],
];

const card = (t, body, more = '') => `<details class="card"><summary>${t}</summary>${body}${more}</details>`;
const go = g => g ? `<div class="row gg"><button class="btn g" type="button" data-goto="${g}">Take me there</button></div>` : '';
const how = ([k, t, s, note, g]) => card(t, (l => `<${l}>${s.map(x => `<li>${x}</li>`).join('')}</${l}>`)(k === 'tips' || /^<b>|^JPG|^His hugs|^A hard|^Look at|^Add, move|^The folders|^New rooms/.test(s[0]) ? 'ul' : 'ol'), (note ? `<p class="note">${note}</p>` : '') + go(g));
const roomRow = r => `<article class="rm"><div><b>${esc(r.name)}</b><p>${esc(DOES[r.id] || r.what + '.')}</p></div>${!r.when || !DATA.loves.length || r.when() ? `<button class="btn g" type="button" data-visit="${r.id}" aria-label="Open ${esc(r.name)}">Open</button>` : '<span class="note">Not open yet</span>'}</article>`;

function rooms() {
  const work = new Set(TABS.flatMap(t => t[2])), group = (name, L) => L.length ? `<section class="card rms"><h3>${esc(name)}</h3>${L.join('')}</section>` : '';
  return group('Always there', TOP.map(([t, x]) => `<article class="rm"><div><b>${t}</b><p>${x}</p></div></article>`))
    + group('The Studio, his work tools', TABS.flatMap(t => t[2]).map(id => ROOMS.find(r => r.id === id)).filter(Boolean).map(roomRow))
    + Object.entries(DISTRICTS).map(([d, x]) => group(x.name, ROOMS.filter(r => r.d === d && !work.has(r.id)).map(roomRow))).join('');
}

let part = 'start';
export function guide(B, { onTab, onRoom }) {
  B.innerHTML = `<h2>Your guide</h2><p class="lead">How to do things, what you can change, and what every room does. ${ROOMS.length} rooms, ${GAMES.length} games, ${LIST.length} surprises.</p><label class="f" style="max-width:420px">Find an answer<input type="search" data-gq placeholder="photo, letter, word, bus…"></label>
    <div class="chips slide gp">${PARTS.map(([k, t]) => `<button class="chip" type="button" data-part="${k}">${t}</button>`).join('')}</div><div class="hl">${PARTS.map(([k, t]) => `<div data-in="${k}"><h3 class="gh" hidden>${t}</h3>${k === 'rooms' ? rooms() : HELP.filter(h => h[0] === k).map(how).join('')}</div>`).join('')}</div>
    <p class="empty" data-none hidden>No answer for this yet. Write it in Write, “Ideas for changes”.</p>`;
  const q = $('[data-gq]', B), boxes = $$('[data-in]', B), items = $$('.hl details, .hl .rm', B); items.forEach(i => i.words = ` ${plainName(i.textContent)} `);
  const show = () => {
    const v = plainName(q.value).split(' ').filter(Boolean), on = v.length > 0;
    $$('[data-part]', B).forEach(c => c.setAttribute('aria-pressed', !on && c.dataset.part === part));
    items.forEach(i => i.hidden = on && !v.every(w => i.words.includes(' ' + w)));
    $$('.rms', B).forEach(s => s.hidden = !$('.rm:not([hidden])', s));
    boxes.forEach(b => { b.hidden = on ? !items.some(i => !i.hidden && b.contains(i)) : b.dataset.in !== part; $('.gh', b).hidden = !on; });
    $('[data-none]', B).hidden = boxes.some(b => !b.hidden);
  };
  q.oninput = show;
  $('.gp', B).onclick = e => { const c = e.target.closest('[data-part]'); if (!c) return; part = c.dataset.part; q.value = ''; show(); c.scrollIntoView({ block: 'nearest', inline: 'center' }); };
  $('.hl', B).onclick = e => { const g = e.target.closest('[data-goto]'), r = e.target.closest('[data-visit]'); if (g) { e.stopPropagation(); onTab(...g.dataset.goto.split(':')); } if (r) onRoom(r.dataset.visit); };
  show();
}
