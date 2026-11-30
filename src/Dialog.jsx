import { useEffect, useId, useLayoutEffect, useRef } from 'react'
import { X } from 'lucide-react'

export default function Dialog({ title, closeLabel, close, children, className = '', eyebrow, footer, headDetails, contentKey, onKeyDown }) {
  const ref = useRef(null)
  const sheet = useRef(null)
  const drag = useRef(null)
  const scroll = useRef(null)
  const titleId = useId()

  useLayoutEffect(() => {
    const dialog = ref.current
    const trigger = document.activeElement
    dialog.showModal()
    const initial = dialog.querySelector('[data-initial-focus]') ?? dialog.querySelector('.dialog-top button')
    initial?.focus({ preventScroll: true })
    return () => {
      dialog.close()
      if (trigger instanceof HTMLElement && trigger.isConnected) trigger.focus({ preventScroll: true })
    }
  }, [])

  useEffect(() => {
    scroll.current.scrollTop = 0
  }, [contentKey])

  function handleKey(event) {
    if (event.key === 'Tab') {
      const focusable = [...ref.current.querySelectorAll('a[href], button, input, select, textarea, summary, [tabindex]')]
        .filter(element => !element.matches(':disabled') && element.tabIndex >= 0 && !element.closest('[inert], [hidden]') && element.getClientRects().length)
      const first = focusable[0]
      const last = focusable.at(-1)
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last?.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first?.focus()
      }
    }
    if (!event.defaultPrevented) onKeyDown?.(event)
  }

  function startDrag(event) {
    if (event.button !== 0) return
    drag.current = event.clientY
    event.currentTarget.setPointerCapture(event.pointerId)
    sheet.current.dataset.dragging = ''
  }

  function moveDrag(event) {
    if (drag.current === null) return
    sheet.current.style.setProperty('--sheet-slide', Math.max(0, event.clientY - drag.current) + 'px')
  }

  function finishDrag(event) {
    if (drag.current === null) return
    const dismiss = event.type === 'pointerup' && event.clientY - drag.current > 72
    drag.current = null
    delete sheet.current.dataset.dragging
    sheet.current.style.removeProperty('--sheet-slide')
    if (dismiss) close()
  }

  return (
    <dialog ref={ref} className={'dialog tactile-dialog ' + className} role="dialog" aria-modal="true" aria-labelledby={titleId} onKeyDown={handleKey}
      onCancel={event => { event.preventDefault(); close() }}
      onClick={event => { if (event.target === event.currentTarget) close() }}>
      <div className="dialog-panel" ref={sheet}>
        <div className="sheet-grab" aria-hidden="true" onPointerDown={startDrag} onPointerMove={moveDrag} onPointerUp={finishDrag} onPointerCancel={finishDrag}>
          <span />
        </div>
        <header className="dialog-top">
          <div>{eyebrow && <p className="eyebrow">{eyebrow}</p>}<h2 id={titleId}>{title}</h2></div>
          <button type="button" className="key icon-key" onClick={close} aria-label={closeLabel}><X size={19} aria-hidden="true" /></button>
          {headDetails}
        </header>
        <div className="dialog-scroll" ref={scroll}>{children}</div>
        {footer && <footer className="dossier-actions">{footer}</footer>}
      </div>
    </dialog>
  )
}
