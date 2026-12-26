// 노래와 종이 소리를 튼다. 모두 그 자리에서 합성한다. 곡과 악기는 song.js
/* global SINGER */
import { player, score, RATE } from './song.js';

const CHUNK = RATE / 2, AHEAD = 8, PRE = 12; // 반 초씩 만들어 8초 앞까지 깔아 둔다
let ac, master, fx, meter, on = false, made, sheet, singer, local, asked = 0, ready = [], laid = [], frame = 0, next = 0, timer = 0, hush = 0, still;
const hiss = (n, f) => { const d = new Float32Array(n); for (let i = 0; i < n; i++) d[i] = f(i / n); return d; };
/** 울림과 종이 소리의 파형. 누르는 순간 끊기지 않게 미리 만들어 둔다 */
function waves() { if (made) return made; let k = 0; const room = () => hiss(114660, q => (Math.random() * 2 - 1) * Math.pow(1 - q, 3.2)); return made = { room: [room(), room()], paper: hiss(74970, q => { if (Math.random() < .0025) k = Math.random(); k *= .9992; return (Math.random() * 2 - 1) * (.18 + k) * Math.sin(q * Math.PI) ** 1.4; }) }; }
const buffer = (...d) => { const b = ac.createBuffer(d.length, d[0].length, RATE); d.forEach((x, c) => b.copyToChannel(x, c)); return b; };

/** 노래를 미리 만들기 시작한다. 갈래를 못 여는 브라우저에서는 여기서 조금씩 만든다 */
function sing() {
  if (singer || local) return; const alone = () => { if (!local) { singer?.terminate?.(); singer = null; asked = 0; local = player(); } };
  try { singer = new Worker(URL.createObjectURL(new Blob([SINGER], { type: 'text/javascript' }))); singer.onmessage = e => { asked--; ready.push(e.data); lay(); }; singer.onerror = e => { e.preventDefault?.(); alone(); }; more(); } catch { alone(); }
}
function more() { if (local) { if (ready.length < 2) ready.push(local.take(CHUNK)); } else while (singer && asked + ready.length < PRE) { asked++; singer.postMessage(CHUNK); } }
/** 만들어진 조각을 빈틈없이 이어 붙인다 */
function lay() {
  if (!ac || ac.state !== 'running') return;
  while (ready.length && next < ac.currentTime + AHEAD) {
    if (next < ac.currentTime + .03) { if (next) sound.gaps++; next = Math.ceil((ac.currentTime + .08) * RATE) / RATE; }
    const d = ready.shift(), s = ac.createBufferSource(); s.buffer = buffer(...d); s.connect(master); s.start(next); laid.push([next, frame]); if (laid.length > 40) laid.shift(); frame += d[0].length; next += d[0].length / RATE;
  }
  more();
}
/** 지금 울리는 화음 */
function tones() { let at = 0; if (ac) for (const [w, f] of laid) if (w <= ac.currentTime) at = f / RATE + ac.currentTime - w; at %= sheet.length; let t = sheet.chords[0].tones; for (const c of sheet.chords) { if (c.at > at) break; t = c.tones; } return t; }

function make() {
  if (ac) return; const AC = window.AudioContext || window.webkitAudioContext;
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { /* 아이폰 무음 스위치가 켜져 있어도 노래가 나오게 한다. 없는 기기는 그대로 둔다 */ }
  try { ac = new AC({ sampleRate: RATE, latencyHint: 'playback' }); } catch { ac = new AC(); }
  master = ac.createGain(); master.gain.value = on ? 1 : 0; master.connect(ac.destination);
  fx = ac.createGain(); fx.gain.value = .6; fx.connect(master); const wet = ac.createConvolver(), g = ac.createGain(); wet.buffer = buffer(...waves().room); g.gain.value = .3; fx.connect(wet); wet.connect(g); g.connect(master);
  ac.onstatechange = () => { lay(); sound.changed(); }; timer = setInterval(lay, 200);
}
/** iOS 16 이하는 소리 없는 파일을 함께 틀어야 무음 스위치를 지나간다 */
function quiet(play) {
  if (navigator.audioSession || !/iP(hone|ad|od)/.test(navigator.userAgent)) return;
  if (!still) { const n = 4000, b = new Uint8Array(44 + n).fill(128), v = new DataView(b.buffer), w = (s, i) => { for (const c of s) b[i++] = c.charCodeAt(0); }; w('RIFF', 0); v.setUint32(4, 36 + n, true); w('WAVEfmt ', 8); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); w('data', 36); v.setUint32(40, n, true); still = new Audio(URL.createObjectURL(new Blob([b], { type: 'audio/wav' }))); still.loop = true; still.setAttribute('playsinline', ''); }
  if (play) still.play()?.catch?.(() => {}); else still.pause();
}
function pluck(m, at, vol) { const f = 440 * 2 ** ((m - 69) / 12); for (const [k, a, d] of [[1, 1, 2.2], [3.01, .28, .9], [6.2, .1, .35]]) { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f * k; g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vol * a, at + .004); g.gain.exponentialRampToValueAtTime(1e-4, at + d); o.connect(g); g.connect(fx); o.start(at); o.stop(at + d); } }

