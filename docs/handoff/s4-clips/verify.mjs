// usage: node verify.mjs clips.json outdir [ids comma] [nsamples=5] [long=960]
import { createRequire } from 'module';
import fs from 'fs';
import { sample } from './sample.mjs';
const require = createRequire('/opt/node22/lib/node_modules/');
const { chromium } = require('playwright');
const html = '/home/user/cityscape/index.html';
const all = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')).clips;
const out = process.argv[3]; const ids = process.argv[4] && process.argv[4] !== 'all' ? process.argv[4].split(',') : null;
const NS = +(process.argv[5] || 5), LONG = +(process.argv[6] || 960), SHORT = LONG * 9 / 16;
const list = ids ? ids.map(i => all.find(c => c.id === i)) : all;
const dir = '/tmp/claude-0/s/136523097188/scratchpad/';
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: LONG, height: SHORT } });
page.setDefaultTimeout(900000);
const errs = [];
page.on('console', m => { if (m.type() === 'error' && !/ReadPixels|useProgram|GPU stall/.test(m.text())) errs.push(m.text().slice(0, 300)); });
page.on('pageerror', e => errs.push('PAGEERROR ' + e.message));
await page.route('https://cdnjs.cloudflare.com/**three.module.min.js', r => r.fulfill({ path: dir + 'three-local/node_modules/three/build/three.module.min.js', contentType: 'application/javascript' }));
await page.route('http://city.local/**', r => r.fulfill({ body: fs.readFileSync(html, 'utf8'), contentType: 'text/html' }));
await page.goto('http://city.local/?quality=high', { waitUntil: 'commit', timeout: 300000 });
await page.waitForFunction(() => window.__cityCam && window.__cityProd && window.__cityCapture && window.__cityCamKit && window.__cityScenes, null, { timeout: 600000 });
await page.waitForTimeout(12000);
console.log('defaults', JSON.stringify(await page.evaluate(() => { const P = window.__cityProd; return { keys: Object.keys(P).join(','), mag: Object.fromEntries(Object.entries(window.__cityScenes.magentaBalcony.cams).map(([k, c]) => [k, c])) }; })));
for (const c of list) {
  const vp = c.aspect === '9:16' ? { width: SHORT, height: LONG } : { width: LONG, height: SHORT };
  const cur = page.viewportSize(); if (cur.width !== vp.width) { await page.setViewportSize(vp); await page.waitForTimeout(2500); }
  const t0 = Date.now();
  for (let si = 0; si < NS; si++) {
    const u = NS === 1 ? 0.5 : si / (NS - 1), s = sample(c, u), t = c.t0 + u * c.dur;
    try {
      const r = await page.evaluate(async ([c, s, t, first]) => {
        const m = window.__cityScenes.magentaBalcony, K = window.__cityCamKit, C = window.__cityCapture, D = window.__cityBloom && window.__cityBloom.dof;
        if (first) {
          C.begin({ t: t - 0.4, tod: c.tod || 'night', rain: c.rain, mist: c.mist, quality: 'high', fps: 30 });
          if (c.scene === 'magentaBalcony') { if (!m.active) m.enter(); K.set(null); K.dim(null); }
          else { if (m.active) m.exit(); K.set(c.kit || null, c.wet != null ? { wet: c.wet } : null); K.dim(c.dim || null); }
          K.handheld(c.handheld == null ? 1 : c.handheld);
          if (D) { D.focus = c.focus != null ? c.focus : null; D.aperture = c.aperture != null ? c.aperture : 1; }
        }
        const NF = 10;
        for (let i = 0; i < NF; i++) { C.frame(t - (NF - i) / 30, s.pos, s.look, s.fov); if (i % 4 === 3) await new Promise(r => setTimeout(r, 0)); }
        C.frame(t, s.pos, s.look, s.fov);
        return { url: C.grab('image/jpeg', 0.92), info: C.info() };
      }, [c, s, t, si === 0]);
      fs.writeFileSync(`${out}/${c.id}-${si}.jpg`, Buffer.from(r.url.split(',')[1], 'base64'));
      if (si === 0 || si === NS - 1) console.log(c.id, si, JSON.stringify(r.info));
    } catch (e) { errs.push(c.id + ' ' + e.message.slice(0, 300)); console.log('FAIL', c.id, e.message.slice(0, 200)); }
  }
  console.log(c.id, 'done', ((Date.now() - t0) / 1000).toFixed(0) + 's');
}
await page.evaluate(() => { const m = window.__cityScenes.magentaBalcony; if (m.active) m.exit(); const D = window.__cityBloom.dof; D.focus = null; D.aperture = 1; window.__cityCapture.end(); });
console.log('errors:', errs.length, JSON.stringify(errs.slice(0, 8)));
await browser.close();
