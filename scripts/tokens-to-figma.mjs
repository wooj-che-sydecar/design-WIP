/**
 * Primitive token export → Figma.
 * Parses the primitive custom properties from src/tokens.css (everything in
 * :root above the Semantic section) and writes a token map that the
 * "Tokens Studio for Figma" plugin imports as a `primitives` collection.
 *
 *   node scripts/tokens-to-figma.mjs                 # Tokens Studio format (default)
 *   node scripts/tokens-to-figma.mjs --format dtcg   # W3C DTCG ($type/$value)
 *   node scripts/tokens-to-figma.mjs --shadows       # also emit elevation/stroke shadows
 *
 * Re-run after editing tokens.css to keep Figma in sync. Output:
 *   design/figma-primitives.json
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const argv = process.argv.slice(2);
const DTCG = argv.includes('--format') && argv[argv.indexOf('--format') + 1] === 'dtcg';
const SHADOWS = argv.includes('--shadows');

const SRC = fileURLToPath(new URL('../src/tokens.css', import.meta.url));
const OUT_DIR = fileURLToPath(new URL('../design/', import.meta.url));
const OUT = fileURLToPath(new URL('../design/figma-primitives.json', import.meta.url));

/* ── Extract the primitives region ──────────────────────────────────────── */
// Primitives are the :root custom properties declared above the Semantic
// marker; everything below (and the [data-*] mode blocks) is left out.
const css = readFileSync(SRC, 'utf8');
const start = css.indexOf(':root');
const end = css.indexOf('/* ── Semantic');
if (start < 0 || end < 0) throw new Error('could not locate the primitives region in tokens.css');

const vars = [...css.slice(start, end).matchAll(/--([\w-]+)\s*:\s*([^;]+);/g)]
  .map(m => ({ name: m[1], value: m[2].trim() }));

/* ── Classify each var into a token category + path ─────────────────────── */
const COLOR_GROUPS = new Set(['grey', 'neutral', 'red', 'amber', 'green', 'blue', 'primary', 'brand']);

const tokens = [];   // { path: string[], cat, raw }
const skipped = [];  // intentionally left out (shadows unless --shadows)
const unknown = [];  // unclassified → hard failure, so a new prefix can't slip through

for (const { name, value } of vars) {
  const [head, ...rest] = name.split('-');
  const tail = rest.join('-');

  if (COLOR_GROUPS.has(head)) {
    tokens.push({ path: ['color', head, tail], cat: 'color', raw: value });
  } else if (head === 'space') {
    tokens.push({ path: ['space', tail], cat: 'spacing', raw: value });
  } else if (head === 'radius') {
    tokens.push({ path: ['radius', tail], cat: 'borderRadius', raw: value });
  } else if (head === 'font') {
    tokens.push({ path: ['fontFamily', tail], cat: 'fontFamily', raw: value });
  } else if (head === 't') {
    if (tail.endsWith('-lh')) tokens.push({ path: ['lineHeight', tail.slice(0, -3)], cat: 'lineHeight', raw: value });
    else if (tail.endsWith('-tr')) tokens.push({ path: ['letterSpacing', tail.slice(0, -3)], cat: 'letterSpacing', raw: value });
    else tokens.push({ path: ['fontSize', tail], cat: 'fontSize', raw: value });
  } else if (head === 'elev' || head === 'stroke') {
    if (SHADOWS && value !== 'none') tokens.push({ path: ['shadow', name], cat: 'boxShadow', raw: value });
    else skipped.push(name);
  } else {
    unknown.push(name);
  }
}

/* ── Value transforms ───────────────────────────────────────────────────── */
const px = v => v.replace('px', '').trim();                  // "16px" → "16", "0" → "0"
const pct = n => `${+(n * 100).toFixed(2)}%`;                // 1.15 → "115%", -0.015 → "-1.5%"
const toPx = v => (v === '0' ? '0px' : v.endsWith('px') ? v : `${v}px`);

function splitLayers(str) {
  // split a shadow value on commas that sit outside rgba(...) parens
  const parts = [];
  let depth = 0, cur = '';
  for (const ch of str) {
    if (ch === '(') depth++;
    else if (ch === ')') depth--;
    if (ch === ',' && depth === 0) { parts.push(cur.trim()); cur = ''; }
    else cur += ch;
  }
  if (cur.trim()) parts.push(cur.trim());
  return parts;
}

