#!/usr/bin/env node
/**
 * Endfield theme verification (zero dependency, Node ESM).
 *
 * Usage:
 *   node scripts/verify-endfield.mjs
 *   node scripts/verify-endfield.mjs --no-color
 *
 * Exit code 1 when any FAIL is reported. WARN never fails the run.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const args = process.argv.slice(2)

let root = process.cwd()
if (!fs.existsSync(path.join(root, 'src', 'styles'))) {
  root = path.resolve(here, '..')
}

const useColor =
  !args.includes('--no-color') &&
  !('NO_COLOR' in process.env) &&
  process.env.TERM !== 'dumb'

const C = {
  reset: '\u001b[0m',
  bold: '\u001b[1m',
  dim: '\u001b[2m',
  red: '\u001b[31m',
  green: '\u001b[32m',
  yellow: '\u001b[33m',
  cyan: '\u001b[36m'
}

function paint(code, text) {
  return useColor ? `${code}${text}${C.reset}` : text
}

const results = { pass: 0, warn: 0, fail: 0 }

function pass(msg) {
  results.pass++
  console.log(`${paint(C.green, '[PASS]')} ${msg}`)
}

function warn(msg) {
  results.warn++
  console.log(`${paint(C.yellow, '[WARN]')} ${msg}`)
}

function fail(msg) {
  results.fail++
  console.log(`${paint(C.red, '[FAIL]')} ${msg}`)
}

function info(msg) {
  console.log(`${paint(C.cyan, '[INFO]')} ${msg}`)
}

function rel(p) {
  return path.relative(root, p).replace(/\\/g, '/')
}

function readText(p) {
  return fs.readFileSync(p, 'utf8').replace(/^\uFEFF/, '')
}

function exists(p) {
  try {
    return fs.statSync(p).isFile()
  } catch {
    return false
  }
}

function countOccurrences(text, needle) {
  let count = 0
  let index = 0
  while ((index = text.indexOf(needle, index)) !== -1) {
    count++
    index += needle.length
  }
  return count
}

function linesWith(text, needle, limit = 5) {
  const out = []
  const lines = text.split(/\r?\n/)
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].includes(needle)) {
      out.push(`${i + 1}: ${lines[i].trim()}`)
      if (out.length >= limit) break
    }
  }
  return out
}

function walkFiles(dir, acc = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === '.git') continue
    const p = path.join(dir, entry.name)
    if (entry.isDirectory()) walkFiles(p, acc)
    else if (/\.(vue|scss|css|js|ts|jsx|tsx|mjs)$/i.test(entry.name)) acc.push(p)
  }
  return acc
}

const HEADER = 'Endfield theme verification'
console.log(paint(C.bold, HEADER))
console.log(paint(C.dim, `project: ${root}`))
console.log(paint(C.dim, `node: ${process.version}  |  ${new Date().toISOString()}`))
console.log('')

// ---------------------------------------------------------------------------
// 1. themes.json
// ---------------------------------------------------------------------------
const themesPath = path.join(root, 'src', 'styles', 'themes.json')
let themes = null

if (!exists(themesPath)) {
  fail('src/styles/themes.json is missing')
} else {
  try {
    themes = JSON.parse(readText(themesPath))
  } catch (error) {
    fail(`src/styles/themes.json is not valid JSON: ${error.message}`)
  }
}

if (themes) {
  const endfield = themes.endfield
  const arknights = themes.arknights

  if (!endfield) {
    fail('themes.json: missing "endfield" theme')
  } else {
    pass('themes.json: "endfield" theme exists')

    if (endfield.primary && String(endfield.primary).toLowerCase() === '#fffa00') {
      pass(`themes.json: endfield.primary = ${endfield.primary}`)
    } else {
      fail(`themes.json: endfield.primary is ${JSON.stringify(endfield.primary)}, expected "#fffa00"`)
    }

    if (endfield.isDark === true) {
      pass('themes.json: endfield.isDark = true')
    } else {
      fail(`themes.json: endfield.isDark is ${JSON.stringify(endfield.isDark)}, expected true`)
    }

    if (!arknights) {
      fail('themes.json: missing "arknights" reference theme')
    } else if (!endfield.vars || typeof endfield.vars !== 'object') {
      fail('themes.json: endfield.vars is missing or not an object')
    } else if (!arknights.vars || typeof arknights.vars !== 'object') {
      fail('themes.json: arknights.vars is missing or not an object')
    } else {
      const endfieldKeys = Object.keys(endfield.vars).sort()
      const arknightsKeys = Object.keys(arknights.vars).sort()
      const onlyEndfield = endfieldKeys.filter((k) => !arknightsKeys.includes(k))
      const onlyArknights = arknightsKeys.filter((k) => !endfieldKeys.includes(k))

      if (onlyEndfield.length === 0 && onlyArknights.length === 0) {
        pass(`themes.json: endfield vars keys match arknights (${endfieldKeys.length} keys)`)
      } else {
        fail(
          `themes.json: endfield vars differ from arknights ` +
            `(+${onlyEndfield.length} / -${onlyArknights.length})`
        )
        if (onlyEndfield.length) {
          info(`  only in endfield: ${onlyEndfield.slice(0, 10).join(', ')}`)
        }
        if (onlyArknights.length) {
          info(`  missing from endfield: ${onlyArknights.slice(0, 10).join(', ')}`)
        }
      }
    }
  }
}

// ---------------------------------------------------------------------------
// 2. index.scss imports endfield.scss
// ---------------------------------------------------------------------------
const indexPath = path.join(root, 'src', 'styles', 'index.scss')
let indexText = ''
if (!exists(indexPath)) {
  fail('src/styles/index.scss is missing')
} else {
  indexText = readText(indexPath)
  if (/endfield\.scss/.test(indexText)) {
    pass('src/styles/index.scss references endfield.scss')
  } else {
    fail('src/styles/index.scss does not import endfield.scss')
  }
}

// ---------------------------------------------------------------------------
// 3. theme scss files exist and declare the selector
// ---------------------------------------------------------------------------
const selectorRe = /\[data-theme\s*=\s*(['"])endfield\1\]/

const themeFiles = [
  path.join(root, 'src', 'styles', 'endfield.scss'),
  path.join(root, 'src', 'styles', 'endfield-element.scss')
]

for (const p of themeFiles) {
  const name = rel(p)
  if (!exists(p)) {
    fail(`${name} is missing`)
    continue
  }
  const text = readText(p)
  if (selectorRe.test(text)) {
    pass(`${name} declares [data-theme='endfield']`)
  } else {
    fail(`${name} does not declare [data-theme='endfield']`)
  }
}

// ---------------------------------------------------------------------------
// 4. five key view areas reference "endfield"
// ---------------------------------------------------------------------------
const viewAreas = ['login', 'dashboard', 'pub', 'setup', 'profile']
for (const area of viewAreas) {
  const dir = path.join(root, 'src', 'views', area)
  if (!fs.existsSync(dir) || !fs.statSync(dir).isDirectory()) {
    fail(`src/views/${area} is missing`)
    continue
  }
  const matched = []
  for (const file of walkFiles(dir)) {
    try {
      if (readText(file).toLowerCase().includes('endfield')) matched.push(rel(file))
    } catch {
      /* unreadable file: ignore */
    }
  }
  if (matched.length > 0) {
    const preview = matched.slice(0, 3).join(', ')
    const suffix = matched.length > 3 ? ` (+${matched.length - 3})` : ''
    pass(`src/views/${area}: ${matched.length} file(s) reference endfield -> ${preview}${suffix}`)
  } else {
    fail(`src/views/${area}: no file references endfield`)
  }
}

