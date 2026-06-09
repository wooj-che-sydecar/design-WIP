/**
 * Token export → Figma (Tokens Studio for Figma).
 * Parses the primitive custom properties from src/tokens.css (everything in
 * :root above the Semantic section) and writes two files:
 *   design/figma-primitives.json  — color, space, radius, type primitives, shadow
 *   design/figma-typography.json  — composite text styles (GT America + Gestura)
 *
 *   node scripts/tokens-to-figma.mjs                 # Tokens Studio format (default)
 *   node scripts/tokens-to-figma.mjs --format dtcg   # W3C DTCG ($type/$value); primitives only
 *   node scripts/tokens-to-figma.mjs --shadows       # also emit elevation/stroke shadows
 *
 * Re-run after editing tokens.css to keep Figma in sync.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const argv = process.argv.slice(2);
const DTCG = argv.includes('--format') && argv[argv.indexOf('--format') + 1] === 'dtcg';
const SHADOWS = argv.includes('--shadows');

const SRC = fileURLToPath(new URL('../src/tokens.css', import.meta.url));
const OUT_DIR = fileURLToPath(new URL('../design/', import.meta.url));
const OUT = fileURLToPath(new URL('../design/figma-primitives.json', import.meta.url));
const OUT_TYPE = fileURLToPath(new URL('../design/figma-typography.json', import.meta.url));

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

// Resolve a CSS font-family value to a single Figma-ready family name: follow
// var(--x) references, then take the first family and strip quotes/fallbacks.
// (A multi-family stack or an unresolved var() is an invalid Figma text style.)
const fontVar = new Map(vars.filter(v => v.name.startsWith('font-')).map(v => [v.name, v.value]));
const primaryFamily = raw => {
  const m = raw.trim().match(/^var\(--([\w-]+)\)$/);
  return m ? primaryFamily(fontVar.get(m[1]) ?? '')
           : (raw.split(',')[0] || '').trim().replace(/^["']|["']$/g, '');
};

// Composite type ramps → Figma text styles. Size/line-height/tracking are shared
// (the loose fontSize/lineHeight/letterSpacing tokens); these tables add the
// per-step family + weight that live in the CSS utility classes, not the
// primitives. Weights: body steps Regular(400), everything else Medium(500).
// Display renders Bold in-app (CSS 600→700) but the Figma text style is
// intentionally Medium. Gestura is Regular(400) throughout — it has no 500 face.
const GT_WEIGHT = {
  'display-lg': 'medium', 'display': 'medium',
  h1: 'medium', h2: 'medium', h3: 'medium', h4: 'medium', h5: 'medium', h6: 'medium',
  'body-lg': 'regular', body: 'regular', 'body-sm': 'regular', 'body-xs': 'regular',
  caption: 'medium', micro: 'medium',
};
const GESTURA_FAMILY = {
  'display-lg': 'gestura-display', 'display': 'gestura-display',
  h1: 'gestura-headline', h2: 'gestura-headline', h3: 'gestura-headline',
  h4: 'gestura-headline', h5: 'gestura-headline', h6: 'gestura-headline',
  'body-lg': 'gestura-text', body: 'gestura-text',
};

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
  } else if (name === 'white' || name === 'black') {
    tokens.push({ path: ['color', 'base', name], cat: 'color', raw: value });
  } else {
    unknown.push(name);
  }
}

/* Font sizes by ramp key — used to normalize px line-heights into ratios. */
const sizePx = Object.fromEntries(
  tokens.filter(t => t.cat === 'fontSize').map(t => [t.path.at(-1), parseFloat(t.raw)])
);
// Line-height source is mixed: px for display-lg..body-xs, unitless for
// caption/micro. Normalize both to a unitless multiplier (portable across sizes).
const lhRatio = (key, raw) =>
  raw.endsWith('px') ? +(parseFloat(raw) / sizePx[key]).toFixed(4) : parseFloat(raw);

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

function tsValue(cat, raw, key) {
  switch (cat) {
    case 'color': return raw;
    case 'fontFamily': return primaryFamily(raw);
    case 'spacing': case 'borderRadius': case 'fontSize': return px(raw);
    case 'lineHeight': return pct(lhRatio(key, raw));
    case 'letterSpacing': return pct(parseFloat(raw));
    case 'boxShadow': return one(shadowLayers(raw).map(l =>
      ({ x: l.x, y: l.y, blur: l.blur, spread: l.spread, color: l.color, type: l.inset ? 'innerShadow' : 'dropShadow' })));
  }
}

function dtcgValue(cat, raw, key) {
  switch (cat) {
    case 'color': return raw;
    case 'fontFamily': return primaryFamily(raw);
    case 'spacing': case 'borderRadius': case 'fontSize': return toPx(px(raw));
    case 'lineHeight': return lhRatio(key, raw);  // normalized unitless multiplier
    case 'letterSpacing': return raw;           // keep em
    case 'boxShadow': return one(shadowLayers(raw).map(l =>
      ({ color: l.color, offsetX: toPx(l.x), offsetY: toPx(l.y), blur: toPx(l.blur), spread: toPx(l.spread), inset: l.inset })));
  }
}

