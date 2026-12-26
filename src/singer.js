// 다른 갈래(Worker)에서 노래를 만들어 보낸다. 장면이 바빠도 노래가 끊기지 않는다
import { player } from './song.js';
const p = player();
onmessage = e => { const [l, r] = p.take(e.data); postMessage([l, r], [l.buffer, r.buffer]); };
