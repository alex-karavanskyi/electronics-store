const { readdirSync } = require('node:fs')
const { spawnSync } = require('node:child_process')
const path = require('node:path')

const root = path.resolve(__dirname, '..')
const specs = readdirSync(path.join(root, 'cypress/e2e'), { recursive: true })
  .filter(file => /\.cy\.[jt]sx?$/.test(file))
  .sort()
if (!specs.length) throw new Error('No Cypress specs found')

// A fresh browser per spec avoids the observed Chrome runner crash between specs.
// Every spec is required; the first failure stops CI with a nonzero exit code.
for (const spec of specs) {
  const result = spawnSync(
    process.execPath,
    [
      path.join(__dirname, 'run-e2e.cjs'),
      '--browser',
      'chrome',
      '--spec',
      path.join('cypress/e2e', spec),
    ],
    { cwd: root, stdio: 'inherit', windowsHide: true }
  )
  if (result.error) console.error(result.error.message)
  if (result.status !== 0) process.exit(result.status ?? 1)
}
