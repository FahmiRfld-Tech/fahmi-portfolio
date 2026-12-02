const touchMenu = matchMedia('(max-width: 767px)')
const pointerMotion = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)')

export function setupMenu(header) {
  const menu = header.querySelector('dialog')
  const opener = header.querySelector('[data-menu-open]')
  if (!menu || typeof menu.showModal !== 'function') return

  header.dataset.menuReady = ''
  opener.hidden = false
  opener.addEventListener('click', () => {
    menu.showModal()
    opener.setAttribute('aria-expanded', 'true')
  })
  menu.addEventListener('close', () => opener.setAttribute('aria-expanded', 'false'))
  menu.addEventListener('click', event => {
    if (event.target === menu || event.target.closest('a, [data-menu-close]')) menu.close()
  })
  touchMenu.addEventListener('change', () => {
    if (!touchMenu.matches && menu.open) menu.close()
  })
}

export function setupHeroMarquee(rail, button) {
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
  let paused = false
  let visible = true

  function update() {
    rail.toggleAttribute('data-playing', visible && !paused && !reducedMotion.matches)
    button.hidden = reducedMotion.matches
  }

  button.addEventListener('click', () => {
    paused = !paused
    const label = paused ? 'Putar teks berjalan' : 'Jeda teks berjalan'
    button.setAttribute('aria-pressed', String(paused))
    button.setAttribute('aria-label', label)
    button.title = label
    update()
  })
  reducedMotion.addEventListener('change', update)
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      update()
    }).observe(rail)
  }
  update()
}

export function setupProjectPreview(list, preview) {
  const image = preview.querySelector('img')
  let frame = 0
  let x = 0
  let y = 0
  let nextX = 0
  let nextY = 0
  let activeRow = null
  let lastPointer = null

  function close() {
    preview.hidden = true
    activeRow = null
    cancelAnimationFrame(frame)
    frame = 0
  }

  function draw() {
    x += (nextX - x) * .21
    y += (nextY - y) * .21
    preview.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)'
    frame = Math.abs(nextX - x) + Math.abs(nextY - y) > .55 ? requestAnimationFrame(draw) : 0
  }

  function place(event, first = false) {
    const width = preview.offsetWidth
    const height = preview.offsetHeight
    const side = event.clientX + width + 22 < innerWidth ? event.clientX + 18 : event.clientX - width - 18
    nextX = Math.max(9, Math.min(innerWidth - width - 9, side))
    nextY = Math.max(9, Math.min(innerHeight - height - 9, event.clientY - height / 2))
    if (first) {
      x = nextX
      y = nextY
    }
    lastPointer = [event.clientX, event.clientY]
    if (!frame) frame = requestAnimationFrame(draw)
  }

  for (const row of list.querySelectorAll('[data-work-row]')) {
    row.addEventListener('pointermove', event => {
      if (!pointerMotion.matches || innerWidth < 768 || event.pointerType !== 'mouse') return
      const first = preview.hidden
      if (activeRow !== row) {
        image.src = row.querySelector('img').src
        preview.hidden = false
        activeRow = row
      }
      place(event, first)
    }, { passive: true })
    row.addEventListener('pointerleave', event => {
      if (activeRow === row && !event.relatedTarget?.closest?.('[data-work-row]')) close()
    })
  }

  list.addEventListener('pointerleave', close)
  window.addEventListener('scroll', () => {
    if (activeRow && document.elementFromPoint(...lastPointer)?.closest('[data-work-row]') !== activeRow) close()
  }, { passive: true })
  window.addEventListener('resize', close, { passive: true })
  pointerMotion.addEventListener('change', close)
  list.dataset.previewReady = ''
}

export function setupMagnet(link) {
  function reset() { link.style.removeProperty('transform') }

  link.addEventListener('pointermove', event => {
    if (!pointerMotion.matches || event.pointerType !== 'mouse') return
    const { left, top, width, height } = link.getBoundingClientRect()
    const x = (event.clientX - left - width / 2) * .16
    const y = (event.clientY - top - height / 2) * .16
    link.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)'
  }, { passive: true })
  link.addEventListener('pointerleave', reset)
  pointerMotion.addEventListener('change', reset)
}
