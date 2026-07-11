#!/usr/bin/env node
/**
 * PreToolUse(Bash) guard — enforces the dev workflow (see CLAUDE.md).
 * Blocks (exit 2) when a Bash command would:
 *   1. git commit while on `main`            → use a feature branch
 *   2. git push … origin main                → merge via PR instead
 *   3. force-add a PII file (*.csv/*.local.sql)
 *   4. git commit that fails lint:club-strings (prime-directive gate)
 * Otherwise exits 0 (allow). Reads the hook JSON from stdin.
 */
import { readFileSync } from 'node:fs'
import { execSync } from 'node:child_process'

let cmd = ''
try {
  cmd = JSON.parse(readFileSync(0, 'utf8'))?.tool_input?.command ?? ''
} catch {
  process.exit(0) // can't parse → don't get in the way
}

const sh = (c) => {
  try {
    return execSync(c, { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim()
  } catch {
    return ''
  }
}
const root = sh('git rev-parse --show-toplevel') || process.cwd()
const branch = sh('git rev-parse --abbrev-ref HEAD')
const block = (msg) => {
  console.error(msg)
  process.exit(2)
}

const isCommit = /\bgit\s+commit\b/.test(cmd)

if (isCommit && branch === 'main') {
  block(
    '⛔ Do not commit to `main` (it auto-deploys to production).\n' +
      '   Create a feature branch:  git switch -c feat/your-change\n' +
      '   then open a PR. See CLAUDE.md ▸ Development workflow.',
  )
}

if (/\bgit\s+push\b/.test(cmd) && /\borigin\s+main\b/.test(cmd)) {
  block(
    '⛔ Do not push directly to origin/main.\n' +
      '   Push your feature branch and merge via PR (Cloudflare builds a preview to review).',
  )
}

if (/\bgit\s+add\b/.test(cmd) && /-f\b/.test(cmd) && /\.(csv|local\.sql)(\s|$|'|")/.test(cmd)) {
  block('⛔ That is a PII file (*.csv / *.local.sql) — gitignored on purpose. Do not force-add it.')
}

if (isCommit) {
  try {
    execSync('npm run --silent lint:club-strings', { cwd: root, stdio: ['ignore', 'pipe', 'pipe'] })
  } catch (e) {
    const out = (e.stdout?.toString() ?? '') + (e.stderr?.toString() ?? '')
    block('⛔ Commit blocked: lint:club-strings failed.\n' + out + '\n   Move club-specific values into config/.')
  }
}

process.exit(0)
