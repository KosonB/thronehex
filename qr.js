// A QR code (ISO 18004, bytes, level M, up to version 20) as an SVG path. Made for pay.html; no library, nothing is loaded from elsewhere.
const ECC = [0, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26], BLOCKS = [0, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16];
const raw = v => { let r = (16 * v + 128) * v + 64; if (v > 1) { const n = Math.floor(v / 7) + 2; r -= (25 * n - 10) * n - 55; if (v > 6) r -= 36; } return r; };
const mul = (a, b) => { let r = 0; for (let i = 7; i >= 0; i--) { r = (r << 1) ^ ((r >>> 7) * 0x11d); r ^= ((b >>> i) & 1) * a; } return r; };
const MASK = [(x, y) => (x + y) % 2, (x, y) => y % 2, (x, y) => x % 3, (x, y) => (x + y) % 3, (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2, (x, y) => x * y % 2 + x * y % 3, (x, y) => (x * y % 2 + x * y % 3) % 2, (x, y) => ((x + y) % 2 + x * y % 3) % 2];
export function matrix(text) {
  const data = [...new TextEncoder().encode(text)]; let v = 1; const room = v => Math.floor(raw(v) / 8) - ECC[v] * BLOCKS[v], head = v => v < 10 ? 8 : 16;
  while (4 + head(v) + data.length * 8 > room(v) * 8) if (++v > 20) throw new Error('too long');
  const bits = [], put = (x, n) => { for (let i = n - 1; i >= 0; i--) bits.push((x >>> i) & 1); }; put(4, 4); put(data.length, head(v)); data.forEach(b => put(b, 8)); put(0, Math.min(4, room(v) * 8 - bits.length)); put(0, (8 - bits.length % 8) % 8);
  const code = []; for (let i = 0; i < bits.length; i += 8) code.push(parseInt(bits.slice(i, i + 8).join(''), 2)); for (let p = 0xec; code.length < room(v); p ^= 0xec ^ 0x11) code.push(p);
  // error correction, block by block, then interleaved
  const n = BLOCKS[v], e = ECC[v], all = Math.floor(raw(v) / 8), short = n - all % n, len = Math.floor(all / n), gen = Array(e).fill(0); gen[e - 1] = 1; for (let i = 0, r = 1; i < e; i++, r = mul(r, 2)) for (let j = 0; j < e; j++) { gen[j] = mul(gen[j], r); if (j + 1 < e) gen[j] ^= gen[j + 1]; }
  const blocks = []; for (let i = 0, k = 0; i < n; i++) { const d = code.slice(k, k + len - e + (i < short ? 0 : 1)); k += d.length; const r = Array(e).fill(0); d.forEach(b => { const f = b ^ r.shift(); r.push(0); gen.forEach((g, j) => { r[j] ^= mul(g, f); }); }); blocks.push([d, r]); }
  const out = []; for (let i = 0; i <= len - e; i++) blocks.forEach(b => { if (i < b[0].length) out.push(b[0][i]); }); for (let i = 0; i < e; i++) blocks.forEach(b => out.push(b[1][i]));
  // the drawing
  const s = v * 4 + 17, m = Array.from({ length: s }, () => Array(s).fill(0)), fix = m.map(r => r.map(() => 0)), set = (x, y, d) => { if (x >= 0 && y >= 0 && x < s && y < s) { m[y][x] = +d; fix[y][x] = 1; } };
  for (let i = 0; i < s; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
  for (const [cx, cy] of [[3, 3], [s - 4, 3], [3, s - 4]]) for (let y = -4; y < 5; y++) for (let x = -4; x < 5; x++) { const d = Math.max(Math.abs(x), Math.abs(y)); set(cx + x, cy + y, d !== 2 && d !== 4); }
  if (v > 1) { const k = Math.floor(v / 7) + 2, step = Math.floor((v * 8 + k * 3 + 5) / (k * 4 - 4)) * 2, at = [6]; for (let p = s - 7; at.length < k; p -= step) at.splice(1, 0, p); at.forEach((a, i) => at.forEach((b, j) => { if (i === 0 && j === 0 || i === 0 && j === k - 1 || i === k - 1 && j === 0) return; for (let y = -2; y < 3; y++) for (let x = -2; x < 3; x++) set(a + x, b + y, Math.max(Math.abs(x), Math.abs(y)) !== 1); })); }
  const format = mask => { let r = mask; for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537); const b = (mask << 10 | r) ^ 0x5412, g = i => (b >>> i) & 1; for (let i = 0; i < 6; i++) set(8, i, g(i)); set(8, 7, g(6)); set(8, 8, g(7)); set(7, 8, g(8)); for (let i = 9; i < 15; i++) set(14 - i, 8, g(i)); for (let i = 0; i < 8; i++) set(s - 1 - i, 8, g(i)); for (let i = 8; i < 15; i++) set(8, s - 15 + i, g(i)); set(8, s - 8, 1); }; format(0);
  if (v > 6) { let r = v; for (let i = 0; i < 12; i++) r = (r << 1) ^ ((r >>> 11) * 0x1f25); const b = v << 12 | r; for (let i = 0; i < 18; i++) { const a = s - 11 + i % 3, c = Math.floor(i / 3); set(a, c, (b >>> i) & 1); set(c, a, (b >>> i) & 1); } }
  let i = 0; for (let right = s - 1; right > 0; right -= 2) { if (right === 6) right = 5; for (let k = 0; k < s; k++) for (let j = 0; j < 2; j++) { const x = right - j, y = (right + 1) & 2 ? k : s - 1 - k; if (!fix[y][x] && i < out.length * 8) { m[y][x] = (out[i >>> 3] >>> (7 - (i & 7))) & 1; i++; } } }
  const flip = k => { for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) if (!fix[y][x] && MASK[k](x, y) === 0) m[y][x] ^= 1; };
  const bad = () => { let p = 0, dark = 0; for (const turn of [0, 1]) for (let y = 0; y < s; y++) { let run = 0, last = -1, line = ''; for (let x = 0; x < s; x++) { const c = turn ? m[x][y] : m[y][x]; line += c; if (!turn) dark += c; if (c === last) { run++; if (run === 5) p += 3; else if (run > 5) p++; } else { run = 1; last = c; } } for (const w of ['10111010000', '00001011101']) for (let q = line.indexOf(w); q >= 0; q = line.indexOf(w, q + 1)) p += 40; } for (let y = 1; y < s; y++) for (let x = 1; x < s; x++) if (m[y][x] === m[y - 1][x] && m[y][x] === m[y][x - 1] && m[y][x] === m[y - 1][x - 1]) p += 3; return p + Math.floor(Math.abs(dark * 20 - s * s * 10) / (s * s)) * 10; };
  let best = 0, least = Infinity; for (let k = 0; k < 8; k++) { format(k); flip(k); const p = bad(); if (p < least) { least = p; best = k; } flip(k); } format(best); flip(best); return m;
}
export function svg(text) {
  const m = matrix(text), s = m.length + 8; let d = ''; m.forEach((r, y) => r.forEach((c, x) => { if (c) d += `M${x + 4} ${y + 4}h1v1h-1z`; }));
  const e = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), a = (n, o) => { const x = document.createElementNS('http://www.w3.org/2000/svg', n); for (const k in o) x.setAttribute(k, o[k]); e.append(x); }; e.setAttribute('viewBox', `0 0 ${s} ${s}`); e.setAttribute('shape-rendering', 'crispEdges'); a('rect', { width: s, height: s, fill: '#fff' }); a('path', { d, fill: '#000' }); return e;
}