function shadowLayers(raw) {
  return splitLayers(raw).map(layer => {
    const inset = /\binset\b/.test(layer);
    let s = layer.replace(/\binset\b/, '').trim();
    const cm = s.match(/(rgba?\([^)]*\)|#[0-9a-fA-F]{3,8})\s*$/);
    const color = cm ? cm[1] : '#000000';
    if (cm) s = s.slice(0, cm.index).trim();
    const [x = '0', y = '0', blur = '0', spread = '0'] = s.split(/\s+/);
    return { inset, x: px(x), y: px(y), blur: px(blur), spread: px(spread), color };
  });
}

const one = arr => (arr.length === 1 ? arr[0] : arr);

/* ── Per-format serialization ───────────────────────────────────────────── */
const TS_TYPE = {
  color: 'color', spacing: 'spacing', borderRadius: 'borderRadius', fontFamily: 'fontFamilies',
  fontSize: 'fontSizes', lineHeight: 'lineHeights', letterSpacing: 'letterSpacing', boxShadow: 'boxShadow',
};
const DTCG_TYPE = {
  color: 'color', spacing: 'dimension', borderRadius: 'dimension', fontFamily: 'fontFamily',
  fontSize: 'dimension', lineHeight: 'number', letterSpacing: 'dimension', boxShadow: 'shadow',
};

function tsValue(cat, raw) {
  switch (cat) {
    case 'color': case 'fontFamily': return raw;
    case 'spacing': case 'borderRadius': case 'fontSize': return px(raw);
    case 'lineHeight': case 'letterSpacing': return pct(parseFloat(raw));
    case 'boxShadow': return one(shadowLayers(raw).map(l =>
      ({ x: l.x, y: l.y, blur: l.blur, spread: l.spread, color: l.color, type: l.inset ? 'innerShadow' : 'dropShadow' })));
  }
}

function dtcgValue(cat, raw) {
  switch (cat) {
    case 'color': case 'fontFamily': return raw;
    case 'spacing': case 'borderRadius': case 'fontSize': return toPx(px(raw));
    case 'lineHeight': return parseFloat(raw);  // unitless multiplier
    case 'letterSpacing': return raw;           // keep em
    case 'boxShadow': return one(shadowLayers(raw).map(l =>
      ({ color: l.color, offsetX: toPx(l.x), offsetY: toPx(l.y), blur: toPx(l.blur), spread: toPx(l.spread), inset: l.inset })));
  }
}

/* ── Build nested output under a single `primitives` set ────────────────── */
const root = {};
for (const { path, cat, raw } of tokens) {
  const leaf = DTCG
    ? { $type: DTCG_TYPE[cat], $value: dtcgValue(cat, raw) }
    : { value: tsValue(cat, raw), type: TS_TYPE[cat] };
  let node = root;
  for (let i = 0; i < path.length - 1; i++) node = node[path[i]] ??= {};
  node[path.at(-1)] = leaf;
}

/* ── Self-check, write, summarize ───────────────────────────────────────── */
if (unknown.length) {
  console.error('FAIL: unclassified primitives →', unknown.join(', '));
  process.exit(1);
}
if (!tokens.length) {
  console.error('FAIL: no primitive tokens parsed from tokens.css');
  process.exit(1);
}

mkdirSync(OUT_DIR, { recursive: true });
writeFileSync(OUT, JSON.stringify({ primitives: root }, null, 2) + '\n');

const counts = tokens.reduce((a, t) => ((a[t.cat] = (a[t.cat] || 0) + 1), a), {});
console.log(`✓ ${tokens.length} primitive tokens → design/figma-primitives.json`);
console.log(`  ${Object.entries(counts).map(([k, v]) => `${k} ${v}`).join(' · ')}`);
if (skipped.length) console.log(`  skipped ${skipped.length} shadow tokens — pass --shadows to include`);
console.log(`  format: ${DTCG ? 'W3C DTCG' : 'Tokens Studio'}`);
console.log('PASS');
