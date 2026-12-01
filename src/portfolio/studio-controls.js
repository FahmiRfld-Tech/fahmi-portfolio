import { redact, scan } from '../editorial/promptgate.ts'
import { injectionExample, nikExample } from './studio.js'

function setPressed(buttons, selected) {
  for (const button of buttons) button.setAttribute('aria-pressed', String(button === selected))
}

function setupGuard(studio) {
  const buttons = [...studio.querySelectorAll('[data-prompt]')]
  const inputLabel = studio.querySelector('[data-guard-input]')
  const status = studio.querySelector('[data-guard-status]')
  const output = studio.querySelector('[data-guard-output]')
  const time = studio.querySelector('[data-guard-time]')
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')

  function inspect(button, animate = false) {
    const input = button.dataset.prompt === 'pii' ? nikExample : injectionExample
    const started = performance.now()
    const result = scan(input)
    const payload = result.blocked
      ? { blocked: true, risk: result.riskScore, rules: result.rules }
      : { input: redact(input).replace(/\[PII_NIK_\d+\]/g, '[REDACTED_PII]') }
    const json = JSON.stringify(payload, null, 2)
    const elapsed = performance.now() - started

    setPressed(buttons, button)
    inputLabel.textContent = input
    status.textContent = result.blocked ? 'Injeksi diblokir' : 'JSON valid · NIK disamarkan'
    status.classList.toggle('warning', result.blocked)
    status.classList.toggle('verified', !result.blocked)
    output.textContent = json
    time.textContent = elapsed < 1 ? '<1 ms' : elapsed.toFixed(1) + ' ms'
    time.hidden = false
    if (animate && !reducedMotion.matches) {
      for (const animation of output.getAnimations()) animation.cancel()
      output.animate([{ opacity: .3 }, { opacity: 1 }], { duration: 220 })
    }
  }

  for (const button of buttons) button.addEventListener('click', () => inspect(button, true))
  inspect(buttons[0])
}

function setupRetrieval(studio) {
  const buttons = [...studio.querySelectorAll('[data-retrieval]')]
  const results = studio.querySelectorAll('[data-retrieval-result]')
  for (const button of buttons) {
    button.addEventListener('click', () => {
      setPressed(buttons, button)
      for (const result of results) result.hidden = result.dataset.retrievalResult !== button.dataset.retrieval
    })
  }
}

function setupMedia(studio) {
  const clipper = studio.querySelector('[data-studio-clipper]')
  const video = clipper.querySelector('video')
  const play = studio.querySelector('[data-video-toggle]')
  const timeline = studio.querySelector('[data-video-seek]')
  const time = studio.querySelector('[data-video-time]')
  const videoFeedback = studio.querySelector('[data-video-feedback]')
  const crops = [...clipper.querySelectorAll('[data-crop]')]
  let pendingSeek = null

  function loadVideo() {
    if (!video.hasAttribute('src')) {
      video.preload = 'auto'
      video.src = video.dataset.src
    }
  }

  function syncTime(value) {
    const seconds = Math.floor(value)
    time.textContent = Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0')
    timeline.value = value
    timeline.setAttribute('aria-valuetext', time.textContent)
  }

  for (const button of crops) {
    button.addEventListener('click', () => {
      setPressed(crops, button)
      clipper.classList.toggle('portrait', button.dataset.crop === 'portrait')
    })
  }

  video.addEventListener('loadedmetadata', () => {
    timeline.max = video.duration
    if (pendingSeek !== null) video.currentTime = Math.min(pendingSeek, video.duration)
    pendingSeek = null
    syncTime(video.currentTime)
  })
  video.addEventListener('timeupdate', () => syncTime(video.currentTime))
  video.addEventListener('play', () => { play.textContent = 'Jeda klip' })
  for (const event of ['pause', 'ended']) {
    video.addEventListener(event, () => { play.textContent = 'Putar klip' })
  }
  video.addEventListener('error', () => { videoFeedback.textContent = 'Contoh video gagal dimuat.' })

  timeline.addEventListener('input', () => {
    const value = Number(timeline.value)
    if (video.readyState >= 1) video.currentTime = Math.min(value, video.duration)
    else pendingSeek = value
    syncTime(value)
  })

  const audio = studio.querySelector('[data-studio-audio]')
  const answer = audio.querySelector('[data-voice-line]')
  const speak = audio.querySelector('[data-speak]')
  const feedback = audio.querySelector('[data-voice-feedback]')
  const languages = [...audio.querySelectorAll('[data-voice-lang]')]
  const voiceLines = {
    id: 'Feri ke Singapura berangkat dari Batam Centre.',
    en: 'Ferries to Singapore depart from Batam Centre.',
  }
  const speech = audio.querySelector('[data-voice-player]')
  let language = 'id'

  function stopSpeech() {
    speech.pause()
    if (speech.readyState >= 1) speech.currentTime = 0
  }

  function updateSpeech(active) {
    speak.textContent = active ? 'Hentikan suara' : 'Dengar jawaban'
    audio.classList.toggle('speaking', active)
  }

  speech.addEventListener('play', () => updateSpeech(true))
  speech.addEventListener('pause', () => updateSpeech(false))
  speech.addEventListener('ended', () => updateSpeech(false))

  for (const button of languages) {
    button.addEventListener('click', () => {
      stopSpeech()
      setPressed(languages, button)
      language = button.dataset.voiceLang
      answer.lang = language
      answer.textContent = voiceLines[language]
      feedback.textContent = ''
    })
  }

  speak.addEventListener('click', async () => {
    if (!speech.paused) {
      stopSpeech()
      return
    }

    video.pause()
    feedback.textContent = ''
    const src = '/clipper/voice-' + language + '.mp3'
    if (speech.getAttribute('src') !== src) speech.src = src
    try {
      await speech.play()
    } catch (error) {
      if (error.name !== 'AbortError') feedback.textContent = 'Contoh suara belum bisa diputar.'
    }
  })

  play.addEventListener('click', async () => {
    if (!video.paused) {
      video.pause()
      return
    }
    stopSpeech()
    videoFeedback.textContent = ''
    try {
      await video.play()
    } catch (error) {
      if (error.name !== 'AbortError') videoFeedback.textContent = 'Klip belum bisa diputar. Coba lagi.'
    }
  })

  return {
    load: loadVideo,
    stop() {
      video.pause()
      stopSpeech()
    },
  }
}

export function setupStudio(studio) {
  setupGuard(studio)
  setupRetrieval(studio)
  const media = setupMedia(studio)
  const tabs = [...studio.querySelectorAll('[role="tab"]')]
  const panels = tabs.map(tab => document.getElementById(tab.getAttribute('aria-controls')))

  function select(index, focus = false) {
    tabs.forEach((tab, position) => {
      tab.setAttribute('aria-selected', String(position === index))
      tab.tabIndex = position === index ? 0 : -1
      panels[position].hidden = position !== index
    })
    if (panels[index].id === 'studio-media') media.load()
    else media.stop()
    if (focus) tabs[index].focus()
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => select(index))
    tab.addEventListener('keydown', event => {
      const keys = {
        ArrowRight: (index + 1) % tabs.length,
        ArrowLeft: (index + tabs.length - 1) % tabs.length,
        Home: 0,
        End: tabs.length - 1,
      }
      if (!Object.hasOwn(keys, event.key)) return
      event.preventDefault()
      select(keys[event.key], true)
    })
  })

  for (const control of studio.querySelectorAll('[data-studio-controls]')) control.hidden = false
}
