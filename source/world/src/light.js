// The light of each hour. Between two of them everything flows.
import { mix, clamp, rowOf } from './land.js';
const H = {
  dawn:   {sun: [-.75, .34, -.55], sunC: [2.7, 1.55, .85], amb: [.34, .38, .56], fog: [.72, .52, .48], sky: [.20, .34, .66], night: 0, fogD: .0155, cloud: .62, glow: .5, dark: .75, tone: [1.05, .98, .95]},
  day:    {sun: [-.5, .8, .35], sunC: [2.5, 2.2, 1.75], amb: [.42, .52, .72], fog: [.60, .76, .92], sky: [.10, .30, .74], night: 0, fogD: .018, cloud: .55, glow: .32, dark: .6, tone: [1, 1, .97]},
  gold:   {sun: [.7, .42, -.35], sunC: [3.0, 1.75, .75], amb: [.36, .36, .50], fog: [.92, .66, .42], sky: [.26, .36, .58], night: 0, fogD: .020, cloud: .64, glow: .5, dark: .75, tone: [1.06, .98, .9]},
  storm:  {sun: [-.6, .5, .4], sunC: [1.9, 1.35, .95], amb: [.30, .33, .45], fog: [.48, .42, .44], sky: [.12, .14, .24], night: .12, fogD: .026, cloud: .9, glow: .5, dark: .95, tone: [1.04, .96, .96]},
  night:  {sun: [.42, .62, -.62], sunC: [.36, .50, .92], amb: [.055, .085, .20], fog: [.045, .085, .17], sky: [.008, .018, .06], night: 1, fogD: .026, cloud: .5, glow: .85, dark: 1.05, tone: [.94, .98, 1.08], cut: .8},
  frost:  {sun: [-.62, .62, -.35], sunC: [1.85, 1.42, 1.15], amb: [.32, .43, .68], fog: [.60, .68, .86], sky: [.22, .42, .74], night: 0, fogD: .020, cloud: .5, glow: .38, dark: .6, tone: [.97, 1, 1.06]},
  blood:  {sun: [.62, .30, -.55], sunC: [3.3, 1.15, .42], amb: [.24, .16, .21], fog: [.42, .11, .07], sky: [.085, .02, .04], night: .55, fogD: .017, cloud: .88, glow: .9, dark: 1.1, tone: [1.1, .94, .92]},
  crown:  {sun: [-.62, .42, -.5], sunC: [3.1, 2.1, 1.1], amb: [.46, .42, .52], fog: [.76, .62, .52], sky: [.18, .34, .72], night: 0, fogD: .012, cloud: .6, glow: .7, dark: .7, tone: [1.05, 1, .94]},
};
const WAY = [[0, 'dawn'], [16, 'dawn'], [rowOf(3), 'day'], [rowOf(5), 'day'], [rowOf(8), 'gold'], [rowOf(9.4), 'gold'], [rowOf(11), 'day'], [rowOf(13), 'storm'], [rowOf(14.4), 'storm'], [rowOf(16.8), 'night'], [rowOf(19), 'night'], [rowOf(21), 'frost'], [rowOf(23.6), 'frost'], [rowOf(26), 'blood'], [rowOf(28) + 6, 'blood'], [191, 'crown'], [300, 'crown']];
export function lightAt(row) { let i = 0; while (i < WAY.length - 2 && row > WAY[i + 1][0]) i++; const [a, x] = WAY[i], [b, y] = WAY[i + 1], t = clamp((row - a) / (b - a)), k = t * t * (3 - 2 * t), A = H[x], B = H[y], o = {}; for (const n in A) o[n] = Array.isArray(A[n]) ? A[n].map((v, j) => mix(v, B[n][j], k)) : mix(A[n], B[n] ?? A[n], k); o.cut = mix(A.cut ?? 1.05, B.cut ?? 1.05, k); return o; }
