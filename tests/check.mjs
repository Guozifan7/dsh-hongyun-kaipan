/**
 * Offline contract checks for 红运开盘.
 * Run inside DSH's bundled runtime (Electron with ELECTRON_RUN_AS_NODE=1) or
 * any Node 20+ runtime:
 *   node tests/check.mjs
 */
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import vm from 'node:vm'
import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8')
const readJson = rel => JSON.parse(read(rel))
const pkg = readJson('package.json')
let checks = 0
function check(name, fn) {
  fn()
  checks += 1
  console.log('ok ' + checks + ' - ' + name)
}

check('manifest: local bundle shape, exports and files', () => {
  assert.equal(pkg.name, 'dsh-hongyun-kaipan')
  assert.equal(pkg.type, 'module')
  assert.equal(pkg.dsh.bundle.patch, './cordis.patch.yml')
  assert.equal(pkg.dsh.client.platform, 'web')
  assert.equal(pkg.dsh.client.immediately, true)
  assert.ok(pkg.dsh.client.inject.includes('@deepseek-ai/dsh-client-ui-theme'))
  assert.equal(pkg.exports['./client'], './client.js')
  assert.equal(pkg.exports['./icon'], './icon.svg')
  assert.equal(pkg.exports['./locale/*.json'], './locale/*.json')
  assert.match(pkg.engines.dsh, /^\^\d+\.\d+\.\d+/)
  for (const file of ['index.js', 'client.js', 'cordis.patch.yml', 'icon.svg', 'README.md', 'LICENSE']) {
    assert.ok(fs.existsSync(path.join(root, file)), 'missing ' + file)
  }
  assert.match(read('cordis.patch.yml'), /id:\s*hongyun-kaipan/)
  assert.match(read('cordis.patch.yml'), /name:\s*dsh-hongyun-kaipan/)
})

