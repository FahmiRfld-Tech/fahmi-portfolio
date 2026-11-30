import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Maximize2, Plus } from 'lucide-react'
import Playground from '../Playground'
import content from '../content.json'
import RowDeckIndex from './RowDeckIndex'
import { chapterEyebrows, chapterTitles, formatDateRange } from './content'
import BatamConversation from './BatamConversation'
import { batamExamples } from './batam-examples'
import { experienceFilters, experienceOrder, orderExperience } from './experience'
import { useReducedMotionPreference } from './motion'
import { BrowserFrame, ChapterHeader, ProjectLink, Screenshot } from './Shared'

const cireundeuPeriod = content.roles.find(entry => entry.role === 'Project Manager & Full-Stack Lead').date

const projectSignals = {
  batam: [
    [null, 'Teks & suara', 'Text & voice'],
    ['ID / EN', 'Bahasa', 'Languages'],
    ['X-Ray', 'Sumber', 'Sources'],
  ],
  cireundeu: [
    ['13', 'Anggota tim', 'Team members'],
    [cireundeuPeriod.map(period => formatDateRange(period, true)), 'Periode proyek', 'Delivery window'],
    ['CMS', 'Mandiri untuk UMKM', 'Self-service for businesses'],
  ],
}

function ProjectSignals({ project, lang, open }) {
  return <div className="project-signals">
    <ul aria-label={lang ? 'Project at a glance' : 'Proyek sekilas'}>
      {projectSignals[project.id].map(([signal, id, en]) => <li key={id}>{signal && <strong>{Array.isArray(signal) ? signal[lang] : signal}</strong>}<span>{lang ? en : id}</span></li>)}
    </ul>
    <button className="key technical-trigger" type="button" aria-haspopup="dialog" onClick={() => open('case', project)}>
      {lang ? 'Technical breakdown' : 'Bedah Teknis'} <span className="technical-count">3</span> <Plus size={16} aria-hidden="true" />
    </button>
  </div>
}

const ferryExample = batamExamples.find(example => example.icon === 'ferry')

export function HalloBatamStage({ project, lang, open }) {
  const [demo, setDemo] = useState(() => location.hash === '#playground')
  useEffect(() => {
    function sync() {
      if (location.hash !== '#playground') return
      setDemo(true)
      requestAnimationFrame(() => document.getElementById('playground')?.scrollIntoView({ behavior: 'instant' }))
    }
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [])
  return (
    <section id="hallo-batam" className="chapter" aria-labelledby="batam-title" tabIndex="-1">
      <span className="anchor-alias" id="projects" tabIndex="-1" />
      <ChapterHeader chapter="hallo-batam" category={chapterEyebrows.batam[lang]} title={project.name[lang]} headingId="batam-title">
        <p className="narrative">{lang ? 'Explore Batam with an AI guide that shows its sources.' : 'Jelajahi Batam dengan pemandu AI yang menyertakan sumber.'}</p>
      </ChapterHeader>
      <ProjectSignals {...{ project, lang, open }} />
      <BrowserFrame project={project} actions={<ProjectLink project={project} lang={lang} />}>
        <div className="stage-choices" role="group" aria-label={lang ? 'Stage view' : 'Tampilan panggung'}>
          <button type="button" aria-pressed={!demo} onClick={() => setDemo(false)}>{ferryExample.short[lang]}</button>
          <button type="button" aria-pressed={demo} onClick={() => setDemo(true)}>{lang ? 'Interactive demo' : 'Demo interaktif'}</button>
          <button className="stage-enlarge" type="button" aria-haspopup="dialog"
            aria-label={lang ? 'Enlarge the app screenshot' : 'Perbesar tangkapan layar aplikasi'}
            onClick={() => open('preview', project)}><Maximize2 size={17} aria-hidden="true" /></button>
        </div>
        <div className="batam-stage-scroll">
          <div className="batam-capture" hidden={demo}>
            <BatamConversation example={ferryExample} text={ferryExample.answer[lang]} lang={lang} done />
          </div>
          <div hidden={!demo}>
            <Playground lang={lang} liveUrl={project.preview} />
          </div>
        </div>
      </BrowserFrame>
    </section>
  )
}

export function CireundeuShowcase({ project, lang, open }) {
  return (
    <section id="cireundeu" tabIndex="-1" className="chapter" aria-labelledby="cireundeu-title">
      <ChapterHeader chapter="cireundeu" category={chapterEyebrows.cireundeu[lang]} title={project.name[lang]} headingId="cireundeu-title">
        <p className="narrative">{lang ? 'A visitor portal local businesses can update themselves.' : 'Portal wisata yang bisa dikelola sendiri oleh UMKM setempat.'}</p>
      </ChapterHeader>
      <ProjectSignals {...{ project, lang, open }} />
      <BrowserFrame project={project} actions={<ProjectLink project={project} lang={lang} />}>
        <Screenshot project={project} lang={lang} open={open} className="cireundeu-capture" />
      </BrowserFrame>
    </section>
  )
}

const orderedRoles = orderExperience(content.roles)

export function LeadershipTimeline({ lang, open }) {
  const [filter, setFilter] = useState('all')
  const list = useRef(null)
  const positions = useRef(null)
  const reduce = useReducedMotionPreference()
  const rows = orderedRoles.flatMap(({ role, org, date }, index) => {
    const tags = experienceOrder[index][1]
    return filter === 'all' || tags.includes(filter) ? [{
      title: role, subtitle: org[lang], date: formatDateRange(date[lang]), index,
      tags: tags.map(tag => experienceFilters[tag][lang]),
    }] : []
  })

  function filterBy(next) {
    if (next === filter) return
    positions.current = reduce ? null : new Map([...list.current.querySelectorAll('li[data-row-title]')]
      .map(row => [row.dataset.rowTitle, row.getBoundingClientRect().top]))
    setFilter(next)
  }

  useLayoutEffect(() => {
    const previous = positions.current
    positions.current = null
    if (!previous || reduce) return
    const timing = { duration: 250, easing: 'cubic-bezier(.22, 1, .36, 1)' }
    const animations = [...list.current.querySelectorAll('li[data-row-title]')].map(row => {
      const start = previous.get(row.dataset.rowTitle)
      if (start === undefined) return row.animate([{ opacity: 0 }, { opacity: 1 }], timing)
      const delta = start - row.getBoundingClientRect().top
      return delta ? row.animate([{ transform: 'translateY(' + delta + 'px)' }, { transform: 'translateY(0)' }], timing) : null
    })
    return () => animations.forEach(animation => animation?.cancel())
  }, [filter, reduce])

  return (
    <section id="experience" tabIndex="-1" className="chapter" aria-labelledby="experience-title">
      <ChapterHeader chapter="experience" category="2024–2026" headingId="experience-title"
        title={chapterTitles.experience[lang]} />
      <span className="anchor-alias" id="stack" tabIndex="-1" />
      <div className="experience-filters" role="group" aria-label={lang ? 'Filter experience' : 'Saring pengalaman'}>
        {Object.entries(experienceFilters).map(([key, label]) => <button key={key} type="button"
          className="key" aria-pressed={filter === key} onClick={() => filterBy(key)}>{label[lang]}</button>)}
      </div>
      <div ref={list}>
        <RowDeckIndex className="timeline" rowClassName="timeline-row"
          onOpen={index => open('leadership', rows[index].index)} rows={rows} />
      </div>
    </section>
  )
}