export const sound = {
  gaps: 0, /* 노래가 제때 이어지지 못한 횟수 */ changed() {}, get on() { return on; }, get playing() { return on && ac?.state === 'running'; },
  prepare() { sheet ??= score(); waves(); sing(); },
  /** 손이 닿은 순간에 부른다. 브라우저는 그 전에는 소리를 막는다 */
  start() { if (!on || document.hidden || this.playing) return; try { this.prepare(); make(); clearTimeout(hush); quiet(true); ac.resume()?.catch?.(() => {}); lay(); } catch (e) { console.info('소리를 낼 수 없음', e?.message); } },
  toggle() {
    on = !this.playing; clearTimeout(hush); if (on) this.start(); if (!ac) return; master.gain.cancelScheduledValues(ac.currentTime); master.gain.setTargetAtTime(on ? 1 : 0, ac.currentTime, .08);
    if (!on) hush = setTimeout(() => { quiet(false); ac.suspend()?.catch?.(() => {}); }, 500); this.changed();
  },
  paper() { try { this.start(); if (!on || !ac) return; const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = buffer(waves().paper); f.type = 'bandpass'; f.frequency.value = 2600; f.Q.value = .6; g.gain.value = .22; s.connect(f); f.connect(g); g.connect(fx); s.start(); } catch { /* 소리가 없어도 카드는 열린다 */ } },
  bloom(id) {
    if (!this.playing) return;
    try {
      const chord = tones(), keys = [];
      for (let n=69; n<=91; n++) if (chord.includes(n%12)) keys.push(n);
      const order = id===2 ? [2,4,1,3] : id===5 ? [3,1,4,2] : [0,1,3,4];
      order.forEach((k,i)=>pluck(keys[k],ac.currentTime+[.01,.16,.47,.86][i],.052-i*.006));
    } catch { /* 소리가 없어도 편지는 열린다 */ }
  },
  /** 글이 드러나는 순간의 종소리. 지금 울리는 화음에 맞춘다 */
  chime() { try { if (!this.playing) return; const t = tones(), at = ac.currentTime + .01; for (let m = 72, i = 0; i < 8; m++) if (t.includes(m % 12)) { pluck(m, at + i * .05, .1 - i * .007); i++; } } catch { /* 위와 같다 */ } },
  /** 지금 스피커로 나가는 소리의 크기 */
  level() { if (ac?.state !== 'running') return 0; if (!meter) { meter = ac.createAnalyser(); meter.fftSize = 8192; master.connect(meter); } const d = new Float32Array(8192); meter.getFloatTimeDomainData(d); return Math.sqrt(d.reduce((s, v) => s + v * v, 0) / d.length); }
};
const wake = e => { if (!on || sound.playing || e?.target?.closest?.('#mute') || navigator.userActivation && !navigator.userActivation.isActive) return; sound.start(); };
for (const t of ['pointerup', 'touchend', 'mousedown', 'click', 'keydown']) document.addEventListener(t, wake, { capture: true, passive: true });
const back = () => { if (!ac) return; if (document.hidden) { quiet(false); ac.suspend()?.catch?.(() => {}); } else if (on) sound.start(); };
document.addEventListener('visibilitychange', back); addEventListener('pageshow', back);
