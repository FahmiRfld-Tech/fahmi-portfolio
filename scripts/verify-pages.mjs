import assert from 'node:assert/strict'
import { readFile, readdir } from 'node:fs/promises'
import { setTimeout } from 'node:timers/promises'
import { site, clipperPage } from '../src/config/site.js'

const [index, clipper, assets] = await Promise.all([
  readFile('dist/index.html', 'utf8'),
  readFile('dist/clipper/index.html', 'utf8'),
  readdir('dist/assets'),
])

const entry = html => html.match(/<script type="module"[^>]* src="([^"]+)"/)?.[1]
const photoPaths = assets.filter(name => /^(portrait-chip|portrait-card|speaker-card|lobby-blur)-.*\.(jpg|webp)$/.test(name))
const expectedPhotos = await Promise.all(photoPaths.map(async name => [name, await readFile('dist/assets/' + name)]))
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
    const roles = liveIndex.match(/class="fallback-experience">([\s\S]*?)<\/ol>/)?.[1] ?? ''
    assert.equal((roles.match(/<li>/g) ?? []).length, 7)
    assert.match(liveIndex, /AI yang bisa diperiksa\./)
    assert.match(liveClipper, /<h1>AI Video Clipper<\/h1>/)
    await Promise.all(expectedPhotos.map(async ([name, bytes]) => {
      const remote = Buffer.from(await (await get('/assets/' + name)).arrayBuffer())
      assert.ok(remote.equals(bytes), name + ' differs from the validated build')
    }))
    console.log('Verified ' + site.url + ' and ' + clipperPage.path +
      ', seven roles in the raw HTML, and ' + expectedPhotos.length + ' derived photo files.')
    break
  } catch (error) {
    if (attempt === 9) throw error
    console.log('Waiting for the production revision: ' + error.message)
    await setTimeout(6000)
  }
}
