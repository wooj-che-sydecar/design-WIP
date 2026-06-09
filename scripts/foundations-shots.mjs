/**
 * Foundations specimen screenshots.
 * Boots Vite and captures the five foundations pages (color, typography,
 * spacing, radii, elevation) in light + dark, clipped to the page frame, into
 * design/foundations/. Unlike the full ds-smoke run, this is a focused set that
 * is committed alongside design/figma-primitives.json so it travels with the
 * token export.
 *
 *   node scripts/foundations-shots.mjs
 *
 * Requires the `playwright` dev dependency (already installed). Chromium must
 * be available — run `npx playwright install chromium` once if it is missing.
 */
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const PORT = 5180;
const BASE = `http://localhost:${PORT}`;
const OUT = fileURLToPath(new URL('../design/foundations/', import.meta.url));

// [hash route, data-ds-frame title (= route.title), output basename]
const PAGES = [
  ['/foundations/color',      'Color',      'color'],
  ['/foundations/typography', 'Typography', 'typography'],
  ['/foundations/spacing',    'Spacing',    'spacing'],
  ['/foundations/radii',      'Radii',      'radii'],
  ['/foundations/elevation',  'Elevation',  'elevation'],
];
const THEMES = ['light', 'dark'];

async function waitForServer(url, timeout = 30000) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    try { if ((await fetch(url)).ok) return; } catch { /* not up yet */ }
    await new Promise(r => setTimeout(r, 300));
  }
  throw new Error('dev server did not start in time');
}

const server = spawn('npx', ['vite', '--port', String(PORT), '--strictPort'], {
  stdio: ['ignore', 'inherit', 'inherit'],
});

let browser;
try {
  await waitForServer(BASE);
  mkdirSync(OUT, { recursive: true });

  browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });

  let shots = 0;
  for (const [route, title, base] of PAGES) {
    for (const theme of THEMES) {
      await page.setViewportSize({ width: 1440, height: 1000 });
      await page.evaluate(t => {
        document.documentElement.setAttribute('data-theme', t);
        try { localStorage.setItem('sd-theme', t); } catch {}
      }, theme);
      await page.evaluate(p => { window.location.hash = p; }, route);
      await page.waitForTimeout(220);
      const frame = page.locator(`[data-ds-frame="${title}"]`).first();
      await frame.waitFor({ timeout: 5000 });
      // The page scrolls inside <main> (height-bound to the viewport), not the
      // window — so a clipped element screenshot only paints the initial
      // viewport. Grow the viewport to the scroll container's full content
      // height so the whole frame renders, then clip to it for a tight specimen.
      const full = await page.evaluate(() => {
        const m = document.querySelector('main');
        return m ? m.scrollHeight : document.documentElement.scrollHeight;
      });
      await page.setViewportSize({ width: 1440, height: Math.max(1000, Math.ceil(full) + 80) });
      await page.waitForTimeout(260);
      await frame.screenshot({ path: `${OUT}${base}-${theme}.png` });
      shots++;
    }
  }
  console.log(`✓ ${shots} foundations screenshots → design/foundations/`);
  console.log('PASS');
} catch (err) {
  console.error('FAIL', err);
  process.exitCode = 1;
} finally {
  if (browser) await browser.close();
  server.kill('SIGTERM');
}
