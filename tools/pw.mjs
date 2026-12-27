import { createRequire } from 'module'; import { readdirSync } from 'fs'; import { homedir } from 'os';
const base = homedir() + '/Library/VibeCoding/AgentTools/playwright/';
const dir = readdirSync(base).filter(d => !d.startsWith('.')).sort().pop();
export const { chromium, webkit, firefox } = createRequire(base + dir + '/node_modules/')('playwright-core');
export const GPU = ['--enable-gpu', '--ignore-gpu-blocklist'], NOGL = ['--disable-gpu', '--disable-software-rasterizer']; // 정상, 3D 막힘
export const launch = (args = GPU) => chromium.launch({ channel: 'chrome', headless: !process.env.SHOW, args });
export const URL0 = process.env.URL0 ?? 'http://127.0.0.1:5186/';
export const local = ['localhost','127.0.0.1'].includes(new URL(URL0).hostname);

// Production deliberately does not expose window.card. These checks run in fresh,
// isolated profiles with synthetic input only. Read the active design, never list storage.
export async function design(p) {
  return p.evaluate(local => {
    if (local) return window.card.draft.room;
    if (window.card !== undefined) throw Error('Unexpected public diagnostics');
    const slot = history.state?.slot;
    if (!slot && document.querySelector('#home.on')) return null;
    if (!/^:n-[a-z0-9-]{1,42}$/.test(slot)) throw Error('Missing test draft slot');
    const item = JSON.parse(sessionStorage.getItem('pkit:1:p' + slot));
    if (item?.kind !== 'p' || !item.room) throw Error('Missing saved test design');
    return item.room;
  }, local);
}
export async function draft(p) {
  if (local) return p.evaluate(() => window.card.draft);
  const room = await design(p);
  const fields = await p.evaluate(() => Object.fromEntries(['to','from','text'].map(id => [id,document.getElementById(id).value.trim().normalize('NFC')])));
  return {...fields,room};
}
export const hasStage = p => p.evaluate(() => !!document.querySelector('#stage.on canvas'));
export const screenName = p => p.locator('#app').getAttribute('data-at');
export const PHONE = { viewport: { width: 390, height: 760 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true }, DESK = { viewport: { width: 1440, height: 810 } };
