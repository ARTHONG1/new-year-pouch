import { deflateSync, inflateSync, strToU8, strFromU8 } from 'fflate';
import { tidyRoom, lift } from './plan.js';

export const MAX = { name: 12, text: 200 };
const seg = globalThis.Intl?.Segmenter && new Intl.Segmenter('ko', { granularity: 'grapheme' });
export const chars = s => seg ? Array.from(seg.segment(s), x => x.segment) : Array.from(s);
const clean = s => String(s ?? '').normalize('NFC').replace(/\r\n?|[\u2028\u2029]/g, '\n').replace(/[\u0000-\u0009\u000b-\u001f\u007f\u202a-\u202e\u2066-\u2069]+/g, ' ');
const cut = (s, max) => { let out = '', n = 0; for (const c of chars(s)) { if (++n > max || out.length + c.length > max * 5) break; out += c; } return out; };
/** 한 줄짜리 이름 */
export const tidy = s => cut(clean(s).replace(/\s+/g, ' ').trim(), MAX.name).trim();
/** 메시지. 줄바꿈은 살리되 열 줄까지, 빈 줄은 하나까지만 */
export const letter = s => { let n = 0; return cut(clean(s).replace(/[^\S\n]+/g, ' ').replace(/ ?\n ?/g, '\n').replace(/\n{3,}/g, '\n\n').trim().replace(/\n/g, () => ++n > 9 ? ' ' : '\n'), MAX.text).trim(); };

const b64 = u => btoa(String.fromCharCode(...u)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const un64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const sum = s => { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 1296; return h.toString(36).padStart(2, '0'); };

/** 카드와 꾸민 공간 → 주소의 # 뒤. 서버로 보내지지 않는다. 끝 두 글자로 주소가 잘렸는지 알아낸다 */
export function encode({ to, from, text, room }) {
  const r = tidyRoom(room), n = r.items.length;
  // 1: 이미 보낸 카드의 형식. 받은 카드를 다시 적을 때만 쓴다. 3: 하나씩 꾸미고 크기까지 고른 공간. 줄은 앞 걸음과의 방향 차이로 적어 짧게 줄인다
  const head = r.old ? [1, r.old[0] | r.old[1] << 2 | r.sky << 4, n, ...r.items.flatMap(i => i.slice(0, 4))]
    : [3, r.sky, n, ...r.items.flatMap(([k, x, z, turn, tone, size]) => [k, x, Math.abs(z), turn | tone << 4, size | (z < 0) << 4]), r.tree.length, ...r.tree.flatMap(([k, h, a, tone, size]) => [k | tone << 5, h, a, size]), r.ropes.length, ...r.ropes.flatMap(([k, tone, h, a, size, ...d]) => [k | tone << 2, h, a, size, d.length, ...d.map((v, i) => (v - (d[i - 1] ?? 0) & 255) >> 3)]), r.logs.length, ...r.logs];
  const raw = new Uint8Array([...head, ...strToU8([tidy(to), tidy(from), letter(text)].join('\n'))]), z = deflateSync(raw, { level: 9 }), body = z.length < raw.length ? 'c' + b64(z) : 'd' + b64(raw); return body + sum(body);
}
/** 잘못된 주소면 null */
export function decode(hash) {
  try {
    const h = String(hash).replace(/^#/, ''), body = h.slice(0, -2); if (h.length < 6 || h.length > 9000 || !/^[cd][\w-]+$/.test(body) || sum(body) !== h.slice(-2)) return null;
    const bytes = un64(body.slice(1)), raw = body[0] === 'c' ? inflateSync(bytes, { out: new Uint8Array(9000) }) : bytes; let at = 0; const get = () => { if (at >= raw.length) throw 0; return raw[at++]; }, many = f => Array.from({ length: get() }, f), kind = get(), look = get(); let room;
    if (kind === 1) room = lift({ sky: look >> 4 & 3, old: [look & 3, look >> 2 & 3], items: many(() => [get(), get(), get(), get(), 0]).filter(i => i[0] < 11).slice(0, 14) });
    else if (kind === 2) room = lift({ sky: look, items: many(() => { const [k, x, z, t] = [get(), get(), get(), get()]; return [k, x, z, t & 15, t >> 4]; }), tree: many(() => { const k = get(); return [k & 31, get(), get(), k >> 5]; }), ropes: many(() => { const k = get(), h = get(), a = get(); let d = 0; return [k & 3, k >> 2, h, a, ...many(() => d = d + get() * 8 & 255)]; }), logs: many(get) });
    else if (kind === 3) room = { sky: look, items: many(() => { const [k, x, z, t, s] = [get(), get(), get(), get(), get()]; return [k, x, s >> 4 ? -z : z, t & 15, t >> 4, s & 15]; }), tree: many(() => { const k = get(); return [k & 31, get(), get(), k >> 5, get()]; }), ropes: many(() => { const k = get(), h = get(), a = get(), s = get(); let d = 0; return [k & 3, k >> 2, h, a, s, ...many(() => d = d + get() * 8 & 255)]; }), logs: many(get) };
    else return null;
    const a = strFromU8(raw.subarray(at)).split('\n'), text = letter(a.slice(2).join('\n')); return text ? { to: tidy(a[0]), from: tidy(a[1]), text, room: tidyRoom(room) } : null;
  } catch { return null; }
}
