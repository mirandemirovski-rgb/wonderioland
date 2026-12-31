// The big quiz of the ladies' evening: 100 questions about their show, on one device, one for Bubu, the next for Dudu. It keeps its place after every answer.
// Q: the right answer comes first, then three wrong ones, then a line that is true. Questions stand in pairs that are about as hard, so that both get the same chance.
import { $, el, esc, store, calm, buzz, chime } from './core.js';
import { tune } from './enter.js';
import { fill, trying } from './guests.js';

export const Q = `
In which part of New York did Fran grow up?|Flushing, Queens|Brooklyn Heights|Harlem|Staten Island|The theme song says it too.
Who has been Fran’s best friend since school?|Val|C.C.|Nadine|Jocelyn|They were at Hillcrest High School together.
What is the name of the butler?|Niles|Nigel|Lester|Sammy|Just Niles. His family name is never told.
What does Fran call her boss, even when she is in love with him?|Mr. Sheffield|Mr. Babcock|Sir Maxwell|Boss|He becomes “Max” only much later.
What is the name of Fran’s mother?|Sylvia|Yetta|Freida|Clara|Fran Drescher’s real mother is called Sylvia too.
What is the name of Fran’s grandmother?|Yetta|Sylvia|Rose|Assunta|She was based on Fran Drescher’s own grandmother.
What is Maxwell’s job?|Broadway producer|Film director|Theatre critic|Banker|His partner in the business is C.C. Babcock.
How many children does Maxwell have when Fran rings the bell?|Three|Two|Four|Five|Maggie, Brighton and Grace.
Who is the only boy among the three Sheffield children?|Brighton|Nigel|Michael|Jonah|He is the one in the middle.
Who is the youngest of the three Sheffield children?|Grace|Maggie|Brighton|Nadine|She sees a therapist and knows all the words for it.
What was Fran selling from door to door when she met the Sheffields?|Make-up|Shoes|Encyclopedias|Handbags|She came to sell and stayed to work.
In what kind of shop did Fran work before she became a nanny?|A bridal shop|A bakery|A record shop|A pet shop|Fran Drescher’s mother worked in one, so this was a small thank you.
What does C.C. always call Fran?|Nanny Fine|Miss Queens|Francesca|The Help|Usually at full volume.
What is the name of C.C.’s little dog?|Chester|Buster|Oliver|Puddles|He never liked C.C. very much.
Which singer does Fran love more than anybody?|Barbra Streisand|Bette Midler|Celine Dion|Patti LaBelle|Sylvia loves her just as much.
Which famous musical did Maxwell turn down, as everybody keeps telling him?|Cats|Grease|Annie|Chicago|It hurts every single time.
Who is Maxwell’s great rival in the theatre?|Andrew Lloyd Webber|Stephen Sondheim|Mel Brooks|Bob Fosse|Late in the show Maxwell finally wins more Tony Awards than he does.
What is the endless joke about Sylvia?|She is always eating|She is always asleep|She cannot drive|She never speaks|She called herself “hippo-glycemic”.
Who is the eldest of the Sheffield children?|Maggie|Grace|Brighton|Jocelyn|She starts very shy. That does not last.
What is the name of Fran’s father?|Morty|Shlomo|Stanley|Fred|For years one only hears about him.
What is the name of Fran’s sister?|Nadine|Valerie|Tiffany|Marsha|Fran Drescher has a sister Nadine in real life.
What is Val’s family name?|Toriello|Imperiali|Rosenberg|Babcock|Italian American, and she lives with her parents.
Who threw Fran out, just before she met the Sheffields?|Danny|Fred|Steve|Sammy|He was her fiancé and her boss.
Which rival took Fran’s place with her fiancé?|Heather Biblow|Bobbi Flekman|Chloe Simpson|Jocelyn|An old rival from high school.
With what did Fran write the resume she gave to Maxwell?|Lipstick|A green crayon|Nail polish|Mascara|One uses what one has in the bag.
Which secret does Fran guard more than any other?|Her age|Her weight|Her real name|Her shoe size|It stays a joke through the whole show.
Fran has twins. What is the name of the boy?|Jonah|Samuel|Max|Morty|Jonah Samuel, a name from Fran’s side.
Fran has twins. What is the name of the girl?|Eve|Sara|Rose|Barbra|Eve Catherine, a name from Maxwell’s side.
Who plays Fran?|Fran Drescher|Bebe Neuwirth|Debra Messing|Lainie Kazan|She also created the show, with Peter Marc Jacobson.
Who plays Maxwell Sheffield?|Charles Shaughnessy|Pierce Brosnan|Hugh Grant|Daniel Davis|Born in London, so the accent is real.
Who plays Niles?|Daniel Davis|David Hyde Pierce|Robert Vaughn|John Astin|The most English of them all comes from Arkansas.
Who plays C.C. Babcock?|Lauren Lane|Twiggy Lawson|Nora Dunn|Christine Baranski|In real life she is younger than Fran Drescher.
Who plays Sylvia?|Renée Taylor|Lainie Kazan|Estelle Harris|Rita Moreno|Her own husband Joseph Bologna came as a guest.
Who plays Yetta?|Ann Morgan Guilbert|Estelle Getty|Cloris Leachman|Betty White|She was only about five years older than the actress of Sylvia.
Who plays Maggie?|Nicholle Tom|Madeline Zima|Rachel Chagall|Tina Majorino|She was in Beverly Hills, 90210 too.
Who plays little Grace?|Madeline Zima|Nicholle Tom|Mara Wilson|Tina Majorino|Grace’s big dramatic lines were her own idea.
Who plays Brighton?|Benjamin Salisbury|James Marsden|Andrew Levitas|Jonathan Penner|He won a Young Artist Award in 1996.
Who plays Val?|Rachel Chagall|Lauren Lane|Lisa Loeb|Nora Dunn|Always beside Fran, never quite sure why.
On which American channel was the show first seen?|CBS|NBC|ABC|FOX|It all began with a talk with its president, on a plane.
In which year was the first episode shown?|1993|1989|1996|1999|On the third of November.
How many seasons are there?|Six|Four|Eight|Ten|From 1993 to 1999.
In which year was the last episode shown?|1999|1995|1997|2002|The big finale was in May.
How many episodes are there in total?|146|88|110|202|One each evening would last almost five months.
For what did the show win its Emmy in 1995?|The costumes|The music|The hair|The script|No surprise there. It was for “Canasta Masta”.
Who wrote the theme song, and sings it with her sister?|Ann Hampton Callaway|Barbra Streisand|Gwen Verdon|Lisa Loeb|Her sister is Liz Callaway.
The very first episode had another opening song. From which musical was it?|Sweet Charity|Funny Girl|Hello, Dolly!|Gypsy|“If My Friends Could See Me Now”.
How does the cartoon at the beginning end?|The camera explodes|The house falls down|Fran misses the taxi|It starts to snow|Just after the family picture.
In the cartoon at the beginning, into what does Fran fall at the mansion?|A flowerpot|A fountain|A wedding cake|A laundry basket|And then she gets her cap.
What do Fran and the children do in the cartoon at the beginning?|A conga line|A tango|A pillow fight|A snowball fight|Fran goes first, of course.
Who finds the door closed in her face in the cartoon at the beginning?|C.C.|Sylvia|Yetta|Val|Fran closes it herself.
What does “C.C.” stand for?|Chastity Claire|Cecilia Catherine|Charlotte Constance|Caroline Clara|We learn it only in the very last minutes of the show.
In “The Kibbutz”, to which country does Maggie go for her winter break?|Israel|Greece|Switzerland|Brazil|Fran’s idea, by accident.
What was the name of Maxwell’s first wife?|Sara|Clara|Elizabeth|Jocelyn|She appears to him before the wedding and gives her blessing.
What is Maxwell’s middle name?|Beverly|Milhouse|Nigel|Winston|He does not tell people willingly.
What is Brighton’s middle name?|Milhouse|Beverly|Maxwell|Lester|He shares it, almost, with President Nixon.
Which school did Maxwell go to?|Eton|Rugby|Hillcrest High|Harvard|He would mention it himself.
What is the name of Maxwell’s sister?|Jocelyn|Nadine|Clara|Tiffany|She calls him “Puddleducks”.
What is the name of Maxwell’s brother?|Nigel|Lester|Niles|Stewart|He nearly married Fran himself.
Maxwell’s sister leaves her fiancé. Whom does she love?|Lester, the chauffeur|Niles, the butler|Danny, from the bridal shop|Her tennis teacher|“Stop the Wedding, I Want to Get Off”.
Which model of the sixties was the first to play Maxwell’s sister?|Twiggy|Jean Shrimpton|Veruschka|Penelope Tree|Her real husband played the man she loves.
Which great musician plays Sammy, the love of Yetta?|Ray Charles|Stevie Wonder|Tony Bennett|B.B. King|He stayed for four episodes.
Which singer plays Fran’s father, when one finally sees him?|Steve Lawrence|Tony Bennett|Neil Diamond|Neil Sedaka|He had been there before, as himself.
Which comedian plays Fran’s cousin Sheila?|Roseanne Barr|Joan Rivers|Whoopi Goldberg|Phyllis Diller|In the first episode of season five.
Which star of Baywatch plays Heather Biblow?|Pamela Anderson|Carmen Electra|Yasmine Bleeth|Nicole Eggert|Fran even gets her role in a soap for a while.
What is the job of Dr. Miller, played by Spalding Gray?|Fran’s therapist|The children’s dentist|Yetta’s doctor|A vet|He needs a lot of patience.
Who is Todd Oldham, the cousin with the discounts?|A fashion designer|A baker|A travel agent|A jeweller|He played himself.
Fran finds the perfect man in “Kissing Cousins”. What is wrong with him?|He is her cousin|He is married|He is a priest|He hates Barbra|The title had warned us.
Which later host of a news comedy plays the perfect man in “Kissing Cousins”?|Jon Stewart|Ben Stiller|Adam Sandler|Jerry Seinfeld|Before he made the news himself.
What does Fran lose that belongs to Elizabeth Taylor?|A string of black pearls|A diamond ring|A mink coat|A little dog|She loses her memory too.
Who drives the taxi in the episode with Elizabeth Taylor?|Rosie O’Donnell|Whoopi Goldberg|Bette Midler|Cyndi Lauper|A very bad-tempered driver. Later she came back as herself.
Coolio comes to the house. What is his real job in the story?|He wraps gifts|He drives a bus|He sells pianos|He is a chef|They needed a rapper. They got a wrapper.
What does Dan Aykroyd do when he visits the Sheffields?|He repairs the fridge|He hunts a ghost|He tunes the piano|He delivers a pizza|In the first season.
What does Whoopi Goldberg do at Fran’s wedding?|She takes the pictures|She is the priest|She sings|She bakes the cake|Later she came back as herself.
Which character from another comedy is at Fran’s school reunion?|Ray Barone|Jerry Seinfeld|Frasier Crane|Joey Tribbiani|Ray Romano and Fran Drescher really went to the same school.
In which TV quiz does Fran win?|Jeopardy!|Wheel of Fortune|The Price Is Right|Family Feud|C.C. had made a bet about it.
In which talk show does Fran become a regular?|Rosie O’Donnell’s|Oprah Winfrey’s|David Letterman’s|Jerry Springer’s|She gives advice about children there.
A snowstorm stops the trip to Bermuda. Where does the family stay?|At Sylvia’s, in Queens|At C.C.’s|In a hotel|At the airport|The episode is called “Schlepped Away”.
What does Sylvia buy for Fran in “A Plot for Nanny”?|A place in a cemetery|A small garden|A vegetable farm|A garage|She hoped Fran would like the man who runs it.
What happens to Grace in “Deep Throat”?|Her tonsils come out|She breaks an arm|She loses a tooth|She stops talking|One of the first times she really needs Fran.
Who is caught smoking in “Smoke Gets in Your Lies”?|Brighton|Maggie|Niles|Maxwell|So Fran takes him to see Yetta.
Where are Fran and C.C. locked in during Sylvia’s birthday?|The wine cellar|The lift|The attic|The laundry room|“The Whine Cellar”, of course.
At which card game does Yetta cheat?|Canasta|Poker|Bridge|Blackjack|Brighton turns out to be very good at it.
A hockey player blames Fran when his team loses. What is it about her?|Her red shoes|Her perfume|Her laugh|Her leopard hat|Soon the whole city believes him.
Fran dates a very superstitious hockey player. For which team does he play?|New York Rangers|Boston Bruins|New York Islanders|Chicago Blackhawks|Hockey people are superstitious.
Where does Fran put her Valentine’s message for Maxwell?|On a billboard in Times Square|On a cake|In the newspaper|On his car|There had been a small mistake about a card.
What is special about the episode “Oy to the World”?|It is a cartoon|It has no words|It is in black and white|It is a musical on ice|A Christmas story for the whole house.
Where do Fran and Brighton land in “Oy to the World”?|At the North Pole|In Bethlehem|In Lapland|On the moon|Santa looks a lot like Maxwell there.
In “A Close Shave”, what is Fran dressed as when she shaves Maxwell?|A nurse|A barber|A nun|A maid|He had to laugh for real while they filmed it.
On the flight home from Paris, what does Maxwell say, and then take back?|“I love you”|“You’re fired”|“Marry me”|“Call me Max”|There was a lot of turbulence.
How does the family call what happened on the plane from Paris?|The Thing|The Accident|The Paris Problem|The Flight|It takes a whole season to get over it.
Maxwell wants to propose at Niagara Falls. What goes wrong?|The water is too loud|He loses the ring|Fran falls asleep|It is closed|She does not hear one word.
Which star is there on Fran and Maxwell’s first real date?|Elton John|Billy Joel|George Michael|Rod Stewart|Fran hides from him, dressed as Yetta.
What happens to Fran and Maxwell on their honeymoon?|They are stranded on an island|They miss the boat|They lose their passports|Sylvia comes too|C.C. and Sylvia go and look for them.
In which season do Fran and Maxwell get married?|The fifth|The second|The third|The sixth|In the last episode of that season.
Where do Niles and C.C. get married?|In Fran’s delivery room|In Las Vegas|On a yacht|In a theatre|Two good reasons to cry in one room.
How does C.C. say yes to Niles?|Through the door of a lift|On the telephone|By letter|On a stage|She was stuck in there with Fran.
What is the job of Maggie’s husband?|Underwear model|Pilot|Dentist|Rabbi|He is called Michael.
To whom is Maggie’s husband related, which makes Fran very happy?|Barbra Streisand|Bette Midler|Elton John|Steven Spielberg|A wedding in the family, at last.
Where does the family move at the end?|California|London|Florida|Paris|With the twins, and with a little sadness.
What do Niles and C.C. learn right after they marry?|They will have a baby|They are cousins|They have won the lottery|The wedding does not count|From worst enemies to parents.
`.trim().split('\n').map(l => { const p = l.split('|'); return { q: p[0], o: p.slice(1, 5), why: p[5] }; });

