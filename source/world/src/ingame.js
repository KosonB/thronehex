// "In the game": at every stop a small card with a real screenshot; a tap opens it with what one should know.
import { K, $ } from './kit.js';
const I = {
  days: ['1-classes', 'Five classes, five armies', ['25 heroes to choose from, and each one is good at something else.', 'Every class has a castle, houses and creatures of its own.', 'Up to three heroes ride for you in one kingdom.']],
  castle: ['2-town', 'Your town', ['Thirteen buildings, one new one a day. In every house somebody works who has something for you.', 'Recruits come every week. The market brings gold, the tower brings spells.', 'Your wall grows three times: a gate, then towers and a ditch, then hot pitch.']],
  battle: ['4-battle', 'A battle', ['Every creature has a gift. Tap it and read the card before you strike.', 'Bowmen shoot across the whole field, but up close they do only half the damage.', 'Your hero waits behind the lines and knows up to 21 spells.']],
  siege: ['5-siege', 'A siege', ['The castle shoots back, and those behind the wall wait for you to break in.', 'Bombards and rams go through stone much faster than swords.', 'Win, and the castle with its houses and troops is yours.']],
  night: ['7-night', 'Night of the Wolves', ['Twelve fights from dusk to dawn, about ten minutes.', 'The fallen stay fallen, but after every fight you choose a gift.', 'A new night every day, the same creatures for everybody.']],
  war: ['8-war', 'War of the Banners', ['Take a castle, and its hexagon gets the colour of your banner.', 'Five horns, five attacks. A new horn comes every four hours.', 'On Sunday evening the banner with the most castles takes the throne.']],
  more: ['9-trials', 'Trials', ['Twenty-five battles that teach you how to fight.', 'Your army never grows there: only tactics win.', 'And one new trial every day, the same for everybody.']],
  king: ['6-hero', 'Your hero', ['Thirteen skills, gear for every hand, and sets that belong together.', 'He keeps what he has learned, from the first day to the last.', 'You will need all of it on this evening.']]};
export function ingame() {
  const d = $('ingame'); let at = '';
  for (const [id, [pic, head]] of Object.entries(I)) { const b = document.createElement('button'); b.className = 'peek'; b.innerHTML = `<img src="img/phone-${pic}.webp" alt="" loading="lazy"><span><small>In the game</small><b></b></span>`; b.querySelector('b').textContent = head; b.onclick = () => open(id); $(id).append(b); }
  function open(id) { at = id; const [pic, head, l] = I[id]; $('inpic').src = `img/phone-${pic}.webp`; $('inpic').alt = `The game: ${head}`; $('inhead').textContent = head; $('inlist').replaceChildren(...l.map(t => { const e = document.createElement('li'); e.textContent = t; return e; })); if (!d.open) d.showModal(); K.sound('click', .5); }
  const turn = n => { const k = Object.keys(I), i = k.indexOf(at); open(k[(i + n + k.length) % k.length]); }; $('inback').onclick = () => turn(-1); $('innext').onclick = () => turn(1); $('inshut').onclick = () => d.close(); d.addEventListener('click', e => { if (e.target === d) d.close(); });
}
