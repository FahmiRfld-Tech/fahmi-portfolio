import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { setTimeout } from 'node:timers/promises'
import { site, clipperPage, greenTech } from '../src/config/site.js'
import { headline } from '../src/portfolio/home.js'

const [index, clipper, preview] = await Promise.all([
  readFile('dist/index.html', 'utf8'),
  readFile('dist/clipper/index.html', 'utf8'),
  readFile('dist' + greenTech.image),
])

const entry = html => html.match(/<script type="module"[^>]* src="([^"]+)"/)?.[1]
const stylesheet = html => html.match(/<link rel="stylesheet"[^>]* href="([^"]+)"/)?.[1]
const runId = process.env.GITHUB_RUN_ID ?? Date.now()

async function get(path) {
  const url = new URL(path, site.url)
  url.searchParams.set('portfolio_verify', runId)
  const response = await fetch(url, { signal: AbortSignal.timeout(12000) })
  assert.equal(response.status, 200, url.pathname)
  return response
}

for (let attempt = 0; attempt < 10; attempt += 1) {
  try {
    const [liveIndex, liveClipper] = await Promise.all([
      get('/').then(response => response.text()),
      get(clipperPage.path).then(response => response.text()),
    ])
    assert.ok(entry(index), 'Built portfolio JavaScript entry missing')
    assert.equal(entry(liveIndex), entry(index), 'Production portfolio JavaScript entry differs')
    assert.ok(entry(clipper), 'Built Clipper JavaScript entry missing')
    assert.equal(entry(liveClipper), entry(clipper), 'Production Clipper JavaScript entry differs')
    assert.ok(stylesheet(index), 'Built portfolio stylesheet missing')
    assert.equal(stylesheet(liveIndex), stylesheet(index), 'Production portfolio stylesheet differs')
    assert.equal((liveIndex.match(/class="experience-row"/g) ?? []).length, 4)
    assert.ok(liveIndex.includes(headline))
    assert.ok(liveIndex.includes(greenTech.preview))
    assert.match(liveIndex, /name="color-scheme" content="light"/)
    assert.match(liveClipper, /<h1>AI Video Clipper<\/h1>/)
    const livePreview = Buffer.from(await (await get(greenTech.image)).arrayBuffer())
    assert.ok(livePreview.equals(preview), 'Published GreenTech preview differs from the build')
    console.log('Verified the light homepage, four roles, GreenTech preview, and ' + clipperPage.path)
    break
  } catch (error) {
    if (attempt === 9) throw error
    console.log('Waiting for the production revision: ' + error.message)
    await setTimeout(6000)
  }
}
