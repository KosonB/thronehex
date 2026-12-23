// What all parts of the page share: the figures that move, small films, sounds, the shake of the ground.
import atlas, { FRAMES } from './atlas.js'; import { shape, high, broad, META } from './things.js'; import { mix, clamp, rnd } from './land.js';
export const $ = i => document.getElementById(i), wait = ms => new Promise(r => setTimeout(r, K.fast ? 1 : ms));
export const CLASSES = [
  {id: 'commander', name: 'Commander', color: '#2f5fc4', light: '#86a9ff', rgb: [.30, .47, .95], say: 'Steel in the front line, bombards behind it.'}, {id: 'ranger', name: 'Ranger', color: '#2c7a3f', light: '#7fe08f', rgb: [.25, .68, .34], say: 'Wolves, outlaws and the old mothers of the woods.'},
  {id: 'mage', name: 'Storm Mage', color: '#6b3fae', light: '#c39bff', rgb: [.55, .33, .90], say: 'Little lights, ghosts and golems do what he says.'}, {id: 'priest', name: 'Priest of the Dawn', color: '#c98f16', light: '#ffdf80', rgb: [.95, .70, .16], say: 'The fallen stand up again.'}, {id: 'merchant', name: 'Merchant Prince', color: '#b3282d', light: '#ff8f86', rgb: [.86, .20, .20], say: 'He pays, so they come.'}];
