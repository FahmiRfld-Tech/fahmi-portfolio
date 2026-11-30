import { useEffect, useState } from 'react'
import { Layers3, Maximize2, Plus } from 'lucide-react'
import Playground from '../Playground'
import content from '../content.json'
import RowDeckIndex from './RowDeckIndex'
import { chapterEyebrows, chapterTitles, formatDateRange } from './content'
import BatamConversation from './BatamConversation'
import { batamExamples } from './batam-examples'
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

export function LeadershipTimeline({ lang, open }) {
  return (
    <section id="experience" tabIndex="-1" className="chapter" aria-labelledby="experience-title">
      <ChapterHeader chapter="experience" category="2024–2026" headingId="experience-title"
        title={chapterTitles.experience[lang]} />
      <RowDeckIndex className="timeline" rowClassName="timeline-row" onOpen={index => open('leadership', index)}
        rows={content.roles.map(({ role, org, date }) => ({ title: role, subtitle: org[lang], date: date[lang] }))} />
      <div id="stack" className="chapter-actions">
        <button className="key" type="button" aria-haspopup="dialog" onClick={() => open('stack')}>
          <Layers3 size={16} aria-hidden="true" />{lang ? 'Tools & education' : 'Teknologi & pendidikan'}
        </button>
      </div>
    </section>
  )
}