const N = Q.length, WHO = ['Bubu', 'Dudu'], KEY = 'nquiz';
/* what they say after an answer: [who, words] */
const YES = [['nanny', 'Look at that! Beautiful and clever.'], ['mother', 'Right! That deserves something to eat.'], ['grandma', 'Correct. I was there.'], ['nanny', 'I would hug you, but the nails are wet.'], ['mother', 'Such a brain. And still so thin!'], ['grandma', 'Good. Who was the question about?'], ['nanny', 'Honey, you did not even blink.'], ['mother', 'I told everybody at the salon about you.'], ['rio', 'Correct. I knew it before you.']];
const NO = [['nanny', 'Oh, honey. No. But you said it so well.'], ['mother', 'Wrong. Eat something, it helps.'], ['grandma', 'I would have said the same. That should worry you.'], ['nanny', 'We never speak of this again.'], ['mother', 'It is not you. It is an empty stomach.'], ['grandma', 'In my day that was right.'], ['rio', 'I saw that.']];
const FACE = i => i ? '<svg viewBox="0 0 60 60" aria-hidden="true"><g fill="#a8703f"><circle cx="14" cy="15" r="9"/><circle cx="46" cy="15" r="9"/><ellipse cx="30" cy="33" rx="25" ry="22"/></g><ellipse cx="30" cy="42" rx="9" ry="6.500" fill="#f3dcc0"/><g fill="#241210"><circle cx="19" cy="35" r="3"/><circle cx="41" cy="35" r="3"/><ellipse cx="30" cy="39" rx="2.600" ry="1.800"/></g><g fill="#ff8f7a" opacity=".7"><ellipse cx="12" cy="42" rx="4.500" ry="3"/><ellipse cx="48" cy="42" rx="4.500" ry="3"/></g><path d="M26 43q2 2.500 4 0 2 2.500 4 0" fill="none" stroke="#241210" stroke-width="1.500" stroke-linecap="round"/></svg>' : '<svg viewBox="0 0 60 60" aria-hidden="true"><g fill="#4a2f28"><circle cx="14" cy="15" r="9"/><circle cx="46" cy="15" r="9"/></g><ellipse cx="30" cy="33" rx="25" ry="22" fill="#fff6ea"/><g fill="#241210"><circle cx="19" cy="35" r="3"/><circle cx="41" cy="35" r="3"/><ellipse cx="30" cy="39" rx="2.600" ry="1.800"/></g><g fill="#ff9d9d" opacity=".75"><ellipse cx="12" cy="42" rx="4.500" ry="3"/><ellipse cx="48" cy="42" rx="4.500" ry="3"/></g><path d="M26 43q2 2.500 4 0 2 2.500 4 0" fill="none" stroke="#241210" stroke-width="1.500" stroke-linecap="round"/></svg>';

