import { setupStudio } from './portfolio/studio-controls.js'
import { setupHeroMarquee, setupMagnet, setupMenu, setupProjectPreview } from './portfolio/interactions.js'

const legacyAbout = ['#pengalaman', '#experience', '#stack', '#lab', '#lab-rag', '#lab-quran', '#lab-promptgate']
if (location.pathname === '/' && legacyAbout.includes(location.hash)) location.replace('/about/' + location.hash)

const header = document.querySelector('.site-header')
if (header) setupMenu(header)
const marquee = document.querySelector('[data-hero-marquee]')
const motion = document.querySelector('[data-hero-motion]')
if (marquee && motion) setupHeroMarquee(marquee, motion)
const projects = document.querySelector('[data-work-list]')
if (projects) setupProjectPreview(projects, document.querySelector('[data-work-preview]'))
for (const link of document.querySelectorAll('.round-link, .contact-pill')) setupMagnet(link)

const studio = document.querySelector('[data-studio]')
if (studio) setupStudio(studio)

const button = document.querySelector('[data-copy-email]')
const feedback = document.querySelector('.copy-feedback')

if (button && feedback) {
  let reset
  button.hidden = false

  button.addEventListener('click', async () => {
    clearTimeout(reset)
    feedback.textContent = ''

    try {
      await navigator.clipboard.writeText(button.dataset.copyEmail)
      button.textContent = 'Tersalin ✓'
      feedback.textContent = 'Alamat email disalin.'
      feedback.classList.remove('copy-feedback-visible')
    } catch {
      button.textContent = 'Salin Email'
      feedback.textContent = 'Salin alamat ini: ' + button.dataset.copyEmail
      feedback.classList.add('copy-feedback-visible')
    }

    reset = setTimeout(() => {
      button.textContent = 'Salin Email'
      if (!feedback.classList.contains('copy-feedback-visible')) feedback.textContent = ''
    }, 2000)
  })
}
