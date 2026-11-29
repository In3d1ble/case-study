// The quality gate the pipeline runs on every merge request. It reads quality.yml and checks the changed
// files against the rules for their tier. Plain output, so a person can read why it failed.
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
  release_waits_for_person?: boolean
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

/** Scenario IDs (A1, B2, ...) from the headings of an approved scenarios file. */
const scenarioIds = (text: string) => [...text.matchAll(/^#### ([A-Z]\d+) ·/gm)].map((m) => m[1])

/** Scenarios marked as manual or skipped do not need an automated test. */
const notAutomated = (text: string) => {
  const section = text.split('## Not automatable now')[1]?.split('\n## ')[0] ?? ''
  return new Set([...section.matchAll(/\b([A-Z]\d+)\b/g)].map((m) => m[1]))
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

  if (tier.require_approved_scenarios && ticket && existsSync(`scenarios/${ticket}.md`)) {
    const testFile = `tests/scenarios/${ticket}.test.ts`
    const tests = existsSync(testFile) ? readFileSync(testFile, 'utf8') : ''
    const scenarios = readFileSync(`scenarios/${ticket}.md`, 'utf8')
    const skipped = notAutomated(scenarios)
    const missing = scenarioIds(scenarios).filter((id) => !skipped.has(id) && !tests.includes(`'${id}:`) && !tests.includes(`"${id}:`))
    const check = missing.length ? `every scenario has a test (missing: ${missing.join(', ')})` : 'every scenario has a test'
    results.push({ file, tier: tier.tier, check, ok: missing.length === 0, mode: tier.mode })
  }
}

const waits = results.some((r) => config.tiers.find((t) => t.tier === r.tier)?.release_waits_for_person)

console.log(`\nQuality gate · standard v${config.standard} · ticket ${ticket ?? '(none)'}\n`)
if (results.length === 0) console.log('  No Tier 1 or Tier 2 files changed. Nothing to check.')
for (const r of results) {
  const icon = r.ok ? 'PASS' : r.mode === 'block' ? 'FAIL' : 'WARN'
  console.log(`  ${icon}  Tier ${r.tier}  ${r.file}  ·  ${r.check}`)
}
if (waits) console.log('\n  Tier 1 change: the release waits for a person to read the test steps and sign off.')
const blocking = results.filter((r) => !r.ok && r.mode === 'block')
console.log(
  blocking.length
    ? `\n${blocking.length} blocking check(s) failed. See docs/QUALITY_STANDARD.md, or add "quality-exception: <reason>" to the merge request.\n`
    : '\nNo blocking failures.\n',
)
process.exit(blocking.length ? 1 : 0)
