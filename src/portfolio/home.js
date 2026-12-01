import { greenTech, site } from '../config/site.js'
import { BATAM_UPGRADE, EMAIL, GITHUB } from '../editorial/content.js'
import { renderStudio, waveform } from './studio.js'

export const headline = 'Sistem AI terverifikasi. Produk web yang mandiri.'
export const introduction = 'Merancang arsitektur AI anti-halusinasi dan platform digital siap pakai yang mudah dikelola bisnis maupun komunitas.'

const featured = [
  {
    id: 'batam', anchor: 'hallo-batam', category: 'AI Tourism Concierge', action: 'Buka demo',
    description: 'Asisten wisata dwibahasa berbasis suara dan teks dengan jawaban yang merujuk sumber resmi. Rancangan Hybrid RAG menggabungkan pencarian teks PostgreSQL dan pgvector.',
    tags: ['Hybrid RAG', 'PostgreSQL', 'Supabase'],
  },
  {
    id: 'promptgate', anchor: 'lab-promptgate', category: 'LLM Security Middleware', action: 'Lihat repositori',
    description: 'Lapisan proteksi API untuk memblokir pola prompt injection, menyamarkan data sensitif (NIK & kontak) otomatis, dan memperbaiki sintaks JSON.',
    tags: ['Python', 'AI Guardrails', 'PII Redaction'],
  },
  {
    id: 'cireundeu', anchor: 'cireundeu', category: 'Community Web & CMS', action: 'Buka portal',
    description: 'Ekosistem reservasi wisata budaya dan manajemen katalog mandiri yang dirancang agar mudah dikelola langsung oleh pelaku UMKM lokal.',
    tags: ['Full-Stack Web', 'Custom CMS', 'Community'],
  },
  {
    id: 'greentech', anchor: 'greentech', category: 'Website Institusi', action: 'Buka website',
    description: 'Saya membangun website CoE GreenTech Telkom University untuk menampilkan riset, produk, dan peluang kolaborasi dalam bahasa Indonesia dan Inggris.',
    tags: ['Website Dwibahasa', 'Publikasi Riset'],
  },
]

const lab = [
  {
    id: 'rag',
    description: 'Sandbox Django REST untuk komparasi chunking, hybrid retrieval BM25 + pgvector RRF, dan evaluasi anti-halusinasi.',
    reference: 'https://github.com/FahmiRfld-Tech/wisatabatam/blob/main/docs/RAG_V2.md?plain=1',
    referenceLabel: 'Rujukan arsitektur RAG Batam',
  },
  {
    id: 'clipper',
    description: 'Pipeline pemrosesan lokal untuk memotong rekaman video panjang menjadi klip vertikal siap tayang secara otomatis.',
  },
  {
    id: 'quran',
    description: "Prototipe aplikasi web untuk mengeksplorasi ayat Al-Qur'an melalui alur pembelajaran tematik yang terstruktur.",
  },
]

const trackRecord = [
  { title: 'Web & Digital Systems Intern', date: '2025 – Sekarang', active: true },
  {
    title: 'Project Manager & Full-Stack Lead',
    org: 'KKN Tematik Digitalisasi Cireundeu (13 Anggota Tim)',
  },
  {
    title: "Head of Boys' Dormitory & Vice Chair Senior Resident XIII",
    org: 'Telkom University (3.000+ Penghuni)',
  },
  {
    title: 'Technical Practicum Lab Coordinator',
    org: 'Fakultas Ilmu Terapan, Telkom University (300+ Mahasiswa)',
  },
]

