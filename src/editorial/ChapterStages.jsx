import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Maximize2, Plus } from 'lucide-react'
import Playground from '../Playground'
import content from '../content.json'
import RowDeckIndex from './RowDeckIndex'
import { chapterEyebrows, chapterTitles, formatDateRange } from './content'
import BatamConversation from './BatamConversation'
import { batamExamples } from './batam-examples'
import { experienceFilters, orderExperience } from './experience'
import { enhancedMotionMedia, useReducedMotionPreference } from './motion'
import { BrowserFrame, ChapterHeader, ProjectLink, Screenshot } from './Shared'
import { FeaturedRoles } from './SignatureExperience'
import BatamPipeline from './BatamPipeline'

function ProjectSignals({ project, lang, open }) {
  const isBatam = project.id === 'batam'
  const signals = isBatam ? [
    [null, 'Teks & suara', 'Text & voice'],
    ['ID / EN', 'Bahasa', 'Languages'],
    ['X-Ray', 'Sumber', 'Sources'],
  ] : [
    ['13', 'Anggota tim', 'Team members'],
    [formatDateRange(content.roles.find(entry => entry.role === 'Project Manager & Full-Stack Lead').date[lang], true), 'Periode proyek', 'Delivery window'],
    ['CMS', 'Mandiri untuk UMKM', 'Self-service for businesses'],
  ]
  return <div className="project-signals">
    <ul aria-label={lang ? 'Project at a glance' : 'Proyek sekilas'}>
      {signals.map(([signal, id, en]) => <li key={id}>{signal && <strong>{signal}</strong>}<span>{lang ? en : id}</span></li>)}
    </ul>
    <button className="key technical-trigger" type="button" aria-haspopup="dialog" onClick={() => open('case', project)}>
      {lang ? 'Technical breakdown' : 'Bedah Teknis'} <span className="technical-count">3</span> <Plus size={16} aria-hidden="true" />
    </button>
  </div>
}

export function HalloBatamStage({ project, lang, open }) {
  const ferryExample = batamExamples.find(example => example.icon === 'ferry')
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
    <section id="hallo-batam" className="chapter alabaster signature-stage" aria-labelledby="batam-title" tabIndex="-1">
      <span className="anchor-alias" id="projects" tabIndex="-1" />
      <ChapterHeader chapter="hallo-batam" category={chapterEyebrows.batam[lang]} title={project.name[lang]} headingId="batam-title">
        <p className="narrative">{lang ? 'Explore Batam with an AI guide that shows its sources.' : 'Jelajahi Batam dengan pemandu AI yang menyertakan sumber.'}</p>
      </ChapterHeader>
      <ProjectSignals {...{ project, lang, open }} />
      <BrowserFrame project={project} actions={<ProjectLink project={project} lang={lang}>{lang ? 'Open' : 'Buka'} <span aria-hidden="true">↗</span></ProjectLink>}>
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
      <BatamPipeline {...{ lang }} example={ferryExample} />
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
      <BrowserFrame project={project} actions={<ProjectLink project={project} lang={lang}>{lang ? 'Open' : 'Buka'} <span aria-hidden="true">↗</span></ProjectLink>}>
        <Screenshot project={project} lang={lang} open={open} className="cireundeu-capture" />
      </BrowserFrame>
    </section>
  )
}

export function LeadershipTimeline({ lang, open }) {
  const orderedRoles = useMemo(() => orderExperience(content.roles), [])
  const featuredRoles = orderedRoles.filter(role => role.featured)
  const [filter, setFilter] = useState('all')
  const list = useRef(null)
  const positions = useRef(null)
  const reduce = useReducedMotionPreference()
  const rows = orderedRoles.flatMap(({ role, org, date, featured, tags }, index) => {
    if (featured) return []
    return filter === 'all' || tags.includes(filter) ? [{
      title: role, subtitle: org[lang], date: formatDateRange(date[lang]), index,
      tags: tags.map(tag => experienceFilters[tag][lang]),
    }] : []
  })

  function filterBy(next) {
    if (next === filter) return
    positions.current = reduce || !enhancedMotionMedia().matches ? null : new Map([...list.current.querySelectorAll('li[data-row-title]')]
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
      <FeaturedRoles roles={featuredRoles} {...{ lang, open }} />
      <h3 className="other-roles-title">{lang ? 'Other roles' : 'Peran lainnya'}</h3>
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
