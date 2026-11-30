import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ArrowRight, ArrowUp, ArrowUpRight, Command, Copy, FileText, GitCommitHorizontal, Github, Images, MapPin, Zap } from 'lucide-react'
import content from './content.json'
import { site } from './config/site'
import Dialog from './Dialog'
import DeferredChapter from './editorial/DeferredChapter'
import CommandTrigger from './editorial/CommandTrigger'
import { IdentityTrigger } from './editorial/IdentityTrigger'
import { EditorialProlog, FloatingChapterDock } from './editorial/Chapters'
import { BATAM_UPGRADE, batamEvidence, chapters, chapterNumber, EMAIL, GITHUB, LINKEDIN, loadingLabel, projectActions, resumeLabel } from './editorial/content'
import { projectUrl } from './editorial/Shared'
import useSpotlights from './editorial/useSpotlights'
import { enhancedMotionMedia } from './editorial/motion'
import { EditorialTicker } from './editorial/HeroMotion'
import CopyToast from './editorial/CopyToast'
import { orderExperience } from './editorial/experience'
import './editorial/recruiter.css'

const [flagship] = content.projects
const community = content.projects.find(project => project.id === 'cireundeu')
const lab = content.projects.filter(project => project !== flagship && project !== community)
const commitLink = BATAM_UPGRADE
const experience = orderExperience(content.roles)

const chapterStages = () => import('./editorial/ChapterStages')
const dossierModule = () => import('./editorial/Dossiers')
const resumeModule = () => import('./editorial/Resume')
const HalloBatamStage = lazy(() => chapterStages().then(module => ({ default: module.HalloBatamStage })))
const CireundeuShowcase = lazy(() => chapterStages().then(module => ({ default: module.CireundeuShowcase })))
const LeadershipTimeline = lazy(() => chapterStages().then(module => ({ default: module.LeadershipTimeline })))
const ProjectDossier = lazy(() => dossierModule().then(module => ({ default: module.ProjectDossier })))
const ProjectDossierActions = lazy(() => dossierModule().then(module => ({ default: module.ProjectDossierActions })))
const StackDossier = lazy(() => dossierModule().then(module => ({ default: module.StackDossier })))
const PrintResume = lazy(() => resumeModule().then(module => ({ default: module.PrintResume })))
const Resume = lazy(resumeModule)
const CommandPalette = lazy(() => import('./editorial/CommandPalette'))
const IdentityPass = lazy(() => import('./editorial/IdentityPass'))
const ProjectPreview = lazy(() => import('./editorial/ProjectPreview'))
const StudioDeck = lazy(() => import('./editorial/StudioDeck'))
const LabIndexTable = lazy(() => import('./editorial/LabIndexTable'))
const EditorialContact = lazy(() => import('./editorial/EditorialContact'))

function DeferredPanel({ lang, children, compact = false }) {
  return <Suspense fallback={<p className={compact ? 'deferred-action' : 'deferred-panel'} role="status">{loadingLabel[lang]}</p>}>{children}</Suspense>
}

function TopBar({ lang, setLang, openCommand, openIdentity }) {
  return (
    <header className="top-bar">
      <div className="wrap top-content">
        <a className="brand" href="#prolog" aria-label={'MF. ' + site.name + ' — Bandung, ID'}>
          <span className="monogram" aria-hidden="true">MF<span>.</span></span>
          <span className="brand-detail"><i className="live-dot" aria-hidden="true" /> M. Fahmi Rifaldi <span className="brand-location">— Bandung, ID</span></span>
        </a>
        <div className="nav-tools">
          <a className="key icon-key nav-github" href={GITHUB} target="_blank" rel="noopener noreferrer"
            aria-label={lang ? 'View GitHub profile' : 'Lihat profil GitHub'}><Github size={19} aria-hidden="true" /></a>
          <IdentityTrigger className="nav-identity" lang={lang} onClick={openIdentity} />
          <div className="language-switch" role="group" aria-label={lang ? 'Language' : 'Bahasa'}>
            <button type="button" aria-pressed={!lang} aria-label={lang ? 'ID — Indonesian' : 'ID — Bahasa Indonesia'} onClick={() => setLang(0)}>ID</button>
            <span aria-hidden="true">|</span>
            <button type="button" aria-pressed={!!lang} aria-label={lang ? 'EN — English' : 'EN — Bahasa Inggris'} onClick={() => setLang(1)}>EN</button>
          </div>
          <CommandTrigger className="command-key" lang={lang} onClick={openCommand} />
        </div>
      </div>
    </header>
  )
}