const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }
export const escapeHtml = value => value.replace(/[&<>"]/g, character => entities[character])
const arrow = '<svg class="out-arrow" aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12 12 4M6 4h6v6"/></svg>'
const downArrow = '<svg class="down-arrow" aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3v10m-4-4 4 4 4-4"/></svg>'
const mail = 'mailto:' + EMAIL
const anchorAlias = id => `<span class="anchor-alias" id="${id}" aria-hidden="true"></span>`

function projectLink(href, label, className = 'project-link') {
  const external = href.startsWith('https://')
  return `<a class="${className}" href="${escapeHtml(href)}"${external ? ' target="_blank" rel="noopener noreferrer"' : ''}>${escapeHtml(label)} ${arrow}</a>`
}

function sectionHeader(label, title, id) {
  return `<div class="section-heading"><p class="eyebrow">${label}</p><h2 id="${id}">${title}</h2></div>`
}

function projectPreview(project) {
  if (project.id === 'batam') {
    return `<figure class="project-preview batam-preview" role="img"
      aria-label="Pratinjau asisten suara dwibahasa dengan rujukan sumber resmi">
      <div class="preview-bar"><span><span class="preview-live" aria-hidden="true"></span> Voice concierge</span><span class="preview-lang"><b>ID</b><span>EN</span></span></div>
      ${waveform()}
      <div class="preview-source">
        <span class="preview-check" aria-hidden="true">✓</span>
        <div><strong>Sumber Resmi Terverifikasi</strong><span>BP Batam · Terminal Batam Centre</span></div>
      </div>
    </figure>`
  }

  if (project.id === 'promptgate') {
    return `<figure class="project-preview guard-preview" role="img"
      aria-label="Alur PromptGate dari input melalui penyaring injeksi dan masker PII hingga JSON valid. Empat tahap dengan waktu contoh 14 milidetik.">
      <div class="preview-bar"><span>Alur proteksi</span><span class="preview-sample">14 ms · contoh</span></div>
      <div class="guard-flow">
        <div class="guard-node"><b>Input</b><code>prompt</code></div>
        <div class="guard-node"><b>Injection Shield</b><code>scan</code></div>
        <div class="guard-node"><b>PII Masker</b><code>redact</code></div>
        <div class="guard-node"><b>Valid JSON</b><code>{ }</code></div>
      </div>
    </figure>`
  }

  const green = project.id === 'greentech'
  const alt = green ? 'Halaman depan website CoE GreenTech Telkom University' : 'Halaman depan Kampung Adat Cireundeu'
  const hostname = new URL(project.preview).hostname
  return `<figure class="project-preview browser-preview">
    <div class="preview-bar browser-bar" aria-hidden="true">
      <span class="browser-dots"><i></i><i></i><i></i></span>
      <span class="browser-host">${escapeHtml(hostname)}</span>
      ${green ? '<span class="preview-lang"><b>ID</b><span>EN</span></span>' : ''}
    </div>
    <div class="browser-canvas"><img src="${escapeHtml(project.image)}" width="${project.width}" height="${project.height}" alt="${alt}" loading="lazy" decoding="async"></div>
  </figure>`
}

function featureCard(project, item) {
  const label = escapeHtml(project.name[0])
  const source = project.link && project.link !== project.preview ? projectLink(project.link, 'Kode sumber') : ''
  const evidence = item.id === 'batam' ? projectLink(BATAM_UPGRADE, 'Lihat commit') : ''
  return `<article class="feature-card" id="${item.anchor}" aria-labelledby="${item.anchor}-title">
    ${item.id === 'batam' ? ['playground', 'rag-trace', 'batam-xray'].map(anchorAlias).join('') : ''}
    ${projectPreview(project)}
    <div class="feature-copy">
      <p class="eyebrow project-category">${item.category}</p>
      <h3 id="${item.anchor}-title">${label}</h3>
      <p class="feature-description">${item.description}</p>
      <ul class="tech-tags" aria-label="Teknologi">${item.tags.map(tag => `<li>${tag}</li>`).join('')}</ul>
      <div class="project-actions">${projectLink(project.preview, item.action)}${source}${evidence}</div>
    </div>
  </article>`
}

function experienceRow(roles, item) {
  const role = roles.find(role => role.role === item.title)
  const org = item.org ?? role.org[0]
  const date = item.date ?? role.date[0]
  return `<li class="experience-row">
    <div class="experience-copy"><h3>${escapeHtml(role.role)}</h3><p>${escapeHtml(org)}</p></div>
    <div class="experience-meta">
      <span class="experience-status${item.active ? ' experience-status-active' : ''}">${item.active ? '<span class="status-dot" aria-hidden="true"></span>Aktif' : 'Selesai'}</span>
      <span class="experience-date">${escapeHtml(date)}</span>
    </div>
  </li>`
}

function labCard(project, item, index) {
  const href = item.reference ?? project.preview
  const external = href.startsWith('https://')
  const source = project.link && project.link !== project.preview && project.link !== href
    ? projectLink(project.link, 'Kode sumber') : ''
  const name = escapeHtml(project.name[0])
  return `<article class="lab-card" id="lab-${item.id}">
    <a class="lab-main" href="${escapeHtml(href)}"${external ? ' target="_blank" rel="noopener noreferrer"' : ''}>
      <div class="lab-card-top"><span class="lab-index" aria-hidden="true">0${index + 1}</span>${arrow}</div>
      <h3>${name}</h3>
      <p>${item.description}</p>
      ${item.referenceLabel ? `<span class="lab-reference">${item.referenceLabel}</span>` : ''}
    </a>
    ${source ? `<div class="lab-source">${source}</div>` : ''}
  </article>`
}

export function renderHome(projects, roles) {
  const projectsById = new Map([...projects, greenTech].map(project => [project.id, project]))
  return `
    <a class="skip-link" href="#main">Lewati ke konten</a>
    <header class="site-header">
      <div class="container header-inner">
        <div class="header-identity"><a class="brand" href="#prolog">${escapeHtml(site.name)}</a><span class="location-label" aria-label="Bandung, Indonesia">BDG · ID</span></div>
        <nav class="header-nav" aria-label="Navigasi utama">
          <a href="#karya">Karya</a><a href="#pengalaman">Rekam Jejak</a><a href="#lab">Lab</a>
        </nav>
        <a class="button button-primary header-contact" href="${mail}">Diskusi Proyek ${arrow}</a>
      </div>
    </header>
    <main id="main" class="container" tabindex="-1">
      <section class="hero section" id="prolog" aria-labelledby="hero-title">
        <div class="hero-copy">
          <p class="hero-status"><span class="status-dot" aria-hidden="true"></span>Applied AI &amp; Multimedia Engineer</p>
          <h1 id="hero-title">${headline}</h1>
          <p class="hero-intro">${introduction}</p>
          <div class="actions hero-actions">
            <a class="button button-primary" href="#karya">Lihat Karya Pilihan ${downArrow}</a>
            ${projectLink(GITHUB, 'GitHub', 'button button-secondary')}
          </div>
          <dl class="hero-specs">
            <div><dt>01 / RAG</dt><dd>tsvector + pgvector</dd></div>
            <div><dt>02 / Guardrail</dt><dd>PII &amp; Injection Filter</dd></div>
            <div><dt>03 / Product</dt><dd>3.000+ penghuni asrama</dd></div>
          </dl>
        </div>
        ${renderStudio()}
      </section>
      <section class="section" id="karya" aria-labelledby="work-title">
        ${anchorAlias('projects')}
        ${sectionHeader('01 // SELECTED WORK', 'Produk &amp; Arsitektur Pilihan', 'work-title')}
        <div class="work-grid">
          ${featured.map(item => featureCard(projectsById.get(item.id), item)).join('')}
        </div>
      </section>
      <section class="section" id="pengalaman" aria-labelledby="experience-title">
        ${anchorAlias('experience')}${anchorAlias('stack')}
        ${sectionHeader('02 // TRACK RECORD', 'Rekam Jejak &amp; Kepemimpinan', 'experience-title')}
        <ol class="experience-list" role="list">
          ${trackRecord.map(item => experienceRow(roles, item)).join('')}
        </ol>
      </section>
      <section class="section" id="lab" aria-labelledby="lab-title">
        ${sectionHeader('03 // LAB', 'Laboratorium &amp; Eksplorasi', 'lab-title')}
        <div class="lab-grid">${lab.map((item, index) => labCard(projectsById.get(item.id), item, index)).join('')}</div>
      </section>
    </main>
    <footer class="container section" id="contact" aria-labelledby="contact-title">
      <div class="contact-card">
        <h2 id="contact-title">Siap mendiskusikan sistem AI atau produk web Anda?</h2>
        <p>Terbuka untuk kolaborasi engineering, pengembangan sistem RAG, dan pembuatan produk digital.</p>
        <div class="actions contact-actions">
          ${projectLink(mail, 'Kirim Email', 'button button-primary')}
          <button class="button button-secondary copy-button" type="button" data-copy-email="${EMAIL}" hidden>Salin Email</button>
          ${projectLink(GITHUB, 'GitHub', 'text-link')}
        </div>
        <p class="copy-feedback" role="status"></p>
      </div>
    </footer>`
}
