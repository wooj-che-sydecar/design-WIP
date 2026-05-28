/**
 * Design-system smoke test.
 * Boots Vite, walks every route declared in src/site/routes.js, asserts each
 * page mounted (its data-ds-frame attribute is present, or the showcase
 * sidebar is rendered), and screenshots every doc route in light + dark themes.
 *
 *   node scripts/ds-smoke.mjs
 *
 * Requires the `playwright` dev dependency (already installed). Chromium must
 * be available — run `npx playwright install chromium` once if it is missing.
 */
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const PORT = 5179;
const BASE = `http://localhost:${PORT}`;
const SHOTS = fileURLToPath(new URL('../.ds-shots/', import.meta.url));

async function waitForServer(url, timeout = 30000) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    try { if ((await fetch(url)).ok) return; } catch { /* not up yet */ }
    await new Promise(r => setTimeout(r, 300));
  }
  throw new Error('dev server did not start in time');
}

function slug(s) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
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

  const errors = [];
  page.on('pageerror', e => errors.push(`pageerror: ${e.message}`));
  page.on('console', msg => { if (msg.type() === 'error') errors.push(`console: ${msg.text()}`); });

  await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });

  // Pull the IA from the same source of truth the app uses.
  const FLAT_ROUTES = await page.evaluate(() => window.__SD_ROUTES__);
  if (!Array.isArray(FLAT_ROUTES) || !FLAT_ROUTES.length) {
    throw new Error('window.__SD_ROUTES__ was not exposed by the app');
  }

  let pass = 0;
  const fails = [];

  // Walk every route, assert it mounted. Doc routes set data-ds-frame; the
  // showcase mounts the product sidebar, so check for one of its nav items.
  for (const route of FLAT_ROUTES) {
    const target = route.showcase ? `${route.path}/dashboard` : route.path;
    await page.evaluate(p => { window.location.hash = p; }, target);
    await page.waitForTimeout(180);

    try {
      if (route.showcase) {
        await page.getByText('Dashboard', { exact: true }).first().waitFor({ timeout: 3000 });
      } else {
        await page.locator(`[data-ds-frame="${route.title}"]`).first().waitFor({ timeout: 3000 });
      }
      pass++;
    } catch (err) {
      fails.push(`${route.path} — ${err.message.split('\n')[0]}`);
    }
  }

  console.log(`✓ ${pass}/${FLAT_ROUTES.length} routes mounted`);
  if (fails.length) {
    console.log('  failures:');
    fails.forEach(f => console.log('   ✗ ' + f));
  }

  // Screenshot every doc route in light + dark. Showcase is screenshot once
  // (per subroute) because density/radius don't apply to it.
  const themes = ['light', 'dark'];
  let shots = 0;
  for (const route of FLAT_ROUTES) {
    const targets = route.showcase
      ? ['/dashboard', '/lead', '/create', '/fees', '/investor'].map(s => route.path + s)
      : [route.path];
    for (const target of targets) {
      for (const theme of themes) {
        await page.evaluate(t => {
          document.documentElement.setAttribute('data-theme', t);
          try { localStorage.setItem('sd-theme', t); } catch {}
        }, theme);
        await page.evaluate(p => { window.location.hash = p; }, target);
        await page.waitForTimeout(220);
        const file = `${slug(target || 'home')}-${theme}.png`;
        await page.screenshot({ path: `${SHOTS}${file}`, fullPage: true });
        shots++;
      }
    }
  }
  console.log(`✓ ${shots} screenshots written to .ds-shots/`);

  if (errors.length) {
    console.log('✗ console / page errors:');
    errors.forEach(e => console.log('   ' + e));
  }

  if (fails.length || errors.length) {
    console.log('FAIL');
    process.exitCode = 1;
  } else {
    console.log('PASS');
  }
} catch (err) {
  console.error('FAIL', err);
  process.exitCode = 1;
} finally {
  if (browser) await browser.close();
  server.kill('SIGTERM');
}
