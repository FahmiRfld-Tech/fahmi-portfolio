import { Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react'

function RestoreChapterAnchor({ anchors, focus }) {
  useLayoutEffect(() => {
    const hash = location.hash.slice(1)
    if (!anchors.includes(hash)) return
    const target = document.getElementById(hash)
    target?.scrollIntoView({ behavior: 'instant' })
    if (focus.current) target?.focus({ preventScroll: true })
  }, [anchors, focus])
  return null
}

export default function DeferredChapter({ id, aliases = [], children }) {
  const anchors = useRef([id, ...aliases]).current
  const pending = useRef(null)
  const focus = useRef(false)
  const [mounted, setMounted] = useState(() => anchors.includes(location.hash.slice(1)))

  useEffect(() => {
    if (mounted) return
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) setMounted(true)
    }, { rootMargin: '340px 0px' })
    observer.observe(pending.current)
    const activate = () => {
      if (anchors.includes(location.hash.slice(1))) setMounted(true)
    }
    window.addEventListener('hashchange', activate)
    return () => {
      observer.disconnect()
      window.removeEventListener('hashchange', activate)
    }
  }, [mounted, anchors])

  const fallback = <div id={id} tabIndex={-1} ref={pending} className="chapter chapter-deferred"
    onFocus={() => { focus.current = true }}>
    {aliases.map(alias => <span id={alias} tabIndex={-1} key={alias} />)}
  </div>
  return mounted ? <Suspense fallback={fallback}>
    {children}
    <RestoreChapterAnchor {...{ anchors, focus }} />
  </Suspense> : fallback
}
