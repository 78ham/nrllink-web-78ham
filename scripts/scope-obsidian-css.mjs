import fs from 'node:fs'
import path from 'node:path'
import postcss from 'postcss'

const root = path.resolve('src/ui/styles')
const theme = ":where(html[data-theme='arknights'])"

function read(name) {
  return fs.readFileSync(path.join(root, name), 'utf8')
}

function write(name, css) {
  fs.writeFileSync(path.join(root, name), css)
}

// Tokens: move the L0/L1 palette onto the arknights theme element and drop the
// light-theme remap (the app keeps its own theme switching).
const tokens = postcss.parse(read('tokens.css'))
tokens.walkRules((rule) => {
  if (rule.selector.includes("[data-theme='light']")) {
    rule.remove()
    return
  }
  if (rule.selector === ':root') {
    rule.selector = theme
  }
})
write('tokens.scoped.css', tokens.toString())

// Base: every selector applies only inside the arknights theme. html/body/:root
// need special handling because data-theme lives on <html> itself.
const base = postcss.parse(read('base.css'))
base.walkRules((rule) => {
  if (rule.parent && rule.parent.type === 'atrule' && /keyframes$/i.test(rule.parent.name)) return
  rule.selectors = rule.selectors.map((selector) => {
    const s = selector.trim()
    if (s === ':root' || s === 'html') return theme
    if (s === 'body') return `${theme} body`
    if (s.startsWith('html ')) return `${theme}${s.slice(4)}`
    if (s === '*') return `${theme} *`
    if (s.startsWith('*::')) return `${theme} ${s}`
    if (s.startsWith('::')) return `${theme} ${s}`
    if (s.startsWith(':')) return `${theme} ${s}`
    return `${theme} ${s}`
  })
})
write('base.scoped.css', base.toString())

// Utilities and component CSS stay as authored; every class is ob-* and only
// resolves tokens inside the arknights subtree.
const util = read('utilities.css')
write('utilities.css', util)

console.log('scoped tokens.css -> tokens.scoped.css')
console.log('scoped base.css   -> base.scoped.css')