/* ── Build nested output under a single `primitives` set ────────────────── */
const root = {};
for (const { path, cat, raw } of tokens) {
  const leaf = DTCG
    ? { $type: DTCG_TYPE[cat], $value: dtcgValue(cat, raw, path.at(-1)) }
    : { value: tsValue(cat, raw, path.at(-1)), type: TS_TYPE[cat] };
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
// Guard the bug class that broke the typography import: a fontFamily value must
// be a single Figma-ready name, never a var() reference or a multi-family stack.
for (const [name, leaf] of Object.entries(root.fontFamily || {})) {
  const v = DTCG ? leaf.$value : leaf.value;
  if (/var\(|,/.test(v)) {
    console.error(`FAIL: fontFamily.${name} is not a single family → ${v}`);
    process.exit(1);
  }
}

mkdirSync(OUT_DIR, { recursive: true });
const out = DTCG
  ? { primitives: root }
  : { $metadata: { tokenSetOrder: ['primitives'] }, primitives: root };
writeFileSync(OUT, JSON.stringify(out, null, 2) + '\n');

const counts = tokens.reduce((a, t) => ((a[t.cat] = (a[t.cat] || 0) + 1), a), {});
console.log(`✓ ${tokens.length} primitive tokens → design/figma-primitives.json`);
console.log(`  ${Object.entries(counts).map(([k, v]) => `${k} ${v}`).join(' · ')}`);
if (skipped.length) console.log(`  skipped ${skipped.length} shadow token${skipped.length > 1 ? 's' : ''}${SHADOWS ? '' : ' — pass --shadows to include'}`);

/* ── Typescale → self-contained Tokens Studio set of composite text styles ──
   Two ramps (GT America + Gestura) that map 1:1 to Figma text styles. Skipped
   for DTCG (no native composite-typography primitive). Self-contained — every
   {ref} resolves within this file, otherwise Tokens Studio errors on import. */
if (!DTCG) {
  const fam = key => primaryFamily(tokens.find(t => t.cat === 'fontFamily' && t.path.at(-1) === key).raw);
  const ts = {
    fontFamily: {
      'gt-america':       { value: fam('gt-america'),       type: 'fontFamilies' },
      'gestura-display':  { value: fam('gestura-display'),  type: 'fontFamilies' },
      'gestura-headline': { value: fam('gestura-headline'), type: 'fontFamilies' },
      'gestura-text':     { value: fam('gestura-text'),     type: 'fontFamilies' },
      mono:               { value: fam('mono'),             type: 'fontFamilies' },
    },
    fontWeight: {
      regular: { value: '400', type: 'fontWeights' },
      medium:  { value: '500', type: 'fontWeights' },
      bold:    { value: '700', type: 'fontWeights' },
    },
    fontSize: {}, lineHeight: {}, letterSpacing: {},
  };
  // Copy the loose ramps in so the composite references resolve inside this set.
  for (const t of tokens) {
    const k = t.path.at(-1);
    if (t.cat === 'fontSize')      ts.fontSize[k]      = { value: tsValue('fontSize', t.raw), type: 'fontSizes' };
    if (t.cat === 'lineHeight')    ts.lineHeight[k]    = { value: tsValue('lineHeight', t.raw, k), type: 'lineHeights' };
    if (t.cat === 'letterSpacing') ts.letterSpacing[k] = { value: tsValue('letterSpacing', t.raw), type: 'letterSpacing' };
  }
  const tracking = new Set(Object.keys(ts.letterSpacing));
  const compose = (famKey, weightKey, step) => {
    const v = {
      fontFamily: `{fontFamily.${famKey}}`,
      fontWeight: `{fontWeight.${weightKey}}`,
      fontSize: `{fontSize.${step}}`,
      lineHeight: `{lineHeight.${step}}`,
    };
    if (tracking.has(step)) v.letterSpacing = `{letterSpacing.${step}}`;
    return { value: v, type: 'typography' };
  };
  ts['gt-america'] = {};
  for (const step of Object.keys(ts.fontSize)) ts['gt-america'][step] = compose('gt-america', GT_WEIGHT[step], step);
  ts.gestura = {};
  for (const step of Object.keys(GESTURA_FAMILY)) ts.gestura[step] = compose(GESTURA_FAMILY[step], 'regular', step);

  // Every {group.key} reference must resolve to a token in this set.
  const resolves = ref => { const [g, k] = ref.slice(1, -1).split('.'); return ts[g] && ts[g][k]; };
  for (const group of ['gt-america', 'gestura']) {
    for (const [step, leaf] of Object.entries(ts[group])) {
      for (const ref of Object.values(leaf.value)) {
        if (!resolves(ref)) { console.error(`FAIL: ${group}.${step} → unresolved reference ${ref}`); process.exit(1); }
      }
    }
  }

  writeFileSync(OUT_TYPE, JSON.stringify({ $metadata: { tokenSetOrder: ['typescale'] }, typescale: ts }, null, 2) + '\n');
  console.log(`✓ typescale → design/figma-typography.json`);
  console.log(`  GT America ${Object.keys(ts['gt-america']).length} · Gestura ${Object.keys(ts.gestura).length} text styles · 5 families · 3 weights`);
}

console.log(`  format: ${DTCG ? 'W3C DTCG' : 'Tokens Studio'}`);
console.log('PASS');
