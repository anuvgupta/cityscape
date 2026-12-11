import { createRequire } from 'module';
import fs from 'fs';
const require = createRequire('/opt/node22/lib/node_modules/');
const { chromium } = require('playwright');
const v = process.argv[2] || 'v1';
const only = process.argv[3] || 'both';
const dir = '/tmp/claude-0/s/136523097188/scratchpad/';
const WT = '/home/user/cityscape/.claude/worktrees/wf_f5be3d70-bb5-6/index.html';
let browser;
try { browser = await chromium.launch({ args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); }
catch (e) { browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--no-sandbox'] }); }

const views = {
  orbit: null,
  mid: [[95, 70, 120], [0, 35, 0]],
  board: 'board',
  lane: 'lane',
  slum: 'slum',
};
async function shoot(tag, withSky) {
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  page.on('console', m => { if ((m.type() === 'error' || m.type() === 'warning') && !/ReadPixels|useProgram/.test(m.text())) console.log(tag, 'console:', m.text().slice(0, 600)); });
  page.on('pageerror', e => console.log(tag, 'pageerror:', e.message));
  await page.route('https://cdnjs.cloudflare.com/**three.module.min.js', r => r.fulfill({ path: dir + 'three-local/node_modules/three/build/three.module.min.js', contentType: 'application/javascript' }));
  if (withSky) {
    await page.route('http://127.0.0.1:8015/', r => {
      let html = fs.readFileSync(WT, 'utf8');
      const sky = fs.readFileSync(dir + 'sky-module.js', 'utf8');
      html = html.replace('    // ========== BEGIN ENTITIES MODULE', sky + '\n    // ========== BEGIN ENTITIES MODULE');
      r.fulfill({ body: html, contentType: 'text/html' });
    });
  }
  await page.goto('http://127.0.0.1:8015/');
  await page.waitForTimeout(4000);
  console.log(tag, JSON.stringify(await page.evaluate(() => window.__cityscapeEntities && window.__cityscapeEntities.stats)));
  for (const [name, cam] of Object.entries(views)) {
    if (cam === 'board' || cam === 'lane' || cam === 'slum') {
      await page.evaluate((kind) => {
        const E = window.__cityscapeEntities, c = E._dbg.camera;
        if (kind === 'slum') {
          const sl = E.stats.slum; c.position.set(sl.x + 30, 16, sl.z + 30); c.lookAt(sl.x, 2, sl.z);
        } else if (kind === 'board') {
          const b = E._boards.slice().sort((u, v) => u.y - v.y)[Math.floor(E._boards.length / 2)];
          c.position.set(b.x + b.nx * 38 + b.nz * 14, b.y + 4, b.z + b.nz * 38 + b.nx * 14); c.lookAt(b.x, b.y, b.z);
        } else {
          E.paused = true;
          const k = E._bikes.slice().sort((u, v) => v.now.u - u.now.u)[0];
          const n = k.now;
          c.position.set(n.x - n.fx * 16 + n.fz * 2.0, 4.5, n.z - n.fz * 16 - n.fx * 2.0); c.lookAt(n.x + n.fx * 30, 3, n.z + n.fz * 30);
        }
      }, cam);
      await page.waitForTimeout(1500);
    } else if (cam) {
      await page.evaluate((cam) => { const c = window.__cityscapeEntities._dbg.camera; c.position.set(...cam[0]); c.lookAt(...cam[1]); }, cam);
      await page.waitForTimeout(1500);
    }
    await page.screenshot({ path: `${dir}build-entities-${v}${tag}-${name}.png` });
  }
  await page.close();
}
if (only !== 'night') await shoot('', false);
if (only !== 'raw') await shoot('-night', true);
await browser.close();
