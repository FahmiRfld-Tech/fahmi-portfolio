import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { setTimeout } from 'node:timers/promises'
import { site, clipperPage, greenTech } from '../src/config/site.js'
import { headline } from '../src/portfolio/home.js'

const documents = [
  ['/', 'dist/index.html'],
  ['/about/', 'dist/about/index.html'],
  [clipperPage.path, 'dist/clipper/index.html'],
]
const files = ['/images/fahmi-hero-cutout.png', '/images/about-1.webp', '/projects/cireundeu.webp', greenTech.image]
const built = await Promise.all(documents.map(([, local]) => readFile(local, 'utf8')))
const expectedImages = await Promise.all(files.map(path => readFile('dist' + path)))
const entry = html => html.match(/<script type="module"[^>]* src="([^"]+)"/)?.[1]
const stylesheet = html => html.match(/<link rel="stylesheet"[^>]* href="([^"]+)"/)?.[1]
const runId = process.env.GITHUB_RUN_ID ?? Date.now()

async function get(path) {
  const url = new URL(path, site.url)
  url.searchParams.set('portfolio_verify', runId)
  const response = await fetch(url, { signal: AbortSignal.timeout(12000) })
  assert.equal(response.status, 200, path)
  return response
}

for (let attempt = 0; attempt < 10; attempt += 1) {
  try {
    const [home, about, clipper] = await Promise.all(documents.map(async ([path], index) => {
      const html = await (await get(path)).text()
      assert.ok(entry(built[index]), 'Built JavaScript entry missing for ' + path)
      assert.equal(entry(html), entry(built[index]), 'Production JavaScript differs for ' + path)
      assert.ok(stylesheet(built[index]), 'Built stylesheet missing for ' + path)
      assert.equal(stylesheet(html), stylesheet(built[index]), 'Production stylesheet differs for ' + path)
      return html
    }))
    assert.ok(home.includes(headline))
    assert.ok(home.includes(greenTech.preview))
    assert.match(home, /id="workbench"/)
    assert.equal((home.match(/class="work-row"/g) ?? []).length, 4)
    assert.equal((about.match(/class="experience-row"/g) ?? []).length, 7)
    assert.match(about, /id="about-title"/)
    assert.match(clipper, /<h1>AI Video Clipper<\/h1>/)
    const aboutWithoutSlash = await (await get('/about')).text()
    assert.match(aboutWithoutSlash, /id="about-title"/)
    await Promise.all(files.map(async (path, index) => {
      const remote = Buffer.from(await (await get(path)).arrayBuffer())
      assert.ok(remote.equals(expectedImages[index]), 'Published image differs for ' + path)
    }))
    console.log('Verified the portrait homepage, About routing and archive, Clipper, and four published images.')
    break
  } catch (error) {
    if (attempt === 9) throw error
    console.log('Waiting for the production revision: ' + error.message)
    await setTimeout(6000)
  }
}
