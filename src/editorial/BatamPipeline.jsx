import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import BatamConversation from './BatamConversation'

const steps = [
  {
    title: ['Pertanyaan masuk', 'A question comes in'],
    copy: ['Pengunjung bertanya soal Batam lewat teks atau suara.', 'A visitor asks about Batam by text or voice.'],
  },
  {
    title: ['Cek cache semantik', 'Semantic cache check'],
    copy: ['Pertanyaan yang sangat mirip (kemiripan ≥ 0,94) dijawab dari cache pgvector.', 'Near-identical questions (similarity ≥ 0.94) are answered from the pgvector cache.'],
  },
  {
    title: ['Pencarian hybrid', 'Hybrid search'],
    copy: ['Pencarian kata kunci (BM25) dan pencarian makna (vektor) berjalan bersamaan.', 'Keyword search (BM25) and meaning search (vectors) run together.'],
  },
  {
    title: ['Fusi peringkat', 'Rank fusion'],
    copy: ['Dua daftar hasil digabung dengan Reciprocal Rank Fusion, lalu entitas diurutkan ulang secara deterministik.', 'Both result lists are merged with Reciprocal Rank Fusion, then entities are re-ranked deterministically.'],
  },
  {
    title: ['Pemeriksaan bukti', 'Evidence check'],
    copy: ['Klaim real-time tanpa sumber, seperti keramaian atau harga, ditolak dan ditandai sebagai celah bukti.', 'Unsourced real-time claims, such as crowd levels or prices, are refused and flagged as an evidence gap.'],
  },
  {
    title: ['Jawaban bersumber', 'Sourced answer'],
    copy: ['Jawaban keluar dengan kutipan yang bisa dibuka di X-Ray Inspector.', 'The answer ships with citations you can open in the X-Ray Inspector.'],
  },
]

const positions = [[12, 12], [254, 12], [254, 110], [12, 110], [12, 208], [254, 208]]
const stageMedia = '(min-width: 1024px) and (pointer: fine) and (prefers-reduced-motion: no-preference)'

export default function BatamPipeline({ lang, example }) {
  const [active, setActive] = useState(0)
  const list = useRef(null)
  useEffect(() => {
    const media = matchMedia(stageMedia)
    const viewport = list.current.closest('.portfolio-scroll')
    const nodes = [...list.current.children]
    const observer = new IntersectionObserver(entries => {
      const step = entries.find(entry => entry.isIntersecting)
      if (step) setActive(nodes.indexOf(step.target))
    }, { root: viewport, rootMargin: '-35% 0px -45% 0px' })
    function sync() {
      observer.disconnect()
      if (media.matches) nodes.forEach(node => observer.observe(node))
    }
    sync()
    media.addEventListener('change', sync)
    return () => {
      observer.disconnect()
      media.removeEventListener('change', sync)
    }
  }, [])

  function select(index) {
    const step = list.current.children[index]
    setActive(index)
    step.scrollIntoView({ behavior: 'smooth', block: 'center' })
    step.focus({ preventScroll: true })
  }

  return <section className="batam-pipeline" id="signature-pipeline" aria-labelledby="pipeline-title">
    <h3 id="pipeline-title">{lang ? 'How this answer is made' : 'Bagaimana jawaban ini dibuat'}</h3>
    <p>{lang ? "In short: this AI refuses to guess. If the data isn't there, it says so." : 'Intinya: AI ini menolak menebak. Kalau datanya tidak ada, dia bilang.'}</p>
    <div className="pipeline-layout">
      <ol ref={list} className="pipeline-steps">
        {steps.map(({ title, copy }, index) => <li key={title[0]} tabIndex="-1">
          <span className="pipeline-step-number" aria-hidden="true">0{index + 1}</span>
          <h4>{title[lang]}</h4>
          <p>{copy[lang]}</p>
          {index === steps.length - 1 && <div className="pipeline-answer">
            <BatamConversation {...{ example, lang }} text={example.answer[lang]} done />
            <a className="key" href="#batam-xray">X-Ray Inspector <ArrowUpRight size={16} aria-hidden="true" /></a>
          </div>}
        </li>)}
      </ol>
      <div className="pipeline-sticky">
        <figure>
          <svg viewBox="0 0 484 286" aria-hidden="true">
            <path d="M230 45H254M363 78v32M254 143H230M121 176v32M230 241H254" />
            {positions.map(([x, y], index) => <g key={x + ',' + y}
              data-stage={index === active ? 'current' : index < active ? 'past' : 'future'}>
              <rect x={x} y={y} width="218" height="66" rx="12" />
              <text x={x + 16} y={y + 24} className="pipeline-svg-number">0{index + 1}</text>
              <text x={x + 16} y={y + 48}>{steps[index].title[lang]}</text>
            </g>)}
          </svg>
          <figcaption>{lang ? 'Flow diagram (illustrative)' : 'Diagram alur (ilustrasi)'}</figcaption>
        </figure>
        <div className="pipeline-rail" role="group" aria-label={lang ? 'Answer stages' : 'Tahapan jawaban'}>
          {steps.map(({ title }, index) => <button key={title[0]} type="button" className="key"
            aria-label={title[lang]} aria-current={active === index ? 'step' : undefined} onClick={() => select(index)}>0{index + 1}</button>)}
        </div>
      </div>
    </div>
  </section>
}