check('host: pure empty apply, no model or network capability', () => {
  const host = read('index.js')
  assert.match(host, /export function apply\(\) \{\}/)
  const hostCode = host.replace(/\/\*[\s\S]*?\*\//g, '')
  assert.doesNotMatch(hostCode, /\b(fetch|http|tools|systemPrompt|inject)\b/)
})

check('icon and preview artwork: self-contained SVG constraints', () => {
  const icon = read('icon.svg')
  assert.match(icon, /<svg[^>]*width="36"[^>]*height="36"[^>]*viewBox="0 0 36 36"/)
  for (const svg of [icon, read('docs/preview.svg')]) {
    assert.ok(Buffer.byteLength(svg) < 1024 * 1024)
    assert.doesNotMatch(svg, /<(script|style|image|foreignObject|text|animate|set)\b/i)
    assert.doesNotMatch(svg, /\son[a-z]+\s*=/i)
    assert.doesNotMatch(svg, /href\s*=\s*["']https?:/i)
  }
  assert.match(read('docs/preview.svg'), /width="640"\s+height="300"\s+viewBox="0 0 640 300"/)
  assert.ok(Buffer.byteLength(icon) < 256 * 1024)
})

check('detail documents: one image line per locale, image exists', () => {
  for (const [locale, doc] of [['zh', 'docs/DETAIL.zh.md'], ['en', 'docs/DETAIL.md']]) {
    const meta = readJson(`locale/${locale}.json`).meta
    assert.equal(meta.detail, doc)
    assert.ok(meta.title.length > 4 && meta.description.length > 20)
    const lines = read(doc).trim().split(/\r?\n/)
    assert.equal(lines.length, 1)
    const m = /^!\[[^\]]+\]\(([^)]+)\)$/.exec(lines[0])
    assert.ok(m, 'detail doc must be a single image line')
    assert.ok(fs.existsSync(path.join(root, 'docs', m[1])))
    assert.ok(meta.title.includes(locale === 'zh' ? '金牛涨停' : 'Golden Bull'))
    assert.ok(meta.description.includes(locale === 'zh' ? '设置 → 常规' : 'Settings → General'))
  }
})

let captured
const fakeReact = {
  createElement() { return null },
  useSyncExternalStore() { return { open: false, round: 0 } },
  useState(value) { return [value, () => {}] },
  useRef(value) { return { current: value } },
  useCallback(fn) { return fn },
  useEffect() {},
}
const sandbox = {
  window: { __ModuleLoader__: { load(definition) { captured = definition } } },
  console,
}
new vm.Script(read('client.js'), { filename: 'client.js' }).runInNewContext(sandbox)
const definition = captured.factory(name => {
  assert.equal(name, 'react')
  return fakeReact
})

const state = { layers: [], locales: [], registrations: [], effects: [], disposers: [] }
const fakeCtx = {
  effect(fn) { state.effects.push(fn); const dispose = fn(); if (typeof dispose === 'function') state.disposers.push(dispose); return dispose },
  theme: {
    overrideTokens(source, tokens) {
      state.layers.push({ source, tokens })
      return () => {}
    },
  },
  locale: {
    register(ns, dicts) {
      state.locales.push({ ns, dicts })
      return () => {}
    },
  },
  slots: {
    inject(key, callback) { return callback() },
    register(options, component) {
      const registration = { options, component }
      state.registrations.push(registration)
      return () => {}
    },
  },
}
definition.apply(fakeCtx)

check('client module: package id, inject list, disposable layer and locale', () => {
  assert.equal(captured.id, pkg.name)
  assert.deepEqual(Array.from(definition.inject), ['slots', 'theme', 'locale'])
  assert.equal(state.layers.length, 1)
  assert.equal(state.layers[0].source, pkg.name)
  assert.equal(state.locales.length, 1)
  assert.equal(state.locales[0].ns, 'skin.hongyun-kaipan')
  assert.deepEqual(Object.keys(state.locales[0].dicts).sort(), ['en', 'zh'])
  assert.equal(state.registrations.length, 4, 'overlay + settings + two brand marks')
  assert.equal(state.disposers.length, 3, 'theme layer, locale dictionaries and style owner each return a disposer')
})

check('theme tokens: complete light/dark pairs and official token names', () => {
  const tokens = state.layers[0].tokens
  const names = Object.keys(tokens)
  assert.ok(names.length >= 100, 'broad semantic coverage, got ' + names.length)
  for (const name of names) {
    assert.match(name, /^--dsw-(alias|specific)-[a-z0-9-]+$/, name)
    assert.equal(typeof tokens[name].light, 'string', name + ' light')
    assert.equal(typeof tokens[name].dark, 'string', name + ' dark')
    assert.ok(tokens[name].light.length > 1 && tokens[name].dark.length > 1, name)
  }
  let officialThemeCss = ''
  try {
    const req = createRequire(import.meta.url)
    const themePkg = req.resolve('@deepseek-ai/dsh-client-ui-theme/package.json', { paths: [process.env.DSH_INSTALL_DIR || ''] })
    const stylesDir = path.join(path.dirname(themePkg), 'src', 'styles')
    officialThemeCss = fs.readdirSync(stylesDir).filter(f => f.endsWith('.css')).map(f => fs.readFileSync(path.join(stylesDir, f), 'utf8')).join('\n')
  } catch (error) {
    console.log('  (official theme CSS not resolvable outside DSH; token-name check skipped)')
  }
  if (officialThemeCss) {
    const known = new Set(officialThemeCss.match(/--dsw-(?:alias|specific)-[a-z0-9-]+/g) || [])
    // Declared by the live Client composition (reported by cordis_inspect
    // Theme.listTokens); its owner stylesheet lives outside ui-theme.
    known.add('--dsw-specific-sidebar-nav-item-hover')
    const missing = names.filter(name => !known.has(name))
    assert.deepEqual(missing, [], 'tokens unknown to installed @deepseek-ai/dsh-client-ui-theme')
  }
})

function rgb(value) {
  const m = /^#([0-9a-f]{6})$/i.exec(value)
  if (m) {
    const n = parseInt(m[1], 16)
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
  }
  const r = /^rgba?\((\d+),\s*(\d+),\s*(\d+)/i.exec(value)
  if (r) return [Number(r[1]), Number(r[2]), Number(r[3])]
  throw new Error('not an opaque colour: ' + value)
}
function luminance(rgbValue) {
  const c = rgbValue.map(v => {
    const s = v / 255
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
}
function contrast(fg, bg) {
  const a = luminance(rgb(fg))
  const b = luminance(rgb(bg))
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
}

check('theme contrast: readable text and buttons in both modes', () => {
  const tokens = state.layers[0].tokens
  const get = (name, mode) => tokens[name][mode]
  const pairs = [
    ['label-primary / base', '--dsw-alias-label-primary', '--dsw-alias-bg-base', 7],
    ['label-secondary / base', '--dsw-alias-label-secondary', '--dsw-alias-bg-base', 4.5],
    ['label-tertiary / base', '--dsw-alias-label-tertiary', '--dsw-alias-bg-base', 4.2],
    ['label-primary / layer-2', '--dsw-alias-label-primary', '--dsw-alias-bg-layer-2', 7],
    ['label-primary / sidebar', '--dsw-alias-label-primary', '--dsw-specific-sidebar-fill', 7],
    ['label-secondary / sidebar', '--dsw-alias-label-secondary', '--dsw-specific-sidebar-fill', 4.5],
    ['label-tertiary / sidebar', '--dsw-alias-label-tertiary', '--dsw-specific-sidebar-fill', 3.8],
    ['label-primary / input', '--dsw-alias-label-primary', '--dsw-specific-input-major', 7],
    ['label-secondary / card', '--dsw-alias-label-secondary', '--dsw-alias-card-fill', 4.5],
    ['button label / primary fill', '--dsw-alias-label-on-color', '--dsw-alias-button-primary-fill', 4.5],
    ['link / base', '--dsw-alias-link', '--dsw-alias-bg-base', 4.5],
    ['label-primary / bubble', '--dsw-alias-label-primary', '--dsw-specific-bubble', 4.5],
  ]
  for (const mode of ['light', 'dark']) {
    for (const [label, fg, bg, min] of pairs) {
      const ratio = contrast(get(fg, mode), get(bg, mode))
      console.log(`    ${mode.padEnd(5)} ${label.padEnd(31)} ${ratio.toFixed(2)}:1 (min ${min})`)
      assert.ok(ratio >= min, `${mode} ${label} is ${ratio.toFixed(2)}:1, expected >= ${min}`)
    }
  }
})

check('styles: owned classes, balanced blocks, durations in sync', () => {
  const css = requireCss()
  let depth = 0
  for (const ch of css.replace(/\/\*[\s\S]*?\*\//g, '')) {
    if (ch === '{') depth += 1
    if (ch === '}') depth -= 1
    assert.ok(depth >= 0, 'unbalanced closing brace')
  }
  assert.equal(depth, 0, 'balanced CSS blocks')
  assert.doesNotMatch(css, /inset-top\s*:/)
  assert.doesNotMatch(css, /@import\b|@font-face\b|url\(\s*["']?https?:/i)
  assert.doesNotMatch(read('client.js'), /\b(fetch|XMLHttpRequest|WebSocket|localStorage|sessionStorage)\b/)
  assert.match(css, /@keyframes hy-intro-out/)
  assert.match(css, /prefers-reduced-motion:\s*reduce/)
  // JS schedules the fade slightly before the CSS exit finishes; the overlay
  // unmounts only after the stated total. Keep those numbers in sync.
  const client = read('client.js')
  assert.match(client, /INTRO_FADE_AT = 3400/)
  assert.match(client, /INTRO_TOTAL = 4000/)
  assert.match(client, /animation:\s*hy-intro-out 0\.56s/)
  assert.match(client, /const DocumentPortal = useDocumentPortal\(\)/)
})

function requireCss() {
  // apply() skips the style effect without a DOM; provide a tiny document so
  // the real CSS string can be captured and inspected.
  const savedDocument = sandbox.document
  const styleNodes = []
  sandbox.document = {
    createElement(tag) { return { tag, dataset: {}, textContent: '', remove() {} } },
    head: { appendChild(node) { styleNodes.push(node) } },
  }
  const dispose = state.effects[2]()
  assert.equal(typeof dispose, 'function')
  dispose()
  if (savedDocument === undefined) delete sandbox.document
  else sandbox.document = savedDocument
  assert.equal(styleNodes.length, 1)
  return styleNodes[0].textContent
}

check('slots: overlay, settings replay and brand marks', () => {
  const byName = new Map(state.registrations.map(r => [r.options.name, r]))
  assert.equal(byName.get('shell.overlay').options.id, 'hongyun-kaipan.intro')
  assert.equal(byName.get('shell.overlay').options.locale, 'skin.hongyun-kaipan')
  assert.equal(byName.get('settings.general.item').options.id, 'hongyun-kaipan')
  assert.equal(byName.get('sidebar.brand.mark').options.priority, -1)
  assert.equal(byName.get('conversation.hero.brand.mark').options.priority, undefined)
})

check('locales: matching, non-empty UI dictionaries', () => {
  const { zh, en } = state.locales[0].dicts
  assert.deepEqual(Object.keys(zh).sort(), Object.keys(en).sort())
  for (const key of Object.keys(zh)) {
    assert.ok(zh[key].trim().length > 0, 'zh.' + key)
    assert.ok(en[key].trim().length > 0, 'en.' + key)
  }
  assert.equal(zh.title, '涨停！')
  assert.equal(en.title, 'LIMIT UP!')
  for (const dict of [zh, en]) assert.ok(dict.introLabel.toUpperCase().includes(dict.title))
})

console.log(`\n${checks} checks passed.`)

