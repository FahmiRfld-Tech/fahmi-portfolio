import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { resolveSiteUrl, siteMetadata } from '../site.config.js'
import { identity, site } from '../src/config/site.js'
import { chapterEyebrows, chapters, chapterTitles, formatDateRange, heroHeadline, heroMetrics, heroStageLabels, heroStageNotes, heroSummary, labMeta, labProof, loadingLabel } from '../src/editorial/content.js'
import { experienceFilters, experienceOrder, orderExperience } from '../src/editorial/experience.js'
import { evidenceLedger } from '../src/content/proof.ts'

test('shared copy and site metadata have both Indonesian and English entries', () => {
  for (const copy of [identity, site.description]) {
    assert.deepEqual(Object.keys(copy).sort(), ['en', 'id'])
    assert.ok(Object.values(copy).every(text => text.trim()))
  }
  const editorialPairs = [
    ...chapters.map(chapter => chapter.label), ...Object.values(chapterEyebrows), ...Object.values(chapterTitles),
    ...[...heroMetrics, ...evidenceLedger].flatMap(metric => [metric.number, metric.label]), ...heroStageLabels, ...heroStageNotes,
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
  assert.equal((html.match(/class="fallback-experience">([\s\S]*?)<\/ol>/)[1].match(/<li>/g) ?? []).length, 7)
  assert.match(html, /Web &amp; Digital Systems Intern.*2025 – Sekarang/)
  assert.doesNotMatch(html, /%PORTFOLIO_[A-Z_]+%/)

  const json = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)
  const person = JSON.parse(json[1])
  assert.equal(person['@type'], 'Person')
  assert.equal(person.name, site.name)
  assert.equal(person.jobTitle, site.role)
  assert.equal(person.url, origin + '/')
  assert.equal(person.image, origin + site.portrait)
  assert.deepEqual(person.description.map(value => value['@language']).sort(), ['en', 'id'])

  const output = new Map()
  plugin.generateBundle.call({ emitFile: ({ fileName, source }) => output.set(fileName, source) })
  assert.ok(output.get('robots.txt').includes('Sitemap: ' + origin + '/sitemap.xml'))
  assert.equal((output.get('sitemap.xml').match(/<loc>/g) ?? []).length, 1)
  assert.match(output.get('sitemap.xml'), /<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/)
  assert.ok(output.get('llms.txt').includes(site.role))
  assert.ok(output.get('llms.txt').includes(origin + '/clipper/'))
})

test('Clipper prerender includes its canonical URL, social metadata, and a portfolio link', () => {
  const origin = 'https://portfolio.example'
  const html = siteMetadata(origin).transformIndexHtml.handler(readFileSync(new URL('../clipper/index.html', import.meta.url), 'utf8'))
  assert.ok(html.includes('<title>AI Video Clipper – M. Fahmi Rifaldi</title>'))
  assert.ok(html.includes('<link rel="canonical" href="' + origin + '/clipper/">'))
  assert.ok(html.includes('<meta property="og:url" content="' + origin + '/clipper/">'))
  assert.match(html, /<a href="\/">← Kembali ke portofolio<\/a><h1>AI Video Clipper<\/h1>/)
  assert.doesNotMatch(html, /%PORTFOLIO_[A-Z_]+%/)
})


test('experience sort keeps all existing roles and maps each to approved categories', () => {
  const { roles, projects } = JSON.parse(readFileSync(new URL('../src/content.json', import.meta.url), 'utf8'))
  const ordered = orderExperience(roles)
  assert.equal(ordered[0].role, 'Web & Digital Systems Intern')
  assert.equal(ordered[1].shortTitle, 'Vice Chair Senior Resident XIII')
  assert.equal(ordered.filter(role => role.featured).length, 2)
  assert.equal(ordered.length, roles.length)
  assert.deepEqual(new Set(ordered.map(role => role.role)), new Set(roles.map(role => role.role)))
  assert.ok(projects.every(project => project.summary.every(summary => summary.endsWith('.'))))
  for (const [, tags] of experienceOrder) {
    assert.ok(tags.every(tag => tag !== 'all' && Object.hasOwn(experienceFilters, tag)))
  }
  assert.deepEqual(Object.keys(labProof).sort(), projects.map(project => project.id).filter(id => id !== 'batam' && id !== 'cireundeu').sort())
  assert.equal(formatDateRange('Feb – Jul 2026', true), 'Feb–Jul 2026')
  assert.equal(formatDateRange('2025–2026'), '2025 – 2026')
})
