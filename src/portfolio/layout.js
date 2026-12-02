import { site } from '../config/site.js'
import { EMAIL, GITHUB } from '../editorial/content.js'

const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }
export const escapeHtml = value => value.replace(/[&<>"]/g, character => entities[character])
export const mail = 'mailto:' + EMAIL
export const arrow = '<svg class="out-arrow" aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12 12 4M6 4h6v6"/></svg>'
export const arrowDown = '<svg class="out-arrow" aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4l8 8H6m6 0V6"/></svg>'
export const anchorAlias = id => `<span class="anchor-alias" id="${id}" aria-hidden="true"></span>`

export function actionLink(href, label, className = 'project-link') {
  const external = href.startsWith('https://')
  return `<a class="${className}" href="${escapeHtml(href)}"${external ? ' target="_blank" rel="noopener noreferrer"' : ''}>${escapeHtml(label)} ${arrow}</a>`
}

export function renderNav(about = false) {
  const links = [
    ['Work', about ? '/#work' : '#work'],
    ['Workbench', about ? '/#workbench' : '#workbench'],
    ['About', '/about/'],
    ['Contact', '#contact'],
  ].map(([label, href]) => `<a href="${href}"${about && label === 'About' ? ' aria-current="page"' : ''}>${label}</a>`).join('')
  return `<a class="skip-link" href="#main">Lewati ke konten</a>
    <header class="site-header ${about ? 'site-header-light' : 'site-header-hero'}">
      <div class="site-shell nav-inner">
        <a class="brand" href="/" aria-label="Beranda – ${escapeHtml(site.name)}"><span aria-hidden="true">©</span> ${escapeHtml(site.name)}</a>
        <nav class="header-nav" aria-label="Navigasi utama">${links}</nav>
        <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="site-menu" data-menu-open hidden>Menu <span aria-hidden="true">+</span></button>
      </div>
      <dialog class="menu-drawer" id="site-menu" aria-label="Menu navigasi">
        <div class="drawer-inner">
          <button class="menu-toggle" type="button" data-menu-close autofocus>Tutup <span aria-hidden="true">×</span></button>
          <nav aria-label="Navigasi mobile">${links}</nav>
        </div>
      </dialog>
    </header>`
}

export function renderContact(about = false) {
  return `<footer class="contact" id="contact" aria-labelledby="contact-title">
    <div class="site-shell contact-inner">
      <div class="contact-heading">
        <h2 id="contact-title">Mari bangun sesuatu yang berguna.</h2>
        <div class="contact-action">
          ${actionLink(mail, 'Hubungi Saya', 'round-link round-cobalt')}
        </div>
      </div>
      <div class="contact-links">
        <a class="contact-pill" href="${mail}">${EMAIL}</a>
        <button class="contact-pill copy-button" type="button" data-copy-email="${EMAIL}" hidden>Salin Email</button>
        ${actionLink(GITHUB, 'GitHub', 'contact-pill')}
        <a class="contact-pill" href="${about ? '/#work' : '/about/'}">${about ? '← Kembali ke Karya' : 'About Me →'}</a>
      </div>
      <p class="copy-feedback" role="status"></p>
    </div>
  </footer>`
}