const mix = L => { const a = [...L]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
/* the order of a new game: from each pair one goes to each player, by luck, and each player has an own order, so that a pair does not come together */
const deal = () => { const H = Array.from({ length: N / 2 }, (_, i) => mix([2 * i, 2 * i + 1])), a = mix(H.map(h => h[0])), b = mix(H.map(h => h[1])); return a.flatMap((x, i) => [x, b[i]]); };
const fresh = () => ({ L: deal(), O: Array.from({ length: N }, () => mix([0, 1, 2, 3])), A: [] });
let rehearse = null; // a try from Backstage keeps nothing
const load = () => { const g = trying() ? rehearse : store.get(KEY, null); return g && g.L?.length === N && Array.isArray(g.A) ? g : null; }, save = g => { if (trying()) rehearse = g; else store.set(KEY, g); };
/* A holds the option each one took. Points are counted from it, so nothing can go wrong between two visits */
export const points = g => g.A.reduce((s, a, i) => { if (a === 0) s[i % 2]++; return s; }, [0, 0]);
export const state = () => { const g = load(); return g ? { done: g.A.length, all: N } : null; };

let box = null;
export const close = () => { if (!box) return; removeEventListener('keydown', box.key, true); const b = box; box = null; clearTimeout(b.zz); b.rest?.(false); document.body.classList.remove('evb', 'quizzing'); b.classList.remove('on'); setTimeout(() => b.remove(), calm ? 0 : 300); };
/* party(points) plays the ending in the land. rest(true) lets the land behind it stand still, which saves the battery */
export function open(party, rest) {
  if (box) return; let g = load(), lock = false; box = el('<div id="nq" role="dialog" aria-modal="true" aria-label="The big quiz"></div>'); const B = box; B.rest = rest; B.zz = setTimeout(() => rest?.(true), 900); document.body.append(B); document.body.classList.add('evb', 'quizzing'); requestAnimationFrame(() => B.classList.add('on'));
  const bar = (i, P) => `<header><button class="ic" type="button" data-x aria-label="Close, and go on later">✕</button><div class="pl ${i === 0 ? 'on' : ''}">${FACE(0)}<b>${P[0]}</b><small>${WHO[0]}</small></div><div class="pl ${i === 1 ? 'on' : ''}">${FACE(1)}<b>${P[1]}</b><small>${WHO[1]}</small></div></header>`;
  const show = html => { B.innerHTML = html; B.scrollTop = 0; };
  const start = () => { const n = g?.A.length || 0; B.dataset.w = ''; show(`${bar(-1, g ? points(g) : [0, 0])}<section class="in"><span>A quiz for two</span><h2>One hundred questions</h2><p>${n ? `You are at question ${n + 1}. It is ${WHO[n % 2]}’s turn.` : 'About the show with the nanny, the butler and the mother who eats. One question for Bubu, the next for Dudu. Fifty each, one point for each right answer.'}</p><p>Stop when you want. It keeps your place.</p><div class="row"><button class="btn" type="button" data-go>${n ? 'Go on' : 'Begin'}</button>${n ? '<button class="btn g" type="button" data-new>Start again</button>' : ''}</div></section>`); };
  const ask = () => {
    const i = g.A.length; if (i >= N) return result(); lock = false; const w = i % 2, t = Q[g.L[i]]; B.dataset.w = w;
    show(`${bar(w, points(g))}<section class="qq"><div class="turn">${FACE(w)}<b>${WHO[w]}, this one is for you</b><small>Question ${i + 1} of ${N}</small></div><h2>${esc(t.q)}</h2><div class="op">${g.O[i].map(k => `<button type="button" data-k="${k}">${esc(t.o[k])}</button>`).join('')}</div><div class="why" aria-live="polite"></div></section><i class="ln" style="--p:${i / N}"></i>`);
  };
  const answer = k => {
    if (lock) return; lock = true; const i = g.A.length, t = Q[g.L[i]], ok = k === 0; g.A.push(k); save(g); const P = points(g), S = ok ? YES : NO, [who, say] = S[(g.L[i] * 7 + i) % S.length];
    B.querySelectorAll('.op button').forEach(b => { b.disabled = true; const c = +b.dataset.k; if (c === 0) { b.classList.add('ok'); b.insertAdjacentHTML('beforeend', '<i>✓</i>'); } else if (c === k) { b.classList.add('no'); b.insertAdjacentHTML('beforeend', '<i>✕</i>'); } else b.classList.add('off'); });
    B.querySelectorAll('header .pl b').forEach((b, n) => { if (+b.textContent !== P[n]) { b.textContent = P[n]; b.classList.add('hit'); } }); buzz(ok ? [12, 30, 12] : 40); tune(ok ? [523, 659, 784] : [294, 247], .1, 'triangle', .1);
    const last = i + 1 >= N, half = i + 1 === N / 2; $('.why', B).innerHTML = `<p><b>${ok ? 'Right.' : `It was: ${esc(t.o[0])}.`}</b> ${esc(t.why)}</p><p class="sy">${esc(fill(`{${who}}`))}: “${esc(say)}”</p>${half ? `<p class="hf">Half of it is done. ${P[0] === P[1] ? 'Nobody leads.' : `${WHO[P[0] > P[1] ? 0 : 1]} leads.`} A good moment for a snack.</p>` : ''}<button class="btn" type="button" data-n>${last ? 'And the winner is…' : `${WHO[1 - i % 2]}’s turn`}</button>`; const nb = $('[data-n]', B); nb.focus({ preventScroll: true }); $('.why', B).scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' });
  };
  const result = () => { const P = points(g), w = P[0] === P[1] ? -1 : P[0] > P[1] ? 0 : 1; B.dataset.w = ''; chime(); show(`${bar(w, P)}<section class="in end"><span>The final score</span><h2>${w < 0 ? 'Nobody loses' : `${WHO[w]} wins`}</h2><div class="sc">${[0, 1].map(i => `<div>${FACE(i)}<b>${P[i]}</b><small>of ${N / 2}</small></div>`).join('')}</div><p>${w < 0 ? 'The same number of points. This had to be you two.' : 'Everybody is waiting outside. There is a party.'}</p><div class="row"><button class="btn" type="button" data-party>To the party</button><button class="btn g" type="button" data-new>Play again</button></div></section>`); };
  B.onclick = e => { const t = e.target.closest('button'); if (!t) return; if (t.matches('[data-x]')) return close(); if (t.matches('[data-new]')) { if (g && g.A.length && g.A.length < N && t.dataset.sure == null) { t.dataset.sure = 1; t.textContent = 'Sure? The points go'; return; } g = fresh(); save(g); return ask(); } if (t.matches('[data-go]')) { if (!g) { g = fresh(); save(g); } return ask(); } if (t.dataset.k != null) return answer(+t.dataset.k); if (t.matches('[data-n]')) return ask(); if (t.matches('[data-party]')) { const P = points(g); close(); party(P); } };
  B.key = e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); } else if (/^[1-4]$/.test(e.key) && !lock) B.querySelectorAll('.op button')[e.key - 1]?.click(); }; addEventListener('keydown', B.key, true);
  if (g && g.A.length >= N) result(); else start();
}

