import { site } from '../config/site'
import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Check, Code2, Copy, Database, Film, HeartHandshake, ShieldCheck } from 'lucide-react'
import { EMAIL, GITHUB, LINKEDIN } from './content'
import SegmentTabs from './SegmentTabs'
import { External } from './Shared'
import { useReducedMotionPreference } from './motion'

const highlights = [
  [ShieldCheck, 'AI dengan sumber yang bisa diperiksa', 'AI with evidence you can inspect'],
  [Code2, 'Produk web untuk kebutuhan nyata', 'Web products built for real needs'],
  [HeartHandshake, 'Memimpin komunitas 3.000+ penghuni', 'Led a community of 3,000+ residents'],
]
const stack = [
  [Database, 'Python · Django REST · pgvector', 'Pencarian semantik dan rekayasa data.', 'Semantic retrieval and data engineering.'],
  [Code2, 'React · TypeScript', 'Antarmuka produk dan portal komunitas.', 'Product interfaces and community portals.'],
  [Film, 'Unity · C#', 'Multimedia interaktif dan prototipe 3D.', 'Interactive multimedia and 3D prototypes.'],
]

const tourStops = [
  ['prolog', 'Halo, saya Fahmi. Saya membangun AI yang jawabannya bisa diperiksa.', "Hi, I'm Fahmi. I build AI whose answers can be checked."],
  ['hallo-batam', 'Lihat bagaimana jawaban dibuat.', 'See how an answer is made.'],
  ['experience', 'Saat ini: intern Web & Digital Systems di CoE GreenTech.', 'Now: Web & Digital Systems intern at CoE GreenTech.'],
  ['contact', 'Mari bicara.', "Let's talk."],
]
const stepDuration = 3750
const tourDuration = tourStops.length * stepDuration

function GuidedTour({ lang, close }) {
  const reduce = useReducedMotionPreference()
  const [elapsed, setElapsed] = useState(0)
  const [paused, setPaused] = useState(false)
  const time = useRef(0)
  const panel = useRef(null)
  const finished = elapsed >= tourDuration
  const step = Math.min(tourStops.length - 1, Math.floor(elapsed / stepDuration))
  const [anchor, ...copy] = tourStops[step]

  useEffect(() => {
    if (reduce || paused || finished) return
    const start = performance.now() - time.current
    const timer = setInterval(() => {
      time.current = Math.min(tourDuration, performance.now() - start)
      setElapsed(time.current)
    }, 75)
    return () => clearInterval(timer)
  }, [reduce, paused, finished])

  useEffect(() => {
    if (reduce || finished) return
    const target = document.getElementById(anchor)
    const scroll = target?.closest('.portfolio-scroll')
    if (!scroll) return
    scroll.dataset.tourStage = anchor
    target.scrollIntoView({ behavior: 'instant', block: 'start' })
    if (anchor !== 'hallo-batam' && anchor !== 'experience') return () => { delete scroll.dataset.tourStage }

    // Chapters mount on approach. Reveal their specific targets when mounted.
    const selector = anchor === 'hallo-batam' ? 'signature-pipeline' : 'signature-focus'
    const show = () => {
      const detail = document.getElementById(selector)
      if (detail) detail.scrollIntoView({ behavior: 'instant', block: 'center' })
      return Boolean(detail)
    }
    const observer = new MutationObserver(() => { if (show()) observer.disconnect() })
    if (!show()) observer.observe(scroll, { childList: true, subtree: true })
    return () => {
      observer.disconnect()
      delete scroll.dataset.tourStage
    }
  }, [anchor, finished, reduce])

  function move(nextTime) {
    const focused = panel.current?.contains(document.activeElement)
    const closeButton = panel.current?.closest('dialog')?.querySelector('.dialog-top button')
    time.current = nextTime
    setElapsed(nextTime)
    if (nextTime >= tourDuration && focused) closeButton?.focus()
  }

  if (finished) return null
  return <section ref={panel} className="identity-tour-card" aria-label={lang ? 'Guided tour' : 'Tur singkat'}>
    <div className="identity-tour-progress" role="progressbar" aria-label={lang ? 'Tour progress' : 'Progres tur'}
      aria-valuemax={tourStops.length} aria-valuemin={0} aria-valuenow={step + 1}>
      <span style={{ transform: 'scaleX(' + (reduce ? (step + 1) / tourStops.length : elapsed / tourDuration) + ')' }} />
    </div>
    <p className="identity-tour-step">{step + 1} / {tourStops.length}</p>
    <p className="identity-tour-caption" aria-live="polite">{copy[lang]}</p>
    <div className="actions">
      {!reduce && <button className="key" type="button" onClick={() => setPaused(value => !value)}>
        {paused ? (lang ? 'Resume' : 'Lanjutkan') : (lang ? 'Pause' : 'Jeda')}
      </button>}
      {reduce && <a className="key" href={'#' + anchor} onClick={close}>{lang ? 'Go to chapter' : 'Buka bab'}</a>}
      {reduce && step > 0 && <button className="key" type="button" onClick={() => move((step - 1) * stepDuration)}>
        {lang ? 'Back' : 'Sebelumnya'}
      </button>}
      {reduce && <button className="key" type="button" onClick={() => move((step + 1) * stepDuration)}>{lang ? 'Next' : 'Selanjutnya'}</button>}
      <button className="key" type="button" onClick={() => move(tourDuration)}>{lang ? 'Skip' : 'Lewati'}</button>
    </div>
  </section>
}

