import { useEffect, useState } from 'react'
import { heroHeadline } from './content'
import Dialog from '../Dialog'

function EditorialAccent({ children }) {
  return <span className="headline-accent">
    <em>{children}</em>
    <svg viewBox="0 0 164 10" preserveAspectRatio="none" aria-hidden="true">
      <path pathLength="1" d="M2 7C40 3 98 1 160 4M12 8C61 4 125 3 162 5" />
    </svg>
  </span>
}

export function HeroHeadline({ lang }) {
  return <h1 id="thesis">{heroHeadline[lang].map((line, index) =>
    <span className="headline-mask" key={index}>{index > 0 && ' '}
      <span className="headline-line" style={{ '--line': index }}>{line.map(part => typeof part === 'string' ? part : <EditorialAccent key={part.accent}>{part.accent}</EditorialAccent>)}</span>
    </span>)}</h1>
}

export function useCountUp(delay = 0, duration = 680) {
  const [progress, setProgress] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 0)
  useEffect(() => {
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    if (motion.matches) return
    let frame
    const start = performance.now() + delay
    function step(now) {
      const elapsed = Math.min(1, Math.max(0, (now - start) / duration))
      setProgress(1 - (1 - elapsed) ** 3)
      if (elapsed < 1) frame = requestAnimationFrame(step)
    }
    function finish(event) {
      if (!event.matches) return
      cancelAnimationFrame(frame)
      setProgress(1)
    }
    frame = requestAnimationFrame(step)
    motion.addEventListener('change', finish)
    return () => {
      cancelAnimationFrame(frame)
      motion.removeEventListener('change', finish)
    }
  }, [delay, duration])

  return progress
}

export function HeroMetrics({ metrics, lang }) {
  const [active, setActive] = useState(null)
  return <>
    <dl className="metrics signature-ledger" aria-label={lang ? 'Impact in numbers' : 'Dampak dalam angka'}>
      {metrics.map(({ number, label, proof }, index) => <div key={label[0]} data-wide={index === 1 ? '' : undefined}>
        <dt>{label[lang]}</dt>
        <dd><span className="metric-value">{number[lang]}</span>
          {proof && <sup><button type="button" className="key proof-marker" aria-haspopup="dialog"
            aria-label={(lang ? 'Evidence for ' : 'Bukti untuk ') + label[lang]} onClick={() => setActive(index)}>{index + 1}</button></sup>}
        </dd>
      </div>)}
    </dl>
    {active !== null && <Dialog close={() => setActive(null)} className="proof-dialog"
      closeLabel={lang ? 'Close' : 'Tutup'} title={metrics[active].label[lang]}>
      <dl className="proof-details">
        <dt>{lang ? 'Method' : 'Metode'}</dt><dd>{metrics[active].proof.method[lang]}</dd>
        <dt>{lang ? 'Sample' : 'Sampel'}</dt><dd>{metrics[active].proof.sample[lang]}</dd>
        <dt>{lang ? 'Date' : 'Tanggal'}</dt><dd>{metrics[active].proof.date}</dd>
      </dl>
      {metrics[active].proof.sourceUrl && <a className="key" href={metrics[active].proof.sourceUrl}>{lang ? 'Open source' : 'Buka sumber'}</a>}
    </Dialog>}
  </>
}
