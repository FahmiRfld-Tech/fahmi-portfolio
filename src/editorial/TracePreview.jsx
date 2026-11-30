import { useState } from 'react'
import { ArrowUpRight, GitCommitHorizontal, ShieldCheck, Workflow } from 'lucide-react'
import { BATAM_UPGRADE } from './content'
import { External } from './Shared'

export default function TracePreview({ lang, evidence }) {
  const [design, setDesign] = useState(false)
  return (
    <div className="inspector">
      <div className="trace-switch" role="group" aria-label={lang ? 'Evidence level' : 'Jenis bukti'}>
        <button className="key" type="button" aria-pressed={!design} onClick={() => setDesign(false)}>{lang ? 'Production trace' : 'Trace produksi'}</button>
        <button className="key" type="button" aria-pressed={design} onClick={() => setDesign(true)}>{lang ? 'SQL design' : 'Desain SQL'}</button>
      </div>
      <div className="inspector-chunk">
        <p className="workbench-label"><Workflow size={14} aria-hidden="true" /> {lang ? 'Retrieval method' : 'Metode retrieval'}</p>
        <p>{design
          ? 'Hybrid Search · PostgreSQL tsvector (ts_rank_cd) + pgvector RRF'
          : 'PostgreSQL tsvector (ts_rank_cd) · ' + (lang ? 'metadata filters and entity reranking' : 'filter metadata dan reranking entitas')}</p>
      </div>
      {design ? <dl className="inspector-metrics">
        <div><dt>{lang ? 'Illustrative semantic cache' : 'Ilustrasi cache semantik'} · sim. 0.95</dt><dd>68<small> ms</small></dd></div>
        <div><dt>{lang ? 'Illustrative hybrid RRF · top 3' : 'Ilustrasi hybrid RRF · top 3'}</dt><dd>{lang ? '1.1' : '1,1'}<small> s</small></dd></div>
      </dl> : <dl className="inspector-metrics">
        <div><dt>{lang ? 'Exact-query cache hit' : 'Cache kueri identik'}</dt><dd>472<small> ms</small></dd></div>
        <div><dt>{lang ? 'Grounded retrieval + generation' : 'Retrieval + generasi grounded'}</dt><dd>{lang ? '5.91' : '5,91'}<small> s</small></dd></div>
      </dl>}
      <p className="trace-guard"><ShieldCheck size={16} aria-hidden="true" /> <span><strong>Evidence Gap Guard</strong> · {lang ? 'Active. Current crowd claims are withheld when sources have no evidence.' : 'Aktif. Klaim keramaian terkini ditahan saat sumber belum punya bukti.'}</span></p>
      <p className="engineering-caption">{design
        ? (lang ? 'Illustrative timings. Vector retrieval and semantic cache require compatible embeddings.' : 'Waktu ilustratif. Retrieval vektor dan cache semantik membutuhkan embedding yang kompatibel.')
        : (lang ? 'Production smoke test, 27 Nov 2026 · Pantai Tanjung Memban. One observed request per state.' : 'Smoke test produksi, 27 Nov 2026 · Pantai Tanjung Memban. Satu pengukuran per kondisi.')}</p>
      <External href={BATAM_UPGRADE} className="text-link evidence-link"><GitCommitHorizontal size={17} aria-hidden="true" /> {evidence.label[lang]} <ArrowUpRight size={14} aria-hidden="true" /></External>
    </div>
  )
}
