import { Plus } from 'lucide-react'
import { chapterEyebrows, chapterTitles, labMeta, labProof } from './content'
import { ChapterHeader, ProjectLink } from './Shared'
import { PromptGateInline } from './PromptGateSandbox'

const showcaseOrder = ['clipper', 'promptgate', 'rag', 'quran']
const promptGateMeta = ['Firewall PII Indonesia', 'Indonesian PII firewall']

export default function LabIndexTable({ projects, lang, open }) {
  return (
    <section id="lab" tabIndex="-1" className="chapter signature-stage lab-band" aria-labelledby="lab-title">
      <ChapterHeader chapter="lab" category={chapterEyebrows.lab[lang]} title={chapterTitles.lab[lang]} headingId="lab-title" />
      <div className="lab-specimens">
        {showcaseOrder.map(id => {
          const index = projects.findIndex(project => project.id === id)
          if (index === -1) return null
          const project = projects[index]
          return <article className="lab-specimen" key={id} id={'lab-' + id} tabIndex="-1">
            <h3><button type="button" className="specimen-trigger" aria-haspopup="dialog" onClick={() => open('lab', index)}>
              {project.name[lang]} <Plus size={18} aria-hidden="true" />
            </button></h3>
            <p className="specimen-proof">{labProof[id][lang]}</p>
            <p className="specimen-description">{(id === 'promptgate' ? promptGateMeta : labMeta[id])[lang]}</p>
            {id === 'clipper' && <ProjectLink project={project} lang={lang} className="key" />}
            {id === 'promptgate' && <PromptGateInline {...{ lang }} />}
          </article>
        })}
      </div>
    </section>
  )
}
