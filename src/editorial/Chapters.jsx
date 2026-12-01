import { useEffect, useRef, useState } from 'react'
import { ArrowDown, FileText } from 'lucide-react'
import { HeroHeadline, HeroMetrics } from './HeroMotion'
import { identity } from '../config/site'
import Workbench from './Workbench'
import { chapterNumber, chapters, heroSummary } from './content'
import { evidenceLedger } from '../content/proof'
import { internship } from '../content/internship'
import PortfolioPhoto from './PortfolioPhoto'

export function FloatingChapterDock({ lang, scrollRoot }) {
  const [active, setActive] = useState('prolog')
  const [retired, setRetired] = useState(false)
  const dock = useRef(null)

  useEffect(() => {
    const root = scrollRoot.current
    let epilog
    const footer = root.querySelector('.site-footer')
    const nav = dock.current
    let frame
    let activeChapter
    function sync() {
      frame = undefined
      const range = root.scrollHeight - root.clientHeight
      const progress = range > 0 ? Math.min(1, Math.max(0, root.scrollTop / range)) : 0
      nav.style.setProperty('--progress', progress)
      root.parentElement.style.setProperty('--page-progress', progress)
      const readingLine = root.getBoundingClientRect().top + root.clientHeight * .38
      const currentEpilog = document.getElementById('contact')
      if (epilog !== currentEpilog) {
        if (epilog) {
          endObserver.unobserve(epilog)
          visibleEndSections.delete(epilog)
        }
        epilog = currentEpilog
        if (epilog) endObserver.observe(epilog)
      }
      const found = chapters.findLast(({ id }) => document.getElementById(id)?.getBoundingClientRect().top <= readingLine)
      const next = found?.id ?? chapters[0].id
      if (next !== activeChapter) {
        setActive(next)
        activeChapter = next
      }
    }
    function submit() {
      if (frame === undefined) frame = requestAnimationFrame(sync)
    }
    const visibleEndSections = new Set()
    const endObserver = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        if (isIntersecting) visibleEndSections.add(target)
        else visibleEndSections.delete(target)
      }
      setRetired(visibleEndSections.size > 0)
    }, { root })
    const resize = new ResizeObserver(entries => {
      if (entries.some(entry => entry.target === nav)) {
        root.parentElement.style.setProperty('--dock-height', nav.offsetHeight + 'px')
      }
      submit()
    })
    endObserver.observe(footer)
    resize.observe(root)
    resize.observe(nav)
    resize.observe(root.querySelector('main'))
    root.addEventListener('scroll', submit, { passive: true })
    sync()
    return () => {
      cancelAnimationFrame(frame)
      root.removeEventListener('scroll', submit)
      endObserver.disconnect()
      resize.disconnect()
    }
  }, [scrollRoot])

  return (
    <nav ref={dock} className="chapter-dock glass" data-retired={retired} inert={retired} aria-label={lang ? 'Chapters' : 'Navigasi bab'}>
      <span className="dock-progress" aria-hidden="true" />
      {chapters.map(({ id, label }) => (
        <a key={id} href={'#' + id} aria-current={id === active ? 'location' : undefined}>
          {id === 'contact' ? <ArrowDown size={13} aria-hidden="true" /> : <span className="dock-index">{chapterNumber(id)}</span>}
          <span>{label[lang]}</span>
        </a>
      ))}
    </nav>
  )
}

export function EditorialProlog({ lang, openResume, project, evidence }) {
  return (
    <section id="prolog" className="prolog" aria-labelledby="thesis" tabIndex="-1">
      <div className="prolog-heading">
        <p className="eyebrow hero-kicker"><span className="prolog-number">{chapterNumber('prolog')}</span><i className="live-dot" aria-hidden="true" /> {identity[lang ? 'en' : 'id']}</p>
        <HeroHeadline lang={lang} />
        <p className="narrative thesis-copy">{heroSummary[lang]}</p>
        <div className="hero-actions">
          <a className="key start-link" href="#hallo-batam" data-magnetic="">
            {lang ? 'Explore Work' : 'Eksplorasi Karya'} <ArrowDown size={17} aria-hidden="true" />
          </a>
          <button className="key hero-resume" type="button" aria-haspopup="dialog" onClick={openResume}>
            <FileText size={16} aria-hidden="true" /> {lang ? 'Download CV (PDF)' : 'Unduh CV (PDF)'}
          </button>
        </div>
        <a className="signature-identity" href="#experience" id="signature-identity">
          <PortfolioPhoto name="portraitChip" {...{ lang }} className="identity-portrait" sizes="(max-width: 767px) 52px, 64px" eager />
          <span>
            <strong>{lang ? 'Web & Digital Systems Intern at CoE GreenTech' : 'Intern Web & Digital Systems di CoE GreenTech'}</strong>
            {internship.current && <span className="signature-now">{lang ? 'Now' : 'Sekarang'}</span>}
            <span className="signature-role">{lang ? 'Vice Chair, Senior Resident XIII' : 'Wakil Ketua Senior Resident XIII'}</span>
          </span>
        </a>
      </div>
      <Workbench {...{ lang, project, evidence }} />
      <HeroMetrics metrics={evidenceLedger} lang={lang} />
    </section>
  )
}

export { CireundeuShowcase, HalloBatamStage, LeadershipTimeline } from './ChapterStages'