export default function App() {
  const [lang, setLang] = useState(() => new URLSearchParams(location.search).get('lang') === 'en' ? 1 : 0)
  const [overlay, setOverlay] = useState(() => location.hash === '#batam-xray' ? { type: 'case', project: flagship, initialTab: 2 } : null)
  const [toast, setToast] = useState(null)
  const timer = useRef(0)
  const copyAttempt = useRef(0)
  const scrollRoot = useRef(null)
  useSpotlights(scrollRoot)
  const closeLabel = lang ? 'Close' : 'Tutup'

  useLayoutEffect(() => {
    function highlightHash() {
      const id = location.hash.slice(1)
      const labIndex = lab.findIndex(project => id === 'lab-' + project.id)
      if (labIndex !== -1) setOverlay({ type: 'lab', project: labIndex })
      if (id === 'stack') setOverlay({ type: 'stack' })
      if (id === 'batam-xray') {
        document.getElementById('hallo-batam')?.scrollIntoView({ behavior: 'instant' })
        setOverlay({ type: 'case', project: flagship, initialTab: 2 })
      }
    }
    const id = location.hash.slice(1)
    if (id) document.getElementById(id)?.scrollIntoView({ behavior: 'instant' })
    highlightHash()
    window.addEventListener('hashchange', highlightHash)
    return () => window.removeEventListener('hashchange', highlightHash)
  }, [])

  useEffect(() => {
    document.documentElement.lang = lang ? 'en' : 'id'
    const url = new URL(location.href)
    if (lang) url.searchParams.set('lang', 'en')
    else url.searchParams.delete('lang')
    if (url.href !== location.href) history.replaceState(history.state, '', url)
  }, [lang])

  useEffect(() => {
    function handleShortcut(event) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k' && !event.repeat) {
        event.preventDefault()
        setOverlay(current => current?.type === 'command' ? null : { type: 'command' })
      }
    }
    document.addEventListener('keydown', handleShortcut)
    return () => {
      document.removeEventListener('keydown', handleShortcut)
      clearTimeout(timer.current)
    }
  }, [])

  function go(id) {
    requestAnimationFrame(() => {
      const target = document.getElementById(id)
      if (!target) return
      if (location.hash !== '#' + id) history.pushState(null, '', '#' + id)
      window.dispatchEvent(new HashChangeEvent('hashchange'))
      // Let the target view activate before reading its layout.
      requestAnimationFrame(() => {
        const currentTarget = document.getElementById(id) ?? target
        currentTarget.scrollIntoView({ behavior: enhancedMotionMedia().matches ? 'smooth' : 'instant' })
        currentTarget.focus({ preventScroll: true })
      })
    })
  }

  async function copyText(value, kind) {
    const attempt = ++copyAttempt.current
    let success = false
    try {
      await navigator.clipboard.writeText(value)
      success = true
    } catch {
      const field = document.createElement('textarea')
      const trigger = document.activeElement
      field.value = value
      field.readOnly = true
      field.style.cssText = 'position:fixed;top:0;left:0;opacity:0'
      const clipboardHost = document.querySelector('dialog[open]') ?? document.body
      clipboardHost.append(field)
      try { field.select(); success = document.execCommand('copy') }
      catch { /* The toast displays the address for manual copying. */ }
      finally { field.remove(); trigger?.focus({ preventScroll: true }) }
    }
    if (attempt !== copyAttempt.current) return success
    setToast({ success, value, kind, key: attempt })
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setToast(null), 3200)
    return success
  }

  const open = (type, project, initialTab) => setOverlay({ type, project, initialTab })
  const close = () => setOverlay(current => current?.previous ?? null)
  const openLabPreview = (_, project) => setOverlay(previous => ({ type: 'preview', project, previous }))
  const openCommand = () => open('command')
  const openResume = () => open('resume')
  const openIdentity = () => open('identity')
  const chapterNames = [
    ['Prolog', 'Prologue'], ['Hallo Batam AI', 'Hallo Batam AI'],
    ['Komunitas Cireundeu', 'Cireundeu Community'], ['Kepemimpinan', 'Leadership'],
    ['Laboratorium', 'Lab'], ['Epilog', 'Epilogue'],
  ]
  const chapterPreviews = [
    ['3.000+', 'Skala komunitas asrama yang dipimpin.', 'Residents in the community Fahmi helped lead.'],
    ['X-Ray', 'Pemandu wisata AI dengan kutipan sumber.', 'An AI travel guide with inspectable citations.'],
    ['13', 'Anggota tim di balik portal dan CMS UMKM.', 'Team members behind the portal and local-business CMS.'],
    [String(experience.length), 'Peran dari praktikum hingga organisasi mahasiswa.', 'Roles across teaching and student organizations.'],
    ['4', 'Demo video, hafalan, retrieval, dan keamanan AI.', 'Demos spanning video, memorization, retrieval, and AI security.'],
    ['ID / EN', 'Kontak langsung dan CV siap cetak.', 'Direct contact and a print-ready CV.'],
  ]
  const chapterCommands = chapters.map(({ id, label }, index) => {
    const [stat, idCopy, enCopy] = chapterPreviews[index]
    return {
      id, name: chapterNumber(id) + ' · ' + chapterNames[index][lang],
      keywords: label.join(' '), Icon: ArrowRight, stat, summary: lang ? enCopy : idCopy, run: () => go(id),
    }
  })
  const engineering = [
    { id: 'xray', name: 'Hallo Batam AI · X-Ray Grounding', keywords: 'citation kutipan evidence', Icon: ArrowRight,
      stat: 'X-Ray',
      summary: lang ? 'Inspect the source behind an answer.' : 'Periksa sumber di balik jawaban.',
      run: () => open('case', flagship, 2) },
    { id: 'multimodal', name: 'AI Video Clipper · Multimodal Inspector', keywords: 'clipforge vad ema', Icon: ArrowRight,
      stat: '9:16',
      summary: lang ? 'Inspect clip scoring, audio cuts, and smart reframing.' : 'Periksa skor klip, potongan audio, dan reframing.',
      run: () => go('lab-clipper') },
    { id: 'trace', name: lang ? 'Open Hero RAG Trace' : 'Buka RAG Trace di Hero', keywords: 'hybrid cache rrf', Icon: ArrowRight,
      stat: 'RAG',
      summary: lang ? 'Follow retrieval, caching, and evidence gaps.' : 'Telusuri pencarian, cache, dan batas bukti.',
      run: () => go('rag-trace') },
    { id: 'playground', name: lang ? 'Batam Playground' : 'Demo interaktif Batam', keywords: 'playground batam', Icon: ArrowRight,
      stat: 'Demo',
      summary: lang ? 'Try example questions about Batam.' : 'Coba pertanyaan wisata seputar Batam.',
      run: () => go('playground') },
    { id: 'stack', name: lang ? 'Tools & education' : 'Teknologi & pendidikan', keywords: 'stack telkom', Icon: ArrowRight,
      stat: 'D4',
      summary: lang ? 'Explore the tools and Telkom University background.' : 'Lihat teknologi dan pendidikan di Telkom University.',
      run: () => open('stack') },
    ...content.projects.map(project => ({ id: 'case-' + project.id, name: project.name[lang] + (lang ? ' · case study' : ' · studi kasus'), keywords: project.name.join(' ') + ' ' + project.stack.join(' '), Icon: Images,
      stat: project.stack[0],
      summary: project.summary[lang],
      run: () => {
        const index = lab.indexOf(project)
        if (index === -1) open('case', project)
        else open('lab', index)
      } })),
  ]
  const demos = [
    ...content.projects.map(project => ({
      id: 'live-' + project.id, name: projectActions[project.id][lang] + ' · ' + project.name[lang], keywords: 'live demo aplikasi code kode portal', Icon: project.preview.startsWith('/') ? ArrowRight : ArrowUpRight,
      stat: project.stack[0], summary: project.summary[lang],
      run: () => {
        const href = projectUrl(project, lang)
        if (href.startsWith('/')) location.assign(href)
        else window.open(href, '_blank', 'noopener,noreferrer')
      },
    })),
    { id: 'commit', name: lang ? 'Open Hallo Batam AI commit' : 'Lihat commit Hallo Batam AI', keywords: 'github commit contribution', Icon: GitCommitHorizontal,
      stat: 'Git',
      summary: lang ? 'Open the retrieval upgrade in GitHub.' : 'Buka perubahan retrieval di GitHub.',
      run: () => window.open(commitLink, '_blank', 'noopener,noreferrer') },
  ]
  const recruiter = [
    { id: 'identity', name: lang ? '15s Vibe Pass' : 'Kenalan 15 Detik', keywords: 'profile profil tldr stack', Icon: Zap, stat: '15s', summary: lang ? 'Highlights, tools, and contact.' : 'Ringkasan, teknologi, dan kontak.', run: openIdentity },
    { id: 'resume', stat: 'PDF', summary: lang ? 'Bilingual ATS-ready resume.' : 'CV bilingual siap ATS.', name: resumeLabel[lang], keywords: 'resume curriculum vitae ats print cetak pdf cv', Icon: FileText, run: openResume },
    { id: 'copy', name: (lang ? 'Copy email · ' : 'Salin email · ') + EMAIL, Icon: Copy, stat: '@', summary: lang ? 'Copy Fahmi’s address to the clipboard.' : 'Salin alamat Fahmi ke clipboard.', run: () => copyText(EMAIL, 'email') },
    { id: 'github', name: lang ? 'Open GitHub ↗' : 'Buka GitHub ↗', Icon: ArrowUpRight, stat: 'Code', summary: lang ? 'Browse Fahmi’s repositories.' : 'Lihat repositori Fahmi.', run: () => window.open(GITHUB, '_blank', 'noopener,noreferrer') },
    { id: 'linkedin', name: lang ? 'Open LinkedIn ↗' : 'Buka LinkedIn ↗', Icon: ArrowUpRight,
      stat: 'LinkedIn',
      summary: lang ? 'Open Fahmi’s professional profile.' : 'Buka profil profesional Fahmi.',
      run: () => window.open(LINKEDIN, '_blank', 'noopener,noreferrer') },
    { id: 'language', name: lang ? 'Gunakan Bahasa Indonesia' : 'Switch to English', Icon: Command,
      stat: lang ? 'ID' : 'EN',
      summary: lang ? 'Read the portfolio in Indonesian.' : 'Baca portofolio dalam bahasa Inggris.',
      run: () => setLang(1 - lang) },
  ]

  const groups = [
    { id: 'chapters', label: lang ? 'Chapters' : 'Navigasi Bab', commands: chapterCommands },
    { id: 'engineering', label: lang ? 'Engineering Views' : 'Inspeksi Teknis', commands: engineering },
    { id: 'recruiter', label: lang ? 'Recruiter Actions' : 'Aksi Rekruter', commands: recruiter },
    { id: 'demos', label: lang ? 'Demos & source' : 'Demo & kode sumber', commands: demos },
  ]

  return (
    <>
      <a className="skip key" href="#main">{lang ? 'Skip to content' : 'Lewati ke konten'}</a>
      <div className="portfolio-shell">
        <div className="top-scroll-progress" aria-hidden="true" />
        <div className="portfolio-scroll" ref={scrollRoot}>
          <TopBar {...{ lang, setLang, openCommand, openIdentity }} />
          <main className="wrap" id="main" tabIndex="-1">
            <EditorialProlog {...{ lang, openResume }} project={flagship} evidence={batamEvidence} />
            <EditorialTicker lang={lang} />
            <DeferredChapter id="hallo-batam" aliases={['projects', 'playground', 'batam-xray']}>
              <HalloBatamStage project={flagship} {...{ lang, open }} />
            </DeferredChapter>
            <DeferredChapter id="cireundeu"><CireundeuShowcase project={community} {...{ lang, open }} /></DeferredChapter>
            <DeferredChapter id="experience" aliases={['stack']}><LeadershipTimeline {...{ lang, open }} /></DeferredChapter>
            <DeferredChapter id="lab" aliases={lab.map(project => 'lab-' + project.id)}>
              <LabIndexTable projects={lab} {...{ lang, open }} />
            </DeferredChapter>
            <DeferredChapter id="contact">
              <EditorialContact {...{ lang, copyText, openResume }} copied={toast?.success ? toast : null} />
            </DeferredChapter>
          </main>
          <footer className="wrap site-footer"><span>M. Fahmi Rifaldi</span><span><MapPin size={15} aria-hidden="true" /> Bandung, Indonesia</span>
            <a className="key back-to-top" href="#prolog"><ArrowUp size={16} aria-hidden="true" /> {lang ? 'Back to top' : 'Kembali ke atas'}</a>
          </footer>
        </div>
        <div className="dock-lane"><FloatingChapterDock {...{ lang, scrollRoot }} /></div>
      </div>

      {overlay?.type === 'command' && <Dialog key="command" className="command-dialog" title={lang ? 'Spotlight' : 'Menu Cepat'} {...{ closeLabel, close }}>
        <DeferredPanel lang={lang}><CommandPalette {...{ lang, groups, close }} /></DeferredPanel>
      </Dialog>}
      {overlay?.type === 'resume' && <Dialog key="resume" className="resume-dialog paper-dialog" title={lang ? 'Executive resume' : 'CV eksekutif'}
        eyebrow="M. FAHMI RIFALDI" footer={<DeferredPanel lang={lang} compact><PrintResume lang={lang} /></DeferredPanel>} {...{ closeLabel, close }}>
        <DeferredPanel lang={lang}><Resume lang={lang} /></DeferredPanel>
      </Dialog>}
      {overlay?.type === 'preview' && <Dialog key="preview" className="preview-dialog" title={overlay.project.name[lang]} {...{ closeLabel, close }}>
        <DeferredPanel lang={lang}><ProjectPreview project={overlay.project} lang={lang} /></DeferredPanel>
      </Dialog>}
      {overlay?.type === 'identity' && <Dialog key="identity" className="identity-dialog paper-dialog"
        title={lang ? '15s Vibe Pass' : 'Kenalan 15 Detik'} eyebrow="DIGITAL ID" {...{ closeLabel, close }}>
        <DeferredPanel lang={lang}><IdentityPass lang={lang} copyEmail={() => copyText(EMAIL, 'identity')} /></DeferredPanel>
      </Dialog>}
      {(overlay?.type === 'leadership' || overlay?.type === 'lab') && <Suspense fallback={<Dialog title={loadingLabel[lang]} {...{ closeLabel, close }}><div className="deferred-panel" /></Dialog>}>
        <StudioDeck key={overlay.type}
        type={overlay.type} index={overlay.project} entries={overlay.type === 'lab' ? lab : experience}
        {...{ lang, closeLabel, close }} openPreview={openLabPreview}
        onChange={index => open(overlay.type, index)} />
      </Suspense>}
      {overlay?.type === 'stack' && <Dialog key="stack" className="case-dialog paper-dialog"
        title={lang ? 'Tools & education' : 'Teknologi & pendidikan'} {...{ closeLabel, close }}>
        <DeferredPanel lang={lang}><StackDossier lang={lang} navigate={id => { close(); go(id) }} /></DeferredPanel>
      </Dialog>}
      {overlay?.type === 'case' && <Dialog key={'case-' + overlay.project.id} className="case-dialog paper-dialog" title={overlay.project.name[lang]}
        eyebrow={lang ? 'CASE STUDY' : 'STUDI KASUS'} footer={<DeferredPanel lang={lang} compact><ProjectDossierActions project={overlay.project} lang={lang} /></DeferredPanel>} {...{ closeLabel, close }}>
        <DeferredPanel lang={lang}><ProjectDossier project={overlay.project} lang={lang} initialTab={overlay.initialTab} /></DeferredPanel>
      </Dialog>}
      <CopyToast {...{ lang, toast }} />
    </>
  )
}
