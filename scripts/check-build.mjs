import assert from 'node:assert/strict'
import { stat, readdir, readFile } from 'node:fs/promises'

for (const file of [
  'client/dist/index.html',
  'server/dist/index.js',
  'server/dist/vercel.js',
]) {
  assert.ok(
    (await stat(file)).size > 0,
    `Missing or empty build output: ${file}`
  )
}
const assets = await readdir('client/dist/assets')
assert.ok(
  assets.some(file => file.endsWith('.js')),
  'Missing JavaScript assets'
)
assert.ok(
  assets.some(file => file.endsWith('.css')),
  'Missing CSS assets'
)
const html = await readFile('client/dist/index.html', 'utf8')
assert.ok(
  /<script\b(?=[^>]*\btype="module")(?=[^>]*\bsrc="\/assets\/[^"?#]+\.js")[^>]*>/.test(
    html
  ),
  'Missing built application module script in index.html'
)
for (const [, asset] of html.matchAll(/(?:src|href)="(\/assets\/[^"?#]+)"/g)) {
  assert.ok(
    (await stat(`client/dist${asset}`)).size > 0,
    `Missing HTML asset: ${asset}`
  )
}
// The adapter initializes external services on requests, not on import.
const { default: handler } = await import('../api/index.mjs')
assert.equal(typeof handler, 'function', 'Invalid Vercel API export')
console.log('PASS: client assets, server output and Vercel API export')
