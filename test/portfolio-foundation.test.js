import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { resolveSiteUrl, siteMetadata } from '../site.config.js'
import { identity, site } from '../src/config/site.js'
import { chapterEyebrows, chapters, chapterTitles, formatDateRange, heroHeadline, heroMetrics, heroStageLabels, heroStageNotes, heroSummary, labMeta, labProof, loadingLabel } from '../src/editorial/content.js'
import { experienceFilters, experienceOrder, orderExperience } from '../src/editorial/experience.js'

test('shared copy and site metadata have both Indonesian and English entries', () => {
  for (const copy of [identity, site.description]) {
    assert.deepEqual(Object.keys(copy).sort(), ['en', 'id'])
    assert.ok(Object.values(copy).every(text => text.trim()))
  }
  const editorialPairs = [
    ...chapters.map(chapter => chapter.label), ...Object.values(chapterEyebrows), ...Object.values(chapterTitles),
    ...heroMetrics.flatMap(metric => [metric.number, metric.label]), ...heroStageLabels, ...heroStageNotes,
    ...Object.values(labMeta), ...Object.values(labProof), ...Object.values(experienceFilters),
  ]
  for (const pair of [heroHeadline, heroSummary, loadingLabel, ...editorialPairs]) {
    assert.equal(pair.length, 2)
    assert.ok(pair.every(value => value.length > 0))
  }
  assert.ok(Array.from(site.description.id).length <= 160)
})

test('static portfolio content, crawler files, and Person schema use the canonical origin', () => {
  const origin = resolveSiteUrl('https://portfolio.example')
  const plugin = siteMetadata(origin)
  const source = readFileSync(new URL('../index.html', import.meta.url), 'utf8')
  const html = plugin.transformIndexHtml.handler(source)
  assert.match(html, /<html lang="id">/)
  assert.equal((html.match(/<h1>/g) ?? []).length, 1)
  assert.ok(html.includes(heroSummary[0]))
  assert.match(html, /Hallo Batam AI/)
  assert.match(html, /Digitalisasi Cireundeu/)
  assert.match(html, /<a href="\/clipper\/">AI Video Clipper<\/a>/)
  assert.ok(html.includes('<link rel="canonical" href="' + origin + '/">'))
  assert.ok(html.includes('<meta property="og:url" content="' + origin + '/">'))
  assert.ok(html.includes('<meta name="twitter:url" content="' + origin + '/">'))
  assert.ok(html.includes(origin + site.image))
  assert.doesNotMatch(html, /%PORTFOLIO_[A-Z_]+%/)

  const json = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)
  const person = JSON.parse(json[1])
  assert.equal(person['@type'], 'Person')
  assert.equal(person.name, site.name)
  assert.equal(person.jobTitle, site.role)
  assert.equal(person.url, origin + '/')
  assert.deepEqual(person.description.map(value => value['@language']).sort(), ['en', 'id'])

  const output = new Map()
  plugin.generateBundle.call({ emitFile: ({ fileName, source }) => output.set(fileName, source) })
  assert.ok(output.get('robots.txt').includes('Sitemap: ' + origin + '/sitemap.xml'))
  assert.equal((output.get('sitemap.xml').match(/<loc>/g) ?? []).length, 1)
  assert.match(output.get('sitemap.xml'), /<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/)
  assert.ok(output.get('llms.txt').includes(site.role))
  assert.ok(output.get('llms.txt').includes(origin + '/clipper/'))
})


test('experience sort keeps all existing roles and maps each to approved categories', () => {
  const { roles, projects } = JSON.parse(readFileSync(new URL('../src/content.json', import.meta.url), 'utf8'))
  const ordered = orderExperience(roles)
  assert.equal(ordered[0].role, 'Project Manager & Full-Stack Lead')
  assert.equal(ordered.length, roles.length)
  assert.deepEqual(new Set(ordered), new Set(roles))
  for (const [, tags] of experienceOrder) {
    assert.ok(tags.every(tag => tag !== 'all' && Object.hasOwn(experienceFilters, tag)))
  }
  assert.deepEqual(Object.keys(labProof).sort(), projects.map(project => project.id).filter(id => id !== 'batam' && id !== 'cireundeu').sort())
  assert.equal(formatDateRange('Feb – Jul 2026', true), 'Feb–Jul 2026')
  assert.equal(formatDateRange('2025–2026'), '2025 – 2026')
})
