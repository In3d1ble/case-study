// After the tests in a file have run, writes test-results/<file name>-test-steps.md:
// every scenario with what was done, what was checked, and whether each check passed.
import { mkdirSync, writeFileSync } from 'node:fs'
import { basename } from 'node:path'
import { afterAll } from 'vitest'
import { records } from './steps'

afterAll(() => {
  const byFile = new Map<string, typeof records>()
  for (const r of records) byFile.set(r.file, [...(byFile.get(r.file) ?? []), r])

  for (const [file, tests] of byFile) {
    const ticket = basename(file).replace(/\.test\.ts$/, '')
    const passed = tests.filter((t) => t.steps.every((s) => s.passed !== false)).length
    const failed = tests.length - passed

    const lines = [
      `# ${ticket} · What was tested`,
      '',
      'Written automatically every time the scenario tests run. Each scenario lists what the test did,',
      `then what it checked. Scenarios come from \`scenarios/${ticket}.md\`.`,
      '',
      `**${passed} passed, ${failed} failed.**`,
      '',
    ]

    for (const t of tests) {
      const ok = t.steps.every((s) => s.passed !== false)
      const [id, ...title] = t.name.replace(/^.*?> /, '').split(':')
      lines.push(`## ${ok ? '✅' : '❌'} ${id} · ${title.join(':').trim()}`, '')
      let n = 0
      for (const s of t.steps) {
        if (s.kind === 'step') lines.push(`${++n}. ${s.text}`)
        else if (s.passed) lines.push(`    - ✅ ${s.text}`)
        else lines.push(`    - ❌ ${s.text}. **Actually: ${s.actual}**`)
      }
      lines.push('')
    }

    mkdirSync('test-results', { recursive: true })
    writeFileSync(`test-results/${ticket}-test-steps.md`, lines.join('\n'))
  }
})
