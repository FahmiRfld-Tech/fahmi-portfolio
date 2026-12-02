import { GITHUB } from '../editorial/content.js'
import { actionLink, anchorAlias, escapeHtml, renderContact, renderNav } from './layout.js'

const priorityRoles = [
  'Web & Digital Systems Intern',
  'Project Manager & Full-Stack Lead',
  "Head of Boys' Dormitory & Vice Chair Senior Resident XIII",
  'Technical Practicum Lab Coordinator',
]

const skills = [
  ['Applied AI & RAG', ['Python', 'Django REST', 'PostgreSQL', 'pgvector', 'Hybrid RRF', 'LLM Guardrails']],
  ['Full-Stack Web & Mobile', ['React', 'TypeScript', 'Tailwind CSS', 'Flutter', 'Supabase', 'Laravel']],
  ['Multimedia & Interactive Design', ['UI/UX', 'Whisper', 'FFmpeg', 'Web Audio API', 'Pemrosesan video']],
]

function renderRole(role) {
  const date = role.role === priorityRoles[0] ? '2025 – Sekarang' : role.date[0]
  const active = date.includes('Sekarang')

  return `<li class="experience-row">
    <div>
      <h3>${escapeHtml(role.role)}</h3>
      <p>${escapeHtml(role.org[0])}</p>
      <p class="role-impact">${escapeHtml(role.impact[0][0])}</p>
    </div>
    <div class="experience-meta">
      <span class="role-status${active ? ' active' : ''}">${active ? '<i aria-hidden="true"></i>Aktif' : 'Selesai'}</span>
      <span>${escapeHtml(date)}</span>
    </div>
  </li>`
}

export function renderAbout(roles, projects) {
  const ordered = [...priorityRoles.map(title => roles.find(role => role.role === title)),
    ...roles.filter(role => !priorityRoles.includes(role.role))]
  const byId = new Map(projects.map(project => [project.id, project]))

  return `${renderNav(true)}
    <main id="main" class="site-shell about" tabindex="-1">
      <section class="about-intro" aria-labelledby="about-title">
        <div>
          <p class="eyebrow">About Me</p>
          <h1 id="about-title">Dari multimedia ke rekayasa AI &amp; web.</h1>
          <p>Saya M. Fahmi Rifaldi, mahasiswa D4 Teknologi Rekayasa Multimedia di Telkom University. Saya membangun asisten AI berbasis sumber dan aplikasi web yang bisa dikelola langsung oleh penggunanya.</p>
        </div>
        <figure class="about-photo">
          <img src="/images/about-1.webp" alt="M. Fahmi Rifaldi berbicara menggunakan mikrofon di podium Telkom University" width="1040" height="693" decoding="async" fetchpriority="high">
          <figcaption>Telkom University</figcaption>
        </figure>
      </section>
      <section class="about-section" id="pengalaman" aria-labelledby="experience-title">
        ${anchorAlias('experience')}
        <div class="section-label"><h2 id="experience-title">Rekam Jejak &amp; Kepemimpinan</h2></div>
        <ol class="experience-list" role="list">${ordered.map(renderRole).join('')}</ol>
      </section>
      <section class="about-section" id="stack" aria-labelledby="stack-title">
        <div class="section-label"><h2 id="stack-title">Kemampuan Inti</h2></div>
        <div class="stack-grid">${skills.map(([group, tags]) => `<article>
          <h3>${escapeHtml(group)}</h3>
          <ul>${tags.map(tag => `<li>${escapeHtml(tag)}</li>`).join('')}</ul>
        </article>`).join('')}</div>
      </section>
      <section class="about-section" id="lab" aria-labelledby="lab-title">
        <div class="section-label"><h2 id="lab-title">Eksperimen Teknis</h2></div>
        <div class="related-grid">
          <article id="lab-promptgate"><h3>PromptGate</h3>${actionLink(byId.get('promptgate').link, 'Lihat repositori')}</article>
          <article id="lab-rag"><h3>Batam RAG Backend</h3>${actionLink(GITHUB + '/wisatabatam/blob/main/docs/RAG_V2.md?plain=1', 'Rujukan arsitektur RAG Batam')}</article>
          <article id="lab-quran"><h3>Sahabat Qur’an</h3>${actionLink(byId.get('quran').preview, 'Buka demo')}${actionLink(byId.get('quran').link, 'Kode sumber')}</article>
        </div>
      </section>
    </main>
    ${renderContact(true)}`
}
