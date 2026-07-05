#!/usr/bin/env node
/**
 * Prime-directive guard: no club-specific value may appear in source CODE.
 * All club values live in config/club.config.json and config/theme.ts.
 *
 * Scans src/ for known club-specific tokens and brand hex literals, EXCLUDING
 * the legitimate data layer:
 *   - src/data/seed.ts  : the local preview fixture (mirrors supabase/seed.sql;
 *                         real club data belongs here, like a DB seed).
 * Exits non-zero if any leak is found, so it can gate CI.
 *
 * Run: npm run lint:club-strings
 */
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const SRC = join(root, 'src')

// Files allowed to contain club-specific data (the data/fixture layer).
const ALLOW_FILES = new Set([join(SRC, 'data', 'seed.ts')])

// Club-specific tokens that must never appear in code.
const TOKENS = [
  'CHINA',
  '5844-67',
  'Since 1985',
  '中華英語國際演講會',
  '基隆路',
  'toastmasters.org.tw',
]

// Brand color hex literals that must only live in config/theme.ts.
const HEX = /#(?:004165|A6093D|9fc1e8|5b8fc7|dfe7f3)\b/i

function walk(dir) {
  const out = []
  for (const name of readdirSync(dir)) {
    const p = join(dir, name)
    const s = statSync(p)
    if (s.isDirectory()) out.push(...walk(p))
    else if (/\.(ts|tsx|css)$/.test(name)) out.push(p)
  }
  return out
}

const leaks = []
for (const file of walk(SRC)) {
  if (ALLOW_FILES.has(file)) continue
  const lines = readFileSync(file, 'utf8').split('\n')
  lines.forEach((line, i) => {
    for (const t of TOKENS) {
      if (line.includes(t)) leaks.push({ file, line: i + 1, hit: t, text: line.trim() })
    }
    const m = line.match(HEX)
    if (m) leaks.push({ file, line: i + 1, hit: m[0], text: line.trim() })
  })
}

if (leaks.length === 0) {
  console.log('✓ No hardcoded club strings or brand colors found in src/.')
  process.exit(0)
}

console.error(`✗ Found ${leaks.length} hardcoded club-string leak(s):\n`)
for (const l of leaks) {
  console.error(`  ${relative(root, l.file)}:${l.line}  [${l.hit}]`)
  console.error(`    ${l.text}`)
}
console.error('\nMove these values into config/club.config.json or config/theme.ts.')
process.exit(1)