export { IdentityTrigger } from './IdentityTrigger'

function StackChips({ lang }) {
  const [selected, select] = useState(0)
  return <div className="identity-stack">
    <div className="identity-chips" role="group" aria-label={lang ? 'Technology groups' : 'Kelompok teknologi'}>
      {stack.map(([Icon, label], i) => <button type="button" className="key" key={label} aria-pressed={i === selected} onClick={() => select(i)}>
        <Icon size={16} aria-hidden="true" />{label}
      </button>)}
    </div>
    <p className="identity-note" role="status">{stack[selected][lang ? 3 : 2]}</p>
  </div>
}

function Ping({ lang, copyEmail }) {
  const [result, setResult] = useState(null)
  return <div className="identity-ping">
    <button className="key primary" type="button" onClick={async () => setResult(await copyEmail())}>
      {result ? <Check aria-hidden="true" size={17} /> : <Copy aria-hidden="true" size={17} />} {lang ? 'Copy email' : 'Salin email'}
    </button>
    <External href={GITHUB} className="key">GitHub <ArrowUpRight size={15} aria-hidden="true" /></External>
    <External href={LINKEDIN} className="key">LinkedIn <ArrowUpRight size={15} aria-hidden="true" /></External>
    <p className="identity-note" role="status">{result ? (lang ? '✓ Copied! Ready to chat' : '✓ Tersalin! Siap ngobrol') : <a href={'mailto:' + EMAIL}>{EMAIL}</a>}</p>
  </div>
}

export default function IdentityPass({ lang, copyEmail, close }) {
  return <>
    <GuidedTour {...{ lang, close }} />
    <div className="identity-header">
      <span className="identity-monogram" aria-hidden="true">MF.</span>
      <div><h3>{site.name}</h3><p>{site.role} · Bandung</p></div>
      <span className="identity-status"><i className="live-dot" aria-hidden="true" />OPEN TO WORK</span>
    </div>
    <SegmentTabs label={lang ? 'About Fahmi' : 'Tentang Fahmi'} items={['TL;DR', 'Stack', 'Ping Me']}>
      {index => index === 0
        ? <ul className="identity-highlights">{highlights.map(([Icon, id, en]) => <li key={id}><Icon size={20} aria-hidden="true" />{lang ? en : id}</li>)}</ul>
        : index === 1 ? <StackChips lang={lang} /> : <Ping {...{ lang, copyEmail }} />}
    </SegmentTabs>
  </>
}
