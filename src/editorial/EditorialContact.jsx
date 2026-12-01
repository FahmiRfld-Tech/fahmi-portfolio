import { useState } from 'react'
import { ArrowUpRight, Check, Copy, FileText, Mail } from 'lucide-react'
import content from '../content.json'
import { EMAIL, GITHUB, LINKEDIN, chapterTitles, resumeLabel } from './content'
import SegmentTabs from './SegmentTabs'
import { ChapterTitle, External } from './Shared'
import PortfolioPhoto from './PortfolioPhoto'
import { photoFor } from '../content/photos'

const signatures = import.meta.glob('../assets/signature.svg', { eager: true, import: 'default', query: '?url' })
const signature = signatures['../assets/signature.svg']

const briefs = [
  {
    label: ['Posisi Full-Time / AI Engineer', 'Full-Time / AI Engineer'],
    subject: ['Peluang kerja — AI Engineer', 'Full-time AI Engineer opportunity'],
    draft: [
      'Halo Fahmi, kami sedang mencari AI Engineer untuk bergabung penuh waktu dan ingin mengenal pengalamanmu membangun produk AI. Apakah kamu tersedia untuk percakapan singkat tentang peran dan tim kami?',
      'Hi Fahmi, we’re hiring a full-time AI Engineer and would love to learn about your experience building AI products. Would you be open to a short conversation about the role and our team?',
    ],
  },
  {
    label: ['Proyek Web & Sistem AI', 'Web & AI Systems'],
    subject: ['Diskusi proyek web dan AI', 'Web and AI project inquiry'],
    draft: [
      'Halo Fahmi, saya sedang menyiapkan proyek web yang mengintegrasikan AI ke dalam alur kerja kami. Bolehkah kita membahas kebutuhan pengguna, ruang lingkup, dan jadwalnya?',
      'Hi Fahmi, I’m planning a web project that brings AI into our workflow. Could we set up a call to discuss what users need, the project scope, and the timeline?',
    ],
  },
  {
    label: ['Riset & Kolaborasi', 'Research & Collaboration'],
    subject: ['Ajakan kolaborasi riset', 'Research collaboration inquiry'],
    draft: [
      'Halo Fahmi, saya sedang mengeksplorasi topik riset di bidang AI terapan dan multimedia. Saya ingin bertukar ide dan melihat apakah ada peluang untuk mengerjakan prototipe bersama.',
      'Hi Fahmi, I’m exploring a research question in applied AI and multimedia. I’d love to compare ideas and see whether there’s an opportunity to prototype something together.',
    ],
  },
]

const signOff = ['— [Nama], [Perusahaan]', '— [Name], [Company]']
const draftFor = (index, lang) => briefs[index].draft[lang] + '\n\n' + signOff[lang]
const showLinkedIn = LINKEDIN.startsWith('https://www.linkedin.com/in/') && LINKEDIN.length > 'https://www.linkedin.com/in/'.length

function QuickBrief({ lang, copied, copyText, selection, setSelection }) {
  const draft = draftFor(selection, lang)
  const draftCopied = copied?.kind === 'draft' && copied.value === draft
  const DraftIcon = draftCopied ? Check : Copy
  return (
    <section className="quick-brief" aria-labelledby="brief-heading">
      <h3 id="brief-heading" className="eyebrow">{lang ? 'Quick Conversation Starter' : 'Mulai Percakapan Cepat'}</h3>
      <SegmentTabs label={lang ? 'Conversation topic' : 'Topik percakapan'} activeIndex={selection} onSelect={setSelection} items={briefs.map(brief => brief.label[lang])}>
        {index => <p className="brief-draft">{draftFor(index, lang)}</p>}
      </SegmentTabs>
      <div className="actions brief-actions">
        <button className="key brief-copy" type="button" onClick={() => copyText(draft, 'draft')}>
          <DraftIcon size={15} aria-hidden="true" /> {draftCopied ? (lang ? 'Draft copied' : 'Draf disalin') : (lang ? 'Copy message draft' : 'Salin draf pesan')}
        </button>
      </div>
    </section>
  )
}

export default function EditorialContact({ lang, copied, copyText, openResume }) {
  const [selection, setSelection] = useState(0)
  const subject = encodeURIComponent(briefs[selection].subject[lang])
  const body = encodeURIComponent(draftFor(selection, lang))
  const mail = 'mailto:' + EMAIL + '?subject=' + subject + '&body=' + body
  const emailCopied = copied?.kind === 'email'
  const EmailIcon = emailCopied ? Check : Copy
  return (
    <section id="contact" tabIndex="-1" className="chapter epilog alabaster glass signature-stage"
      data-portrait={photoFor('portraitCard') ? '' : undefined} aria-labelledby="contact-title">
      <PortfolioPhoto name="portraitCard" {...{ lang }} className="epilog-portrait" sizes="(max-width: 767px) 88vw, 44vw" />
      <div className="epilog-content">
        <div className="epilog-pitch">
        <p className="eyebrow chapter-label">06 / {lang ? 'Epilogue' : 'Epilog'}</p>
        <ChapterTitle headingId="contact-title" chapter="contact" title={chapterTitles.contact[lang]} />
        {signature && <img className="epilog-signature" src={signature} alt="" loading="lazy" decoding="async" />}
        <p className="eyebrow contact-status"><i className="live-dot" aria-hidden="true" /> {content.copy.availability[lang]}</p>
        <div className="actions contact-actions">
          <a className="key primary" data-magnetic="" href={mail}>
            <Mail size={17} aria-hidden="true" /> {lang ? 'Send via email' : 'Kirim via Email'}
          </a>
          <button className="key email-copy-chip" type="button" onClick={() => copyText(EMAIL, 'email')}
            aria-label={EMAIL + (lang ? ' · copy email' : ' · salin email')}>
            <EmailIcon size={16} aria-hidden="true" /> {EMAIL}
          </button>
          <div className="contact-secondary">
            <External className="key" href={GITHUB}>GitHub <ArrowUpRight size={15} aria-hidden="true" /></External>
            {showLinkedIn && <External className="key" href={LINKEDIN}>LinkedIn <ArrowUpRight size={15} aria-hidden="true" /></External>}
            <button className="key resume-action" type="button" onClick={openResume}><FileText size={16} aria-hidden="true" /> {resumeLabel[lang]}</button>
          </div>
        </div>
        </div>
        <QuickBrief {...{ lang, copied, copyText, selection, setSelection }} />
      </div>
    </section>
  )
}
