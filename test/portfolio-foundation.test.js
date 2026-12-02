import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { resolveSiteUrl, siteMetadata } from '../site.config.js'
import { greenTech, identity, site } from '../src/config/site.js'
import { headline, introduction } from '../src/portfolio/home.js'
import { injectionExample, nikExample } from '../src/portfolio/studio.js'
import { redact, scan } from '../src/editorial/promptgate.ts'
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
  assert.equal((html.match(/<h1\b[^>]*>/g) ?? []).length, 1)
  assert.ok(html.includes(headline))
  assert.ok(html.includes(introduction))
  assert.match(html, /name="color-scheme" content="light"/)
  assert.equal((html.match(/class="work-row"/g) ?? []).length, 4)
  const order = ['id="work-batam"', 'id="work-greentech"', 'id="work-clipper"', 'id="work-cireundeu"', 'id="workbench"']
  assert.deepEqual(order.map(id => html.indexOf(id)).sort((a, b) => a - b), order.map(id => html.indexOf(id)))
  assert.match(html, /src="\/images\/fahmi-hero-cutout.png"/)
  assert.ok(html.includes('href="' + greenTech.preview + '"'))
  assert.ok(html.includes('href="mailto:fahmirifaldi253@gmail.com"'))
  assert.doesNotMatch(html, /href="https:\/\/github\.com\/FahmiRfld-Tech\/wisatabatam-backend"/)
  assert.match(html, /Hallo Batam AI/)
  assert.match(html, /Digitalisasi Cireundeu/)
  assert.match(html, /src="\/projects\/cireundeu.webp"/)
  assert.match(html, /src="\/projects\/greentech.webp"/)
  assert.equal((html.match(/role="tab"/g) ?? []).length, 3)
  assert.match(html, /href="\/clipper\/">Buka demo/)
  assert.ok(html.includes('<link rel="canonical" href="' + origin + '/">'))
  assert.ok(html.includes('<meta property="og:url" content="' + origin + '/">'))
  assert.ok(html.includes('<meta name="twitter:url" content="' + origin + '/">'))
  assert.ok(html.includes(origin + site.image))
  assert.doesNotMatch(html, /class="experience-row"/)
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
  assert.equal((output.get('sitemap.xml').match(/<loc>/g) ?? []).length, 2)
  assert.ok(output.get('sitemap.xml').includes(origin + '/about/'))
  assert.match(output.get('sitemap.xml'), /<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/)
  assert.ok(output.get('llms.txt').includes(site.role))
  assert.ok(output.get('llms.txt').includes(origin + '/clipper/'))
  assert.ok(output.get('llms.txt').includes(greenTech.preview))
})

test('About has a canonical static route, the podium photo and the complete experience archive', () => {
  const origin = 'https://portfolio.example'
  const { roles } = JSON.parse(readFileSync(new URL('../src/content.json', import.meta.url), 'utf8'))
  const html = siteMetadata(origin).transformIndexHtml.handler(readFileSync(new URL('../about/index.html', import.meta.url), 'utf8'))
  assert.ok(html.includes('<link rel="canonical" href="' + origin + '/about/">'))
  assert.match(html, /src="\/images\/about-1.webp"/)
  assert.equal((html.match(/class="experience-row"/g) ?? []).length, roles.length)
  assert.match(html, /Web &amp; Digital Systems Intern[\s\S]*?Aktif[\s\S]*?2025 – Sekarang/)
  assert.match(html, /href="\/#work"/)
  assert.doesNotMatch(html, /%PORTFOLIO_[A-Z_]+%/)
})

test('studio presets mask the fictional NIK and block the injection with shared PromptGate rules', () => {
  assert.equal(scan(nikExample).blocked, false)
  assert.equal(redact(nikExample), 'NIK: [PII_NIK_1]')
  assert.equal(scan(injectionExample).blocked, true)
  assert.deepEqual(scan(injectionExample).rules, ['ROLE_OVERRIDE', 'SYSTEM_PROMPT_DISCLOSURE'])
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
