/* Shared by the checks: opens the page in a phone-size browser, starts the practice company, signs somebody in. */
const { chromium } = require('playwright'), fs = require('fs'), os = require('os'), path = require('path');
const NEW = path.resolve(__dirname, '../..'), ROOT = path.resolve(NEW, '..');
const open = async (o = {}) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'aiec-new-')), c = await chromium.launchPersistentContext(dir, { viewport: { width: o.w || 390, height: o.h || 844 }, isMobile: !o.desk, hasTouch: !o.desk, permissions: ['geolocation'], geolocation: { latitude: 18.52, longitude: 73.85 } });
  await c.route(/^https?:\/\/(?!localhost)/, r => r.abort('internetdisconnected'));
  const p = c.pages()[0] || await c.newPage(), err = []; p.on('pageerror', e => err.push(e.message + ' ' + (e.stack || '').split('\n')[1])); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  return { p, c, err, end: async () => { await c.close(); fs.rmSync(dir, { recursive: true, force: true }); } };
};
const ready = p => p.waitForFunction(() => typeof App !== 'undefined' && App.route && App.route.name !== 'boot', null, { timeout: 20000 });
/* "waitForFunction" does not wait for a promise, so this asks again and again */
const till = async (p, f, a, ms = 30000) => { for (const t = Date.now(); Date.now() - t < ms;) { if (await p.evaluate(f, a)) return true; await p.waitForTimeout(250); } return false; };
const practice = async p => { await p.evaluate(async () => { App.set.devNoInstallGate = App.set.introDone = true; await saveSettings(); await enterPractice(); }); await till(p, () => !!(S && S.org) && Object.keys(S.projects).length > 5); await p.waitForTimeout(1500); };
const as = (p, who, lang) => p.evaluate(async ([who, lang]) => { LANG = App.set.lang = lang; App.set.guide = false; App.set.perms = true; loginAs(S.users[who]); go('home', {}, { replace: true }); }, [who, lang]);
module.exports = { open, ready, till, practice, as, NEW, ROOT };