// ---------------------------------------------------------------------------
// 5. scan endfield*.scss for banned / discouraged patterns
// ---------------------------------------------------------------------------
const stylesDir = path.join(root, 'src', 'styles')
let endfieldStyles = []
if (fs.existsSync(stylesDir)) {
  endfieldStyles = fs
    .readdirSync(stylesDir, { withFileTypes: true })
    .filter((e) => e.isFile() && /^endfield.*\.scss$/i.test(e.name))
    .map((e) => path.join(stylesDir, e.name))
    .sort()
}

if (endfieldStyles.length === 0) {
  fail('no src/styles/endfield*.scss files found to scan')
} else {
  info(`scanning ${endfieldStyles.length} endfield stylesheet(s): ${endfieldStyles.map(rel).join(', ')}`)
}

let total9999 = 0
let totalImport = 0
let totalBlur = 0

for (const file of endfieldStyles) {
  const name = rel(file)
  const text = readText(file)
  // 注释里会写“不要用 @import / 9999px”，扫描时先剥离注释，避免误报。
  const code = text
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/(^|[^:])\/\/.*$/gm, '$1')

  const count9999 = countOccurrences(code, '9999px')
  const countImport = countOccurrences(code, '@import')
  const countBlur = countOccurrences(code, 'backdrop-filter')

  total9999 += count9999
  totalImport += countImport
  totalBlur += countBlur

  if (count9999 > 0) {
    fail(`${name}: ${count9999} occurrence(s) of 9999px (use 0 or 2px)`)
    for (const line of linesWith(code, '9999px')) info(`  ${line}`)
  } else {
    pass(`${name}: no 9999px`)
  }

  if (countImport > 0) {
    fail(`${name}: ${countImport} occurrence(s) of @import (prefer @use)`)
    for (const line of linesWith(code, '@import')) info(`  ${line}`)
  } else {
    pass(`${name}: no @import`)
  }

  if (countBlur > 0) {
    warn(`${name}: ${countBlur} occurrence(s) of backdrop-filter (glass effect not allowed)`)
    for (const line of linesWith(code, 'backdrop-filter', 3)) info(`  ${line}`)
  } else {
    pass(`${name}: no backdrop-filter`)
  }
}

