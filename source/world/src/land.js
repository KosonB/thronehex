// The land of twenty-eight days: every hexagon, every tree. Made anew in each browser out of the same number, so that it is the same land for everybody.
import atlas from './atlas.js'; import { shape, high, broad } from './things.js';
export const S3 = Math.sqrt(3), ROWS = 214, HALF = 19, DAY = 6, FIRST = 14, rowOf = day => FIRST + (day - 1) * DAY, dayOf = row => Math.max(1, Math.min(28, Math.floor((row - FIRST) / DAY + 1.0001)));
const mix = (a, b, t) => a + (b - a) * t, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export { mix, clamp, smooth };
export const rnd = (x, y = 0, s = 1) => { let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s, 2147483647 - 77) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
export const noise = (x, y, s = 1) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return mix(mix(rnd(i, j, s), rnd(i + 1, j, s), u), mix(rnd(i, j + 1, s), rnd(i + 1, j + 1, s), u), v); };
export const roadX = r => 4.4 * Math.sin(r * .056 + .1) + 1.9 * Math.sin(r * .131 + 2) - 1.4 + 6.4 * Math.exp(-(((r - 12) / 4.2) ** 2));
export const zOf = row => -1.5 * row, xOf = (row, col) => S3 * (col + (row & 1) / 2);
// The places where something happens: beside the road, on level ground.  side: metres to the right of the road.
export const PLACES = {throne: {row: 12, side: -6.4, r: 5.4}, castle: {row: rowOf(3) + 6, side: -7.6, r: 6.4}, battle: {row: rowOf(8) + 3, side: -8, r: 6.6}, siege: {row: rowOf(13) + 3, side: -9, r: 7.4}, night: {row: rowOf(18) + 3, side: -7.4, r: 6.6}, war: {row: rowOf(22) + 5, side: -13.6, r: 11.6}, king: {row: rowOf(28) + 2, side: 0, r: 6}, end: {row: 194, side: 0, r: 7.6}};
for (const k in PLACES) { const p = PLACES[k]; p.z = zOf(p.row); p.x = roadX(p.row) + p.side; }
// Nothing high may stand in the way of the eye: before the stone thrower, the boards and the last throne
export const CLEAR = [[PLACES.siege.x - 4.4, PLACES.siege.z + 7.4, 4.6], [PLACES.battle.x + 1, PLACES.battle.z + 5.5, 5.5], [PLACES.battle.x + 5, PLACES.battle.z + 2, 4.5], [PLACES.castle.x + 5, PLACES.castle.z, 5], [PLACES.night.x + 5, PLACES.night.z, 5], [PLACES.night.x, PLACES.night.z + 6, 5], [PLACES.siege.x + 6, PLACES.siege.z, 6], [PLACES.battle.x + 5.5, PLACES.battle.z - 1, 5.5], [PLACES.end.x - 3, PLACES.end.z + 8, 6], [PLACES.throne.x, PLACES.throne.z + 6, 5]];
// 0 grass, 1 autumn, 2 moor, 3 snow, 4 burnt
const SEASONS = [[0, 0], [rowOf(9), 1], [rowOf(16), 2], [rowOf(20), 3], [rowOf(26), 4], [188, 0]];
const seasonAt = (row, j) => { let b = 0; for (const [r, s] of SEASONS) if (row + (j - .5) * 7 >= r) b = s; return b; };
const WILD = [['pines', 'oaks', 'mountain'], ['pines-autumn', 'oaks-autumn', 'mountain-autumn'], ['pines-swamp', 'oaks-swamp', 'mountain-swamp'], ['pines-snow', 'oaks-snow', 'mountain-snow'], ['pines-burnt', 'oaks-burnt', 'mountain-burnt']];
const SMALL = [['litter-grass-1', 'litter-grass-2', 'litter-grass-3', 'litter-grass-4', 'litter-grass-5', 'litter-grass-1'], ['litter-autumn-1', 'litter-autumn-2', 'litter-autumn-3', 'litter-autumn-4', 'litter-autumn-3'], ['litter-moor-1', 'litter-moor-2', 'litter-moor-3', 'litter-moor-4', 'litter-moor-3'], ['litter-snow-1', 'litter-snow-2', 'litter-snow-3', 'litter-snow-4'], ['litter-siege-1', 'litter-siege-2', 'litter-siege-3', 'litter-siege-4', 'litter-siege-5', 'litter-siege-6', 'litter-siege-7', 'litter-siege-8']];
const STONE = ['rock-a', 'rock-b', 'rock-a', 'log', 'rock-b', 'stump', 'rock-a'];
// Things along the road that one meets: day, metres beside the road, picture, height
// (a shape out of things.js has no height here but its measure, and finds its own distance from the road; last number: how far it is turned)
const ROAD = [[1.72, 0, 'mill', .50, .35], [2.42, 0, 'dwelling', .50, -.25], [2.18, -8.6, 'dwelling', .44, .5], [2.86, -7.9, 'dwelling', .42, -.55], [2.08, -2.6, 'b-well', .42, .3], [4.9, 0, 'church', .40, .55], [5.6, 0, 'wagon', .62, .5], [6.0, -3.0, 'bard', .72, -.1], [6.6, 0, 'gold-mine', .60, .2], [9.85, 0, 'sawmill', .56, -.3], [10.65, 0, 'wayhouse', .46, .4], [11.2, -2.6, 'chest', .72, .3], [14.8, 0, 'quarry', .58, .35], [15.6, 0, 'stones', .62, 0], [16.2, 0, 'hermit', .55, .4], [16.8, 0, 'shrine', .80, .2], [19.7, 0, 'cave', .62, .15], [20.5, 0, 'lookout', .50, .5], [21.2, 0, 'spring', .58, .4], [24.35, 0, 'iron-mine', .60, -.15], [25.1, 0, 'rock-crypt', .72, .4], [25.9, 0, 'camp', .46, .25], [26.75, 0, 'camp', .38, -.2], [27.2, 4.4, 'rock-camp', .9, 0]];
export function make() {
  const T = [], at = new Map(), P = [], key = (r, c) => r * 64 + c + 32;
  for (let row = 0; row < ROWS; row++) for (let c = HALF; c >= -HALF; c--) {      // those nearest to the eye first: what they hide need not be painted
   
    const col = c + Math.round(roadX(row) / S3), x = xOf(row, col), z = zOf(row), off = x - roadX(row), far = Math.abs(off), j = rnd(row, col), biome = seasonAt(row, j); let h = .5 + noise(row * .16, col * .22, 3) * .75 + (noise(row * .4, col * .4, 5) - .5) * .35, kind = 0, own = null, flat = 0;
    const near = off > 0; h += near ? smooth(4, 18, far) * noise(row * .13, col * .17, 9) * 1.1 : smooth(9, 19, far) * (1.0 + noise(row * .13, col * .17, 9) * 5.4) + smooth(16, 30, far) * 4;
    const wet = noise(row * .09 + 40, col * .13, 12); if (biome !== 4 && far > 3 && wet > .66 && far < 15) { kind = 2; h = .28; }
    for (const k in PLACES) { const p = PLACES[k], d = Math.hypot(x - p.x, z - p.z); if (d < p.r) { own = k; flat = 1; } else if (d < p.r + 3.5) flat = Math.max(flat, 1 - (d - p.r) / 3.5); if (d < p.r + 1) kind = kind === 2 ? 0 : kind; }
    if (flat) h = mix(h, .62, flat);
    if (far < .92) { kind = 1; h = .5 + noise(row * .2, 1, 7) * .28; } else if (far < 2.4 && kind !== 2) h = mix(h, .58, .7);
    if (own === 'throne') { const d = Math.hypot(x - PLACES.throne.x, z - PLACES.throne.z); kind = d < 5 ? 0 : kind; h = d < 1 ? 2.1 : d < 2 ? 1.5 : d < 3.6 ? 1.0 : .7; }
    if (own === 'end') { const d = Math.hypot(x - PLACES.end.x, z - PLACES.end.z); kind = d < 5 ? 0 : kind; h = d < 1 ? 2.4 : d < 2 ? 1.7 : d < 3.6 ? 1.1 : .7; }
    const t = {row, col, x, z, h, kind, biome, seed: j, own, ao: [0, 0, 0, 0, 0, 0], tint: [0, 0, 0, 0], i: T.length}; T.push(t); at.set(key(row, col), t);
  }
  const NEXT = [[[0, 1], [0, -1], [1, 0], [1, -1], [-1, 0], [-1, -1]], [[0, 1], [0, -1], [1, 1], [1, 0], [-1, 1], [-1, 0]]], get = (r, c) => at.get(key(r, c)), near = t => NEXT[t.row & 1].map(([r, c]) => get(t.row + r, t.col + c));
  const shade = t => near(t).forEach((n, i) => { t.ao[i] = n ? clamp((n.h - t.h) * .9) : 0; }); T.forEach(shade);
  const put = (name, x, y, z, tall, o = {}) => { const m = shape(name), a = m ? [0, 0, 0, 1, 1] : atlas[name]; if (!a) throw new Error('no picture: ' + name); const p = {name, m, x, y, z, a, tall, wide: tall * a[3] / a[4], seed: rnd(x * 91 | 0, z * 77 | 0), flip: 0, sway: 0, glow: 0, tint: null, row: -z / 1.5, yaw: rnd(x * 53 | 0, z * 31 | 0, 7) * 6.283, season: m ? m[1] || at.get(key(Math.round(-z / 1.5), Math.round(x / S3 - (Math.round(-z / 1.5) & 1) / 2)))?.biome || 0 : 0, ...o}; P.push(p); return p; };
  const little = (list, r, x, y, z, k) => { const name = list[Math.floor(r * list.length) % list.length]; return put(name, x, y, z, high(name) * k); };
  for (const t of T) {
    if (t.kind === 1 || t.kind === 2 || t.own) continue; const off = t.x - roadX(t.row), far = Math.abs(off), a = rnd(t.row, t.col, 21), b = rnd(t.row, t.col, 22), dx = (rnd(t.row, t.col, 23) - .5) * .7, dz = (rnd(t.row, t.col, 24) - .5) * .5, wood = noise(t.row * .12, t.col * .2, 31), o = {flip: b > .5 ? 1 : 0};
    if (CLEAR.some(([cx, cz, cr]) => Math.hypot(t.x - cx, t.z - cz) < cr)) { if (a > .5) little(SMALL[t.biome], b, t.x + dx, t.h - .02, t.z + dz, .85); continue; }
    if (off > 1.6) { if (a > .55 && far < 14) little(SMALL[t.biome], b, t.x + dx, t.h - .02, t.z + dz, .75 + b * .2); else if (a < .035 && far > 3.5 && far < 9) put(STONE[Math.floor(b * 25 % 7)], t.x, t.h - .07, t.z, .42 + b * .3, o); continue; }
    if (far > 13 && a > .5 && t.h > 3) put(WILD[t.biome][2], t.x, t.h - .15, t.z, 3 + b * 2.4, {...o, far: far > 17});
    else if (far > 2.6 && a < smooth(.35, .75, wood) * .75 + .06) { const n = wood > .62 || b > .55 ? 0 : 1; put(WILD[t.biome][n], t.x + dx, t.h - .06, t.z + dz, (n ? 1.75 : 2.1) * (.85 + b * .5), {...o, sway: 1}); if (rnd(t.row, t.col, 25) > .5) put(WILD[t.biome][n], t.x - dx * 1.2 + .3, t.h - .06, t.z - dz - .35, 1.7 + b * .4, {flip: 1 - o.flip, sway: 1}); }
    else if (a > .9 && far > 1.8) put(STONE[Math.floor(b * 7)], t.x + dx * .6, t.h - .08, t.z, .55 + b * .45, o);
    else if (a > .42 && far > 1) { const l = SMALL[t.biome]; little(l, b, t.x + dx, t.h - .02, t.z + dz, .9 + b * .25); if (b > .35) little(l, a * 97 % 1, t.x - dx * 1.1, t.h - .02, t.z - dz + .3, .85); }
  }
  const TUFT = ['litter-grass-1', 'litter-autumn-3', 'litter-moor-1', 'litter-snow-1', null];
  for (const t of T) { const n = TUFT[t.biome], off = t.x - roadX(t.row); if (!n || t.kind === 2 || Math.abs(off) > 12 || t.kind === 1) continue; const c = t.biome === 3 ? 1 : 2; for (let i = 0; i < c; i++) { const a = rnd(t.row, t.col, 41 + i), b = rnd(t.row, t.col, 51 + i) * 6.28; if (a < (t.own ? .62 : .38)) continue; put(n, t.x + Math.cos(b) * .62 * a, t.h - .02, t.z + Math.sin(b) * .62 * a, high(n) * (.45 + a * .35)); } }
  const ground = (x, z) => { const row = Math.round(-z / 1.5); let best = null, d = 9; for (let r = row - 1; r <= row + 1; r++) { const c = Math.round(x / S3 - (r & 1) / 2); for (let k = c - 1; k <= c + 1; k++) { const t = get(r, k); if (!t) continue; const e = Math.hypot(t.x - x, t.z - z); if (e < d) { d = e; best = t; } } } return best; };
  for (const [day, side, name, size, yaw] of ROAD) { const body = !!shape(name), tall = body ? high(name) * size : size, wide = body ? broad(name) * size : 1, row = FIRST + (day - 1) * DAY, x = roadX(row) + (side || -(1.7 + wide * .92)), z = zOf(row), t = ground(x, z); if (!t || t.own) continue; const r = body ? wide * .84 : 1; for (const n of T) if (n !== t && !n.own && n.kind !== 1 && Math.hypot(n.x - x, n.z - z) < r + .55) { n.h = t.h = Math.max(.5, Math.min(t.h, 1.5)); n.kind = 0; } if (t.kind === 2) { t.kind = 0; t.h = Math.max(t.h, .6); } for (let i = P.length; i--;) if (Math.hypot(P[i].x - x, P[i].z - z) < r + (P[i].m && !P[i].meet ? .95 : .35)) P.splice(i, 1); put(name, x, t.h - .05, z, tall, {glow: 1, meet: name, yaw: yaw || 0}); }
  T.forEach(shade); P.sort((a, b) => a.row - b.row); return {T, P, get, near, ground, put, shade, atlas};
}
