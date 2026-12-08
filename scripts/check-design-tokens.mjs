// 颜色纪律：源码里只允许出现 DESIGN.md 已登记的十六进制值。
// 规则五层里的 Grep 层——esquery 的正则选择器不支持十六进制字面量，只能放到门禁里。
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'

const ALLOWED = new Set([
  '#faf9f5', '#f5f0e8', '#ffffff', '#efe9de', '#e8e0d2',
  '#181715', '#252320', '#1f1e1b',
  '#e6dfd8', '#ebe6df', '#141413', '#3d3d3a', '#66635d', '#605d57',
  '#a09d96', '#cc785c', '#a9583e', '#ab5c43', '#f2e4dc',
  '#5db872', '#5db8a6', '#d4a017', '#c64545', '#e06b6b',
  '#d8d0c4', '#c4bbae', '#f7f4ee',
])

const HEX = /#[0-9a-fA-F]{3,8}\b/g
const ROOTS = ['src']

function walk(dir, out = []) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry)
    if (statSync(full).isDirectory()) walk(full, out)
    else if (/\.(tsx?|css)$/.test(entry)) out.push(full)
  }
  return out
}

const violations = []
for (const file of ROOTS.flatMap((r) => walk(r))) {
  const text = readFileSync(file, 'utf8')
  for (const match of text.matchAll(HEX)) {
    if (!ALLOWED.has(match[0].toLowerCase())) {
      const line = text.slice(0, match.index).split('\n').length
      violations.push(`${relative(process.cwd(), file)}:${line} 未登记的颜色 ${match[0]}`)
    }
  }
}

if (violations.length > 0) {
  console.error('颜色纪律未通过：')
  for (const v of violations) console.error('  ' + v)
  process.exit(1)
}
console.log(`颜色纪律通过（${ALLOWED.size} 个已登记值）`)
