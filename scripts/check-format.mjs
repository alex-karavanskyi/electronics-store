import { execFileSync, spawnSync } from 'node:child_process'

// Check repository files only: never local .env files or ignored build output.
const files = execFileSync(
  'git',
  ['ls-files', '-z', '--cached', '--others', '--exclude-standard'],
  { encoding: 'utf8' }
)
  .split('\0')
  .filter(Boolean)
const result = spawnSync(
  process.execPath,
  [
    'node_modules/prettier/bin/prettier.cjs',
    '--check',
    '--ignore-unknown',
    ...files,
  ],
  { stdio: 'inherit' }
)
if (result.error) console.error(result.error.message)
process.exitCode = result.status ?? 1
