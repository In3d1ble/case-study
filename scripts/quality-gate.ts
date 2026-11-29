// The quality gate CI runs on every merge request. It reads quality.yml and checks the changed files
// against the Definition of Tested for their tier. Plain output, so a person can read why it failed.
//
// Usage:  npm run quality-gate -- --ticket DL-101 --files src/dailyLoss.ts
// In CI the ticket comes from the branch name (e.g. feature/DL-101-...) and the files from git diff.
import { execSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { parse } from 'yaml'

type Mode = 'block' | 'warn' | 'none'
interface Tier {
  tier: number
  description: string
  paths: string[]
  require_approved_scenarios: boolean
  mutation_min?: number
  mode: Mode
}

const arg = (name: string) => {
  const i = process.argv.indexOf(`--${name}`)
  return i > -1 ? process.argv[i + 1] : undefined
}

const globToRegExp = (glob: string) =>
  new RegExp('^' + glob.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*\*/g, '.*').replace(/(?<!\.)\*/g, '[^/]*') + '$')

const config = parse(readFileSync('quality.yml', 'utf8')) as { standard: string; tiers: Tier[] }

const changedFiles = (arg('files') ?? process.env.CHANGED_FILES ?? gitChangedFiles()).split(/[\s,]+/).filter(Boolean)
const ticket = arg('ticket') ?? process.env.TICKET ?? gitBranch().match(/[A-Z]+-\d+/)?.[0]

function gitChangedFiles(): string {
  try {
    return execSync('git diff --name-only origin/main...HEAD', { encoding: 'utf8' })
  } catch {
    return execSync('git diff --name-only HEAD~1', { encoding: 'utf8' })
  }
}
function gitBranch(): string {
  return process.env.GITHUB_HEAD_REF || execSync('git rev-parse --abbrev-ref HEAD', { encoding: 'utf8' }).trim()
}

/** The first matching tier wins, so tiers are listed from strictest to loosest. */
const tierOf = (file: string) => config.tiers.find((t) => t.paths.some((p) => globToRegExp(p).test(file)))

function mutationScore(file: string): number | 'stale' | undefined {
  const report = 'reports/mutation/scenario-tests.json'
  if (!existsSync(report)) return undefined
  const files = JSON.parse(readFileSync(report, 'utf8')).files as Record<string, { source: string; mutants: { status: string }[] }>
  const entry = Object.entries(files).find(([path]) => path.endsWith(file))?.[1]
  if (!entry) return undefined
  // A report made for another version of the file proves nothing about this one.
  if (entry.source !== readFileSync(file, 'utf8')) return 'stale'
  const counted = entry.mutants.filter((m) => ['Killed', 'Timeout', 'Survived', 'NoCoverage'].includes(m.status))
  const detected = counted.filter((m) => ['Killed', 'Timeout'].includes(m.status))
  return counted.length ? (100 * detected.length) / counted.length : undefined
}

const results: { file: string; tier: number; check: string; ok: boolean; mode: Mode }[] = []

for (const file of changedFiles) {
  const tier = tierOf(file)
  if (!tier || tier.mode === 'none') continue

  if (tier.require_approved_scenarios) {
    const path = ticket ? `scenarios/${ticket}.md` : undefined
    const approved = !!path && existsSync(path) && /\*\*Status:\*\*\s*Approved by/.test(readFileSync(path, 'utf8'))
    results.push({ file, tier: tier.tier, check: `approved scenarios (${path ?? 'no ticket key'})`, ok: approved, mode: tier.mode })
  }

  if (tier.mutation_min !== undefined) {
    const score = mutationScore(file)
    const label =
      score === undefined ? 'missing (no mutation run)' : score === 'stale' ? 'stale (report is for another version of the file)' : `${score.toFixed(0)}%`
    const ok = typeof score === 'number' && score >= tier.mutation_min
    results.push({ file, tier: tier.tier, check: `mutation score ${label}, needs ${tier.mutation_min}%`, ok, mode: tier.mode })
  }
}

console.log(`\nQuality gate · standard v${config.standard} · ticket ${ticket ?? '(none)'}\n`)
if (results.length === 0) console.log('  No Tier 1 or Tier 2 files changed. Nothing to check.')
for (const r of results) {
  const icon = r.ok ? 'PASS' : r.mode === 'block' ? 'FAIL' : 'WARN'
  console.log(`  ${icon}  Tier ${r.tier}  ${r.file}  ·  ${r.check}`)
}
const blocking = results.filter((r) => !r.ok && r.mode === 'block')
console.log(
  blocking.length
    ? `\n${blocking.length} blocking check(s) failed. See docs/QUALITY_STANDARD.md, or add "quality-exception: <reason>" to the merge request.\n`
    : '\nNo blocking failures.\n',
)
process.exit(blocking.length ? 1 : 0)