/* the ending in the land: the two celebrate, and then somebody comes with a paper */
export const ending = ([b, d]) => { const w = b === d ? null : b > d ? 'bubu' : 'dudu', l = w === 'bubu' ? 'dudu' : 'bubu', n = { bubu: b, dudu: d }, H = N / 2;
  return { id: 'quizend', at: '', small: true, spot: [40, 71, 0], d: [17, 13], title: 'The winner', what: 'The points are counted. The hats are on.',
    cast: { bubu: [-.85, .3, .15], dudu: [.85, .3, -.15], nanny: [-2.6, -.4, .4, 'hips'], mother: [2.6, -.4, -.4], grandma: [3.9, -.5, -.6], rio: [8, 1.6, -1.2, 'stand'] },
    lines: [
      ['nanny', w ? `Bubu, ${b}. Dudu, ${d}. And the winner is {${w}}!` : `Bubu, ${b}. Dudu, ${d}. The same! I need to sit down.`, 'drama', { party: true, board: [['Bubu', b], ['Dudu', d]] }],
      w ? [w, n[w] - n[l] < 4 ? 'I won! It was close. I will talk about it for years.' : 'I won! I would like to thank my television.', 'hands', { fx: 'fireworks' }] : ['bubu', 'We both won! That is the best way to win.', 'hands', { fx: 'fireworks' }],
      [w ? l : 'dudu', w ? 'I let you win. Come here.' : 'So nobody has to do the dance of shame.', 'open', { card: w ? 'The champion' : 'Two champions' }],
      ['mother', 'Everybody wins, everybody eats. Who ordered only one cake?', 'eat'],
      ['all', 'Then it becomes quiet. Somebody walks in, very slowly, with a paper.', null, { party: false, rio: 'in', near: 'rio' }],
      ['rio', `Excuse me. I played too. Nobody asked. ${H} out of ${H}.`, 'sit', { board: [['Rio', H], ['Bubu', b], ['Dudu', d]] }],
      ['grandma', `${H} out of ${H}? The cat? I always said he has a face for numbers.`, 'wave'],
      ['bubu', b === H || d === H ? 'But that is also the most one can have!' : 'But when did you play?', 'open'],
      ['rio', b === H || d === H ? 'I did it with my eyes closed. The winner is me. As always.' : 'While you were reading the questions. The winner is me. As always.', 'sit', { fx: 'sparkle', card: 'The winner, as always' }],
      ['nanny', 'Well, the judges are cats too. It is official.', 'hips', { party: true }],
      ['dudu', 'Fine. Long live the champion.', 'hands', { near: 'rio' }],
    ] }; };