for (const c of CLASSES) c.rgbs = [1, 3, 5].map(i => parseInt(c.color.slice(i, i + 2), 16) / 255);
export const K = {S: null, me: 0, mode: '', time: 0, row: 6, seals: new Set(), moves: new Set(), tap: [0, 0, -99, 0], shake: 0, torch: [0, 1, 0, 0], over: null, flash: 0, wake: [0, 0, 0, 0], fly: 0, calm: matchMedia('(prefers-reduced-motion: reduce)').matches, sound: () => {}, voice: () => {}};
export const mine = () => CLASSES[K.me];
// EYE: turned so that its front looks at the visitor, at the places beside the road
export const EYE = -.21, TURN = -78, spotAt = (P, a, b) => { const t = TURN * Math.PI / 180; return [P.x + a * Math.cos(t) - b * Math.sin(t), P.z + a * Math.sin(t) + b * Math.cos(t)]; };
// a figure in the land; it lives until off() is called
const FLAT = [0, 0, 0, 1, 1];
export function figure(name, x, y, z, tall, o = {}) { const m = shape(name), a = m ? FLAT : atlas[name]; if (!a) throw new Error('no picture: ' + name); const f = {a, m, name, season: m ? K.S.land.ground(x, z)?.biome || 0 : 0, cloth: clothOf(name), x, y, z, tall, wide: tall * a[3] / a[4], seed: Math.random(), free: true, row: -z / 1.5, yaw: m?.[2] ?? 0, ...o}; f.want = f.yaw; f.alive = !!(m && META[m[0]].piv); f.off_ = () => { const l = K.S.live, i = l.indexOf(f); if (i >= 0) l.splice(i, 1); }; f.look = n => { const m = shape(n), b = m ? FLAT : atlas[n]; if (!b) return; if (m && f.m && m[0] === f.m[0] && m[2] !== undefined) return; f.m = m; f.name = n; f.cloth = clothOf(n); f.a = b; f.wide = f.tall * b[3] / b[4]; }; K.S.live.push(f); return f; }
const clothOf = n => { const i = CLASSES.findIndex(c => n.endsWith('-' + c.id)); return i >= 0 ? i : n.endsWith('camp') ? 6 : 5; };
// a thing in its own measure: k = how much of the land one of its metres takes
export const thing = (name, x, y, z, k, o) => figure(name, x, y, z, high(name) * k, o);
// step(k from 0 to 1) for so many seconds
export const move = (sec, step, ease = t => t) => new Promise(done => { const m = {t: 0, sec: K.fast ? .01 : K.calm ? Math.min(sec, .15) : sec, step: k => step(ease(k)), done}; K.moves.add(m); });
export const out = t => 1 - (1 - t) ** 3, inout = t => t * t * (3 - 2 * t), back = t => { const c = 1.9; return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2; };
// Who lives has legs: the faster he goes, the longer the steps, and he turns to where he is going.
function living(dt) { for (const f of K.S.live) if (f.alive && !f.off) { const d = Math.hypot(f.x - (f.wasX ?? f.x), f.z - (f.wasZ ?? f.z)); f.wasX = f.x; f.wasZ = f.z; if (d > 2) continue; f.run = mix(f.run || 0, clamp(d / dt / (f.tall * .9)), 1 - Math.exp(-dt * 14)); f.phase = (f.phase || 0) + d / (f.tall * .62) * 6.283; let a = (f.want - f.yaw) % 6.2832; if (a > Math.PI) a -= 6.2832; if (a < -Math.PI) a += 6.2832; f.yaw += a * (1 - Math.exp(-dt * 11)); } }
// a blow: the arm goes up, comes down, rests
export async function swing(f, up = .16, down = .09, side = 'arm') { await move(up, k => { f[side] = 2.5 * out(k); f.pitch = .10 * k; }); await move(down, k => { f[side] = 2.5 - 2.9 * k * k; f.pitch = .10 - .26 * k; }); move(.35, k => { f[side] = -.4 * (1 - k); f.pitch = -.16 * (1 - k); }); }
export function tick(dt) { living(dt);  for (const m of [...K.moves]) { m.t += dt; const k = clamp(m.t / m.sec); m.step(k); if (k >= 1) { K.moves.delete(m); m.done(); } } }
export function film(name, x, y, z, size, fps = 16, o = {}) { const n = FRAMES[name], f = figure(`fx-${name}-0`, x, y, z, size, {glow: 1, ...o}); f.wide = size; return move(n / fps, k => { f.a = atlas[`fx-${name}-${Math.min(n - 1, Math.floor(k * n))}`]; }).then(() => f.off_()); }
export const wave = (x, z, k = 1) => { K.tap = [x, z, K.time, k]; };
export const quake = k => { if (!K.calm) K.shake = Math.max(K.shake, k); };
const lump = (n, x, y, z, s, o) => { const m = shape(n); return figure(n, x, y, z, m ? s * high(n) / Math.max(high(n), broad(n) * 1.5) : s, o); };
// pieces that fly off and fall
export function burst(names, x, y, z, n, force = 3, size = .4, life = 1.1) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = force * (.4 + Math.random() * .8), vy = force * (.7 + Math.random()), f = lump(names[i % names.length], x, y, z, size * (.6 + Math.random() * .7), {flip: i & 1}), spin = Math.random() * 9, g = K.S.land.ground(x + Math.cos(a) * v * .6, z + Math.sin(a) * v * .6)?.h ?? y - 1; move(life, k => { const t = k * life; f.x = x + Math.cos(a) * v * t; f.z = z + Math.sin(a) * v * t; f.y = Math.max(g, y + vy * t - 7 * t * t); if (f.m && f.y > g) { f.pitch = spin * t; f.roll = spin * t * .7; } f.alpha = k > .75 ? (1 - k) * 4 : 1; }).then(() => f.off_()); } }
// a number that rises from the ground
export function number(text, x, y, z, big) { const u = document.createElement('u'); u.textContent = text; if (big) u.className = 'big'; $('tags').append(u); move(1.15, k => { const p = K.S.screen([x, y + out(k) * 1.3, z]); u.style.transform = `translate(${p[0]}px,${p[1]}px) translate(-50%,-50%) scale(${k < .12 ? .6 + k * 4 : 1})`; u.style.opacity = k > .7 ? (1 - k) / .3 : 1; }).then(() => u.remove()); }
export function tag(color) { const i = document.createElement('i'); i.style.setProperty('--c', color); $('tags').append(i); return i; }
export const hang = (el, x, y, z) => { const p = K.S.screen([x, y, z]); el.style.transform = `translate(${p[0]}px,${p[1]}px) translate(-50%,-50%)`; };
export const toast = t => { const e = $('toast'); e.textContent = t; e.classList.add('on'); clearTimeout(e.t); e.t = setTimeout(() => e.classList.remove('on'), 4200); };
export const seal = id => { if (K.seals.has(id)) return; K.seals.add(id); const n = K.seals.size; toast(n === 1 ? 'Your first seal. Six of them make a king.' : n === 6 ? 'All six seals. Now the throne.' : `Seal ${n} of 6.`); K.sound('level'); document.dispatchEvent(new CustomEvent('seal', {detail: id})); };
export const pick = l => l[Math.floor(Math.random() * l.length)];
// A game in the page: the scrolling stops, the eye goes there, and afterwards back.
export function enter(mode, over, words) { K.mode = mode; document.body.classList.add('play'); $('game').hidden = false; say(words || ''); K.from = document.activeElement; $('game').focus({preventScroll: true}); K.over = {...over, k: K.over?.k || 0}; move(K.calm ? .1 : 1.3, k => { K.over && (K.over.k = Math.max(K.over.k, k)); }, inout); }
export function leave() { document.dispatchEvent(new CustomEvent('left', {detail: K.mode})); K.mode = ''; document.body.classList.remove('play'); $('game').hidden = true; $('wait').hidden = true; K.from?.focus?.({preventScroll: true}); const o = K.over; if (o) { const from = o.k; move(1.1, k => { o.k = from * (1 - k); if (k >= 1 && K.over === o) K.over = null; }, inout); } }
export const say = t => { $('gamesay').textContent = t; };
export { mix, clamp, rnd, atlas };
