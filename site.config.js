import { readFileSync } from 'node:fs'
import { chapterTitles, EMAIL, GITHUB, LINKEDIN, formatDateRange, heroHeadline, heroSummary } from './src/editorial/content.js'
import { site, clipperPage } from './src/config/site.js'
import { orderExperience } from './src/editorial/experience.js'

const { projects, roles } = JSON.parse(readFileSync(new URL('./src/content.json', import.meta.url), 'utf8'))

export const primarySiteUrl = site.url

const htmlEscapes = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }
const escapeHtml = value => value.replace(/[&<>"]/g, character => htmlEscapes[character])

function portfolioFallback() {
  const heading = heroHeadline[0].map(line => line.map(part => part.accent ?? part).join('')).join(' ')
  const section = (id, title, markup = '') => `<section id="${id}"><h2>${escapeHtml(title)}</h2>${markup}</section>`
  const projectLink = project => `<a href="${escapeHtml(project.preview)}">${escapeHtml(project.name[0])}</a> — ${escapeHtml(project.summary[0].split('. ')[0])}`
  const [batam, clipper, community, ...other] = projects
  const experiences = orderExperience(roles).map(({ role, org, date }) =>
    '<li><strong>' + escapeHtml(role) + '</strong> · ' + escapeHtml(org[0]) + ' · ' + escapeHtml(formatDateRange(date[0])) + '</li>').join('')
  return `<div class="portfolio-fallback wrap">
    <header>${escapeHtml(site.name)}</header>
    <main id="main">
      <section id="prolog"><h1>${escapeHtml(heading)}</h1><p>${escapeHtml(heroSummary[0])}</p></section>
      ${section('hallo-batam', batam.name[0], `<p>${projectLink(batam)}</p>`)}
      ${section('cireundeu', community.name[0], `<p>${projectLink(community)}</p>`)}
      ${section('experience', chapterTitles.experience[0], '<ol class="fallback-experience">' + experiences + '</ol>')}
      ${section('lab', chapterTitles.lab[0], '<ul>' + [clipper, ...other].map(project => `<li>${projectLink(project)}</li>`).join('') + '</ul>')}
      ${section('contact', chapterTitles.contact[0], `<p><a href="${GITHUB}">GitHub</a> · <a href="mailto:${EMAIL}">${EMAIL}</a></p>`)}
    </main>
  </div>`
}

export function resolveSiteUrl(value = primarySiteUrl) {
  const url = new URL(value || primarySiteUrl)
  if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash || url.pathname !== '/') {
    throw new Error('PORTFOLIO_SITE_URL must be an HTTPS origin, without credentials, path, query, or fragment.')
  }
  return url.origin
}

export function siteMetadata(origin) {
  const values = {
    SITE_URL: origin,
    NAME: site.name,
    TITLE: site.name + ' — ' + site.role,
    ROLE: site.role,
    DESCRIPTION: site.description.id,
    IMAGE: origin + site.image,
    IMAGE_ALT: site.imageAlt,
    CLIPPER_URL: origin + clipperPage.path,
    CLIPPER_TITLE: clipperPage.title + ' – ' + site.name,
    CLIPPER_DESCRIPTION: clipperPage.description.id,
  }
  const person = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': origin + '/#person',
    name: site.name,
    url: origin + '/',
    jobTitle: site.role,
    image: origin + site.portrait,
    description: Object.entries(site.description).map(([language, description]) => ({ '@value': description, '@language': language })),
    email: EMAIL,
    affiliation: { '@type': 'CollegeOrUniversity', name: 'Telkom University' },
    address: { '@type': 'PostalAddress', addressLocality: 'Bandung', addressRegion: 'Jawa Barat', addressCountry: 'ID' },
    sameAs: [GITHUB, LINKEDIN],
    knowsAbout: [
      'Applied AI', 'Retrieval-augmented generation (RAG)', 'Full-stack engineering', site.discipline,
      ...projects.slice(0, 3).map(project => ({
        '@type': 'CreativeWork',
        name: project.name[0],
        url: new URL(project.preview, origin).href,
      })),
    ],
  }
  return {
    name: 'portfolio-site-metadata',
    transformIndexHtml: {
      order: 'pre',
      handler: html => html.replace(/%PORTFOLIO_(SITE_URL|NAME|TITLE|ROLE|DESCRIPTION|IMAGE|IMAGE_ALT|CLIPPER_URL|CLIPPER_TITLE|CLIPPER_DESCRIPTION)%/g,
        (_, key) => escapeHtml(values[key]))
        .replace('%PORTFOLIO_PERSON%', () => JSON.stringify(person).replaceAll('<', '\\u003c'))
        .replace('%PORTFOLIO_FALLBACK%', () => portfolioFallback())
        .replace('%PORTFOLIO_CLIPPER_FALLBACK%', () => '<main class="clipper-fallback"><a href="/">← ' +
          escapeHtml(clipperPage.back.id) + '</a><h1>' + escapeHtml(clipperPage.title) + '</h1><p>' +
          escapeHtml(clipperPage.description.id) + '</p><p>' + escapeHtml(site.name) + '</p></main>'),
    },
    generateBundle() {
      const llms = readFileSync(new URL('./public/llms.txt', import.meta.url), 'utf8')
        .replaceAll('%PORTFOLIO_ROLE%', site.role)
        .replaceAll('%PORTFOLIO_DISCIPLINE%', site.discipline)
        .replaceAll('%PORTFOLIO_DESCRIPTION_EN%', site.description.en)
        .replaceAll('%PORTFOLIO_DESCRIPTION_ID%', site.description.id)
        .replaceAll('%PORTFOLIO_SITE_URL%', origin)
        .replace(/\]\(\/(?!\/)/g, '](' + origin + '/')
      this.emitFile({ type: 'asset', fileName: 'llms.txt', source: llms })
      const lastmod = new Date().toISOString().slice(0, 10)
      const sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n' +
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
        '  <url><loc>' + origin + '/</loc><lastmod>' + lastmod + '</lastmod></url>\n</urlset>\n'
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: 'User-agent: *\nAllow: /\nSitemap: ' + origin + '/sitemap.xml\n' })
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: sitemap })
    },
  }
}
