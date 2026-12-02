import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { setTimeout } from 'node:timers/promises'
import { site, clipperPage, greenTech } from '../src/config/site.js'
import { headline } from '../src/portfolio/home.js'

const documents = [
  ['/', 'dist/index.html'],
  ['/about', 'dist/about.html'],
  [clipperPage.path, 'dist/clipper/index.html'],
]
const files = ['/images/fahmi-hero-cutout.png', '/images/about-1.webp', '/projects/cireundeu.webp', greenTech.image]
const built = await Promise.all(documents.map(([, local]) => readFile(local, 'utf8')))
const expectedImages = await Promise.all(files.map(path => readFile('dist' + path)))
const expectedSitemap = await readFile('dist/sitemap.xml', 'utf8')
const entry = html => html.match(/<script type="module"[^>]* src="([^"]+)"/)?.[1]
const stylesheet = html => html.match(/<link rel="stylesheet"[^>]* href="([^"]+)"/)?.[1]
const canonical = html => html.match(/<link rel="canonical" href="([^"]+)"/)?.[1]
const verification = html => html.match(/<meta name="google-site-verification" content="([^"]+)"/)?.[1]
const schema = html => JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1] ?? 'null')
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
      const response = await get(path)
      const html = await response.text()
      assert.equal(new URL(response.url).pathname, path, 'Canonical URL redirects')
      assert.doesNotMatch(response.headers.get('x-robots-tag') ?? '', /\bnoindex\b/i)
      assert.equal(canonical(html), new URL(path, site.url).href, 'Unexpected canonical for ' + path)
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
    assert.ok(verification(built[0]), 'Search Console tag missing from build')
    assert.equal(verification(home), verification(built[0]), 'Search Console tag differs in production')
    assert.deepEqual(schema(home), schema(built[0]))
    assert.ok(Array.isArray(schema(home)?.['@graph']))
    const [legacyAbout, robots, sitemap] = await Promise.all([
      get('/about/'),
      get('/robots.txt').then(response => response.text()),
      get('/sitemap.xml').then(response => response.text()),
    ])
    assert.equal(new URL(legacyAbout.url).pathname, '/about')
    assert.match(await legacyAbout.text(), /id="about-title"/)
    assert.ok(robots.includes('Sitemap: ' + site.url + '/sitemap.xml'))
    assert.equal(sitemap, expectedSitemap)
    await Promise.all(files.map(async (path, index) => {
      const remote = Buffer.from(await (await get(path)).arrayBuffer())
      assert.ok(remote.equals(expectedImages[index]), 'Published image differs for ' + path)
    }))
    console.log('Verified canonical routes, profile schema, crawler files, page content and published images.')
    break
  } catch (error) {
    if (attempt === 9) throw error
    console.log('Waiting for the production revision: ' + error.message)
    await setTimeout(6000)
  }
}
