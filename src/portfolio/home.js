import { greenTech } from '../config/site.js'
import { BATAM_UPGRADE, GITHUB } from '../editorial/content.js'
import { actionLink, anchorAlias, arrowDown, escapeHtml, renderContact, renderNav } from './layout.js'
import { renderStudio } from './studio.js'

export const headline = 'M. Fahmi Rifaldi'
export const introduction = 'Merancang sistem AI terverifikasi anti-halusinasi dan produk web full-stack mandiri yang siap dipakai oleh bisnis maupun komunitas.'

const selected = [
  {
    id: 'batam', anchor: 'hallo-batam', label: 'Buka demo',
    category: 'Applied AI · Bilingual Voice & Hybrid RAG Concierge',
    summary: 'Asisten wisata dwibahasa dengan suara, teks, dan rujukan resmi. Rancangan Hybrid RAG menggabungkan pencarian teks PostgreSQL dan pgvector.',
  },
  {
    id: 'greentech', anchor: 'greentech', label: 'Buka website',
    category: 'Full-Stack · Bilingual Institutional & Research Platform',
    summary: 'Website dwibahasa untuk publikasi riset, produk, dan kolaborasi CoE GreenTech Telkom University.',
  },
  {
    id: 'clipper', anchor: 'lab-clipper', label: 'Buka demo',
    category: 'Applied AI & Multimedia · Automated Local Video Pipeline',
    summary: 'Mengubah video panjang menjadi klip vertikal siap tayang dengan pemrosesan lokal.',
  },
  {
    id: 'cireundeu', anchor: 'cireundeu', label: 'Buka portal',
    category: 'Full-Stack · Cultural Tourism Portal & UMKM Custom CMS',
    summary: 'Portal reservasi wisata budaya dan CMS yang bisa dikelola langsung oleh UMKM lokal.',
  },
]

function renderProject(project, item, index) {
  const source = item.id === 'clipper' ? GITHUB + '/fahmi-portfolio/tree/main/src/clipper' : project.link
  const links = [
    actionLink(project.preview, item.label),
    source && source !== project.preview ? actionLink(source, 'Kode sumber') : '',
    item.id === 'batam' ? actionLink(BATAM_UPGRADE, 'Lihat commit') : '',
  ].join('')
  return `<article class="work-row" id="${item.anchor}" data-work-row aria-labelledby="work-${item.id}">
    <figure class="work-thumb">
      <img src="${escapeHtml(project.image)}" alt="${escapeHtml(project.alt[0])}" width="${project.width}" height="${project.height}" loading="lazy" decoding="async">
    </figure>
    <span class="work-index" aria-hidden="true">0${index + 1}</span>
    <div class="work-description">
      <h3 id="work-${item.id}">${escapeHtml(project.name[0])}</h3>
      <p>${escapeHtml(item.summary)}</p>
    </div>
    <div class="work-meta">
      <p>${escapeHtml(item.category)}</p>
      <div class="work-actions">${links}</div>
    </div>
  </article>`
}

function renderHero() {
  const wordmark = 'M FAHMI RIFALDI — APPLIED AI &amp; FULL-STACK —'
  return `<section class="hero" id="prolog" aria-labelledby="hero-title">
    <div class="name-rail" data-hero-marquee aria-hidden="true">
      <div class="name-track"><span>${wordmark}</span><span>${wordmark}</span></div>
    </div>
    <div class="hero-portrait">
      <img class="hero-photo" src="/images/fahmi-hero-cutout.png" alt="Potret M. Fahmi Rifaldi mengenakan blazer hitam" width="1536" height="2048" fetchpriority="high" decoding="async">
    </div>
    <div class="site-shell hero-stage">
      <div class="hero-identity">
        <div class="hero-kicker">
          <p class="hero-eyebrow">00 // Portfolio</p>
          <button class="hero-motion" type="button" data-hero-motion aria-pressed="false" aria-label="Jeda teks berjalan" title="Jeda teks berjalan" hidden>
            <svg class="hero-motion-pause" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true" focusable="false"><path d="M5 3.5v9m6-9v9"/></svg>
            <svg class="hero-motion-play" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="m5 3 7 5-7 5Z"/></svg>
          </button>
        </div>
        <h1 id="hero-title">${headline}</h1>
        <p class="hero-subtitle">Merancang sistem AI terverifikasi &amp; produk web full-stack.</p>
      </div>
      <div class="hero-roles">
        ${arrowDown}
        <p>Applied AI Engineer<br>Full-Stack Developer</p>
        <span class="hero-availability"><i aria-hidden="true"></i>Available for Projects · Bandung, ID</span>
      </div>
    </div>
  </section>`
}

export function renderHome(projects) {
  const byId = new Map([...projects, greenTech].map(project => [project.id, project]))
  return `<div class="hero-shell">
    ${renderNav()}
    <main id="main" tabindex="-1">
      ${renderHero()}
      <section class="site-shell intro" aria-label="Pengantar">
        <p class="intro-lead">${introduction}</p>
        <div class="intro-side">
          <p>RAG, LLM Guardrails, dan antarmuka yang mudah dipakai.</p>
          ${actionLink('/about/', 'About Me', 'round-link')}
        </div>
      </section>
      <section class="site-shell work" id="work" aria-labelledby="work-title">
        ${anchorAlias('karya')}${anchorAlias('projects')}
        ${['playground', 'rag-trace', 'batam-xray'].map(anchorAlias).join('')}
        <div class="section-label"><h2 id="work-title">Selected Work</h2><span>01–04</span></div>
        <div class="work-list" data-work-list>
          ${selected.map((item, index) => renderProject(byId.get(item.id), item, index)).join('')}
        </div>
        <figure class="floating-preview" data-work-preview aria-hidden="true" hidden>
          <img alt="" width="360" height="240">
        </figure>
      </section>
      <section class="workbench-section" id="workbench" aria-labelledby="workbench-title">
        <div class="site-shell workbench-inner">
          <div class="section-label"><h2 id="workbench-title">Interactive Sandbox // Studio Workbench</h2></div>
          ${renderStudio()}
          <a class="related-link" href="/about/#lab">Repositori PromptGate &amp; eksperimen lain ${arrowDown}</a>
        </div>
      </section>
    </main>
  </div>
    ${renderContact()}`
}
