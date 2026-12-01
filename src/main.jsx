import { setupStudio } from './portfolio/studio-controls.js'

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
