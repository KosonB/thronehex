// The wallets for connect.html and pay.html. A wallet shows itself to a page in two ways: by the standard of the Solana wallets (also inside its own browser), or by "window.phantom" and the like.
// On a phone the usual browser has no wallet in it: then a button opens this same page INSIDE Phantom, Backpack or Solflare. The Seeker has its own wallet; mwa.js brings it.
export const phone = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent), $ = i => document.getElementById(i);
const e = encodeURIComponent, ABC = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
export const DOORS = [['Phantom', u => `https://phantom.com/ul/browse/${e(u)}?ref=${e(location.origin)}`], ['Backpack', u => `https://backpack.app/ul/v1/browse/${e(u)}?ref=${e(location.origin)}`], ['Solflare', u => `https://solflare.com/ul/v1/browse/${e(u)}?ref=${e(location.origin)}`]];
export const b58 = b => { let d = [0]; for (const x of b) { let c = x; for (let i = 0; i < d.length; i++) { c += d[i] << 8; d[i] = c % 58; c = c / 58 | 0; } while (c) { d.push(c % 58); c = c / 58 | 0; } } let o = ''; for (const x of b) { if (x) break; o += '1'; } if (d.length === 1 && !d[0]) return o; return o + d.reverse().map(i => ABC[i]).join(''); };
export const own = n => /mobile wallet adapter/i.test(n);                          // the wallet of the phone: on a Seeker its own one, on other phones Android asks which
export const FIRST = 'https://connect.solanamobile.com';                           // Android gives this address straight to the wallet of a Seeker
// Chrome opens a wallet only right after a tap. Where the wallet has to open twice, the page asks for a second tap.
export const tap = (where, text) => new Promise(done => { const old = [...where.children]; old.forEach(x => x.hidden = true); const b = button(where, text, () => { b.remove(); old.forEach(x => x.hidden = false); done(); }); });
export async function isSeeker() { try { return /seeker/i.test((await navigator.userAgentData.getHighEntropyValues(['model'])).model); } catch { return false; } }
export function button(where, text, go, kind = '') { const a = document.createElement(typeof go === 'string' ? 'a' : 'button'); a.className = 'go ' + kind; a.textContent = text; if (typeof go === 'string') a.href = go; else a.onclick = go; where.append(a); return a; }
// Every wallet that is there and can do it: found(name, connect, first), and connect() gives {address, sign(bytes) or send(bytes), again: it has opened once already}.
// The wallet of the phone (own) gives connect.html its address and the signature at once: connect(input) -> {address, message, signature}.
export function look(what, found) {
  const names = new Set(), add = (n, c) => { if (!names.has(n)) { names.add(n); found(n, c); } }, feature = what === 'send' ? 'solana:signAndSendTransaction' : 'solana:signMessage';
  const standard = (...l) => { l.forEach(w => { const c = w.features['standard:connect'], f = w.features[feature]; if (c && f && own(w.name)) return add(w.name, async (input, first) => {
      globalThis.firstWallet = first ? FIRST : ''; const forget = () => w.features['standard:disconnect']?.disconnect();
      if (what !== 'send') { await forget(); const r = (await w.features['solana:signIn'].signIn(input))[0]; return {address: r.account.address, message: r.signedMessage, signature: r.signature}; }
      const door = first ? 'seeker' : 'other'; if (localStorage.getItem('door') !== door) { await forget(); localStorage.setItem('door', door); }      // another button, another wallet
      let a = (await c.connect({silent: true})).accounts[0], again = !a; if (!a) a = (await c.connect()).accounts[0]; if (!a) throw new Error('The wallet showed no account.');
      return {address: a.address, again, forget, send: transaction => new Promise((done, no) => {          // when an old connection is refused the library lets go of the wallet and never answers: then this does
        w.features['standard:events']?.on('change', x => { if (x.accounts && !x.accounts.length) no(new Error('Nothing was paid. Your wallet wants to be connected anew: try once more.')); }); f.signAndSendTransaction({account: a, transaction, chain: 'solana:mainnet'}).then(done, no); })}; });
    if (c && f && w.chains.some(x => x.startsWith('solana:'))) add(w.name, async () => {
    const a = (await c.connect()).accounts[0] || w.accounts[0]; if (!a) throw new Error('The wallet showed no account.');
    return what === 'send' ? {address: a.address, send: transaction => f.signAndSendTransaction({account: a, transaction, chain: 'solana:mainnet'})} : {address: a.address, sign: async message => (await f.signMessage({account: a, message}))[0].signature}; }); }); return () => {}; };
  addEventListener('wallet-standard:register-wallet', ev => ev.detail({register: standard})); dispatchEvent(new CustomEvent('wallet-standard:app-ready', {detail: {register: standard}}));
  const old = () => { for (const [n, p] of [['Phantom', window.phantom?.solana], ['Solflare', window.solflare], ['Backpack', window.backpack], ['your wallet', window.solana]]) if (p?.connect && !(n === 'your wallet' && names.size) && (what !== 'send' || n === 'Phantom')) add(n, async () => {
    const r = await p.connect(), address = (r?.publicKey ?? p.publicKey).toString();
    return what === 'send' ? {address, send: t => p.request({method: 'signAndSendTransaction', params: {message: b58(t)}})} : {address, sign: async m => { const s = await p.signMessage(m, 'utf8'); return s.signature ?? s; }}; }); };
  return new Promise(done => setTimeout(() => { old(); done(names); }, 900));          // a wallet needs a moment to show itself
}
