import { readFileSync } from 'node:fs'
import { EMAIL, GITHUB, LINKEDIN } from './src/editorial/content.js'
import { site, clipperPage, greenTech } from './src/config/site.js'
import { renderHome } from './src/portfolio/home.js'
import { renderAbout } from './src/portfolio/about.js'
import { escapeHtml } from './src/portfolio/layout.js'

const { projects, roles } = JSON.parse(readFileSync(new URL('./src/content.json', import.meta.url), 'utf8'))

export const primarySiteUrl = site.url

export function resolveSiteUrl(value = primarySiteUrl) {
  const url = new URL(value || primarySiteUrl)
  if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash || url.pathname !== '/') {
    throw new Error('PORTFOLIO_SITE_URL must be an HTTPS origin, without credentials, path, query, or fragment.')
  }
  return url.origin
}

export function siteMetadata(origin) {
  const homeUrl = origin + '/'
  const personId = homeUrl + '#person'
  const websiteId = homeUrl + '#website'
  const portrait = origin + site.portrait
  const alternateNames = ['Fahmi Rifaldi', 'Muhamad Fahmi Rifaldi']
  const siteName = 'Fahmi Rifaldi — Portfolio'
  const values = {
    SITE_URL: origin,
    NAME: site.name,
    SITE_NAME: siteName,
    TITLE: 'Fahmi Rifaldi (M. Fahmi Rifaldi) — Applied AI & Full-Stack Engineer',
    DESCRIPTION: 'Portofolio resmi Fahmi Rifaldi (M. Fahmi Rifaldi), Applied AI Engineer dan Full-Stack Developer asal Bandung. Spesialis arsitektur RAG, LLM Guardrails, dan produk web mandiri.',
    SOCIAL_DESCRIPTION: 'Portofolio resmi Fahmi Rifaldi. Merancang sistem AI terverifikasi anti-halusinasi dan produk web full-stack mandiri.',
    KEYWORDS: 'Fahmi Rifaldi, M. Fahmi Rifaldi, Muhamad Fahmi Rifaldi, Applied AI Engineer, Full-Stack Developer, Portofolio Fahmi Rifaldi, AI Engineer Indonesia',
    IMAGE: origin + site.image,
    IMAGE_ALT: site.imageAlt,
    PORTRAIT: portrait,
    CLIPPER_URL: origin + clipperPage.path,
    CLIPPER_TITLE: clipperPage.title + ' – ' + site.name,
    CLIPPER_DESCRIPTION: clipperPage.description.id,
  }
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': websiteId,
        url: homeUrl,
        name: 'Fahmi Rifaldi — Applied AI & Full-Stack Engineer',
        alternateName: [site.name, alternateNames[1]],
        inLanguage: 'id-ID',
      },
      {
        '@type': 'ProfilePage',
        '@id': homeUrl + '#profilepage',
        url: homeUrl,
        name: 'Portofolio Resmi Fahmi Rifaldi',
        inLanguage: 'id-ID',
        isPartOf: { '@id': websiteId },
        mainEntity: { '@id': personId },
      },
      {
        '@type': 'Person',
        '@id': personId,
        name: site.name,
        alternateName: alternateNames,
        url: homeUrl,
        image: portrait,
        jobTitle: 'Applied AI Engineer & Full-Stack Developer',
        description: 'Applied AI Engineer dan Full-Stack Developer yang merancang sistem AI terverifikasi (Hybrid RAG, LLM Guardrails) dan produk web mandiri.',
        email: EMAIL,
        worksFor: {
          '@type': 'Organization',
          name: 'Center of Excellence (CoE) GreenTech, Telkom University',
          url: greenTech.preview,
        },
        affiliation: { '@type': 'CollegeOrUniversity', name: 'Telkom University' },
        address: { '@type': 'PostalAddress', addressLocality: 'Bandung', addressRegion: 'Jawa Barat', addressCountry: 'ID' },
        knowsAbout: [
          'Applied Artificial Intelligence', 'Retrieval-Augmented Generation (RAG)',
          'LLM Security & Guardrails', 'Full-Stack Web Development', 'PostgreSQL',
          'pgvector', 'Python', 'React', 'TypeScript',
        ],
        sameAs: [GITHUB, LINKEDIN],
      },
    ],
  }
  return {
    name: 'portfolio-site-metadata',
    transformIndexHtml: {
      order: 'pre',
      handler: html => html.replace(/%PORTFOLIO_(SITE_URL|NAME|SITE_NAME|TITLE|DESCRIPTION|SOCIAL_DESCRIPTION|KEYWORDS|IMAGE|IMAGE_ALT|PORTRAIT|CLIPPER_URL|CLIPPER_TITLE|CLIPPER_DESCRIPTION)%/g,
        (_, key) => escapeHtml(values[key]))
        .replace('%PORTFOLIO_SCHEMA%', () => JSON.stringify(schema).replaceAll('<', '\\u003c'))
        .replace('%PORTFOLIO_HOME%', () => renderHome(projects))
        .replace('%PORTFOLIO_ABOUT%', () => renderAbout(roles, projects))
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
        .replaceAll('%PORTFOLIO_GREENTECH_URL%', greenTech.preview)
        .replace(/\]\(\/(?!\/)/g, '](' + origin + '/')
      this.emitFile({ type: 'asset', fileName: 'llms.txt', source: llms })
      const sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n' +
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
        ['/', '/about', clipperPage.path].map(path => '  <url><loc>' + origin + path + '</loc></url>\n').join('') +
        '</urlset>\n'
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: 'User-agent: *\nAllow: /\nSitemap: ' + origin + '/sitemap.xml\n' })
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: sitemap })
    },
  }
}
