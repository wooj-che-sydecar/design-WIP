/**
 * Design-system smoke test (first automated check in this repo).
 * Boots Vite, opens the in-app design-system reference, asserts every component
 * frame renders, then screenshots each page across theme/density/radius modes.
 *
 *   node scripts/ds-smoke.mjs
 *
 * Requires the `playwright` dev dependency (already installed). Chromium must be
 * available — run `npx playwright install chromium` once if it is missing.
 */
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const PORT = 5179;
const BASE = `http://localhost:${PORT}`;
const SHOTS = fileURLToPath(new URL('../.ds-shots/', import.meta.url));

const FRAMES = ['Actions', 'Forms & inputs', 'Data display', 'Navigation', 'Containers & surfaces', 'Iconography'];
const COMBOS = [
  ['Components', 'Light', 'Balanced', 'Default'],
  ['Components', 'Dark', 'Balanced', 'Default'],
  ['Components', 'Light', 'Compact', 'Sharp'],
  ['Components', 'Light', 'Editorial', 'Rounded'],
  ['Foundations', 'Light', 'Balanced', 'Default'],
  ['Foundations', 'Dark', 'Balanced', 'Default'],
  ['Audit', 'Light', 'Balanced', 'Default'],
  ['Audit', 'Dark', 'Balanced', 'Default'],
];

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
  mkdirSync(SHOTS, { recursive: true });

  browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  await page.goto(`${BASE}/?screen=ds`, { waitUntil: 'networkidle' });

  for (const frame of FRAMES) {
    await page.getByRole('heading', { name: frame, exact: true }).first().waitFor({ timeout: 5000 });
  }
  console.log(`✓ all ${FRAMES.length} component frames present`);

  for (const [pg, theme, density, radius] of COMBOS) {
    await page.getByRole('button', { name: pg, exact: true }).click();
    await page.getByRole('button', { name: theme, exact: true }).click();
    await page.getByRole('button', { name: density, exact: true }).click();
    await page.getByRole('button', { name: radius, exact: true }).click();
    await page.waitForTimeout(250);
    const file = `${pg}-${theme}-${density}-${radius}`.toLowerCase();
    await page.screenshot({ path: `${SHOTS}${file}.png`, fullPage: true });
  }
  console.log(`✓ ${COMBOS.length} screenshots written to .ds-shots/`);
  console.log('PASS');
} catch (err) {
  console.error('FAIL', err);
  process.exitCode = 1;
} finally {
  if (browser) await browser.close();
  server.kill('SIGTERM');
}
