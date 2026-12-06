import fs from 'node:fs'
import path from 'node:path'

const root = process.cwd()
const results = []
const pass = (m) => results.push(['PASS', m])
const fail = (m) => results.push(['FAIL', m])
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8')

const required = [
  'src/ui/styles/tokens.css',
  'src/ui/styles/base.css',
  'src/ui/styles/utilities.css',
  'src/ui/styles/tokens.scoped.css',
  'src/ui/styles/base.scoped.css',
  'src/ui/index.ts',
  'src/styles/theme.css',
  'src/ui/components/primitives/TacticalButton.vue',
  'src/ui/components/primitives/PanelFrame.vue',
  'src/ui/components/primitives/TagBadge.vue',
  'src/ui/components/primitives/StatusIndicator.vue',
  'src/ui/components/primitives/SectionHeader.vue',
  'src/ui/components/primitives/DividerRule.vue',
  'src/ui/components/composites/ChapterNav.vue',
  'src/ui/components/composites/MediaShowcase.vue',
  'src/ui/components/composites/ArchiveDrawer.vue',
  'src/ui/components/composites/ModalDialog.vue',
  'src/ui/components/composites/NewsFeedCard.vue',
  'src/ui/components/composites/TimelineItem.vue',
  'src/ui/components/decor/Crosshair.vue',
  'src/ui/components/decor/CornerMarks.vue',
  'src/ui/components/decor/TechGrid.vue',
  'src/ui/components/decor/TickRail.vue'
]

for (const file of required) {
  if (fs.existsSync(path.join(root, file))) pass(`exists ${file}`)
  else fail(`missing ${file}`)
}

const entry = read('src/ui/index.ts')
const order = ['./styles/tokens.scoped.css', './styles/base.scoped.css', './styles/utilities.css']
let last = -1
for (const item of order) {
  const at = entry.indexOf(item)
  if (at > last) pass(`entry order ${item}`)
  else fail(`entry order ${item}`)
  last = at
}

const tsconfig = read('tsconfig.json')
if (tsconfig.includes('"@ui/*"') && tsconfig.includes('src/ui/*')) pass('tsconfig alias @ui/*')
else fail('tsconfig alias @ui/*')

const theme = read('src/styles/theme.css')
for (const key of ['--accent-primary', '--text-accent', '--border-active']) {
  if (theme.includes(key)) pass(`theme override ${key}`)
  else fail(`theme override ${key}`)
}

const themes = JSON.parse(read('src/styles/themes.json'))
if (Object.keys(themes.arknights?.vars ?? {}).length === 110) pass('arknights 110 vars')
else fail('arknights vars count')
if (themes.arknights?.primary === '#18d1ff') pass('arknights primary #18d1ff')
else fail('arknights primary')

const componentCss = []
const walk = (dir) => {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name)
    if (entry.isDirectory()) walk(p)
    else if (entry.name.endsWith('.css')) componentCss.push(p)
  }
}
walk(path.join(root, 'src/ui/components'))
const css = componentCss.map((p) => fs.readFileSync(p, 'utf8')).join('\n')
if (!/#[0-9a-fA-F]{3,8}\b/.test(css)) pass('component CSS no hex')
else fail('component CSS contains hex')
if (!/\brgba?\(/.test(css)) pass('component CSS no rgb')
else fail('component CSS contains rgb')
if (!/border-radius:\s*(?:9{3,}|[1-9][0-9]{2,})px/.test(css)) pass('component CSS radius <= 2px/0')
else fail('component CSS large radius')

const base = read('src/ui/styles/base.scoped.css')
if (base.includes(':where(html[data-theme=\'arknights\'])')) pass('base scoped with :where')
else fail('base scope')

const failed = results.filter(([s]) => s === 'FAIL')
for (const [state, message] of results) console.log(`[${state}] ${message}`)
console.log(`\nRESULT: ${failed.length ? 'FAIL' : 'PASS'} (${results.length - failed.length} passed, ${failed.length} failed)`)
if (failed.length) process.exitCode = 1
