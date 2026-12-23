// The horse and the rider: bones that run. Nothing is recorded, every step is worked out: where the hoofs are, then the joints between.
import { K } from './kit.js'; import { mix, clamp } from './land.js';
const RIG = __RIG__, ID = Object.fromEntries(RIG.map((b, i) => [b[0], i])), J = n => RIG[ID[n]][2], N = RIG.length;
// a movement as twelve numbers: three rows of a matrix
const about = (p, q, a) => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, q[0] - c * p[0] + s * p[1], s, c, 0, q[1] - s * p[0] - c * p[1], 0, 0, 1, 0]; };      // turns by a round the axis to the side; the point p goes to q
const side = (p, a) => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, p[0] - c * p[0] - s * p[2], 0, 1, 0, 0, -s, 0, c, p[2] + s * p[0] - c * p[2]]; };      // round the upright axis
const roll = (p, a) => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, 0, c, -s, p[1] - c * p[1] + s * p[2], 0, s, c, p[2] - s * p[1] - c * p[2]]; };
const mul = (a, b) => { const o = new Array(12); for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) o[r * 4 + c] = a[r * 4] * b[c] + a[r * 4 + 1] * b[4 + c] + a[r * 4 + 2] * b[8 + c] + (c === 3 ? a[r * 4 + 3] : 0); return o; };
export const put = (m, p) => [m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + m[3], m[4] * p[0] + m[5] * p[1] + m[6] * p[2] + m[7], m[8] * p[0] + m[9] * p[1] + m[10] * p[2] + m[11]];
const len = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), ang = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]);
const elbow = (s, f, l1, l2, way) => { const d = clamp(len(s, f), Math.abs(l1 - l2) + .001, (l1 + l2) * .9995), a = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), g = ang(s, f) + way * a; return [s[0] + Math.cos(g) * l1, s[1] + Math.sin(g) * l1]; };
const T = Math.PI * 2, sn = v => Math.sin(v * T), fr = v => v - Math.floor(v);
export class Rig {
  constructor() { this.m = new Float32Array(N * 12); this.phase = 0; this.go = 0; this.run = 0; this.rear = 0; this.t = Math.random() * 9; this.pose(0, 0); }
  // far: how many units he went since the last time
  step(dt, far) { const v = far / Math.max(dt, .001); this.go = mix(this.go, clamp(v / .5), 1 - Math.exp(-dt * 7)); this.run = mix(this.run, clamp((v - 1.6) / 4.5), 1 - Math.exp(-dt * 4)); this.phase = fr(this.phase + Math.min(far / mix(1.25, 3.5, this.run), dt * mix(1.5, 2.5, this.run))); this.t += dt; this.pose(); }
  set(n, m) { this.m.set(m, ID[n] * 12); }
  pose() {
    const g = this.run, w = this.go, t = this.t, p = this.phase, R = this.rear, still = 1 - w, breath = Math.sin(t * 1.5) * .004 * still;
    const pitch = w * (g * .085 * sn(p + .06) + (1 - g) * .012 * sn(p * 2)) + R * .66, bob = w * (g * (.050 * sn(p + .84) + .022) + (1 - g) * .010 * sn(p * 2 + .1)) + breath + R * .035, hip = [-.36, .72], body = about(hip, [hip[0] + R * .02, hip[1] + bob - R * .05], pitch); this.set('body', body); this.body = body;
    // the paws of a horse that waits: now and then one fore hoof scrapes the ground
    const w0 = fr(t / 6.5) * 6.5, paw = still * (1 - R) * (w0 < 1.9 ? Math.sin(w0 / 1.9 * Math.PI) : 0), scrape = fr(w0 / .95);
    const leg = (s, front, off) => {
      const f = fr(p + off), stay = mix(.60, .33, g), long = w * (front ? mix(.34, .82, g) : mix(.34, .78, g)), high = w * (front ? mix(.11, .33, g) : mix(.08, .22, g)); let x, y, fold;
      if (f < stay) { const k = f / stay; x = long * (.5 - k); y = 0; fold = -.25 * g * w * clamp((k - .75) * 4); } else { const k = (f - stay) / (1 - stay), e = k * k * (3 - 2 * k); x = long * (e - .5); y = high * Math.sin(Math.PI * Math.pow(k, .82)); fold = -w * mix(.35, .62, g) * Math.sin(Math.PI * Math.min(1, k * 1.15)); }
      x += (front ? .05 : .02) * g * w;
      if (front && R > .01) { const kick = Math.sin(t * 13 + (s === 'L' ? 0 : 2.4)); x = mix(x, .20 + kick * .12, R); y = mix(y, .60 + kick * .10, R); fold = mix(fold, -.55 + kick * .25, R); } if (!front && R > .01) x += R * .10;
      if (front && s === 'R' && paw > 0) { const k = scrape < .45 ? scrape / .45 : 1 - (scrape - .45) / .55; x += paw * (scrape < .45 ? mix(-.02, .15, k) : mix(-.04, .15, k)); y += paw * (scrape < .45 ? Math.sin(k * Math.PI * .8) * .11 : .008); fold += paw * (scrape < .45 ? -.45 * Math.sin(k * 3.1) : 0); }
      if (front) { const S = J('f1' + s), A = J('f2' + s), F = J('f3' + s), s2 = put(body, S), foot = [F[0] + x, F[1] + y], l1 = len(S, A), l2 = len(A, F), k = elbow(s2, foot, l1, l2, 1), d = len(k, foot), end = [k[0] + (foot[0] - k[0]) / d * l2, k[1] + (foot[1] - k[1]) / d * l2]; this.set('f1' + s, about(S, s2, ang(s2, k) - ang(S, A))); const low = ang(k, end) - ang(A, F); this.set('f2' + s, about(A, k, low)); this.set('f3' + s, about(F, end, low * clamp(y / .09) * .85 + fold)); }
      else { const S = J('h1' + s), A = J('h2' + s), H = J('h3' + s), F = J('h4' + s), s2 = put(body, S), foot = [F[0] + x, F[1] + y], h = elbow(s2, foot, len(S, H), len(H, F), -1), k = elbow(s2, h, len(S, A), len(A, H), 1), d = len(h, foot), l3 = len(H, F), end = [h[0] + (foot[0] - h[0]) / d * l3, h[1] + (foot[1] - h[1]) / d * l3]; this.set('h1' + s, about(S, s2, ang(s2, k) - ang(S, A))); this.set('h2' + s, about(A, k, ang(k, h) - ang(A, H))); const low = ang(h, end) - ang(H, F); this.set('h3' + s, about(H, h, low)); this.set('h4' + s, about(F, end, low * clamp(y / .08) * .8 + fold * .9)); }
    };
    // walking: one foot after the other; at a gallop hind, hind, fore, fore, and then all four in the air
    leg('L', false, mix(0, .00, g)); leg('R', false, mix(.5, .13, g)); leg('L', true, mix(.25, .46, g)); leg('R', true, mix(.75, .60, g));
    const look = still * (Math.sin(t * .37) * .10 + Math.sin(t * .83) * .05), nj = J('neck'), hj = J('head'), nod = w * (g * (-.16 - .10 * sn(p + .30)) + (1 - g) * .055 * sn(p * 2 + .2)) + still * Math.sin(t * .9) * .022 - R * .30, neck = mul(body, mul(side(nj, look * .6), about(nj, nj, nod))); this.set('neck', neck); this.set('head', mul(neck, mul(side(hj, look), about(hj, hj, -nod * .55 + g * w * .06 * sn(p + .5) + still * Math.max(0, Math.sin(t * .61) - .86) * 1.6 - R * .25))));
    const a = -w * g * .62 - R * .4, sw = Math.sin(t * 1.1) * .10 * still + Math.sin(t * 3.1) * .05 * still + w * .10 * sn(p + .2); let m = mul(body, mul(roll(J('tail1'), sw * .5), about(J('tail1'), J('tail1'), a * .62 + .10 * sn(p) * w * g))); this.set('tail1', m); m = mul(m, mul(roll(J('tail2'), sw), about(J('tail2'), J('tail2'), a * .42 + .14 * sn(p - .12) * w * g))); this.set('tail2', m); this.set('tail3', mul(m, mul(roll(J('tail3'), sw * 1.4), about(J('tail3'), J('tail3'), a * .30 + .20 * sn(p - .26) * w * g))));
    // the man: sits deep, leans into it, keeps his head level
    const lean = -w * (g * .24 + .03) - R * .42, seat = J('hips'), up = [seat[0], seat[1] + w * g * .030 * Math.abs(sn(p * .5 + .12)) + breath], hips = mul(body, about(seat, up, -pitch * .55 + lean * .35 + w * g * .05 * sn(p + .3))); this.set('hips', hips); const cj = J('chest'), chest = mul(hips, mul(side(cj, look * -.5), about(cj, cj, lean * .65 - w * g * .05 * sn(p + .42) + Math.sin(t * 1.5) * .008))); this.set('chest', chest); this.chest = chest; const sk = J('skull'); this.set('skull', mul(chest, mul(side(sk, look * 1.6), about(sk, sk, -lean * .80 - pitch * .30 + w * g * .035 * sn(p + .6)))));
    const rj = J('a1R'), r2 = J('a2R'), arm = mul(chest, mul(roll(rj, R * .35), about(rj, rj, R * .85 + w * g * .10 * sn(p + .15) + Math.sin(t * .8) * .03 * still))); this.set('a1R', arm); this.set('a2R', mul(arm, about(r2, r2, R * .35 + w * g * .08 * sn(p + .3)))); const lj = J('a1L'), l2 = J('a2L'), left = mul(chest, about(lj, lj, -lean * .5 + w * g * .06 * sn(p + .35))); this.set('a1L', left); this.set('a2L', mul(left, about(l2, l2, -lean * .35)));
  }
}
