import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { useReducedMotionPreference } from './motion'
import { ArrowUpRight, AudioLines, Pause, Play, Search, ShieldCheck, Ship, Sparkles, Umbrella, Utensils, Workflow } from 'lucide-react'
import { batamExamples } from './batam-examples'
import { External } from './Shared'
import SegmentTabs from './SegmentTabs'
import { loadingLabel } from './content'

const TracePreview = lazy(() => import('./TracePreview'))

const icons = { beach: Umbrella, food: Utensils, ferry: Ship }
const vector = [21, 64, 43, 89, 51, 72, 34, 59, 95, 42, 66, 31, 75, 55, 86, 48]
const bandungClock = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Jakarta', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
})

function BandungTime() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    let timer
    function tick() {
      const time = new Date()
      setNow(time)
      timer = window.setTimeout(tick, 60000 - time.getTime() % 60000)
    }
    tick()
    return () => window.clearTimeout(timer)
  }, [])
  return <time dateTime={now.toISOString()}>{bandungClock.format(now)} WIB</time>
}

function SourceLinks({ example, lang }) {
  return (
    <div className="hero-sources" role="group" aria-label={lang ? 'Official references' : 'Rujukan resmi'}>
      {example.sources.map(([name, href]) => <External key={href} href={href} className="source-chip">
        <ShieldCheck size={14} aria-hidden="true" /> {name} <ArrowUpRight size={12} aria-hidden="true" />
      </External>)}
    </div>
  )
}

function ChatPreview({ example, text, done, lang }) {
  return (
    <div className="hero-conversation">
      <p className="hero-question"><Search size={14} aria-hidden="true" /> {example.prompt[lang]}</p>
      <div className="hero-answer">
        <span className="answer-icon"><Sparkles size={15} aria-hidden="true" /></span>
        <div>
          <strong>Hallo Batam AI</strong>
          <p className="hero-answer-text" aria-hidden={!done}>
            <span className="reply-measure" aria-hidden="true">{example.answer[lang]}</span>
            <span>{text}{!done && <span className="stream-caret" aria-hidden="true" />}</span>
          </p>
          <div className="reply-sources" data-ready={done} inert={!done}>
            <p className="answer-note"><ShieldCheck size={15} aria-hidden="true" /> {example.limit[lang]}</p>
            <SourceLinks {...{ example, lang }} />
          </div>
        </div>
      </div>
    </div>
  )
}