// ---------------------------------------------------------------------------
// 6. Non-fatal integration hints
// ---------------------------------------------------------------------------
if (indexText) {
  const posEndfield = indexText.search(/endfield\.scss/)
  const posPlatform = indexText.search(/platform-theme\.scss/)
  const posMobile = indexText.search(/mobile\.scss/)
  if (posEndfield !== -1) {
    const lateEnough =
      (posPlatform === -1 || posEndfield > posPlatform) &&
      (posMobile === -1 || posEndfield > posMobile)
    if (lateEnough) {
      pass('index.scss: endfield.scss loads after platform-theme.scss / mobile.scss')
    } else {
      warn(
        'index.scss: endfield.scss should load after platform-theme.scss and mobile.scss ' +
          'so it can override legacy pill / glass rules'
      )
    }
  }
}

const endfieldCore = path.join(stylesDir, 'endfield.scss')
const endfieldElement = path.join(stylesDir, 'endfield-element.scss')
if (exists(endfieldElement)) {
  let referenced = false
  if (exists(endfieldCore)) {
    const coreText = readText(endfieldCore)
    referenced = /endfield-element(\.scss)?/.test(coreText)
  }
  if (!referenced && indexText) {
    referenced = /endfield-element(\.scss)?/.test(indexText)
  }
  if (referenced) {
    pass('endfield-element.scss is referenced')
  } else {
    warn('endfield-element.scss exists but is not referenced from endfield.scss or index.scss')
  }
}

// ---------------------------------------------------------------------------
// Summary
// ---------------------------------------------------------------------------
console.log('')
const summary = `${results.pass} passed, ${results.fail} failed, ${results.warn} warning(s)`
if (results.fail > 0) {
  console.log(paint(C.red, paint(C.bold, `RESULT: FAIL  (${summary})`)))
  console.log(paint(C.dim, 'Theme files may still be in progress; re-run after the endfield agents land.'))
  process.exitCode = 1
} else if (results.warn > 0) {
  console.log(paint(C.yellow, paint(C.bold, `RESULT: PASS WITH WARNINGS  (${summary})`)))
  process.exitCode = 0
} else {
  console.log(paint(C.green, paint(C.bold, `RESULT: PASS  (${summary})`)))
  process.exitCode = 0
}
