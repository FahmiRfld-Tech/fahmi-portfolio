import { ArrowUpRight, Search, ShieldCheck, Sparkles } from 'lucide-react'
import { External } from './Shared'

function SourceLinks({ example, lang }) {
  return (
    <div className="hero-sources" role="group" aria-label={lang ? 'Official references' : 'Rujukan resmi'}>
      {example.sources.map(([name, href]) => <External key={href} href={href} className="source-chip">
        <ShieldCheck size={14} aria-hidden="true" /> {name} <ArrowUpRight size={12} aria-hidden="true" />
      </External>)}
    </div>
  )
}

export default function BatamConversation({ example, text, done, lang }) {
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