export default function Workbench({ lang, project, evidence }) {
  const [selected, setSelected] = useState(0)
  const [mode, setMode] = useState(() => location.hash === "#rag-trace" ? 1 : 0)
  // Show the initial reply with the opening stage; later replies still stream.
  const [position, setPosition] = useState(Infinity)
  const [playing, setPlaying] = useState(() => location.hash !== '#rag-trace' && !matchMedia('(prefers-reduced-motion: reduce)').matches)
  const cycle = useRef(null)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const reduce = useReducedMotionPreference()
  const example = batamExamples[selected]
  const answer = example.answer[lang]
  const done = reduce || position >= answer.length

  useEffect(() => {
    if (done) return
    const timer = window.setTimeout(() => setPosition(current => current + 5), 28)
    return () => window.clearTimeout(timer)
  }, [example, position, done])

  useEffect(() => {
    if (!playing || hovered || focused || reduce) return
    function step() {
      setPosition(0)
      setSelected(current => (current + 1) % batamExamples.length)
      schedule()
    }
    function schedule() {
      window.clearTimeout(cycle.current)
      if (!document.hidden) cycle.current = window.setTimeout(step, 4500)
    }
    schedule()
    document.addEventListener('visibilitychange', schedule)
    return () => {
      window.clearTimeout(cycle.current)
      document.removeEventListener('visibilitychange', schedule)
    }
  }, [playing, hovered, focused, reduce])

  useEffect(() => {
    if (reduce) {
      setPlaying(false)
      setPosition(Infinity)
    }
  }, [reduce])

  function stop() {
    window.clearTimeout(cycle.current)
    setPlaying(false)
  }

  useEffect(() => {
    function showTrace() {
      if (location.hash !== '#rag-trace') return
      window.clearTimeout(cycle.current)
      setPlaying(false)
      setMode(1)
    }
    window.addEventListener('hashchange', showTrace)
    return () => window.removeEventListener('hashchange', showTrace)
  }, [])

  function run(index) {
    stop()
    setPosition(0)
    setSelected(index)
  }

  const PlaybackIcon = playing ? Pause : Play

  return (
    <aside id="rag-trace" tabIndex={-1} className="workbench glass alabaster" data-spotlight="" data-tilt="" onPointerEnter={event => { if (event.pointerType === 'mouse') setHovered(true) }}
      onPointerLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false) }}
      aria-label={lang ? 'Hallo Batam AI interactive demo' : 'Demo interaktif Hallo Batam AI'}>
      <div className="workbench-top">
        <div className="workbench-location">
          <p className="workbench-label"><i className="live-dot" aria-hidden="true" /> Bandung, ID <span aria-hidden="true">·</span> <BandungTime /></p>
          <External href={project.preview} className="workbench-domain">batamtes.vercel.app <ArrowUpRight size={13} aria-hidden="true" /></External>
        </div>
        <span className="workbench-demo" data-mode={mode}><AudioLines size={14} aria-hidden="true" /> {mode ? (lang ? 'Architecture & measurements' : 'Arsitektur & pengukuran') : (lang ? 'Local simulation' : 'Simulasi lokal')}</span>
      </div>
      <SegmentTabs activeIndex={mode} onSelect={index => { stop(); setMode(index) }} label={lang ? 'Demo mode' : 'Mode demo'}
        items={[<><Sparkles size={15} aria-hidden="true" /> Live Chat</>, <><Workflow size={15} aria-hidden="true" /> RAG Trace</>]}>
        {mode => mode === 0 ? <div className="conversation-sizing">
            <ChatPreview {...{ example, lang, done }} text={done ? answer : answer.slice(0, position)} />
            {batamExamples.filter(item => item !== example).map(item => (
              <div className="conversation-measure" key={item.icon} aria-hidden="true" inert>
                <ChatPreview example={item} lang={lang} done text={item.answer[lang]} />
              </div>
            ))}
          </div> : <Suspense fallback={<div className="deferred-trace" role="status" aria-label={loadingLabel[lang]} />}>
            <TracePreview {...{ lang, evidence }} />
          </Suspense>}
      </SegmentTabs>
      <div className="demo-playback" data-playing={playing}>
        <button className="demo-toggle" type="button" onClick={() => playing ? stop() : setPlaying(true)}
          aria-pressed={playing} disabled={reduce}
          aria-label={lang ? 'Auto-Demo playback' : 'Auto-Demo, pemutaran otomatis'}>
          <i className="live-dot" aria-hidden="true" /> Auto-Demo <PlaybackIcon size={14} aria-hidden="true" />
        </button>
        <div className="retrieval-pulse" key={selected} aria-hidden="true">
          {vector.slice(0, 12).map((height, index) => <i key={index} style={{ '--bar': height / 100, '--beat': index }} />)}
        </div>
      </div>
      <div className="hero-prompts" role="group" aria-label={lang ? 'Try a question' : 'Coba pertanyaan'}>
        {batamExamples.map(({ icon, prompt, short }, index) => {
          const Icon = icons[icon]
          return <button type="button" key={icon} aria-label={short[lang] + ': ' + prompt[lang]} aria-pressed={selected === index}
            title={prompt[lang]} onClick={() => run(index)}>
            <Icon size={15} aria-hidden="true" /> {short[lang]}
          </button>
        })}
      </div>
      <p className="workbench-note">{mode === 0
        ? (lang ? 'Example answers cite official sources. RAG Trace shows production measurements.' : 'Contoh jawaban menautkan sumber resmi. RAG Trace memuat pengukuran produksi.')
        : (lang ? 'The production trace and SQL design have separate evidence labels.' : 'Trace produksi dan desain SQL memiliki label bukti tersendiri.')}</p>
      <p className="sr-only" aria-live={playing ? 'off' : 'polite'}>{done ? answer + ' ' + example.limit[lang] : (lang ? 'Writing a reply…' : 'Sedang menulis jawaban…')}</p>
    </aside>
  )
}
